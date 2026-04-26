package order

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

// RegeneratePixInput carries the parameters required to issue a new PIX charge
// for an order whose previous QR has expired or been abandoned.
type RegeneratePixInput struct {
	UserID   uuid.UUID
	OrderID  uuid.UUID
	RemoteIP string
}

// RegeneratePixUseCase creates a fresh Asaas PIX charge for a still-pending
// order, reusing the same reservation (no seat re-lock required). The previous
// gateway charge is replaced by id on the order; Asaas will let the stale QR
// expire on its own — we never silently overwrite a paid charge because we
// guard on order.Status == PENDING.
type RegeneratePixUseCase struct {
	orderRepo       repository.OrderRepository
	userRepo        repository.UserRepository
	reservationRepo repository.ReservationRepository
	gw              service.PaymentGateway
	dueDateDays     int
}

func NewRegeneratePixUseCase(
	orderRepo repository.OrderRepository,
	userRepo repository.UserRepository,
	reservationRepo repository.ReservationRepository,
	gw service.PaymentGateway,
	dueDateDays int,
) *RegeneratePixUseCase {
	if dueDateDays <= 0 {
		dueDateDays = 1
	}
	return &RegeneratePixUseCase{
		orderRepo:       orderRepo,
		userRepo:        userRepo,
		reservationRepo: reservationRepo,
		gw:              gw,
		dueDateDays:     dueDateDays,
	}
}

func (uc *RegeneratePixUseCase) Execute(ctx context.Context, in RegeneratePixInput) (*CreatePaymentOutput, error) {
	if !uc.gw.IsConfigured() {
		return nil, ErrPaymentNotConfigured
	}

	order, err := uc.orderRepo.GetByID(ctx, in.OrderID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("regenerate pix: get order: %w", err)
	}
	if order.UserID != in.UserID {
		return nil, repository.ErrNotFound
	}
	if order.Status != entity.OrderStatusPending {
		return nil, ErrOrderNotPending
	}

	if err := uc.assertReservationStillActive(ctx, order); err != nil {
		return nil, err
	}

	user, err := uc.userRepo.GetByID(ctx, in.UserID)
	if err != nil {
		return nil, fmt.Errorf("regenerate pix: get user: %w", err)
	}

	customerID := strings.TrimSpace(user.AsaasCustomerID)
	if customerID == "" {
		customerID, err = uc.gw.EnsureCustomer(ctx, service.CustomerInput{
			Name:          firstNonEmpty(order.BuyerName, user.Name),
			Email:         firstNonEmpty(order.BuyerEmail, user.Email),
			CpfCnpj:       firstNonEmpty(order.BuyerCPF, ""),
			MobilePhone:   firstNonEmpty(order.BuyerPhone, user.Phone),
			PostalCode:    order.BuyerCEP,
			AddressNumber: order.BuyerStreet,
		})
		if err != nil {
			return nil, fmt.Errorf("regenerate pix: ensure customer: %w", err)
		}
		if err := uc.userRepo.UpdateAsaasCustomerID(ctx, user.ID, customerID); err != nil {
			return nil, fmt.Errorf("regenerate pix: persist customer: %w", err)
		}
	}

	dueDate := time.Now().AddDate(0, 0, uc.dueDateDays)

	// Fresh idempotency key per regeneration so retries within a single attempt
	// dedup, but a deliberate regenerate produces a new charge.
	regenKey := fmt.Sprintf("order:%s:regen:%s", order.ID.String(), uuid.NewString())
	payCtx := service.WithIdempotencyKey(ctx, regenKey)

	payment, err := uc.gw.CreatePayment(payCtx, service.CreatePaymentInput{
		CustomerID:        customerID,
		Method:            service.PaymentMethodPix,
		AmountCents:       order.TotalCents,
		DueDate:           dueDate,
		Description:       fmt.Sprintf("Pedido %s (PIX renovado)", order.ID),
		ExternalReference: order.ID.String(),
		RemoteIP:          in.RemoteIP,
	})
	if err != nil {
		return nil, fmt.Errorf("regenerate pix: gateway: %w", err)
	}

	if err := uc.orderRepo.UpdateGatewayPaymentID(ctx, order.ID, payment.ID); err != nil {
		return nil, fmt.Errorf("regenerate pix: persist payment id: %w", err)
	}

	out := &CreatePaymentOutput{
		PaymentID:   payment.ID,
		Status:      string(payment.Status),
		Method:      service.PaymentMethodPix,
		AmountCents: order.TotalCents,
	}
	qr, err := uc.gw.GetPixQrCode(ctx, payment.ID)
	if err != nil {
		return nil, fmt.Errorf("regenerate pix: pix qr: %w", err)
	}
	out.PixEncodedImage = qr.EncodedImage
	out.PixPayload = qr.Payload
	if !qr.ExpirationDate.IsZero() {
		t := qr.ExpirationDate
		out.PixExpirationDate = &t
	}
	return out, nil
}

// assertReservationStillActive returns ErrReservationExpired if every reservation
// linked to the order has expired or been released. Resale orders carry no
// seat reservations, so they're allowed through.
func (uc *RegeneratePixUseCase) assertReservationStillActive(ctx context.Context, order *entity.Order) error {
	if len(order.ReservationIDs) == 0 {
		return nil
	}
	now := time.Now()
	for _, rid := range order.ReservationIDs {
		r, err := uc.reservationRepo.GetByID(ctx, rid)
		if err != nil {
			if errors.Is(err, repository.ErrNotFound) {
				continue
			}
			return fmt.Errorf("regenerate pix: get reservation: %w", err)
		}
		if r.Status == entity.ReservationStatusActive && r.ExpiresAt.After(now) {
			return nil
		}
	}
	return ErrReservationExpired
}

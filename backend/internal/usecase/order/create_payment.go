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

var (
	ErrOrderNotPending      = errors.New("order is not pending payment")
	ErrPaymentNotConfigured = errors.New("payment gateway is not configured")
	ErrInvalidPaymentMethod = errors.New("invalid payment method")
	ErrCardDataRequired     = errors.New("card data is required for credit payments")
)

// CreatePaymentInput holds the data the frontend sends when the user confirms checkout.
type CreatePaymentInput struct {
	UserID       uuid.UUID
	OrderID      uuid.UUID
	Method       service.PaymentMethod
	Installments int
	RemoteIP     string

	// Credit-card-only
	Card   *service.CardInput
	Holder *service.CardHolderInfo
	// Reuse a previously saved tokenized card.
	SavedPaymentMethodID *uuid.UUID
}

// CreatePaymentOutput is what the API hands back to the frontend.
type CreatePaymentOutput struct {
	PaymentID   string
	Status      string
	Method      service.PaymentMethod
	AmountCents int64

	// PIX-only fields
	PixEncodedImage   string
	PixPayload        string
	PixExpirationDate *time.Time

	// Credit-card-only fields (returned so the UI can persist the card display)
	CardBrand string
	CardLast4 string
}

type CreatePaymentUseCase struct {
	orderRepo         repository.OrderRepository
	userRepo          repository.UserRepository
	paymentMethodRepo repository.UserPaymentMethodRepository
	gw                service.PaymentGateway
	dueDateDays       int
	markets           *service.MarketCapabilitiesService
}

func NewCreatePaymentUseCase(
	orderRepo repository.OrderRepository,
	userRepo repository.UserRepository,
	paymentMethodRepo repository.UserPaymentMethodRepository,
	gw service.PaymentGateway,
	dueDateDays int,
	marketServices ...*service.MarketCapabilitiesService,
) *CreatePaymentUseCase {
	if dueDateDays <= 0 {
		dueDateDays = 1
	}
	uc := &CreatePaymentUseCase{
		orderRepo:         orderRepo,
		userRepo:          userRepo,
		paymentMethodRepo: paymentMethodRepo,
		gw:                gw,
		dueDateDays:       dueDateDays,
	}
	if len(marketServices) > 0 {
		uc.markets = marketServices[0]
	}
	return uc
}

func (uc *CreatePaymentUseCase) Execute(ctx context.Context, in CreatePaymentInput) (*CreatePaymentOutput, error) {
	if !uc.gw.IsConfigured() {
		return nil, ErrPaymentNotConfigured
	}
	switch in.Method {
	case service.PaymentMethodPix, service.PaymentMethodCreditCard:
	default:
		return nil, ErrInvalidPaymentMethod
	}

	order, err := uc.orderRepo.GetByID(ctx, in.OrderID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("create payment: get order: %w", err)
	}
	if order.UserID != in.UserID {
		return nil, repository.ErrNotFound
	}
	if order.Status != entity.OrderStatusPending {
		return nil, ErrOrderNotPending
	}
	if uc.markets != nil {
		method := strings.ToLower(string(in.Method))
		if method == strings.ToLower(string(service.PaymentMethodCreditCard)) {
			method = "card"
		}
		route, err := uc.markets.ResolveCharge(ctx, order.MarketCountryCode, order.Currency, method, order.BuyerCountryCode)
		if err != nil {
			return nil, err
		}
		// Only Asaas is wired to this use case today. A configured market must
		// never fall through to the wrong adapter while another provider is
		// still awaiting its dedicated gateway implementation.
		if !strings.EqualFold(route.Provider, "asaas") {
			return nil, ErrPaymentNotConfigured
		}
	}

	user, err := uc.userRepo.GetByID(ctx, in.UserID)
	if err != nil {
		return nil, fmt.Errorf("create payment: get user: %w", err)
	}

	// Ensure Asaas customer exists for the user (created lazily).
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
			return nil, fmt.Errorf("create payment: ensure customer: %w", err)
		}
		if err := uc.userRepo.UpdateAsaasCustomerID(ctx, user.ID, customerID); err != nil {
			return nil, fmt.Errorf("create payment: persist customer: %w", err)
		}
	}

	dueDate := time.Now().AddDate(0, 0, uc.dueDateDays)

	payInput := service.CreatePaymentInput{
		CustomerID:        customerID,
		Method:            in.Method,
		AmountCents:       order.TotalCents,
		DueDate:           dueDate,
		Description:       fmt.Sprintf("Pedido %s", order.ID),
		ExternalReference: order.ID.String(),
		RemoteIP:          in.RemoteIP,
	}

	if in.Method == service.PaymentMethodCreditCard {
		installments := in.Installments
		if installments < 1 {
			installments = 1
		}
		payInput.Installments = installments

		switch {
		case in.SavedPaymentMethodID != nil:
			pm, err := uc.paymentMethodRepo.Get(ctx, *in.SavedPaymentMethodID, in.UserID)
			if err != nil {
				return nil, fmt.Errorf("create payment: get saved card: %w", err)
			}
			if pm.AsaasCreditCardToken == "" {
				return nil, fmt.Errorf("create payment: saved card has no token")
			}
			payInput.CreditCardToken = pm.AsaasCreditCardToken
		case in.Card != nil && in.Holder != nil:
			// Tokenize first to keep the audit trail consistent (we persist token + last4).
			tok, err := uc.gw.TokenizeCard(ctx, service.TokenizeCardInput{
				CustomerID: customerID,
				Card:       *in.Card,
				Holder:     *in.Holder,
				RemoteIP:   in.RemoteIP,
			})
			if err != nil {
				return nil, fmt.Errorf("create payment: tokenize card: %w", err)
			}
			payInput.CreditCardToken = tok.CreditCardToken
		default:
			return nil, ErrCardDataRequired
		}
	}

	// Asaas split for resale orders: the seller payout is wired via the user's subaccount wallet.
	// Wallet ids live on the seller user; we leave SplitWalletID empty here because resale checkout
	// has its own use case (resale.CreateResaleCheckoutUseCase) that wires the split.

	// Idempotency: keyed by order id keeps double-clicks from creating two charges
	// on the first attempt. Regeneration uses a different scoped key (see RegeneratePix).
	payCtx := service.WithIdempotencyKey(ctx, "order:"+order.ID.String())
	payment, err := uc.gw.CreatePayment(payCtx, payInput)
	if err != nil {
		return nil, fmt.Errorf("create payment: gateway: %w", err)
	}

	if err := uc.orderRepo.UpdateGatewayPaymentID(ctx, order.ID, payment.ID); err != nil {
		return nil, fmt.Errorf("create payment: persist payment id: %w", err)
	}

	out := &CreatePaymentOutput{
		PaymentID:   payment.ID,
		Status:      string(payment.Status),
		Method:      in.Method,
		AmountCents: order.TotalCents,
		CardBrand:   payment.CreditCardBrand,
		CardLast4:   payment.CreditCardLast4,
	}
	if in.Method == service.PaymentMethodPix {
		qr, err := uc.gw.GetPixQrCode(ctx, payment.ID)
		if err != nil {
			return nil, fmt.Errorf("create payment: pix qr: %w", err)
		}
		out.PixEncodedImage = qr.EncodedImage
		out.PixPayload = qr.Payload
		if !qr.ExpirationDate.IsZero() {
			t := qr.ExpirationDate
			out.PixExpirationDate = &t
		}
	}
	return out, nil
}

func firstNonEmpty(values ...string) string {
	for _, v := range values {
		if t := strings.TrimSpace(v); t != "" {
			return t
		}
	}
	return ""
}

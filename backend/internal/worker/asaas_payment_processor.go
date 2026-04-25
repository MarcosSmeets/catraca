package worker

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	"github.com/marcos-smeets/catraca/backend/internal/handler/http/sse"
)

// AsaasPaymentProcessor runs domain side-effects for Asaas webhook events.
type AsaasPaymentProcessor struct {
	orderRepo         repository.OrderRepository
	reservationRepo   repository.ReservationRepository
	seatRepo          repository.SeatRepository
	ticketRepo        repository.TicketRepository
	resaleListingRepo repository.ResaleListingRepository
	orgRepo           repository.OrganizationRepository
	seatLocker        service.SeatLockerService
	sseHub            *sse.Hub
	gw                service.PaymentGateway
}

func NewAsaasPaymentProcessor(
	orderRepo repository.OrderRepository,
	reservationRepo repository.ReservationRepository,
	seatRepo repository.SeatRepository,
	ticketRepo repository.TicketRepository,
	resaleListingRepo repository.ResaleListingRepository,
	orgRepo repository.OrganizationRepository,
	seatLocker service.SeatLockerService,
	sseHub *sse.Hub,
	gw service.PaymentGateway,
) *AsaasPaymentProcessor {
	return &AsaasPaymentProcessor{
		orderRepo:         orderRepo,
		reservationRepo:   reservationRepo,
		seatRepo:          seatRepo,
		ticketRepo:        ticketRepo,
		resaleListingRepo: resaleListingRepo,
		orgRepo:           orgRepo,
		seatLocker:        seatLocker,
		sseHub:            sseHub,
		gw:                gw,
	}
}

// Process dispatches a parsed Asaas event to the appropriate handler.
func (p *AsaasPaymentProcessor) Process(ctx context.Context, ev *service.WebhookEvent) error {
	if ev == nil {
		return nil
	}
	if ev.SubscriptionID != "" {
		// Subscription-driven payment events update org billing state.
		if err := p.handleSubscriptionEvent(ctx, ev); err != nil {
			log.Error().Err(err).Str("event", ev.EventType).Str("subscription_id", ev.SubscriptionID).Msg("asaas subscription event")
		}
	}

	switch ev.EventType {
	case "PAYMENT_CONFIRMED", "PAYMENT_RECEIVED":
		return p.handlePaymentPaid(ctx, ev)
	case "PAYMENT_REFUNDED":
		return p.handlePaymentRefunded(ctx, ev)
	case "PAYMENT_OVERDUE", "PAYMENT_DELETED":
		return p.handlePaymentFailed(ctx, ev)
	case "PAYMENT_CREATED", "PAYMENT_UPDATED", "PAYMENT_AWAITING_RISK_ANALYSIS",
		"PAYMENT_AWAITING_CHARGEBACK_REVERSAL", "PAYMENT_DUNNING_RECEIVED",
		"PAYMENT_REFUND_DENIED", "PAYMENT_RESTORED",
		"SUBSCRIPTION_CREATED", "SUBSCRIPTION_UPDATED", "SUBSCRIPTION_DELETED":
		// Logged-only or already handled above.
		return nil
	default:
		log.Warn().Str("event", ev.EventType).Msg("unhandled asaas event")
		return nil
	}
}

func (p *AsaasPaymentProcessor) lookupOrder(ctx context.Context, ev *service.WebhookEvent) (*entity.Order, error) {
	if ev.PaymentID == "" {
		return nil, fmt.Errorf("event %s has no payment id", ev.EventType)
	}
	o, err := p.orderRepo.GetByGatewayPaymentID(ctx, ev.PaymentID)
	if err == nil {
		return o, nil
	}
	if !errors.Is(err, repository.ErrNotFound) {
		return nil, err
	}
	// Fallback: hydrate the payment to read external_reference.
	if !p.gw.IsConfigured() {
		return nil, repository.ErrNotFound
	}
	pay, err := p.gw.GetPayment(ctx, ev.PaymentID)
	if err != nil {
		return nil, fmt.Errorf("hydrate payment %s: %w", ev.PaymentID, err)
	}
	_ = pay // we don't have ExternalReference on Payment yet — extend if needed
	return nil, repository.ErrNotFound
}

func (p *AsaasPaymentProcessor) handlePaymentPaid(ctx context.Context, ev *service.WebhookEvent) error {
	order, err := p.lookupOrder(ctx, ev)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			log.Warn().Str("payment_id", ev.PaymentID).Msg("paid event for unknown order")
			return nil
		}
		return err
	}
	return p.fulfillPaidOrder(ctx, order.ID)
}

func (p *AsaasPaymentProcessor) handlePaymentRefunded(ctx context.Context, ev *service.WebhookEvent) error {
	order, err := p.lookupOrder(ctx, ev)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil
		}
		return err
	}
	if err := order.Refund(); err != nil {
		log.Warn().Err(err).Stringer("order_id", order.ID).Msg("refund order: state transition failed")
	}
	return p.orderRepo.UpdateStatus(ctx, order.ID, entity.OrderStatusRefunded)
}

func (p *AsaasPaymentProcessor) handleSubscriptionEvent(ctx context.Context, ev *service.WebhookEvent) error {
	if ev.SubscriptionID == "" || p.orgRepo == nil {
		return nil
	}
	org, err := p.orgRepo.GetByGatewaySubscriptionID(ctx, ev.SubscriptionID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil
		}
		return err
	}
	status := org.SubscriptionStatus
	switch ev.EventType {
	case "PAYMENT_RECEIVED", "PAYMENT_CONFIRMED":
		status = entity.SubscriptionActive
	case "PAYMENT_OVERDUE":
		status = entity.SubscriptionPastDue
	case "PAYMENT_REFUNDED", "SUBSCRIPTION_DELETED":
		status = entity.SubscriptionCanceled
	case "SUBSCRIPTION_CREATED", "SUBSCRIPTION_UPDATED":
		status = entity.SubscriptionActive
	}
	return p.orgRepo.UpdateSubscription(ctx, org.ID, org.GatewayCustomerID, ev.SubscriptionID, strings.ToLower(status), org.CurrentPeriodEnd)
}

func (p *AsaasPaymentProcessor) fulfillPaidOrder(ctx context.Context, orderID uuid.UUID) error {
	order, err := p.orderRepo.GetByID(ctx, orderID)
	if err != nil {
		return fmt.Errorf("fulfillPaidOrder get order: %w", err)
	}
	if order.Status == entity.OrderStatusPaid {
		return nil
	}
	if order.Kind == entity.OrderKindResale {
		return p.fulfillResalePaidOrder(ctx, order)
	}
	if err := order.MarkPaid(); err != nil {
		return fmt.Errorf("fulfillPaidOrder mark paid: %w", err)
	}
	if err := p.orderRepo.UpdateStatus(ctx, order.ID, order.Status); err != nil {
		return fmt.Errorf("fulfillPaidOrder update order status: %w", err)
	}

	for _, resID := range order.ReservationIDs {
		res, err := p.reservationRepo.GetByID(ctx, resID)
		if err != nil {
			log.Error().Err(err).Stringer("reservation_id", resID).Msg("get reservation failed")
			continue
		}
		if err := res.Convert(); err != nil {
			log.Warn().Err(err).Stringer("reservation_id", resID).Msg("convert reservation failed, force-converting")
			res.Status = entity.ReservationStatusConverted
		}
		_ = p.reservationRepo.UpdateStatus(ctx, res.ID, res.Status)

		seat, err := p.seatRepo.GetByID(ctx, res.SeatID)
		if err != nil {
			log.Error().Err(err).Stringer("seat_id", res.SeatID).Msg("get seat failed")
			continue
		}
		if err := seat.Sell(); err != nil {
			log.Warn().Err(err).Stringer("seat_id", seat.ID).Msg("sell seat failed")
		}
		_ = p.seatRepo.UpdateStatus(ctx, seat.ID, entity.SeatStatusSold)

		ticket, err := entity.NewTicket(order.ID, seat.EventID, seat.ID, order.UserID)
		if err != nil {
			log.Error().Err(err).Msg("new ticket failed")
			continue
		}
		if err := p.ticketRepo.Create(ctx, ticket); err != nil {
			log.Error().Err(err).Msg("create ticket failed")
			continue
		}

		p.sseHub.Broadcast(seat.EventID, sse.SeatUpdateEvent{
			Type:    "seat_update",
			SeatID:  seat.ID.String(),
			Status:  entity.SeatStatusSold.String(),
			EventID: seat.EventID.String(),
		})
	}

	log.Info().Stringer("order_id", order.ID).Msg("order fulfilled successfully")
	return nil
}

func (p *AsaasPaymentProcessor) fulfillResalePaidOrder(ctx context.Context, order *entity.Order) error {
	if order.ResaleListingID == nil {
		return fmt.Errorf("fulfillResalePaidOrder: missing resale listing id")
	}
	listing, err := p.resaleListingRepo.GetByID(ctx, *order.ResaleListingID)
	if err != nil {
		return fmt.Errorf("fulfillResalePaidOrder get listing: %w", err)
	}
	ticket, err := p.ticketRepo.GetByID(ctx, listing.TicketID)
	if err != nil {
		return fmt.Errorf("fulfillResalePaidOrder get ticket: %w", err)
	}

	if listing.Status == string(entity.ResaleListingStatusSold) && ticket.HolderUserID == order.UserID {
		if order.Status != entity.OrderStatusPaid {
			o := *order
			if err := o.MarkPaid(); err != nil {
				return fmt.Errorf("fulfillResalePaidOrder mark paid: %w", err)
			}
			if err := p.orderRepo.UpdateStatus(ctx, o.ID, o.Status); err != nil {
				return fmt.Errorf("fulfillResalePaidOrder update order: %w", err)
			}
		}
		log.Info().Stringer("order_id", order.ID).Msg("resale order idempotently fulfilled")
		return nil
	}

	if listing.Status != string(entity.ResaleListingStatusActive) {
		return fmt.Errorf("fulfillResalePaidOrder: listing %s not active (status=%s)", listing.ID, listing.Status)
	}

	if err := p.resaleListingRepo.MarkSold(ctx, listing.ID); err != nil {
		return fmt.Errorf("fulfillResalePaidOrder mark listing sold: %w", err)
	}
	if err := p.ticketRepo.UpdateHolderUserID(ctx, listing.TicketID, order.UserID); err != nil {
		return fmt.Errorf("fulfillResalePaidOrder transfer holder: %w", err)
	}
	o := *order
	if err := o.MarkPaid(); err != nil {
		return fmt.Errorf("fulfillResalePaidOrder mark paid: %w", err)
	}
	if err := p.orderRepo.UpdateStatus(ctx, o.ID, o.Status); err != nil {
		return fmt.Errorf("fulfillResalePaidOrder update order: %w", err)
	}
	log.Info().Stringer("order_id", order.ID).Msg("resale order fulfilled successfully")
	return nil
}

func (p *AsaasPaymentProcessor) handlePaymentFailed(ctx context.Context, ev *service.WebhookEvent) error {
	order, err := p.lookupOrder(ctx, ev)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil
		}
		return err
	}
	if order.Status != entity.OrderStatusPending {
		return nil
	}
	if err := order.MarkFailed(); err != nil {
		return err
	}
	_ = p.orderRepo.UpdateStatus(ctx, order.ID, order.Status)

	if order.Kind == entity.OrderKindResale {
		return nil
	}
	for _, resID := range order.ReservationIDs {
		res, err := p.reservationRepo.GetByID(ctx, resID)
		if err != nil {
			continue
		}
		seat, err := p.seatRepo.GetByID(ctx, res.SeatID)
		if err != nil {
			continue
		}
		_ = res.Expire()
		_ = p.reservationRepo.UpdateStatus(ctx, res.ID, res.Status)
		_ = seat.Release()
		_ = p.seatRepo.UpdateStatus(ctx, seat.ID, entity.SeatStatusAvailable)
		_ = p.seatLocker.Unlock(ctx, seat.EventID, seat.ID)

		p.sseHub.Broadcast(seat.EventID, sse.SeatUpdateEvent{
			Type:    "seat_update",
			SeatID:  seat.ID.String(),
			Status:  entity.SeatStatusAvailable.String(),
			EventID: seat.EventID.String(),
		})
	}
	return nil
}

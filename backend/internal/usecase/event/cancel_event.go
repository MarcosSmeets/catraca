package event

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

// CancelEventUseCase cancels an event and enqueues per-order refund jobs for every
// PAID order that has tickets for it. The actual gateway refund call happens in
// EventRefundWorker — this use case only mutates DB state.
type CancelEventUseCase struct {
	eventRepo  repository.EventRepository
	orderRepo  repository.OrderRepository
	ticketRepo repository.TicketRepository
	refundRepo repository.EventCancellationRefundRepository
}

func NewCancelEventUseCase(
	eventRepo repository.EventRepository,
	orderRepo repository.OrderRepository,
	ticketRepo repository.TicketRepository,
	refundRepo repository.EventCancellationRefundRepository,
) *CancelEventUseCase {
	return &CancelEventUseCase{
		eventRepo:  eventRepo,
		orderRepo:  orderRepo,
		ticketRepo: ticketRepo,
		refundRepo: refundRepo,
	}
}

type CancelEventResult struct {
	Event           *entity.Event
	RefundsEnqueued int
	TicketsAffected int
}

func (uc *CancelEventUseCase) Execute(ctx context.Context, eventID uuid.UUID) (*CancelEventResult, error) {
	ev, err := uc.eventRepo.GetByID(ctx, eventID)
	if err != nil {
		return nil, err
	}
	alreadyCancelled := ev.Status == entity.EventStatusCancelled
	if !alreadyCancelled {
		if err := ev.Cancel(); err != nil {
			return nil, err
		}
		if err := uc.eventRepo.Update(ctx, ev); err != nil {
			return nil, fmt.Errorf("CancelEventUseCase update event: %w", err)
		}
	}

	orders, err := uc.orderRepo.ListPaidByEventID(ctx, eventID)
	if err != nil {
		return nil, fmt.Errorf("CancelEventUseCase list paid orders: %w", err)
	}

	result := &CancelEventResult{Event: ev}
	for _, o := range orders {
		tickets, err := uc.ticketRepo.ListByOrderID(ctx, o.ID)
		if err != nil {
			log.Error().Err(err).Stringer("order_id", o.ID).Msg("list tickets for order")
			continue
		}
		for _, t := range tickets {
			if t.EventID != eventID {
				continue // shared resale orders may include tickets from other events; skip those
			}
			if t.Status == entity.TicketStatusCancelled || t.Status == entity.TicketStatusUsed {
				continue
			}
			if err := t.Cancel(); err != nil {
				log.Warn().Err(err).Stringer("ticket_id", t.ID).Msg("cancel ticket")
				continue
			}
			now := time.Now()
			if err := uc.ticketRepo.UpdateStatus(ctx, t.ID, entity.TicketStatusCancelled, &now); err != nil {
				log.Error().Err(err).Stringer("ticket_id", t.ID).Msg("persist cancelled ticket")
				continue
			}
			result.TicketsAffected++
		}
		if o.GatewayPaymentID == "" {
			log.Warn().Stringer("order_id", o.ID).Msg("paid order missing gateway payment id; cannot enqueue refund")
			continue
		}
		if err := uc.refundRepo.Enqueue(ctx, eventID, o.ID); err != nil {
			log.Error().Err(err).Stringer("order_id", o.ID).Msg("enqueue refund job")
			continue
		}
		result.RefundsEnqueued++
	}

	log.Info().
		Stringer("event_id", eventID).
		Bool("already_cancelled", alreadyCancelled).
		Int("refunds_enqueued", result.RefundsEnqueued).
		Int("tickets_affected", result.TicketsAffected).
		Msg("event cancelled")

	return result, nil
}

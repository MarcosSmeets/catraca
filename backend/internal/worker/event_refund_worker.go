package worker

import (
	"context"
	"errors"
	"time"

	"github.com/rs/zerolog/log"

	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

// EventRefundWorker polls event_cancellation_refunds for PENDING jobs and
// calls the payment gateway's RefundPayment for each. Order/ticket state is
// updated by the existing PAYMENT_REFUNDED webhook handler downstream, so this
// worker is intentionally narrow: claim → call gateway → mark succeeded/failed.
type EventRefundWorker struct {
	refundRepo repository.EventCancellationRefundRepository
	orderRepo  repository.OrderRepository
	gateway    service.PaymentGateway
	interval   time.Duration
}

func NewEventRefundWorker(
	refundRepo repository.EventCancellationRefundRepository,
	orderRepo repository.OrderRepository,
	gateway service.PaymentGateway,
	interval time.Duration,
) *EventRefundWorker {
	if interval <= 0 {
		interval = 15 * time.Second
	}
	return &EventRefundWorker{
		refundRepo: refundRepo,
		orderRepo:  orderRepo,
		gateway:    gateway,
		interval:   interval,
	}
}

func (w *EventRefundWorker) Run(ctx context.Context) error {
	ticker := time.NewTicker(w.interval)
	defer ticker.Stop()
	log.Info().Dur("interval", w.interval).Msg("event refund worker started")

	for {
		select {
		case <-ctx.Done():
			log.Info().Msg("event refund worker stopped")
			return nil
		case <-ticker.C:
			w.drain(ctx)
		}
	}
}

// drain pulls jobs until the queue is empty or context cancels.
func (w *EventRefundWorker) drain(ctx context.Context) {
	for {
		if ctx.Err() != nil {
			return
		}
		job, err := w.refundRepo.ClaimNext(ctx)
		if err != nil {
			if errors.Is(err, repository.ErrNotFound) {
				return
			}
			log.Error().Err(err).Msg("claim refund job")
			return
		}

		order, err := w.orderRepo.GetByID(ctx, job.OrderID)
		if err != nil {
			_ = w.refundRepo.MarkFailed(ctx, job.ID, "order not found: "+err.Error())
			continue
		}

		if !w.gateway.IsConfigured() {
			_ = w.refundRepo.RescheduleForRetry(ctx, job.ID, "gateway not configured")
			return // no point hammering an unconfigured gateway
		}

		if err := w.gateway.RefundPayment(ctx, order.GatewayPaymentID); err != nil {
			log.Warn().Err(err).
				Stringer("order_id", order.ID).
				Stringer("event_id", job.EventID).
				Int("attempt", job.Attempts).
				Msg("refund attempt failed")
			_ = w.refundRepo.RescheduleForRetry(ctx, job.ID, err.Error())
			continue
		}

		if err := w.refundRepo.MarkSucceeded(ctx, job.ID); err != nil {
			log.Error().Err(err).Stringer("job_id", job.ID).Msg("mark refund succeeded")
		}
		log.Info().
			Stringer("order_id", order.ID).
			Stringer("event_id", job.EventID).
			Msg("refund requested successfully; awaiting webhook for status update")
	}
}

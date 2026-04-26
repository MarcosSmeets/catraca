package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type EventCancellationRefundRepository interface {
	// Enqueue inserts a PENDING refund job. Idempotent on (event_id, order_id).
	Enqueue(ctx context.Context, eventID, orderID uuid.UUID) error
	// ClaimNext atomically picks the oldest PENDING job, marks it PROCESSING and increments attempts.
	ClaimNext(ctx context.Context) (*entity.EventCancellationRefund, error)
	MarkSucceeded(ctx context.Context, id uuid.UUID) error
	MarkFailed(ctx context.Context, id uuid.UUID, errMsg string) error
	// RescheduleForRetry moves a PROCESSING job back to PENDING for another attempt.
	RescheduleForRetry(ctx context.Context, id uuid.UUID, errMsg string) error
}

package postgres

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var _ repository.EventCancellationRefundRepository = (*EventCancellationRefundRepository)(nil)

type EventCancellationRefundRepository struct {
	pool *pgxpool.Pool
}

func NewEventCancellationRefundRepository(pool *pgxpool.Pool) *EventCancellationRefundRepository {
	return &EventCancellationRefundRepository{pool: pool}
}

const (
	maxRefundAttempts = 5
)

func (r *EventCancellationRefundRepository) Enqueue(ctx context.Context, eventID, orderID uuid.UUID) error {
	_, err := r.pool.Exec(ctx, `
		INSERT INTO event_cancellation_refunds (event_id, order_id)
		VALUES ($1, $2)
		ON CONFLICT (event_id, order_id) DO NOTHING
	`, eventID, orderID)
	if err != nil {
		return fmt.Errorf("EventCancellationRefundRepository.Enqueue: %w", err)
	}
	return nil
}

func (r *EventCancellationRefundRepository) ClaimNext(ctx context.Context) (*entity.EventCancellationRefund, error) {
	row := r.pool.QueryRow(ctx, `
		WITH next_job AS (
		    SELECT id FROM event_cancellation_refunds
		    WHERE status = 'PENDING'
		    ORDER BY created_at ASC
		    FOR UPDATE SKIP LOCKED
		    LIMIT 1
		)
		UPDATE event_cancellation_refunds j
		SET status = 'PROCESSING', attempts = attempts + 1, updated_at = NOW()
		FROM next_job
		WHERE j.id = next_job.id
		RETURNING j.id, j.event_id, j.order_id, j.status, j.attempts, j.last_error, j.created_at, j.updated_at
	`)
	out := &entity.EventCancellationRefund{}
	var status string
	if err := row.Scan(&out.ID, &out.EventID, &out.OrderID, &status, &out.Attempts, &out.LastError, &out.CreatedAt, &out.UpdatedAt); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("EventCancellationRefundRepository.ClaimNext: %w", err)
	}
	out.Status = entity.EventCancellationRefundStatus(status)
	return out, nil
}

func (r *EventCancellationRefundRepository) MarkSucceeded(ctx context.Context, id uuid.UUID) error {
	_, err := r.pool.Exec(ctx, `
		UPDATE event_cancellation_refunds
		SET status = 'SUCCEEDED', last_error = '', updated_at = NOW()
		WHERE id = $1
	`, id)
	if err != nil {
		return fmt.Errorf("EventCancellationRefundRepository.MarkSucceeded: %w", err)
	}
	return nil
}

func (r *EventCancellationRefundRepository) MarkFailed(ctx context.Context, id uuid.UUID, errMsg string) error {
	_, err := r.pool.Exec(ctx, `
		UPDATE event_cancellation_refunds
		SET status = 'FAILED', last_error = $2, updated_at = NOW()
		WHERE id = $1
	`, id, errMsg)
	if err != nil {
		return fmt.Errorf("EventCancellationRefundRepository.MarkFailed: %w", err)
	}
	return nil
}

func (r *EventCancellationRefundRepository) RescheduleForRetry(ctx context.Context, id uuid.UUID, errMsg string) error {
	// If we've burned through max attempts, give up and mark FAILED for manual review.
	_, err := r.pool.Exec(ctx, `
		UPDATE event_cancellation_refunds
		SET status = CASE WHEN attempts >= $2 THEN 'FAILED' ELSE 'PENDING' END,
		    last_error = $3,
		    updated_at = NOW()
		WHERE id = $1
	`, id, maxRefundAttempts, errMsg)
	if err != nil {
		return fmt.Errorf("EventCancellationRefundRepository.RescheduleForRetry: %w", err)
	}
	return nil
}

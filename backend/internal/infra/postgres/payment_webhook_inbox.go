package postgres

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	pgdb "github.com/marcos-smeets/catraca/backend/internal/infra/postgres/db"
)

// PaymentWebhookInboxRepository stores raw payment-gateway webhook bodies for async validation.
type PaymentWebhookInboxRepository struct {
	pool    *pgxpool.Pool
	queries *pgdb.Queries
}

func NewPaymentWebhookInboxRepository(pool *pgxpool.Pool) *PaymentWebhookInboxRepository {
	return &PaymentWebhookInboxRepository{
		pool:    pool,
		queries: pgdb.New(pool),
	}
}

// InsertPending stores the raw request; the HTTP handler returns 200 immediately after this.
func (r *PaymentWebhookInboxRepository) InsertPending(ctx context.Context, rawBody []byte, signature, gateway string) (uuid.UUID, error) {
	row, err := r.queries.InsertPaymentWebhookInbox(ctx, pgdb.InsertPaymentWebhookInboxParams{
		RawBody:   rawBody,
		Signature: signature,
		Gateway:   gateway,
	})
	if err != nil {
		return uuid.Nil, fmt.Errorf("InsertPaymentWebhookInbox: %w", err)
	}
	return row.ID, nil
}

// ClaimedInboxRow is a row moved from pending → processing.
type ClaimedInboxRow struct {
	ID        uuid.UUID
	RawBody   []byte
	Signature string
	Gateway   string
}

const claimPendingPaymentSQL = `
UPDATE payment_webhook_inbox i
SET status = 'processing'
FROM (
	SELECT id FROM payment_webhook_inbox
	WHERE status = 'pending'
	ORDER BY created_at ASC
	LIMIT $1
	FOR UPDATE SKIP LOCKED
) sub
WHERE i.id = sub.id
RETURNING i.id, i.raw_body, i.signature, i.gateway
`

// ClaimPendingBatch atomically marks up to limit rows as 'processing' and returns them.
func (r *PaymentWebhookInboxRepository) ClaimPendingBatch(ctx context.Context, limit int32) ([]ClaimedInboxRow, error) {
	rows, err := r.pool.Query(ctx, claimPendingPaymentSQL, limit)
	if err != nil {
		return nil, fmt.Errorf("ClaimPendingBatch: %w", err)
	}
	defer rows.Close()

	var out []ClaimedInboxRow
	for rows.Next() {
		var row ClaimedInboxRow
		if err := rows.Scan(&row.ID, &row.RawBody, &row.Signature, &row.Gateway); err != nil {
			return nil, err
		}
		out = append(out, row)
	}
	return out, rows.Err()
}

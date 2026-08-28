package worker

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/rs/zerolog/log"

	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	"github.com/marcos-smeets/catraca/backend/internal/infra/postgres"
	pgdb "github.com/marcos-smeets/catraca/backend/internal/infra/postgres/db"
)

const (
	asaasInboxBatchSize = 8
	asaasWorkerInterval = time.Second
)

// AsaasInboxWorker drains pending Asaas webhook rows: validate, ensure idempotency,
// dispatch to the processor, and update the inbox row to its final status.
type AsaasInboxWorker struct {
	pool      *pgxpool.Pool
	inboxRepo *postgres.PaymentWebhookInboxRepository
	gateway   service.PaymentGateway
	processor *AsaasPaymentProcessor
}

func NewAsaasInboxWorker(
	pool *pgxpool.Pool,
	inboxRepo *postgres.PaymentWebhookInboxRepository,
	gateway service.PaymentGateway,
	processor *AsaasPaymentProcessor,
) *AsaasInboxWorker {
	return &AsaasInboxWorker{pool: pool, inboxRepo: inboxRepo, gateway: gateway, processor: processor}
}

func (w *AsaasInboxWorker) Run(ctx context.Context) error {
	t := time.NewTicker(asaasWorkerInterval)
	defer t.Stop()
	log.Info().Msg("asaas inbox worker started")
	for {
		select {
		case <-ctx.Done():
			log.Info().Msg("asaas inbox worker stopped")
			return nil
		case <-t.C:
			w.drain(ctx)
		}
	}
}

func (w *AsaasInboxWorker) drain(ctx context.Context) {
	rows, err := w.inboxRepo.ClaimPendingBatch(ctx, asaasInboxBatchSize)
	if err != nil {
		log.Error().Err(err).Msg("asaas inbox claim batch")
		return
	}
	for _, row := range rows {
		if err := w.processOne(ctx, row); err != nil {
			log.Error().Err(err).Stringer("inbox_id", row.ID).Msg("asaas inbox process row")
		}
	}
}

func (w *AsaasInboxWorker) processOne(ctx context.Context, row postgres.ClaimedInboxRow) error {
	ev, err := w.gateway.ParseWebhook(row.RawBody, row.Signature)
	if err != nil {
		return w.markInvalid(ctx, row.ID, err.Error())
	}

	tx, err := w.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	q := pgdb.New(w.pool).WithTx(tx)

	tag, err := tx.Exec(ctx, `
INSERT INTO payment_processed_webhook_events (gateway_event_id, inbox_id, gateway)
SELECT $1, $2, $3
WHERE NOT EXISTS (SELECT 1 FROM payment_processed_webhook_events WHERE gateway = $3 AND gateway_event_id = $1)
`, ev.ID, row.ID, row.Gateway)
	if err != nil {
		return fmt.Errorf("reserve processed slot: %w", err)
	}
	if tag.RowsAffected() == 0 {
		if err := q.UpdatePaymentWebhookInboxDuplicate(ctx, pgdb.UpdatePaymentWebhookInboxDuplicateParams{
			ID:             row.ID,
			GatewayEventID: textArg(ev.ID),
			EventType:      textArg(ev.EventType),
		}); err != nil {
			return err
		}
		return tx.Commit(ctx)
	}

	if err := w.processor.Process(ctx, ev); err != nil {
		if _, delErr := tx.Exec(ctx, `DELETE FROM payment_processed_webhook_events WHERE inbox_id = $1`, row.ID); delErr != nil {
			log.Error().Err(delErr).Stringer("inbox_id", row.ID).Msg("rollback processed marker after failure")
		}
		if err := q.UpdatePaymentWebhookInboxFailed(ctx, pgdb.UpdatePaymentWebhookInboxFailedParams{
			ID:             row.ID,
			GatewayEventID: textArg(ev.ID),
			EventType:      textArg(ev.EventType),
			ErrorMessage:   pgtype.Text{String: err.Error(), Valid: true},
		}); err != nil {
			return err
		}
		return tx.Commit(ctx)
	}

	if err := q.UpdatePaymentWebhookInboxProcessed(ctx, pgdb.UpdatePaymentWebhookInboxProcessedParams{
		ID:             row.ID,
		GatewayEventID: textArg(ev.ID),
		EventType:      textArg(ev.EventType),
	}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (w *AsaasInboxWorker) markInvalid(ctx context.Context, inboxID uuid.UUID, msg string) error {
	_, err := w.pool.Exec(ctx, `
UPDATE payment_webhook_inbox
SET status = 'invalid_signature', error_message = $2, processed_at = now()
WHERE id = $1
`, inboxID, msg)
	return err
}

func textArg(s string) pgtype.Text {
	return pgtype.Text{String: s, Valid: true}
}

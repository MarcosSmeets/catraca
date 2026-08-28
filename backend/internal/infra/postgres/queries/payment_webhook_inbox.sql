-- name: InsertPaymentWebhookInbox :one
INSERT INTO payment_webhook_inbox (raw_body, signature, status, gateway)
VALUES ($1, $2, 'pending', $3)
RETURNING id, created_at;

-- name: UpdatePaymentWebhookInboxInvalid :exec
UPDATE payment_webhook_inbox
SET status = 'invalid_signature',
    error_message = $2,
    processed_at = now()
WHERE id = $1;

-- name: UpdatePaymentWebhookInboxDuplicate :exec
UPDATE payment_webhook_inbox
SET status = 'duplicate_event',
    gateway_event_id = $2,
    event_type = $3,
    processed_at = now()
WHERE id = $1;

-- name: UpdatePaymentWebhookInboxProcessed :exec
UPDATE payment_webhook_inbox
SET status = 'processed',
    gateway_event_id = $2,
    event_type = $3,
    processed_at = now()
WHERE id = $1;

-- name: UpdatePaymentWebhookInboxFailed :exec
UPDATE payment_webhook_inbox
SET status = 'failed',
    gateway_event_id = COALESCE($2, gateway_event_id),
    event_type = COALESCE($3, event_type),
    error_message = $4,
    processed_at = now()
WHERE id = $1;

-- name: InsertPaymentProcessedWebhookEvent :exec
INSERT INTO payment_processed_webhook_events (gateway_event_id, inbox_id, gateway)
VALUES ($1, $2, $3);

-- name: ListPendingPaymentWebhookInbox :many
SELECT id, raw_body, signature, gateway, created_at
FROM payment_webhook_inbox
WHERE status = 'pending'
ORDER BY created_at ASC
LIMIT $1;

-- name: ClaimPaymentWebhookInbox :exec
UPDATE payment_webhook_inbox SET status = 'processing' WHERE id = $1 AND status = 'pending';

-- name: ExistsProcessedPaymentWebhookEvent :one
SELECT EXISTS (
  SELECT 1 FROM payment_processed_webhook_events WHERE gateway_event_id = $1 AND gateway = $2
) AS exists;

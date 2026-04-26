-- Tracks per-order refund jobs created when an event is cancelled.
-- The worker polls PENDING rows, calls the gateway refund endpoint, and updates status.
-- Idempotency: (event_id, order_id) is unique so re-cancelling the event is a no-op.

CREATE TABLE event_cancellation_refunds (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id    UUID NOT NULL REFERENCES events(id),
    order_id    UUID NOT NULL REFERENCES orders(id),
    status      VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                CHECK (status IN ('PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED')),
    attempts    INTEGER NOT NULL DEFAULT 0,
    last_error  TEXT NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_event_cancellation_refunds_event_order
    ON event_cancellation_refunds(event_id, order_id);

CREATE INDEX idx_event_cancellation_refunds_status_created
    ON event_cancellation_refunds(status, created_at)
    WHERE status IN ('PENDING', 'PROCESSING');

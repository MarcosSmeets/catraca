-- Rename Stripe-specific columns/tables to gateway-neutral names ahead of Asaas migration.

ALTER TABLE orders RENAME COLUMN stripe_payment_id TO gateway_payment_id;
ALTER TABLE orders ADD COLUMN gateway TEXT NOT NULL DEFAULT 'asaas';

ALTER TABLE organizations RENAME COLUMN stripe_customer_id TO gateway_customer_id;
ALTER TABLE organizations RENAME COLUMN stripe_subscription_id TO gateway_subscription_id;

ALTER TABLE users RENAME COLUMN stripe_connect_account_id TO gateway_subaccount_id;
ALTER TABLE users RENAME COLUMN stripe_connect_charges_enabled TO gateway_subaccount_enabled;

ALTER TABLE stripe_webhook_inbox RENAME TO payment_webhook_inbox;
ALTER TABLE payment_webhook_inbox RENAME COLUMN stripe_signature TO signature;
ALTER TABLE payment_webhook_inbox RENAME COLUMN stripe_event_id TO gateway_event_id;
ALTER TABLE payment_webhook_inbox ADD COLUMN gateway TEXT NOT NULL DEFAULT 'asaas';

ALTER INDEX idx_stripe_webhook_inbox_pending RENAME TO idx_payment_webhook_inbox_pending;
ALTER INDEX idx_stripe_webhook_inbox_status RENAME TO idx_payment_webhook_inbox_status;

ALTER TABLE stripe_processed_webhook_events RENAME TO payment_processed_webhook_events;
ALTER TABLE payment_processed_webhook_events RENAME COLUMN stripe_event_id TO gateway_event_id;
ALTER TABLE payment_processed_webhook_events ADD COLUMN gateway TEXT NOT NULL DEFAULT 'asaas';

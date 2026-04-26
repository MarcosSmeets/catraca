ALTER TABLE payment_processed_webhook_events DROP COLUMN gateway;
ALTER TABLE payment_processed_webhook_events RENAME COLUMN gateway_event_id TO stripe_event_id;
ALTER TABLE payment_processed_webhook_events RENAME TO stripe_processed_webhook_events;

ALTER INDEX idx_payment_webhook_inbox_status RENAME TO idx_stripe_webhook_inbox_status;
ALTER INDEX idx_payment_webhook_inbox_pending RENAME TO idx_stripe_webhook_inbox_pending;

ALTER TABLE payment_webhook_inbox DROP COLUMN gateway;
ALTER TABLE payment_webhook_inbox RENAME COLUMN gateway_event_id TO stripe_event_id;
ALTER TABLE payment_webhook_inbox RENAME COLUMN signature TO stripe_signature;
ALTER TABLE payment_webhook_inbox RENAME TO stripe_webhook_inbox;

ALTER TABLE users RENAME COLUMN gateway_subaccount_enabled TO stripe_connect_charges_enabled;
ALTER TABLE users RENAME COLUMN gateway_subaccount_id TO stripe_connect_account_id;

ALTER TABLE organizations RENAME COLUMN gateway_subscription_id TO stripe_subscription_id;
ALTER TABLE organizations RENAME COLUMN gateway_customer_id TO stripe_customer_id;

ALTER TABLE orders DROP COLUMN gateway;
ALTER TABLE orders RENAME COLUMN gateway_payment_id TO stripe_payment_id;

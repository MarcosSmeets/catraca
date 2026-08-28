ALTER TABLE payment_processed_webhook_events DROP CONSTRAINT payment_processed_webhook_events_pkey;
ALTER TABLE payment_processed_webhook_events ADD PRIMARY KEY (gateway_event_id);
DROP TABLE payout_transfers;
DROP TABLE event_settlements;
DROP TABLE ledger_entries;
DROP TABLE ledger_transactions;
DROP TABLE payment_attempts;
DROP TABLE organization_payment_accounts;

ALTER TABLE users ADD COLUMN asaas_customer_id TEXT;

ALTER TABLE user_payment_methods ADD COLUMN asaas_customer_id TEXT;
ALTER TABLE user_payment_methods ADD COLUMN asaas_credit_card_token TEXT;

CREATE INDEX idx_users_asaas_customer_id ON users (asaas_customer_id) WHERE asaas_customer_id IS NOT NULL;

DROP INDEX IF EXISTS idx_users_asaas_customer_id;
ALTER TABLE user_payment_methods DROP COLUMN asaas_credit_card_token;
ALTER TABLE user_payment_methods DROP COLUMN asaas_customer_id;
ALTER TABLE users DROP COLUMN asaas_customer_id;

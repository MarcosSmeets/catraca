ALTER TABLE orders
    DROP CONSTRAINT IF EXISTS orders_buyer_country_code_format,
    DROP COLUMN IF EXISTS buyer_document_type,
    DROP COLUMN IF EXISTS buyer_country_code;

ALTER TABLE users
    DROP CONSTRAINT IF EXISTS users_country_code_format,
    DROP COLUMN IF EXISTS country_code;

UPDATE users SET cpf_hash = id::text WHERE cpf_hash IS NULL;
ALTER TABLE users ALTER COLUMN cpf_hash SET NOT NULL;

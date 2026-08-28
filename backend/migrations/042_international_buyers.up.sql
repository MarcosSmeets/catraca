ALTER TABLE users
    ALTER COLUMN cpf_hash DROP NOT NULL,
    ADD COLUMN country_code CHAR(2) NOT NULL DEFAULT 'BR';

ALTER TABLE users
    ADD CONSTRAINT users_country_code_format CHECK (country_code ~ '^[A-Z]{2}$');

ALTER TABLE orders
    ADD COLUMN buyer_country_code CHAR(2) NOT NULL DEFAULT 'BR',
    ADD COLUMN buyer_document_type VARCHAR(32) NOT NULL DEFAULT 'CPF';

ALTER TABLE orders
    ADD CONSTRAINT orders_buyer_country_code_format CHECK (buyer_country_code ~ '^[A-Z]{2}$');


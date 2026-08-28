ALTER TABLE organizations
    ADD COLUMN country_code CHAR(2) NOT NULL DEFAULT 'BR',
    ADD COLUMN timezone VARCHAR(64) NOT NULL DEFAULT 'America/Sao_Paulo',
    ADD COLUMN default_currency CHAR(3) NOT NULL DEFAULT 'BRL';

ALTER TABLE venues
    ADD COLUMN country_code CHAR(2) NOT NULL DEFAULT 'BR',
    ADD COLUMN administrative_area VARCHAR(100) NOT NULL DEFAULT 'SP',
    ADD COLUMN address TEXT NOT NULL DEFAULT '',
    ADD COLUMN postal_code VARCHAR(32) NOT NULL DEFAULT '',
    ADD COLUMN timezone VARCHAR(64) NOT NULL DEFAULT 'America/Sao_Paulo';

UPDATE venues SET administrative_area = state WHERE state <> '';

ALTER TABLE events
    ADD COLUMN ends_at TIMESTAMPTZ,
    ADD COLUMN timezone VARCHAR(64) NOT NULL DEFAULT 'America/Sao_Paulo',
    ADD COLUMN country_code CHAR(2) NOT NULL DEFAULT 'BR',
    ADD COLUMN currency CHAR(3) NOT NULL DEFAULT 'BRL';

ALTER TABLE organizations
    ADD CONSTRAINT organizations_country_code_format CHECK (country_code ~ '^[A-Z]{2}$'),
    ADD CONSTRAINT organizations_currency_format CHECK (default_currency ~ '^[A-Z]{3}$');
ALTER TABLE venues ADD CONSTRAINT venues_country_code_format CHECK (country_code ~ '^[A-Z]{2}$');
ALTER TABLE events
    ADD CONSTRAINT events_country_code_format CHECK (country_code ~ '^[A-Z]{2}$'),
    ADD CONSTRAINT events_currency_format CHECK (currency ~ '^[A-Z]{3}$'),
    ADD CONSTRAINT events_time_range CHECK (ends_at IS NULL OR ends_at > starts_at);

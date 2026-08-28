CREATE TABLE currencies (
    code CHAR(3) PRIMARY KEY CHECK (code ~ '^[A-Z]{3}$'),
    name VARCHAR(100) NOT NULL,
    minor_unit SMALLINT NOT NULL CHECK (minor_unit IN (0, 2, 3))
);

CREATE TABLE countries (
    code CHAR(2) PRIMARY KEY CHECK (code ~ '^[A-Z]{2}$'),
    name VARCHAR(100) NOT NULL,
    default_currency CHAR(3) NOT NULL REFERENCES currencies(code),
    default_locale VARCHAR(20) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE markets (
    country_code CHAR(2) PRIMARY KEY REFERENCES countries(code),
    active_revision_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE market_revisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    country_code CHAR(2) NOT NULL REFERENCES markets(country_code),
    version INTEGER NOT NULL CHECK (version > 0),
    status VARCHAR(16) NOT NULL CHECK (status IN ('draft', 'active', 'retired')),
    config JSONB NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    activated_at TIMESTAMPTZ,
    UNIQUE (country_code, version)
);

ALTER TABLE markets ADD CONSTRAINT markets_active_revision_fk
    FOREIGN KEY (active_revision_id) REFERENCES market_revisions(id);

CREATE TABLE market_payment_routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    revision_id UUID NOT NULL REFERENCES market_revisions(id) ON DELETE CASCADE,
    operation VARCHAR(16) NOT NULL CHECK (operation IN ('charge', 'payout')),
    currency CHAR(3) NOT NULL REFERENCES currencies(code),
    provider VARCHAR(32) NOT NULL,
    method VARCHAR(32) NOT NULL,
    priority SMALLINT NOT NULL DEFAULT 100,
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    provider_ready BOOLEAN NOT NULL DEFAULT FALSE,
    buyer_country_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
    UNIQUE (revision_id, operation, currency, provider, method)
);

CREATE TABLE market_revision_audit (
    id BIGSERIAL PRIMARY KEY,
    country_code CHAR(2) NOT NULL,
    revision_id UUID NOT NULL REFERENCES market_revisions(id),
    action VARCHAR(24) NOT NULL,
    actor_user_id UUID REFERENCES users(id),
    reason TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_market_revisions_country_created ON market_revisions(country_code, created_at DESC);
CREATE INDEX idx_market_routes_revision ON market_payment_routes(revision_id, operation, enabled);

INSERT INTO currencies(code, name, minor_unit) VALUES
    ('BRL', 'Brazilian Real', 2), ('ZAR', 'South African Rand', 2),
    ('USD', 'US Dollar', 2), ('EUR', 'Euro', 2), ('GBP', 'Pound Sterling', 2),
    ('JPY', 'Japanese Yen', 0), ('KWD', 'Kuwaiti Dinar', 3)
ON CONFLICT DO NOTHING;

INSERT INTO countries(code, name, default_currency, default_locale) VALUES
    ('BR', 'Brazil', 'BRL', 'pt-BR'), ('ZA', 'South Africa', 'ZAR', 'en')
ON CONFLICT DO NOTHING;

INSERT INTO markets(country_code) VALUES ('BR'), ('ZA') ON CONFLICT DO NOTHING;

WITH inserted AS (
    INSERT INTO market_revisions(country_code, version, status, config, reason)
    VALUES
      ('BR', 1, 'active', '{"defaultCurrency":"BRL","currencies":["BRL"],"defaultLocale":"pt-BR","locales":["pt-BR","en"],"timeZones":["America/Sao_Paulo","America/Manaus","America/Recife"],"address":{"postalCodeRequired":true,"administrativeAreaRequired":true},"documents":{"checkout":["cpf"],"payout":["cpf","cnpj"]},"capabilities":{"catalogEnabled":true,"checkoutEnabled":true,"paymentsEnabled":true,"payoutsEnabled":false,"resaleEnabled":true}}', 'initial Brazil market'),
      ('ZA', 1, 'active', '{"defaultCurrency":"ZAR","currencies":["ZAR"],"defaultLocale":"en","locales":["en"],"timeZones":["Africa/Johannesburg"],"address":{"postalCodeRequired":true,"administrativeAreaRequired":true},"documents":{"checkout":[],"payout":[]},"capabilities":{"catalogEnabled":true,"checkoutEnabled":false,"paymentsEnabled":false,"payoutsEnabled":false,"resaleEnabled":false}}', 'initial South Africa catalog')
    ON CONFLICT DO NOTHING RETURNING id, country_code
)
UPDATE markets m SET active_revision_id = i.id FROM inserted i WHERE m.country_code = i.country_code;

INSERT INTO market_payment_routes(revision_id, operation, currency, provider, method, priority, enabled, provider_ready, buyer_country_codes)
SELECT id, 'charge', 'BRL', 'asaas', method, priority, TRUE, TRUE, '[]'::jsonb
FROM market_revisions CROSS JOIN (VALUES ('card', 10), ('pix', 20)) AS methods(method, priority)
WHERE country_code = 'BR' AND version = 1
ON CONFLICT DO NOTHING;

CREATE TRIGGER set_updated_at_markets BEFORE UPDATE ON markets FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

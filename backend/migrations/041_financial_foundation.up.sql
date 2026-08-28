CREATE TABLE organization_payment_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    provider VARCHAR(32) NOT NULL CHECK (provider IN ('asaas', 'stripe')),
    country_code CHAR(2) NOT NULL,
    currency CHAR(3) NOT NULL,
    provider_account_id VARCHAR(255) NOT NULL DEFAULT '',
    status VARCHAR(24) NOT NULL DEFAULT 'unavailable' CHECK (status IN ('unavailable', 'pending', 'active', 'restricted', 'disabled')),
    charges_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    payouts_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    details_submitted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, provider, currency),
    CHECK (country_code ~ '^[A-Z]{2}$'),
    CHECK (currency ~ '^[A-Z]{3}$')
);

CREATE TABLE payment_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    order_id UUID REFERENCES orders(id),
    provider VARCHAR(32) NOT NULL CHECK (provider IN ('asaas', 'stripe')),
    provider_payment_id VARCHAR(255) NOT NULL DEFAULT '',
    idempotency_key VARCHAR(255) NOT NULL,
    amount_cents BIGINT NOT NULL CHECK (amount_cents >= 0),
    currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
    status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'requires_action', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded')),
    failure_code VARCHAR(100) NOT NULL DEFAULT '',
    failure_message TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (provider, idempotency_key)
);
CREATE INDEX idx_payment_attempts_org_created ON payment_attempts (organization_id, created_at DESC);
CREATE UNIQUE INDEX idx_payment_attempts_provider_payment ON payment_attempts (provider, provider_payment_id) WHERE provider_payment_id <> '';

CREATE TABLE ledger_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    event_id UUID REFERENCES events(id),
    payment_attempt_id UUID REFERENCES payment_attempts(id),
    transaction_type VARCHAR(40) NOT NULL,
    reference_type VARCHAR(40) NOT NULL DEFAULT '',
    reference_id UUID,
    description TEXT NOT NULL DEFAULT '',
    currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_ledger_transactions_org_occurred ON ledger_transactions (organization_id, occurred_at DESC, id DESC);

CREATE TABLE ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES ledger_transactions(id) ON DELETE RESTRICT,
    account VARCHAR(64) NOT NULL,
    direction VARCHAR(6) NOT NULL CHECK (direction IN ('debit', 'credit')),
    amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_ledger_entries_transaction ON ledger_entries (transaction_id);

CREATE TABLE event_settlements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    event_id UUID NOT NULL REFERENCES events(id),
    currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
    gross_cents BIGINT NOT NULL DEFAULT 0 CHECK (gross_cents >= 0),
    fees_cents BIGINT NOT NULL DEFAULT 0 CHECK (fees_cents >= 0),
    refunds_cents BIGINT NOT NULL DEFAULT 0 CHECK (refunds_cents >= 0),
    net_cents BIGINT NOT NULL DEFAULT 0,
    status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'processing', 'paid', 'failed', 'cancelled')),
    available_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (event_id, currency)
);
CREATE INDEX idx_event_settlements_org_created ON event_settlements (organization_id, created_at DESC);

CREATE TABLE payout_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    settlement_id UUID NOT NULL REFERENCES event_settlements(id),
    payment_account_id UUID NOT NULL REFERENCES organization_payment_accounts(id),
    provider VARCHAR(32) NOT NULL CHECK (provider IN ('asaas', 'stripe')),
    provider_transfer_id VARCHAR(255) NOT NULL DEFAULT '',
    amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
    currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
    status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'paid', 'failed', 'cancelled', 'reversed')),
    failure_code VARCHAR(100) NOT NULL DEFAULT '',
    failure_message TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_payout_transfers_org_created ON payout_transfers (organization_id, created_at DESC);
CREATE UNIQUE INDEX idx_payout_transfers_provider_id ON payout_transfers (provider, provider_transfer_id) WHERE provider_transfer_id <> '';

ALTER TABLE payment_processed_webhook_events DROP CONSTRAINT stripe_processed_webhook_events_pkey;
ALTER TABLE payment_processed_webhook_events ADD PRIMARY KEY (gateway, gateway_event_id);

CREATE TRIGGER set_updated_at_organization_payment_accounts BEFORE UPDATE ON organization_payment_accounts FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE TRIGGER set_updated_at_payment_attempts BEFORE UPDATE ON payment_attempts FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE TRIGGER set_updated_at_event_settlements BEFORE UPDATE ON event_settlements FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE TRIGGER set_updated_at_payout_transfers BEFORE UPDATE ON payout_transfers FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

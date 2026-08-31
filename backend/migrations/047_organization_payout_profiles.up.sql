-- Fiscal identity of the entity that will receive money, collected (optionally)
-- when an organization signs itself up.
--
-- The document itself is never stored: only an HMAC-SHA256 and the last four
-- characters, which is all a person needs to recognise which document they
-- typed. Bank account and PIX key are deliberately absent — those arrive with
-- the Asaas/Stripe connected-account onboarding and belong in
-- organization_payment_accounts, which is keyed per (provider, currency).
CREATE TABLE organization_payout_profiles (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id     UUID NOT NULL UNIQUE REFERENCES organizations(id),
    legal_name          VARCHAR(255) NOT NULL DEFAULT '',
    document_type       VARCHAR(16)  NOT NULL DEFAULT '',
    document_hash       VARCHAR(64)  NOT NULL DEFAULT '',
    document_last4      VARCHAR(4)   NOT NULL DEFAULT '',
    payout_country_code CHAR(2)      NOT NULL,
    payout_currency     CHAR(3)      NOT NULL,
    status              VARCHAR(16)  NOT NULL DEFAULT 'pending',
    completed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT organization_payout_profiles_document_type_allowed
        CHECK (document_type IN ('', 'cnpj', 'cpf', 'vat')),
    CONSTRAINT organization_payout_profiles_status_allowed
        CHECK (status IN ('pending', 'complete', 'rejected')),
    CONSTRAINT organization_payout_profiles_country_format
        CHECK (payout_country_code ~ '^[A-Z]{2}$'),
    CONSTRAINT organization_payout_profiles_currency_format
        CHECK (payout_currency ~ '^[A-Z]{3}$'),
    CONSTRAINT organization_payout_profiles_hash_format
        CHECK (document_hash ~ '^([0-9a-f]{64})?$'),
    -- A profile may only claim to be complete when every fiscal field is filled.
    -- The Go entity decides completeness; this is the backstop that keeps a bad
    -- write from unlocking paid publishing.
    CONSTRAINT organization_payout_profiles_complete_requires_identity
        CHECK (
            status <> 'complete'
            OR (legal_name <> '' AND document_type <> ''
                AND document_hash <> '' AND document_last4 <> '')
        ),
    CONSTRAINT organization_payout_profiles_completed_at_matches_status
        CHECK ((status = 'complete') = (completed_at IS NOT NULL))
);

-- Fraud review: find every organization claiming the same fiscal document.
-- Deliberately NOT unique — one legal entity may legitimately run several
-- organizations (a club and its academy, a promoter and its events arm).
CREATE INDEX idx_organization_payout_profiles_document_hash
    ON organization_payout_profiles (document_hash)
    WHERE document_hash <> '';

CREATE TRIGGER set_updated_at_organization_payout_profiles
    BEFORE UPDATE ON organization_payout_profiles
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- Every existing organization gets a pending profile, so the publish gate and
-- the admin banner read exactly one row per tenant with no NULL branch.
INSERT INTO organization_payout_profiles
    (organization_id, payout_country_code, payout_currency)
SELECT o.id, o.country_code, o.default_currency
FROM organizations o
WHERE o.deleted_at IS NULL
ON CONFLICT (organization_id) DO NOTHING;

-- Forward link for the provider onboarding that lands later: a connected
-- account is opened from an already-completed fiscal identity.
ALTER TABLE organization_payment_accounts
    ADD COLUMN payout_profile_id UUID REFERENCES organization_payout_profiles(id);

CREATE TABLE organizer_leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    organization VARCHAR(160) NOT NULL,
    phone VARCHAR(32) NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    status VARCHAR(16) NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'contacted', 'qualified', 'won', 'lost')),
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_organizer_leads_status_created_at
    ON organizer_leads (status, created_at DESC);
CREATE INDEX idx_organizer_leads_created_at
    ON organizer_leads (created_at DESC);

CREATE TRIGGER set_updated_at_organizer_leads
    BEFORE UPDATE ON organizer_leads
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

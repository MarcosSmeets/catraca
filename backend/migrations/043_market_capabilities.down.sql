DROP TRIGGER IF EXISTS set_updated_at_markets ON markets;
DROP TABLE IF EXISTS market_revision_audit;
DROP TABLE IF EXISTS market_payment_routes;
ALTER TABLE markets DROP CONSTRAINT IF EXISTS markets_active_revision_fk;
DROP TABLE IF EXISTS market_revisions;
DROP TABLE IF EXISTS markets;
DROP TABLE IF EXISTS countries;
DROP TABLE IF EXISTS currencies;

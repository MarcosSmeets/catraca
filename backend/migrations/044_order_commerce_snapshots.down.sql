DROP INDEX IF EXISTS idx_orders_organization_currency;
DROP INDEX IF EXISTS idx_orders_event_id;

ALTER TABLE orders
    DROP CONSTRAINT IF EXISTS orders_currency_minor_unit_supported,
    DROP CONSTRAINT IF EXISTS orders_currency_format,
    DROP CONSTRAINT IF EXISTS orders_market_country_code_format,
    DROP COLUMN IF EXISTS total_minor,
    DROP COLUMN IF EXISTS market_revision_id,
    DROP COLUMN IF EXISTS currency_minor_unit,
    DROP COLUMN IF EXISTS currency,
    DROP COLUMN IF EXISTS market_country_code,
    DROP COLUMN IF EXISTS organization_id,
    DROP COLUMN IF EXISTS event_id;


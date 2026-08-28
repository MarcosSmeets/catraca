ALTER TABLE events DROP CONSTRAINT IF EXISTS events_time_range;
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_currency_format;
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_country_code_format;
ALTER TABLE events DROP COLUMN IF EXISTS currency, DROP COLUMN IF EXISTS country_code, DROP COLUMN IF EXISTS timezone, DROP COLUMN IF EXISTS ends_at;
ALTER TABLE venues DROP CONSTRAINT IF EXISTS venues_country_code_format;
ALTER TABLE venues DROP COLUMN IF EXISTS timezone, DROP COLUMN IF EXISTS postal_code, DROP COLUMN IF EXISTS address, DROP COLUMN IF EXISTS administrative_area, DROP COLUMN IF EXISTS country_code;
ALTER TABLE organizations DROP CONSTRAINT IF EXISTS organizations_currency_format;
ALTER TABLE organizations DROP CONSTRAINT IF EXISTS organizations_country_code_format;
ALTER TABLE organizations DROP COLUMN IF EXISTS default_currency, DROP COLUMN IF EXISTS timezone, DROP COLUMN IF EXISTS country_code;

ALTER TABLE seats DROP CONSTRAINT IF EXISTS seats_price_cents_check;
ALTER TABLE seats ADD CONSTRAINT seats_price_cents_check CHECK (price_cents > 0);

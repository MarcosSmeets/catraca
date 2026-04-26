-- Demo events ship with PriceCents = 0 so visitors can complete the full
-- reserve→checkout→ticket flow at no cost. The original CHECK (price_cents > 0)
-- blocked those inserts; relax it to >= 0.
ALTER TABLE seats DROP CONSTRAINT IF EXISTS seats_price_cents_check;
ALTER TABLE seats ADD CONSTRAINT seats_price_cents_check CHECK (price_cents >= 0);

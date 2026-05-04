-- Demo events ship with zero-priced seats (see 035_seats_allow_zero_price);
-- the resulting orders carry total_cents = 0, which the original
-- CHECK (total_cents > 0) blocked. Relax to >= 0 so free test orders can
-- be persisted in PENDING state. Fulfillment is still gated on an explicit
-- user confirmation via POST /orders/{id}/confirm-free.
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_total_cents_check;
ALTER TABLE orders ADD CONSTRAINT orders_total_cents_check CHECK (total_cents >= 0);

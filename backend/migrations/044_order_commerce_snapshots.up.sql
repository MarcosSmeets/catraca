ALTER TABLE orders
    ADD COLUMN event_id UUID REFERENCES events(id),
    ADD COLUMN organization_id UUID REFERENCES organizations(id),
    ADD COLUMN market_country_code CHAR(2) REFERENCES countries(code),
    ADD COLUMN currency CHAR(3) REFERENCES currencies(code),
    ADD COLUMN currency_minor_unit SMALLINT,
    ADD COLUMN market_revision_id UUID REFERENCES market_revisions(id),
    ADD COLUMN total_minor BIGINT GENERATED ALWAYS AS (total_cents) STORED;

ALTER TABLE orders
    ADD CONSTRAINT orders_market_country_code_format
        CHECK (market_country_code IS NULL OR market_country_code ~ '^[A-Z]{2}$'),
    ADD CONSTRAINT orders_currency_format
        CHECK (currency IS NULL OR currency ~ '^[A-Z]{3}$'),
    ADD CONSTRAINT orders_currency_minor_unit_supported
        CHECK (currency_minor_unit IS NULL OR currency_minor_unit IN (0, 2, 3));

-- Primary orders can be backfilled through their reservations. If old data is
-- inconsistent, leave the snapshot NULL instead of inventing a market.
WITH primary_context AS (
    SELECT orr.order_id,
           MIN(s.event_id::text)::uuid AS event_id,
           COUNT(DISTINCT s.event_id) AS event_count
    FROM order_reservations orr
    JOIN reservations r ON r.id = orr.reservation_id
    JOIN seats s ON s.id = r.seat_id
    GROUP BY orr.order_id
), resolved AS (
    SELECT pc.order_id, e.id AS event_id, v.organization_id,
           e.country_code, e.currency
    FROM primary_context pc
    JOIN events e ON e.id = pc.event_id
    JOIN venues v ON v.id = e.venue_id
    WHERE pc.event_count = 1
)
UPDATE orders o
SET event_id = r.event_id,
    organization_id = r.organization_id,
    market_country_code = r.country_code,
    currency = r.currency,
    currency_minor_unit = 2
FROM resolved r
WHERE o.id = r.order_id;

-- Resale orders inherit the immutable commercial context of the ticket event.
UPDATE orders o
SET event_id = t.event_id,
    organization_id = v.organization_id,
    market_country_code = e.country_code,
    currency = e.currency,
    currency_minor_unit = 2
FROM ticket_resale_listings l
JOIN tickets t ON t.id = l.ticket_id
JOIN events e ON e.id = t.event_id
JOIN venues v ON v.id = e.venue_id
WHERE o.resale_listing_id = l.id
  AND o.event_id IS NULL;

CREATE INDEX idx_orders_event_id ON orders(event_id);
CREATE INDEX idx_orders_organization_currency ON orders(organization_id, currency);

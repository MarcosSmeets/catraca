-- name: CreateEvent :one
INSERT INTO events (id, title, sport, league, venue_id, starts_at, ends_at, timezone, country_code, currency, status, service_fee_percent, home_team, away_team, image_url, vibe_chips, event_format, seating_mode)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
RETURNING *;

-- name: GetEventByID :one
SELECT
    e.*,
    v.id AS venue_id_2, v.name AS venue_name, v.city AS venue_city, v.state AS venue_state, v.capacity AS venue_capacity,
    v.organization_id AS venue_organization_id,
    COALESCE((SELECT MIN(s.price_cents) FROM seats s WHERE s.event_id = e.id AND s.status = 'AVAILABLE'), 0) AS min_price_cents,
    COALESCE((SELECT MAX(s.price_cents) FROM seats s WHERE s.event_id = e.id AND s.status = 'AVAILABLE'), 0) AS max_price_cents
FROM events e
JOIN venues v ON v.id = e.venue_id
WHERE e.id = $1 AND e.deleted_at IS NULL;

-- name: ListEvents :many
SELECT
    e.*,
    v.id AS venue_id_2, v.name AS venue_name, v.city AS venue_city, v.state AS venue_state, v.capacity AS venue_capacity,
    COALESCE((SELECT MIN(s.price_cents) FROM seats s WHERE s.event_id = e.id AND s.status = 'AVAILABLE'), 0) AS min_price_cents,
    COALESCE((SELECT MAX(s.price_cents) FROM seats s WHERE s.event_id = e.id AND s.status = 'AVAILABLE'), 0) AS max_price_cents
FROM events e
JOIN venues v ON v.id = e.venue_id
WHERE e.deleted_at IS NULL
    AND (sqlc.narg('sport')::VARCHAR IS NULL OR e.sport = sqlc.narg('sport'))
    AND (sqlc.narg('league')::VARCHAR IS NULL OR e.league = sqlc.narg('league'))
    AND (sqlc.narg('city')::VARCHAR IS NULL OR v.city = sqlc.narg('city'))
    AND (sqlc.narg('date')::DATE IS NULL OR (e.starts_at AT TIME ZONE e.timezone)::DATE = sqlc.narg('date')::DATE)
ORDER BY e.starts_at ASC
LIMIT sqlc.arg('query_limit') OFFSET sqlc.arg('query_offset');

-- name: UpdateEvent :exec
UPDATE events
SET title = $2, sport = $3, league = $4, venue_id = $5, starts_at = $6, ends_at = $7, timezone = $8, country_code = $9, currency = $10, status = $11, service_fee_percent = $12, home_team = $13, away_team = $14, image_url = $15, vibe_chips = $16, event_format = $17, seating_mode = $18
WHERE id = $1 AND deleted_at IS NULL;

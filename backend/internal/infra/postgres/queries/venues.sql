-- name: CreateVenue :one
INSERT INTO venues (id, name, city, state, capacity, organization_id, country_code, administrative_area, address, postal_code, timezone)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
RETURNING *;

-- name: GetVenueByID :one
SELECT * FROM venues WHERE id = $1 AND deleted_at IS NULL;

-- name: ListVenues :many
SELECT * FROM venues WHERE deleted_at IS NULL ORDER BY name;

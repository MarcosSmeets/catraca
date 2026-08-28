-- name: CreateOrganization :one
INSERT INTO organizations (id, name, slug, subscription_status, country_code, timezone, default_currency)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING *;

-- name: GetOrganizationBySlug :one
SELECT * FROM organizations WHERE slug = $1 AND deleted_at IS NULL;

-- name: GetOrganizationByID :one
SELECT * FROM organizations WHERE id = $1 AND deleted_at IS NULL;

-- name: ListOrganizations :many
SELECT * FROM organizations
WHERE deleted_at IS NULL
ORDER BY name ASC
LIMIT $1 OFFSET $2;

-- name: CountOrganizations :one
SELECT COUNT(*) FROM organizations WHERE deleted_at IS NULL;

-- name: UpdateOrganization :exec
UPDATE organizations
SET name = $2, slug = $3, country_code = $4, timezone = $5, default_currency = $6, updated_at = NOW()
WHERE id = $1 AND deleted_at IS NULL;

-- name: UpdateOrganizationSubscription :exec
UPDATE organizations
SET
    gateway_customer_id     = $2,
    gateway_subscription_id = $3,
    subscription_status     = $4,
    current_period_end      = $5,
    updated_at              = NOW()
WHERE id = $1 AND deleted_at IS NULL;

-- name: GetOrganizationByGatewaySubscriptionID :one
SELECT * FROM organizations
WHERE gateway_subscription_id = $1 AND deleted_at IS NULL
LIMIT 1;

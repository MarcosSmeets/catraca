-- name: CreateUser :one
INSERT INTO users (id, name, email, password_hash, cpf_hash, phone, role, organization_id, country_code)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
RETURNING *;

-- name: GetUserByID :one
SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL;

-- name: GetUserByEmail :one
SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL;

-- name: ExistsByCPFHash :one
SELECT EXISTS(SELECT 1 FROM users WHERE cpf_hash = $1 AND cpf_hash IS NOT NULL AND deleted_at IS NULL);

-- name: UpdateUser :exec
UPDATE users
SET name = $2, email = $3, phone = $4
WHERE id = $1 AND deleted_at IS NULL;

-- name: UpdateUserPassword :exec
UPDATE users
SET password_hash = $2
WHERE id = $1 AND deleted_at IS NULL;

-- name: SetUserOrganizationAndRole :exec
UPDATE users
SET organization_id = $2, role = $3, updated_at = NOW()
WHERE id = $1 AND deleted_at IS NULL;

-- name: UpdateUserSubaccount :exec
UPDATE users
SET gateway_subaccount_id = $2,
    gateway_subaccount_enabled = $3,
    updated_at = NOW()
WHERE id = $1 AND deleted_at IS NULL;

-- name: UpdateUserAsaasCustomerID :exec
UPDATE users
SET asaas_customer_id = $2,
    updated_at = NOW()
WHERE id = $1 AND deleted_at IS NULL;

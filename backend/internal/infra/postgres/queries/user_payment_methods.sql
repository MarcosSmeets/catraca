-- name: ListUserPaymentMethods :many
SELECT * FROM user_payment_methods
WHERE user_id = $1
ORDER BY is_primary DESC, created_at DESC;

-- name: GetUserPaymentMethod :one
SELECT * FROM user_payment_methods
WHERE id = $1 AND user_id = $2;

-- name: GetPrimaryUserPaymentMethod :one
SELECT * FROM user_payment_methods
WHERE user_id = $1 AND is_primary
LIMIT 1;

-- name: CreateUserPaymentMethod :one
INSERT INTO user_payment_methods (id, user_id, brand, last4, exp_month, exp_year, is_primary, asaas_customer_id, asaas_credit_card_token)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
RETURNING *;

-- name: DeleteUserPaymentMethod :exec
DELETE FROM user_payment_methods
WHERE id = $1 AND user_id = $2;

-- name: ClearPrimaryUserPaymentMethod :exec
UPDATE user_payment_methods
SET is_primary = FALSE
WHERE user_id = $1 AND is_primary;

-- name: SetPrimaryUserPaymentMethod :exec
UPDATE user_payment_methods
SET is_primary = TRUE
WHERE id = $1 AND user_id = $2;

-- name: CountUserPaymentMethods :one
SELECT COUNT(*)::INT FROM user_payment_methods WHERE user_id = $1;

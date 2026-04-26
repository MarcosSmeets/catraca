CREATE TABLE user_payment_methods (
    id           UUID PRIMARY KEY,
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    brand        TEXT NOT NULL,
    last4        TEXT NOT NULL CHECK (length(last4) = 4),
    exp_month    SMALLINT NOT NULL CHECK (exp_month BETWEEN 1 AND 12),
    exp_year     SMALLINT NOT NULL CHECK (exp_year BETWEEN 2024 AND 2100),
    is_primary   BOOLEAN NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_payment_methods_user_id ON user_payment_methods (user_id);

-- Only one primary payment method per user.
CREATE UNIQUE INDEX uq_user_payment_methods_primary
    ON user_payment_methods (user_id)
    WHERE is_primary;

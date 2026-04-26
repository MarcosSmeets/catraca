-- Tracks logged-in sessions per user. Single-device policy: at most one row
-- per user_id has revoked_at IS NULL. New logins revoke previous active rows.
-- The session id is embedded in the JWT (sid claim); refresh validates it.

CREATE TABLE user_sessions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_label  TEXT NOT NULL DEFAULT '',
    ip            TEXT NOT NULL DEFAULT '',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at    TIMESTAMPTZ
);

CREATE INDEX idx_user_sessions_user_active
    ON user_sessions(user_id)
    WHERE revoked_at IS NULL;

CREATE INDEX idx_user_sessions_user_created
    ON user_sessions(user_id, created_at DESC);

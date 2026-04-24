CREATE TABLE user_notification_prefs (
    user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    group_key      TEXT NOT NULL CHECK (group_key IN ('teams', 'price', 'reminders', 'promos')),
    channel_email  BOOLEAN NOT NULL DEFAULT TRUE,
    channel_push   BOOLEAN NOT NULL DEFAULT TRUE,
    channel_sms    BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, group_key)
);

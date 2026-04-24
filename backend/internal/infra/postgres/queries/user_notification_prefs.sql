-- name: ListUserNotificationPrefs :many
SELECT * FROM user_notification_prefs
WHERE user_id = $1
ORDER BY group_key;

-- name: UpsertUserNotificationPref :one
INSERT INTO user_notification_prefs (user_id, group_key, channel_email, channel_push, channel_sms, updated_at)
VALUES ($1, $2, $3, $4, $5, NOW())
ON CONFLICT (user_id, group_key)
DO UPDATE SET
    channel_email = EXCLUDED.channel_email,
    channel_push  = EXCLUDED.channel_push,
    channel_sms   = EXCLUDED.channel_sms,
    updated_at    = NOW()
RETURNING *;

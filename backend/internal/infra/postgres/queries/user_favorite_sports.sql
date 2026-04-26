-- name: ListUserFavoriteSports :many
SELECT sport FROM user_favorite_sports
WHERE user_id = $1
ORDER BY sport;

-- name: DeleteUserFavoriteSports :exec
DELETE FROM user_favorite_sports
WHERE user_id = $1;

-- name: InsertUserFavoriteSport :exec
INSERT INTO user_favorite_sports (user_id, sport)
VALUES ($1, $2)
ON CONFLICT (user_id, sport) DO NOTHING;

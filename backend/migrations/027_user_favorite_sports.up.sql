CREATE TABLE user_favorite_sports (
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sport      TEXT NOT NULL CHECK (sport IN ('futebol', 'basquete', 'volei', 'futsal')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, sport)
);

CREATE INDEX idx_user_favorite_sports_user_id ON user_favorite_sports (user_id);

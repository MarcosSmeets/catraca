DROP INDEX IF EXISTS uq_events_match;

CREATE UNIQUE INDEX IF NOT EXISTS uq_events_match
    ON events (sport, home_team, away_team, starts_at)
    WHERE deleted_at IS NULL;

-- Restore CHECK constraints (best-effort — assumes legal values).
ALTER TABLE user_favorite_sports
    ADD CONSTRAINT user_favorite_sports_sport_check
    CHECK (sport IN ('futebol', 'basquete', 'volei', 'futsal'));

ALTER TABLE events
    ADD CONSTRAINT events_sport_check
    CHECK (sport IN ('FOOTBALL', 'BASKETBALL', 'VOLLEYBALL', 'FUTSAL', 'ATHLETICS'));

DROP TRIGGER IF EXISTS set_updated_at_leagues ON leagues;
DROP TRIGGER IF EXISTS set_updated_at_sports ON sports;
DROP TABLE IF EXISTS leagues;
DROP TABLE IF EXISTS sports;

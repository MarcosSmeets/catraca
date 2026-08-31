-- Events that are not a match between two teams (a road race, a swim meet, a
-- one-off exhibition) and events sold without an assigned seat.
--
-- Both columns default to the existing behavior, so every event already in the
-- database keeps rendering exactly as before.
--
--   event_format MATCH   -> home_team vs away_team (the only shape until now)
--   event_format SINGLE  -> no opponent; the title carries the event identity
--
--   seating_mode RESERVED -> buyer picks a seat on the arena map
--   seating_mode GENERAL  -> buyer picks a category and a quantity; seats still
--                            back each ticket (they stay the source of truth for
--                            availability and locking) but are assigned by the
--                            system instead of chosen on a map.

ALTER TABLE events
    ADD COLUMN event_format VARCHAR(16) NOT NULL DEFAULT 'MATCH',
    ADD COLUMN seating_mode VARCHAR(16) NOT NULL DEFAULT 'RESERVED';

-- Reclassify before constraining. Every row already in the table defaults to
-- MATCH, and a match with no opponent is precisely what SINGLE describes. One
-- offending row would make the CHECK below fail, and migrations run at
-- startup: a failed migration is an API that does not boot.
UPDATE events
   SET event_format = 'SINGLE'
 WHERE home_team = '' OR away_team = '';

ALTER TABLE events
    ADD CONSTRAINT events_event_format_check
        CHECK (event_format IN ('MATCH', 'SINGLE')),
    ADD CONSTRAINT events_seating_mode_check
        CHECK (seating_mode IN ('RESERVED', 'GENERAL')),
    -- A match without both teams is a data bug, not a valid single event.
    ADD CONSTRAINT events_match_requires_teams
        CHECK (event_format <> 'MATCH' OR (home_team <> '' AND away_team <> ''));

CREATE INDEX idx_events_seating_mode ON events (seating_mode);

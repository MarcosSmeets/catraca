DROP INDEX IF EXISTS idx_events_seating_mode;

ALTER TABLE events
    DROP CONSTRAINT IF EXISTS events_match_requires_teams,
    DROP CONSTRAINT IF EXISTS events_seating_mode_check,
    DROP CONSTRAINT IF EXISTS events_event_format_check;

ALTER TABLE events
    DROP COLUMN IF EXISTS seating_mode,
    DROP COLUMN IF EXISTS event_format;

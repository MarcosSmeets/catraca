-- uq_events_match (migration 012) assumed every event was a contest between two
-- named sides. A single event leaves both team columns empty, so for those rows
-- the index degenerates to (sport, '', '', starts_at): every race of a sport
-- starting at the same instant reads as the same event, and the second one is
-- refused. The index also spans no organization or venue, so that refusal
-- crosses tenants — one organizer's 7h Sunday race would block another's.
--
-- Narrowing the predicate cannot fail on existing data: the rows it still
-- covers are a subset of the rows the old index already kept unique.

DROP INDEX IF EXISTS uq_events_match;

CREATE UNIQUE INDEX uq_events_match
    ON events (sport, home_team, away_team, starts_at)
    WHERE deleted_at IS NULL AND event_format = 'MATCH';

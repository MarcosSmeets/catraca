-- Prune the sports/leagues catalog for the public beta.
-- Beta positioning: smaller / underserved leagues only — Football (B/C/D),
-- Basketball (LBB + NBB), Volleyball (Superliga B), Tennis (ATP Challenger).
-- Futsal and Swimming are removed; Volleyball Superliga (top-tier) is removed.

-- Remove teams tied to dropped sports first (FK: teams.sport_id REFERENCES sports).
DELETE FROM teams
WHERE sport_id IN (
    SELECT id FROM sports WHERE slug IN ('futsal', 'natacao')
);

DELETE FROM leagues
WHERE slug IN ('liga-nacional', 'trofeu-brasil', 'superliga');

DELETE FROM sports
WHERE slug IN ('futsal', 'natacao');

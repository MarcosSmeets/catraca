-- Revert: re-prune Futsal and Natação from the catalog.

DELETE FROM teams
WHERE sport_id IN (
    SELECT id FROM sports WHERE slug IN ('futsal', 'natacao')
);

DELETE FROM leagues
WHERE slug IN ('liga-nacional', 'trofeu-brasil');

DELETE FROM sports
WHERE slug IN ('futsal', 'natacao');

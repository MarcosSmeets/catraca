DELETE FROM leagues
WHERE sport_id IN (SELECT id FROM sports WHERE slug = 'corrida-de-rua');

DELETE FROM sports WHERE slug = 'corrida-de-rua';

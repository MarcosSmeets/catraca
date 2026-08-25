DELETE FROM leagues
WHERE sport_id IN (SELECT id FROM sports WHERE slug = 'automobilismo')
  AND slug IN ('formula-1', 'formula-e', 'stock-car', 'endurance');

DELETE FROM sports
WHERE slug = 'automobilismo'
  AND NOT EXISTS (SELECT 1 FROM leagues WHERE sport_id = sports.id)
  AND NOT EXISTS (SELECT 1 FROM teams WHERE sport_id = sports.id)
  AND NOT EXISTS (SELECT 1 FROM events WHERE sport = 'automobilismo');

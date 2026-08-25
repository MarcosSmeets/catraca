INSERT INTO sports (slug, label, icon, color_token)
VALUES ('automobilismo', 'Automobilismo', 'motorsport', '--sport-automobilismo')
ON CONFLICT (slug) DO UPDATE SET active = TRUE;

INSERT INTO leagues (sport_id, slug, label)
SELECT s.id, v.slug, v.label
FROM (VALUES
    ('formula-1', 'Fórmula 1'),
    ('formula-e', 'Fórmula E'),
    ('stock-car', 'Stock Car Pro Series'),
    ('endurance', 'Endurance')
) AS v(slug, label)
JOIN sports s ON s.slug = 'automobilismo'
ON CONFLICT (sport_id, slug) DO UPDATE SET active = TRUE;

-- Restore Futsal and Natação to the public sports catalog.
-- Migration 032 pruned them for the beta launch; this brings them back.

INSERT INTO sports (slug, label, icon, color_token) VALUES
    ('futsal',  'Futsal',  'futsal', '--sport-futsal'),
    ('natacao', 'Natação', 'swim',   '--sport-natacao')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO leagues (sport_id, slug, label)
SELECT s.id, v.slug, v.label
FROM (VALUES
    ('futsal',  'liga-nacional', 'Liga Nacional de Futsal'),
    ('natacao', 'trofeu-brasil', 'Troféu Brasil de Natação')
) AS v(sport_slug, slug, label)
JOIN sports s ON s.slug = v.sport_slug
ON CONFLICT (sport_id, slug) DO NOTHING;

-- Road running: individual, mass-participation events with no opposing team.
-- Leagues here are the recurring circuits/distances an organizer sells under.

INSERT INTO sports (slug, label, icon, color_token)
VALUES ('corrida-de-rua', 'Corrida de Rua', 'running', '--sport-corrida-de-rua')
ON CONFLICT (slug) DO UPDATE SET active = TRUE;

INSERT INTO leagues (sport_id, slug, label)
SELECT s.id, v.slug, v.label
FROM (VALUES
    ('circuito-das-estacoes', 'Circuito das Estações'),
    ('corrida-noturna',       'Corrida Noturna'),
    ('meia-maratona',         'Meia Maratona'),
    ('maratona',              'Maratona'),
    ('trail-run',             'Trail Run')
) AS v(slug, label)
JOIN sports s ON s.slug = 'corrida-de-rua'
ON CONFLICT (sport_id, slug) DO UPDATE SET active = TRUE;

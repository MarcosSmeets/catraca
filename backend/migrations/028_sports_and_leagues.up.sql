-- Dynamic catalog of sports and leagues.
-- Replaces the hardcoded enum on events.sport and user_favorite_sports.sport
-- with admin-managed catalogs.

CREATE TABLE sports (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug        TEXT UNIQUE NOT NULL,
    label       TEXT NOT NULL,
    icon        TEXT NOT NULL DEFAULT 'spark',
    color_token TEXT,
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sports_active ON sports (active);

CREATE TABLE leagues (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sport_id    UUID NOT NULL REFERENCES sports(id) ON DELETE RESTRICT,
    slug        TEXT NOT NULL,
    label       TEXT NOT NULL,
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (sport_id, slug)
);

CREATE INDEX idx_leagues_sport_id ON leagues (sport_id);
CREATE INDEX idx_leagues_active ON leagues (active);

-- updated_at triggers (pattern from migration 009)
CREATE TRIGGER set_updated_at_sports
BEFORE UPDATE ON sports
FOR EACH ROW
EXECUTE FUNCTION trigger_set_updated_at();

CREATE TRIGGER set_updated_at_leagues
BEFORE UPDATE ON leagues
FOR EACH ROW
EXECUTE FUNCTION trigger_set_updated_at();

-- Initial catalog: lowercase slugs aligned with frontend SportKey.
INSERT INTO sports (slug, label, icon, color_token) VALUES
    ('futebol',  'Futebol',  'football',   '--sport-futebol'),
    ('basquete', 'Basquete', 'basketball', '--sport-basquete'),
    ('volei',    'Vôlei',    'volleyball', '--sport-volei'),
    ('futsal',   'Futsal',   'futsal',     '--sport-futsal'),
    ('tenis',    'Tênis',    'tennis',     '--sport-tenis'),
    ('natacao',  'Natação',  'swim',       '--sport-natacao');

-- Seed common smaller leagues (slug, sport, label).
INSERT INTO leagues (sport_id, slug, label)
SELECT s.id, v.slug, v.label
FROM (VALUES
    ('futebol',  'serie-b',          'Série B'),
    ('futebol',  'serie-c',          'Série C'),
    ('futebol',  'serie-d',          'Série D'),
    ('basquete', 'lbb',              'LBB'),
    ('basquete', 'nbb',              'NBB'),
    ('volei',    'superliga-b',      'Superliga B'),
    ('volei',    'superliga',        'Superliga'),
    ('futsal',   'liga-nacional',    'Liga Nacional de Futsal'),
    ('tenis',    'atp-challenger',   'ATP Challenger Brasil'),
    ('natacao',  'trofeu-brasil',    'Troféu Brasil de Natação')
) AS v(sport_slug, slug, label)
JOIN sports s ON s.slug = v.sport_slug;

-- Drop hardcoded CHECK constraints — validation is now at the app layer
-- against the catalog tables.
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_sport_check;
ALTER TABLE user_favorite_sports DROP CONSTRAINT IF EXISTS user_favorite_sports_sport_check;

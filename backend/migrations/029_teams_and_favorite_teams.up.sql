-- Teams catalog (admin-managed) and per-user favorite teams.

CREATE TABLE teams (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sport_id    UUID NOT NULL REFERENCES sports(id) ON DELETE RESTRICT,
    league_id   UUID REFERENCES leagues(id) ON DELETE SET NULL,
    slug        TEXT NOT NULL,
    name        TEXT NOT NULL,
    short_name  TEXT,
    city        TEXT,
    logo_url    TEXT,
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (sport_id, slug)
);

CREATE INDEX idx_teams_sport_id ON teams (sport_id);
CREATE INDEX idx_teams_league_id ON teams (league_id);
CREATE INDEX idx_teams_active ON teams (active);

CREATE TRIGGER set_updated_at_teams
BEFORE UPDATE ON teams
FOR EACH ROW
EXECUTE FUNCTION trigger_set_updated_at();

CREATE TABLE user_favorite_teams (
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    team_id     UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, team_id)
);

CREATE INDEX idx_user_favorite_teams_user_id ON user_favorite_teams (user_id);

-- Seed a few well-known teams so the picker isn't empty on first login.
INSERT INTO teams (sport_id, league_id, slug, name, short_name, city)
SELECT s.id, l.id, v.slug, v.name, v.short_name, v.city
FROM (VALUES
    ('futebol',  'serie-b',  'cruzeiro',     'Cruzeiro',           'CRU', 'Belo Horizonte'),
    ('futebol',  'serie-b',  'america-mg',   'América-MG',         'AME', 'Belo Horizonte'),
    ('futebol',  'serie-c',  'remo',         'Clube do Remo',      'REM', 'Belém'),
    ('futebol',  'serie-c',  'paysandu',     'Paysandu',           'PAY', 'Belém'),
    ('futebol',  'serie-d',  'tombense',     'Tombense',           'TOM', 'Tombos'),
    ('basquete', 'nbb',      'flamengo-bb',  'Flamengo Basquete',  'FLA', 'Rio de Janeiro'),
    ('basquete', 'nbb',      'sao-paulo-bb', 'São Paulo Basquete', 'SAO', 'São Paulo'),
    ('basquete', 'nbb',      'minas-bb',     'Minas Tênis Clube',  'MIN', 'Belo Horizonte'),
    ('volei',    'superliga','sada-cruzeiro','Sada Cruzeiro',      'SAD', 'Contagem'),
    ('volei',    'superliga','minas-volei',  'Minas Tênis Clube',  'MIN', 'Belo Horizonte'),
    ('futsal',   'liga-nacional','magnus',   'Magnus Futsal',      'MAG', 'Sorocaba'),
    ('futsal',   'liga-nacional','corinthians-futsal','Corinthians Futsal','COR','São Paulo')
) AS v(sport_slug, league_slug, slug, name, short_name, city)
JOIN sports s  ON s.slug = v.sport_slug
JOIN leagues l ON l.sport_id = s.id AND l.slug = v.league_slug;

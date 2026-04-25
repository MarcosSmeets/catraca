package postgres

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var _ repository.TeamRepository = (*TeamRepository)(nil)

type TeamRepository struct {
	pool *pgxpool.Pool
}

func NewTeamRepository(pool *pgxpool.Pool) *TeamRepository {
	return &TeamRepository{pool: pool}
}

const teamSelectColumns = `
t.id, t.sport_id, s.slug, t.league_id, COALESCE(l.slug, ''),
t.slug, t.name, COALESCE(t.short_name, ''), COALESCE(t.city, ''),
COALESCE(t.logo_url, ''), t.active, t.created_at, t.updated_at`

func scanTeam(row pgx.Row, t *entity.Team) error {
	var leagueID *uuid.UUID
	if err := row.Scan(
		&t.ID, &t.SportID, &t.SportSlug, &leagueID, &t.LeagueSlug,
		&t.Slug, &t.Name, &t.ShortName, &t.City,
		&t.LogoURL, &t.Active, &t.CreatedAt, &t.UpdatedAt,
	); err != nil {
		return err
	}
	t.LeagueID = leagueID
	return nil
}

func (r *TeamRepository) Create(ctx context.Context, t *entity.Team) error {
	if t.ID == uuid.Nil {
		t.ID = uuid.New()
	}
	const q = `
INSERT INTO teams (id, sport_id, league_id, slug, name, short_name, city, logo_url, active)
VALUES ($1, $2, $3, $4, $5, NULLIF($6, ''), NULLIF($7, ''), NULLIF($8, ''), $9)
RETURNING created_at, updated_at`
	if err := r.pool.QueryRow(ctx, q,
		t.ID, t.SportID, t.LeagueID, t.Slug, t.Name, t.ShortName, t.City, t.LogoURL, t.Active,
	).Scan(&t.CreatedAt, &t.UpdatedAt); err != nil {
		return fmt.Errorf("TeamRepository.Create: %w", err)
	}
	return nil
}

func (r *TeamRepository) Update(ctx context.Context, t *entity.Team) error {
	const q = `
UPDATE teams
SET league_id = $2,
    name = $3,
    short_name = NULLIF($4, ''),
    city = NULLIF($5, ''),
    logo_url = NULLIF($6, ''),
    active = $7
WHERE id = $1
RETURNING updated_at`
	if err := r.pool.QueryRow(ctx, q,
		t.ID, t.LeagueID, t.Name, t.ShortName, t.City, t.LogoURL, t.Active,
	).Scan(&t.UpdatedAt); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return repository.ErrNotFound
		}
		return fmt.Errorf("TeamRepository.Update: %w", err)
	}
	return nil
}

func (r *TeamRepository) GetByID(ctx context.Context, id uuid.UUID) (*entity.Team, error) {
	q := fmt.Sprintf(`
SELECT %s
FROM teams t
JOIN sports s ON s.id = t.sport_id
LEFT JOIN leagues l ON l.id = t.league_id
WHERE t.id = $1`, teamSelectColumns)
	t := &entity.Team{}
	if err := scanTeam(r.pool.QueryRow(ctx, q, id), t); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("TeamRepository.GetByID: %w", err)
	}
	return t, nil
}

func (r *TeamRepository) List(ctx context.Context, filter repository.TeamFilter) ([]*entity.Team, error) {
	q := fmt.Sprintf(`
SELECT %s
FROM teams t
JOIN sports s ON s.id = t.sport_id
LEFT JOIN leagues l ON l.id = t.league_id
WHERE 1 = 1`, teamSelectColumns)
	args := []interface{}{}
	idx := 1
	if filter.SportID != nil {
		q += fmt.Sprintf(" AND t.sport_id = $%d", idx)
		args = append(args, *filter.SportID)
		idx++
	}
	if filter.SportSlug != nil && *filter.SportSlug != "" {
		q += fmt.Sprintf(" AND s.slug = $%d", idx)
		args = append(args, *filter.SportSlug)
		idx++
	}
	if filter.LeagueID != nil {
		q += fmt.Sprintf(" AND t.league_id = $%d", idx)
		args = append(args, *filter.LeagueID)
		idx++
	}
	if filter.LeagueSlug != nil && *filter.LeagueSlug != "" {
		q += fmt.Sprintf(" AND l.slug = $%d", idx)
		args = append(args, *filter.LeagueSlug)
		idx++
	}
	if filter.OnlyActive {
		q += " AND t.active = TRUE"
	}
	q += " ORDER BY s.label, COALESCE(l.label, ''), t.name"

	rows, err := r.pool.Query(ctx, q, args...)
	if err != nil {
		return nil, fmt.Errorf("TeamRepository.List: %w", err)
	}
	defer rows.Close()

	out := make([]*entity.Team, 0)
	for rows.Next() {
		t := &entity.Team{}
		if err := scanTeam(rows, t); err != nil {
			return nil, fmt.Errorf("TeamRepository.List scan: %w", err)
		}
		out = append(out, t)
	}
	return out, rows.Err()
}

// ─── User favorite teams ────────────────────────────────────────────────────

var _ repository.UserFavoriteTeamRepository = (*UserFavoriteTeamRepository)(nil)

type UserFavoriteTeamRepository struct {
	pool *pgxpool.Pool
}

func NewUserFavoriteTeamRepository(pool *pgxpool.Pool) *UserFavoriteTeamRepository {
	return &UserFavoriteTeamRepository{pool: pool}
}

func (r *UserFavoriteTeamRepository) List(ctx context.Context, userID uuid.UUID) ([]*entity.Team, error) {
	q := fmt.Sprintf(`
SELECT %s
FROM user_favorite_teams uft
JOIN teams t ON t.id = uft.team_id
JOIN sports s ON s.id = t.sport_id
LEFT JOIN leagues l ON l.id = t.league_id
WHERE uft.user_id = $1
ORDER BY uft.created_at DESC`, teamSelectColumns)
	rows, err := r.pool.Query(ctx, q, userID)
	if err != nil {
		return nil, fmt.Errorf("UserFavoriteTeamRepository.List: %w", err)
	}
	defer rows.Close()
	out := make([]*entity.Team, 0)
	for rows.Next() {
		t := &entity.Team{}
		if err := scanTeam(rows, t); err != nil {
			return nil, fmt.Errorf("UserFavoriteTeamRepository.List scan: %w", err)
		}
		out = append(out, t)
	}
	return out, rows.Err()
}

func (r *UserFavoriteTeamRepository) Add(ctx context.Context, userID, teamID uuid.UUID) error {
	const q = `
INSERT INTO user_favorite_teams (user_id, team_id)
VALUES ($1, $2)
ON CONFLICT (user_id, team_id) DO NOTHING`
	if _, err := r.pool.Exec(ctx, q, userID, teamID); err != nil {
		return fmt.Errorf("UserFavoriteTeamRepository.Add: %w", err)
	}
	return nil
}

func (r *UserFavoriteTeamRepository) Remove(ctx context.Context, userID, teamID uuid.UUID) error {
	const q = `DELETE FROM user_favorite_teams WHERE user_id = $1 AND team_id = $2`
	if _, err := r.pool.Exec(ctx, q, userID, teamID); err != nil {
		return fmt.Errorf("UserFavoriteTeamRepository.Remove: %w", err)
	}
	return nil
}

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

var _ repository.LeagueRepository = (*LeagueRepository)(nil)

type LeagueRepository struct {
	pool *pgxpool.Pool
}

func NewLeagueRepository(pool *pgxpool.Pool) *LeagueRepository {
	return &LeagueRepository{pool: pool}
}

func (r *LeagueRepository) Create(ctx context.Context, l *entity.League) error {
	if l.ID == uuid.Nil {
		l.ID = uuid.New()
	}
	const q = `
INSERT INTO leagues (id, sport_id, slug, label, active)
VALUES ($1, $2, $3, $4, $5)
RETURNING created_at, updated_at`
	if err := r.pool.QueryRow(ctx, q, l.ID, l.SportID, l.Slug, l.Label, l.Active).Scan(&l.CreatedAt, &l.UpdatedAt); err != nil {
		return fmt.Errorf("LeagueRepository.Create: %w", err)
	}
	return nil
}

func (r *LeagueRepository) Update(ctx context.Context, l *entity.League) error {
	const q = `
UPDATE leagues
SET label = $2, active = $3
WHERE id = $1
RETURNING updated_at`
	if err := r.pool.QueryRow(ctx, q, l.ID, l.Label, l.Active).Scan(&l.UpdatedAt); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return repository.ErrNotFound
		}
		return fmt.Errorf("LeagueRepository.Update: %w", err)
	}
	return nil
}

func (r *LeagueRepository) GetByID(ctx context.Context, id uuid.UUID) (*entity.League, error) {
	const q = `
SELECT l.id, l.sport_id, s.slug, l.slug, l.label, l.active, l.created_at, l.updated_at
FROM leagues l
JOIN sports s ON s.id = l.sport_id
WHERE l.id = $1`
	l := &entity.League{}
	if err := r.pool.QueryRow(ctx, q, id).Scan(&l.ID, &l.SportID, &l.SportSlug, &l.Slug, &l.Label, &l.Active, &l.CreatedAt, &l.UpdatedAt); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("LeagueRepository.GetByID: %w", err)
	}
	return l, nil
}

func (r *LeagueRepository) List(ctx context.Context, filter repository.LeagueFilter) ([]*entity.League, error) {
	q := `
SELECT l.id, l.sport_id, s.slug, l.slug, l.label, l.active, l.created_at, l.updated_at
FROM leagues l
JOIN sports s ON s.id = l.sport_id
WHERE 1 = 1`
	args := []interface{}{}
	idx := 1
	if filter.SportID != nil {
		q += fmt.Sprintf(" AND l.sport_id = $%d", idx)
		args = append(args, *filter.SportID)
		idx++
	}
	if filter.SportSlug != nil && *filter.SportSlug != "" {
		q += fmt.Sprintf(" AND s.slug = $%d", idx)
		args = append(args, *filter.SportSlug)
		idx++
	}
	if filter.OnlyActive {
		q += " AND l.active = TRUE"
	}
	q += " ORDER BY s.label, l.label"

	rows, err := r.pool.Query(ctx, q, args...)
	if err != nil {
		return nil, fmt.Errorf("LeagueRepository.List: %w", err)
	}
	defer rows.Close()

	out := make([]*entity.League, 0)
	for rows.Next() {
		l := &entity.League{}
		if err := rows.Scan(&l.ID, &l.SportID, &l.SportSlug, &l.Slug, &l.Label, &l.Active, &l.CreatedAt, &l.UpdatedAt); err != nil {
			return nil, fmt.Errorf("LeagueRepository.List scan: %w", err)
		}
		out = append(out, l)
	}
	return out, rows.Err()
}

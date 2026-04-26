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

var _ repository.SportRepository = (*SportRepository)(nil)

type SportRepository struct {
	pool *pgxpool.Pool
}

func NewSportRepository(pool *pgxpool.Pool) *SportRepository {
	return &SportRepository{pool: pool}
}

func (r *SportRepository) Create(ctx context.Context, s *entity.Sport) error {
	if s.ID == uuid.Nil {
		s.ID = uuid.New()
	}
	const q = `
INSERT INTO sports (id, slug, label, icon, color_token, active)
VALUES ($1, $2, $3, $4, NULLIF($5, ''), $6)
RETURNING created_at, updated_at`
	if err := r.pool.QueryRow(ctx, q, s.ID, s.Slug, s.Label, s.Icon, s.ColorToken, s.Active).
		Scan(&s.CreatedAt, &s.UpdatedAt); err != nil {
		return fmt.Errorf("SportRepository.Create: %w", err)
	}
	return nil
}

func (r *SportRepository) Update(ctx context.Context, s *entity.Sport) error {
	const q = `
UPDATE sports
SET label = $2, icon = $3, color_token = NULLIF($4, ''), active = $5
WHERE id = $1
RETURNING updated_at`
	if err := r.pool.QueryRow(ctx, q, s.ID, s.Label, s.Icon, s.ColorToken, s.Active).Scan(&s.UpdatedAt); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return repository.ErrNotFound
		}
		return fmt.Errorf("SportRepository.Update: %w", err)
	}
	return nil
}

func (r *SportRepository) GetByID(ctx context.Context, id uuid.UUID) (*entity.Sport, error) {
	const q = `SELECT id, slug, label, icon, COALESCE(color_token, ''), active, created_at, updated_at FROM sports WHERE id = $1`
	s := &entity.Sport{}
	if err := r.pool.QueryRow(ctx, q, id).Scan(&s.ID, &s.Slug, &s.Label, &s.Icon, &s.ColorToken, &s.Active, &s.CreatedAt, &s.UpdatedAt); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("SportRepository.GetByID: %w", err)
	}
	return s, nil
}

func (r *SportRepository) GetBySlug(ctx context.Context, slug string) (*entity.Sport, error) {
	const q = `SELECT id, slug, label, icon, COALESCE(color_token, ''), active, created_at, updated_at FROM sports WHERE slug = $1`
	s := &entity.Sport{}
	if err := r.pool.QueryRow(ctx, q, slug).Scan(&s.ID, &s.Slug, &s.Label, &s.Icon, &s.ColorToken, &s.Active, &s.CreatedAt, &s.UpdatedAt); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("SportRepository.GetBySlug: %w", err)
	}
	return s, nil
}

func (r *SportRepository) List(ctx context.Context, filter repository.SportFilter) ([]*entity.Sport, error) {
	q := `SELECT id, slug, label, icon, COALESCE(color_token, ''), active, created_at, updated_at FROM sports`
	if filter.OnlyActive {
		q += ` WHERE active = TRUE`
	}
	q += ` ORDER BY label`

	rows, err := r.pool.Query(ctx, q)
	if err != nil {
		return nil, fmt.Errorf("SportRepository.List: %w", err)
	}
	defer rows.Close()

	out := make([]*entity.Sport, 0)
	for rows.Next() {
		s := &entity.Sport{}
		if err := rows.Scan(&s.ID, &s.Slug, &s.Label, &s.Icon, &s.ColorToken, &s.Active, &s.CreatedAt, &s.UpdatedAt); err != nil {
			return nil, fmt.Errorf("SportRepository.List scan: %w", err)
		}
		out = append(out, s)
	}
	return out, rows.Err()
}

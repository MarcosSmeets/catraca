package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type SportFilter struct {
	OnlyActive bool
}

type SportRepository interface {
	Create(ctx context.Context, s *entity.Sport) error
	Update(ctx context.Context, s *entity.Sport) error
	GetByID(ctx context.Context, id uuid.UUID) (*entity.Sport, error)
	GetBySlug(ctx context.Context, slug string) (*entity.Sport, error)
	List(ctx context.Context, filter SportFilter) ([]*entity.Sport, error)
}

type LeagueFilter struct {
	SportID    *uuid.UUID
	SportSlug  *string
	OnlyActive bool
}

type LeagueRepository interface {
	Create(ctx context.Context, l *entity.League) error
	Update(ctx context.Context, l *entity.League) error
	GetByID(ctx context.Context, id uuid.UUID) (*entity.League, error)
	List(ctx context.Context, filter LeagueFilter) ([]*entity.League, error)
}

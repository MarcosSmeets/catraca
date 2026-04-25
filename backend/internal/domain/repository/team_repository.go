package repository

import (
	"context"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type TeamFilter struct {
	SportID    *uuid.UUID
	SportSlug  *string
	LeagueID   *uuid.UUID
	LeagueSlug *string
	OnlyActive bool
}

type TeamRepository interface {
	Create(ctx context.Context, t *entity.Team) error
	Update(ctx context.Context, t *entity.Team) error
	GetByID(ctx context.Context, id uuid.UUID) (*entity.Team, error)
	List(ctx context.Context, filter TeamFilter) ([]*entity.Team, error)
}

type UserFavoriteTeamRepository interface {
	List(ctx context.Context, userID uuid.UUID) ([]*entity.Team, error)
	Add(ctx context.Context, userID, teamID uuid.UUID) error
	Remove(ctx context.Context, userID, teamID uuid.UUID) error
}

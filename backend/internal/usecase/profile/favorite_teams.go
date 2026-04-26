package profile

import (
	"context"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

type FavoriteTeamsUseCase struct {
	repo repository.UserFavoriteTeamRepository
}

func NewFavoriteTeamsUseCase(repo repository.UserFavoriteTeamRepository) *FavoriteTeamsUseCase {
	return &FavoriteTeamsUseCase{repo: repo}
}

func (u *FavoriteTeamsUseCase) List(ctx context.Context, userID uuid.UUID) ([]*entity.Team, error) {
	return u.repo.List(ctx, userID)
}

func (u *FavoriteTeamsUseCase) Add(ctx context.Context, userID, teamID uuid.UUID) error {
	return u.repo.Add(ctx, userID, teamID)
}

func (u *FavoriteTeamsUseCase) Remove(ctx context.Context, userID, teamID uuid.UUID) error {
	return u.repo.Remove(ctx, userID, teamID)
}

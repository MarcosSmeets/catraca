package profile

import (
	"context"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

type FavoriteSportsUseCase struct {
	repo repository.UserFavoriteSportRepository
}

func NewFavoriteSportsUseCase(repo repository.UserFavoriteSportRepository) *FavoriteSportsUseCase {
	return &FavoriteSportsUseCase{repo: repo}
}

func (u *FavoriteSportsUseCase) List(ctx context.Context, userID uuid.UUID) ([]entity.FavoriteSport, error) {
	return u.repo.List(ctx, userID)
}

func (u *FavoriteSportsUseCase) Replace(ctx context.Context, userID uuid.UUID, sports []entity.FavoriteSport) error {
	// dedupe while preserving order
	seen := make(map[entity.FavoriteSport]struct{}, len(sports))
	dedup := make([]entity.FavoriteSport, 0, len(sports))
	for _, s := range sports {
		if _, ok := seen[s]; ok {
			continue
		}
		seen[s] = struct{}{}
		dedup = append(dedup, s)
	}
	return u.repo.Replace(ctx, userID, dedup)
}

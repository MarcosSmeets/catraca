package repository

import (
	"context"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type UserFavoriteSportRepository interface {
	List(ctx context.Context, userID uuid.UUID) ([]entity.FavoriteSport, error)
	Replace(ctx context.Context, userID uuid.UUID, sports []entity.FavoriteSport) error
}

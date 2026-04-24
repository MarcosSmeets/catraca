package mock

import (
	"context"
	"sync"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var _ repository.UserFavoriteSportRepository = (*UserFavoriteSportRepository)(nil)

type UserFavoriteSportRepository struct {
	mu     sync.RWMutex
	sports map[uuid.UUID][]entity.FavoriteSport
}

func NewUserFavoriteSportRepository() *UserFavoriteSportRepository {
	return &UserFavoriteSportRepository{sports: make(map[uuid.UUID][]entity.FavoriteSport)}
}

func (r *UserFavoriteSportRepository) List(_ context.Context, userID uuid.UUID) ([]entity.FavoriteSport, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	out := make([]entity.FavoriteSport, len(r.sports[userID]))
	copy(out, r.sports[userID])
	return out, nil
}

func (r *UserFavoriteSportRepository) Replace(_ context.Context, userID uuid.UUID, sports []entity.FavoriteSport) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	dup := make([]entity.FavoriteSport, len(sports))
	copy(dup, sports)
	r.sports[userID] = dup
	return nil
}

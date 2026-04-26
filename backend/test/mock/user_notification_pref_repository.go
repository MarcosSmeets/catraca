package mock

import (
	"context"
	"sync"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var _ repository.UserNotificationPrefRepository = (*UserNotificationPrefRepository)(nil)

type prefKey struct {
	userID uuid.UUID
	group  entity.NotificationGroup
}

type UserNotificationPrefRepository struct {
	mu    sync.RWMutex
	prefs map[prefKey]entity.UserNotificationPref
}

func NewUserNotificationPrefRepository() *UserNotificationPrefRepository {
	return &UserNotificationPrefRepository{prefs: make(map[prefKey]entity.UserNotificationPref)}
}

func (r *UserNotificationPrefRepository) List(_ context.Context, userID uuid.UUID) ([]entity.UserNotificationPref, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	out := make([]entity.UserNotificationPref, 0)
	for k, v := range r.prefs {
		if k.userID == userID {
			out = append(out, v)
		}
	}
	return out, nil
}

func (r *UserNotificationPrefRepository) Upsert(_ context.Context, p entity.UserNotificationPref) (entity.UserNotificationPref, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.prefs[prefKey{userID: p.UserID, group: p.Group}] = p
	return p, nil
}

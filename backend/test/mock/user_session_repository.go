package mock

import (
	"context"
	"sync"
	"time"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var _ repository.UserSessionRepository = (*UserSessionRepository)(nil)

type UserSessionRepository struct {
	mu       sync.Mutex
	sessions map[uuid.UUID]*entity.UserSession
}

func NewUserSessionRepository() *UserSessionRepository {
	return &UserSessionRepository{sessions: make(map[uuid.UUID]*entity.UserSession)}
}

func (r *UserSessionRepository) CreateAndRevokeOthers(_ context.Context, userID uuid.UUID, deviceLabel, ip string) (*entity.UserSession, []uuid.UUID, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	now := time.Now()
	var revoked []uuid.UUID
	for _, s := range r.sessions {
		if s.UserID == userID && s.RevokedAt == nil {
			t := now
			s.RevokedAt = &t
			revoked = append(revoked, s.ID)
		}
	}
	s := &entity.UserSession{
		ID:          uuid.New(),
		UserID:      userID,
		DeviceLabel: deviceLabel,
		IP:          ip,
		CreatedAt:   now,
		LastSeenAt:  now,
	}
	r.sessions[s.ID] = s
	return s, revoked, nil
}

func (r *UserSessionRepository) GetActive(_ context.Context, id uuid.UUID) (*entity.UserSession, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	s, ok := r.sessions[id]
	if !ok || s.RevokedAt != nil {
		return nil, repository.ErrNotFound
	}
	return s, nil
}

func (r *UserSessionRepository) Revoke(_ context.Context, id uuid.UUID) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	if s, ok := r.sessions[id]; ok && s.RevokedAt == nil {
		t := time.Now()
		s.RevokedAt = &t
	}
	return nil
}

func (r *UserSessionRepository) TouchLastSeen(_ context.Context, id uuid.UUID) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	if s, ok := r.sessions[id]; ok && s.RevokedAt == nil {
		s.LastSeenAt = time.Now()
	}
	return nil
}

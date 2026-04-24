package mock

import (
	"context"
	"sync"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var _ repository.UserPaymentMethodRepository = (*UserPaymentMethodRepository)(nil)

type UserPaymentMethodRepository struct {
	mu      sync.RWMutex
	methods map[uuid.UUID]*entity.UserPaymentMethod
}

func NewUserPaymentMethodRepository() *UserPaymentMethodRepository {
	return &UserPaymentMethodRepository{methods: make(map[uuid.UUID]*entity.UserPaymentMethod)}
}

func (r *UserPaymentMethodRepository) List(_ context.Context, userID uuid.UUID) ([]*entity.UserPaymentMethod, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	out := make([]*entity.UserPaymentMethod, 0)
	for _, m := range r.methods {
		if m.UserID == userID {
			out = append(out, m)
		}
	}
	return out, nil
}

func (r *UserPaymentMethodRepository) Get(_ context.Context, id, userID uuid.UUID) (*entity.UserPaymentMethod, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	m, ok := r.methods[id]
	if !ok || m.UserID != userID {
		return nil, repository.ErrNotFound
	}
	return m, nil
}

func (r *UserPaymentMethodRepository) Create(_ context.Context, m *entity.UserPaymentMethod) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	if m.IsPrimary {
		for _, existing := range r.methods {
			if existing.UserID == m.UserID {
				existing.IsPrimary = false
			}
		}
	}
	r.methods[m.ID] = m
	return nil
}

func (r *UserPaymentMethodRepository) Delete(_ context.Context, id, userID uuid.UUID) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	if m, ok := r.methods[id]; ok && m.UserID == userID {
		delete(r.methods, id)
	}
	return nil
}

func (r *UserPaymentMethodRepository) SetPrimary(_ context.Context, id, userID uuid.UUID) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, m := range r.methods {
		if m.UserID == userID {
			m.IsPrimary = m.ID == id
		}
	}
	return nil
}

func (r *UserPaymentMethodRepository) Count(_ context.Context, userID uuid.UUID) (int, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	n := 0
	for _, m := range r.methods {
		if m.UserID == userID {
			n++
		}
	}
	return n, nil
}

package mock

import (
	"context"
	"sort"
	"sync"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var _ repository.UserRepository = (*UserRepository)(nil)

type UserRepository struct {
	mu    sync.RWMutex
	users map[uuid.UUID]*entity.User
}

func NewUserRepository() *UserRepository {
	return &UserRepository{
		users: make(map[uuid.UUID]*entity.User),
	}
}

func (r *UserRepository) Create(_ context.Context, user *entity.User) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.users[user.ID] = user
	return nil
}

func (r *UserRepository) GetByID(_ context.Context, id uuid.UUID) (*entity.User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	u, ok := r.users[id]
	if !ok {
		return nil, repository.ErrNotFound
	}
	return u, nil
}

func (r *UserRepository) GetByEmail(_ context.Context, email string) (*entity.User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	for _, u := range r.users {
		if u.Email == email {
			return u, nil
		}
	}
	return nil, repository.ErrNotFound
}

func (r *UserRepository) Update(_ context.Context, user *entity.User) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.users[user.ID] = user
	return nil
}

func (r *UserRepository) ExistsByCPFHash(_ context.Context, cpfHash string) (bool, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	for _, u := range r.users {
		if u.CPFHash == cpfHash {
			return true, nil
		}
	}
	return false, nil
}

func (r *UserRepository) UpdateSubaccount(_ context.Context, userID uuid.UUID, subaccountID string, enabled bool) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	u, ok := r.users[userID]
	if !ok {
		return repository.ErrNotFound
	}
	u.GatewaySubaccountID = subaccountID
	u.GatewaySubaccountEnabled = enabled
	return nil
}

func (r *UserRepository) UpdateAsaasCustomerID(_ context.Context, userID uuid.UUID, customerID string) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	u, ok := r.users[userID]
	if !ok {
		return repository.ErrNotFound
	}
	u.AsaasCustomerID = customerID
	return nil
}

func (r *UserRepository) SetOrganizationAndRole(_ context.Context, userID, organizationID uuid.UUID, role entity.UserRole) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	u, ok := r.users[userID]
	if !ok {
		return repository.ErrNotFound
	}
	u.OrganizationID = &organizationID
	u.Role = role
	return nil
}

func (r *UserRepository) ListByOrganization(_ context.Context, organizationID uuid.UUID) ([]*entity.User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	out := make([]*entity.User, 0)
	for _, u := range r.users {
		if u.OrganizationID != nil && *u.OrganizationID == organizationID && u.DeletedAt == nil {
			out = append(out, u)
		}
	}
	sort.Slice(out, func(i, j int) bool {
		if ri, rj := roleRank(out[i].Role), roleRank(out[j].Role); ri != rj {
			return ri < rj
		}
		return out[i].Name < out[j].Name
	})
	return out, nil
}

func roleRank(role entity.UserRole) int {
	switch role {
	case entity.UserRoleAdmin:
		return 0
	case entity.UserRoleOrganizer:
		return 1
	case entity.UserRoleStaff:
		return 2
	default:
		return 3
	}
}

func (r *UserRepository) ClearOrganizationAndRole(_ context.Context, userID uuid.UUID) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	u, ok := r.users[userID]
	if !ok {
		return repository.ErrNotFound
	}
	u.OrganizationID = nil
	u.Role = entity.UserRoleUser
	return nil
}

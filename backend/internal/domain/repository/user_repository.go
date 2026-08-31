package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type UserRepository interface {
	Create(ctx context.Context, user *entity.User) error
	GetByID(ctx context.Context, id uuid.UUID) (*entity.User, error)
	GetByEmail(ctx context.Context, email string) (*entity.User, error)
	Update(ctx context.Context, user *entity.User) error
	UpdateSubaccount(ctx context.Context, userID uuid.UUID, subaccountID string, enabled bool) error
	UpdateAsaasCustomerID(ctx context.Context, userID uuid.UUID, customerID string) error
	ExistsByCPFHash(ctx context.Context, cpfHash string) (bool, error)
	SetOrganizationAndRole(ctx context.Context, userID, organizationID uuid.UUID, role entity.UserRole) error
	// ListByOrganization returns the operator accounts of an organization.
	// Implementations may leave personal data (phone, CPF) unloaded: callers
	// list a team, they do not audit identities.
	ListByOrganization(ctx context.Context, organizationID uuid.UUID) ([]*entity.User, error)
	// ClearOrganizationAndRole detaches a user from their organization and
	// demotes them back to a plain marketplace account. The account itself,
	// with its orders and tickets, survives.
	ClearOrganizationAndRole(ctx context.Context, userID uuid.UUID) error
}

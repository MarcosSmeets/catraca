package repository

import (
	"context"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

// OrganizationPayoutProfileRepository stores who an organization is, fiscally.
// Every organization has exactly one row from the moment it exists, so callers
// read a profile rather than deciding what a missing one means.
type OrganizationPayoutProfileRepository interface {
	GetByOrganizationID(ctx context.Context, organizationID uuid.UUID) (*entity.OrganizationPayoutProfile, error)
	Upsert(ctx context.Context, p *entity.OrganizationPayoutProfile) error
}

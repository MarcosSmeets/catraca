package repository

import (
	"context"
	"errors"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

// ErrSlugTaken reports that another live organization already owns the slug.
// The partial unique index is the arbiter, not a prior existence check: two
// signups for the same club name can pass that check in the same instant.
var ErrSlugTaken = errors.New("organization slug taken")

// OrganizationSignup is one indivisible act of onboarding: the organization,
// the person who owns it, and the payout profile they may or may not have
// filled in. Exactly one of NewOwner / PromoteUserID is set.
type OrganizationSignup struct {
	Organization  *entity.Organization
	NewOwner      *entity.User
	PromoteUserID *uuid.UUID
	OwnerRole     entity.UserRole
	Payout        *entity.OrganizationPayoutProfile
}

// OrganizationSignupRepository owns the transaction that self-serve onboarding
// needs. It exists because the per-entity repositories each hold their own pool
// and cannot enlist in a shared transaction: creating an organization without
// its owner, or an owner without their organization, is not a state the product
// has any handling for.
type OrganizationSignupRepository interface {
	SlugExists(ctx context.Context, slug string) (bool, error)
	Create(ctx context.Context, in OrganizationSignup) error
}

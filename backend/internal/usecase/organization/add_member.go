package organization

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

type AddMemberUseCase struct {
	userRepo repository.UserRepository
}

func NewAddMemberUseCase(userRepo repository.UserRepository) *AddMemberUseCase {
	return &AddMemberUseCase{userRepo: userRepo}
}

type AddMemberInput struct {
	Actor          Actor
	OrganizationID uuid.UUID
	Email          string
	Role           entity.UserRole
}

// Execute attaches an existing account to an organization with an operator
// role. There is no invite flow: the person signs up on the marketplace first,
// and the organization then grants them the panel.
func (uc *AddMemberUseCase) Execute(ctx context.Context, in AddMemberInput) error {
	// Check what we can before touching the database, so an unauthorized caller
	// cannot use this endpoint to probe which emails have an account.
	if err := authorizeAssign(in.Actor, in.OrganizationID, in.Role, nil); err != nil {
		return err
	}

	email := strings.TrimSpace(strings.ToLower(in.Email))
	target, err := uc.userRepo.GetByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return ErrUserNotFound
		}
		return fmt.Errorf("AddMemberUseCase: %w", err)
	}

	if err := authorizeAssign(in.Actor, in.OrganizationID, in.Role, target); err != nil {
		return err
	}

	if err := uc.userRepo.SetOrganizationAndRole(ctx, target.ID, in.OrganizationID, in.Role); err != nil {
		return fmt.Errorf("AddMemberUseCase: %w", err)
	}
	return nil
}

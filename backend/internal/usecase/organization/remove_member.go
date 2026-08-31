package organization

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

type RemoveMemberUseCase struct {
	userRepo repository.UserRepository
}

func NewRemoveMemberUseCase(userRepo repository.UserRepository) *RemoveMemberUseCase {
	return &RemoveMemberUseCase{userRepo: userRepo}
}

type RemoveMemberInput struct {
	Actor          Actor
	OrganizationID uuid.UUID
	TargetUserID   uuid.UUID
}

// Execute detaches a member from the organization. It is a demotion, not a
// deletion: the person keeps their account, their orders and their tickets, and
// only loses the operator panel.
func (uc *RemoveMemberUseCase) Execute(ctx context.Context, in RemoveMemberInput) error {
	if err := authorizeScope(in.Actor, in.OrganizationID); err != nil {
		return err
	}

	target, err := uc.userRepo.GetByID(ctx, in.TargetUserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return ErrUserNotFound
		}
		return fmt.Errorf("RemoveMemberUseCase: %w", err)
	}

	if err := authorizeRemove(in.Actor, in.OrganizationID, target); err != nil {
		return err
	}

	if err := uc.userRepo.ClearOrganizationAndRole(ctx, target.ID); err != nil {
		return fmt.Errorf("RemoveMemberUseCase: %w", err)
	}
	return nil
}

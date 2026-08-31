package organization

import (
	"context"
	"fmt"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

// MemberView is one row of the team screen: the account, plus the two answers
// the screen would otherwise have to guess.
type MemberView struct {
	User      *entity.User
	IsSelf    bool
	CanRemove bool
}

type ListMembersUseCase struct {
	userRepo repository.UserRepository
}

func NewListMembersUseCase(userRepo repository.UserRepository) *ListMembersUseCase {
	return &ListMembersUseCase{userRepo: userRepo}
}

func (uc *ListMembersUseCase) Execute(ctx context.Context, actor Actor, orgID uuid.UUID) ([]MemberView, error) {
	if err := authorizeScope(actor, orgID); err != nil {
		return nil, err
	}

	members, err := uc.userRepo.ListByOrganization(ctx, orgID)
	if err != nil {
		return nil, fmt.Errorf("ListMembersUseCase: %w", err)
	}

	out := make([]MemberView, 0, len(members))
	for _, m := range members {
		out = append(out, MemberView{
			User:      m,
			IsSelf:    m.ID == actor.UserID,
			CanRemove: CanRemove(actor, orgID, m),
		})
	}
	return out, nil
}

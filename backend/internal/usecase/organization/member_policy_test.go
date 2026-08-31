package organization

import (
	"testing"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

var (
	orgID      = uuid.MustParse("11111111-1111-1111-1111-111111111111")
	otherOrgID = uuid.MustParse("22222222-2222-2222-2222-222222222222")
)

func actor(role entity.UserRole, org *uuid.UUID) Actor {
	return Actor{UserID: uuid.New(), Role: role, OrganizationID: org}
}

func member(role entity.UserRole, org *uuid.UUID) *entity.User {
	return &entity.User{ID: uuid.New(), Name: "Alvo", Email: "alvo@exemplo.com", Role: role, OrganizationID: org}
}

func TestAuthorizeScope(t *testing.T) {
	tests := []struct {
		name    string
		actor   Actor
		wantErr error
	}{
		{"platform admin reaches any organization", actor(entity.UserRolePlatformAdmin, nil), nil},
		{"org admin on own organization", actor(entity.UserRoleAdmin, &orgID), nil},
		{"organizer on own organization", actor(entity.UserRoleOrganizer, &orgID), nil},
		{"admin with no organization", actor(entity.UserRoleAdmin, nil), ErrNotLinkedToOrganization},
		{"admin on someone else's organization", actor(entity.UserRoleAdmin, &otherOrgID), ErrWrongOrganization},
		{"staff", actor(entity.UserRoleStaff, &orgID), ErrInsufficientPermissions},
		{"plain user", actor(entity.UserRoleUser, &orgID), ErrInsufficientPermissions},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.ErrorIs(t, authorizeScope(tt.actor, orgID), tt.wantErr)
		})
	}
}

func TestAuthorizeAssign(t *testing.T) {
	platform := actor(entity.UserRolePlatformAdmin, nil)
	owner := actor(entity.UserRoleAdmin, &orgID)
	organizer := actor(entity.UserRoleOrganizer, &orgID)

	tests := []struct {
		name    string
		actor   Actor
		role    entity.UserRole
		target  *entity.User
		wantErr error
	}{
		{"platform admin grants admin", platform, entity.UserRoleAdmin, member(entity.UserRoleUser, nil), nil},
		{"platform admin transfers a member of another org", platform, entity.UserRoleStaff, member(entity.UserRoleStaff, &otherOrgID), nil},
		{"owner grants organizer", owner, entity.UserRoleOrganizer, member(entity.UserRoleUser, nil), nil},
		{"owner grants staff", owner, entity.UserRoleStaff, member(entity.UserRoleUser, nil), nil},
		{"owner cannot grant admin", owner, entity.UserRoleAdmin, member(entity.UserRoleUser, nil), ErrOnlyPlatformAdminAssignsAdmin},
		{"organizer grants staff", organizer, entity.UserRoleStaff, member(entity.UserRoleUser, nil), nil},
		{"organizer cannot grant organizer", organizer, entity.UserRoleOrganizer, member(entity.UserRoleUser, nil), ErrOrganizerRoleRequiresOwner},
		{"role outside the operator set", owner, entity.UserRoleUser, member(entity.UserRoleUser, nil), ErrRoleNotAssignable},
		{"owner cannot touch another admin", owner, entity.UserRoleStaff, member(entity.UserRoleAdmin, &orgID), ErrTargetIsPrivileged},
		{"owner cannot touch a platform admin", owner, entity.UserRoleStaff, member(entity.UserRolePlatformAdmin, nil), ErrTargetIsPrivileged},
		{"owner cannot steal a member of another org", owner, entity.UserRoleStaff, member(entity.UserRoleStaff, &otherOrgID), ErrBelongsToAnotherOrg},
		{"promoting an existing member of the org", owner, entity.UserRoleOrganizer, member(entity.UserRoleStaff, &orgID), nil},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.ErrorIs(t, authorizeAssign(tt.actor, orgID, tt.role, tt.target), tt.wantErr)
		})
	}
}

func TestAuthorizeAssign_selfIsRejected(t *testing.T) {
	owner := actor(entity.UserRoleAdmin, &orgID)
	self := member(entity.UserRoleAdmin, &orgID)
	self.ID = owner.UserID

	require.ErrorIs(t, authorizeAssign(owner, orgID, entity.UserRoleStaff, self), ErrSelfMembership)
}

func TestAuthorizeRemove(t *testing.T) {
	platform := actor(entity.UserRolePlatformAdmin, nil)
	owner := actor(entity.UserRoleAdmin, &orgID)

	self := member(entity.UserRoleAdmin, &orgID)
	self.ID = owner.UserID

	tests := []struct {
		name    string
		actor   Actor
		target  *entity.User
		wantErr error
	}{
		{"owner removes staff", owner, member(entity.UserRoleStaff, &orgID), nil},
		{"owner removes organizer", owner, member(entity.UserRoleOrganizer, &orgID), nil},
		{"owner cannot remove themselves", owner, self, ErrSelfMembership},
		{"owner cannot remove a fellow admin", owner, member(entity.UserRoleAdmin, &orgID), ErrTargetIsPrivileged},
		{"target belongs to another org", owner, member(entity.UserRoleStaff, &otherOrgID), ErrNotAMember},
		{"target has no organization", owner, member(entity.UserRoleUser, nil), ErrNotAMember},
		{"platform admin removes an org admin", platform, member(entity.UserRoleAdmin, &orgID), nil},
		{"staff cannot remove anyone", actor(entity.UserRoleStaff, &orgID), member(entity.UserRoleStaff, &orgID), ErrInsufficientPermissions},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.ErrorIs(t, authorizeRemove(tt.actor, orgID, tt.target), tt.wantErr)
		})
	}
}

func TestCanRemove(t *testing.T) {
	owner := actor(entity.UserRoleAdmin, &orgID)
	self := member(entity.UserRoleAdmin, &orgID)
	self.ID = owner.UserID

	assert.True(t, CanRemove(owner, orgID, member(entity.UserRoleStaff, &orgID)))
	assert.False(t, CanRemove(owner, orgID, self))
	assert.False(t, CanRemove(owner, orgID, member(entity.UserRoleAdmin, &orgID)))
}

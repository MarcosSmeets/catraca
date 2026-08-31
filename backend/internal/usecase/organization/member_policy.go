package organization

import (
	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/errcode"
)

// Actor is the authenticated caller of a team operation, as carried by the JWT.
type Actor struct {
	UserID         uuid.UUID
	Role           entity.UserRole
	OrganizationID *uuid.UUID
}

// Each failure gets its own error so the client can say what to do about it.
// A single blanket "insufficient permissions" is what made the original bug
// impossible to diagnose: an account with no organization and an account
// pointing at the wrong one produced the same 403.
var (
	ErrNotLinkedToOrganization = errcode.New(errcode.CodeAccountIsNotLinkedToAnOrganization,
		"account is not linked to an organization")
	ErrWrongOrganization = errcode.New(errcode.CodeCanOnlyManageOwnOrganizationMembers,
		"you can only manage members of your own organization")
	ErrInsufficientPermissions = errcode.New(errcode.CodeInsufficientPermissions,
		"insufficient permissions")
	ErrRoleNotAssignable = errcode.New(errcode.CodeRoleMustBeAdminOrganizerOrStaff,
		"role must be admin, organizer or staff")
	ErrOnlyPlatformAdminAssignsAdmin = errcode.New(errcode.CodeOnlyPlatformAdministratorsMayAssignTheAdminRole,
		"only platform administrators may assign the admin role")
	ErrOrganizerRoleRequiresOwner = errcode.New(errcode.CodeOnlyTheOrganizationOwnerMayAssignOrganizerRole,
		"only the organization owner may assign the organizer role")
	ErrSelfMembership = errcode.New(errcode.CodeCannotChangeYourOwnMembership,
		"you cannot change your own membership")
	ErrTargetIsPrivileged = errcode.New(errcode.CodeOnlyPlatformAdminMayManageThisAccount,
		"only platform administrators may manage this account")
	ErrBelongsToAnotherOrg = errcode.New(errcode.CodeUserAlreadyBelongsToAnotherOrganization,
		"user already belongs to another organization")
	ErrNotAMember = errcode.New(errcode.CodeUserIsNotAMemberOfThisOrganization,
		"user is not a member of this organization")
	ErrUserNotFound = errcode.New(errcode.CodeUserNotFound, "user not found")
)

// authorizeScope answers whether the actor may touch this organization at all.
func authorizeScope(a Actor, orgID uuid.UUID) error {
	switch a.Role {
	case entity.UserRolePlatformAdmin:
		return nil
	case entity.UserRoleAdmin, entity.UserRoleOrganizer:
		if a.OrganizationID == nil {
			return ErrNotLinkedToOrganization
		}
		if *a.OrganizationID != orgID {
			return ErrWrongOrganization
		}
		return nil
	default:
		return ErrInsufficientPermissions
	}
}

func isAssignableRole(role entity.UserRole) bool {
	return role == entity.UserRoleAdmin || role == entity.UserRoleOrganizer || role == entity.UserRoleStaff
}

// canGrant answers which roles each actor hands out. The owner builds their own
// team — organizers run the events, staff work the gate — but the admin role
// stays with the platform, so an organization always has an owner it did not
// pick for itself.
func canGrant(actorRole, role entity.UserRole) error {
	switch actorRole {
	case entity.UserRolePlatformAdmin:
		return nil
	case entity.UserRoleAdmin:
		if role == entity.UserRoleAdmin {
			return ErrOnlyPlatformAdminAssignsAdmin
		}
		return nil
	case entity.UserRoleOrganizer:
		if role != entity.UserRoleStaff {
			return ErrOrganizerRoleRequiresOwner
		}
		return nil
	default:
		return ErrInsufficientPermissions
	}
}

// authorizeAssign guards both ends: the caller, and the account being named.
// Without the target guard any member of any organization could name an
// arbitrary email — a platform admin's included — and pull that account into
// their tenant, overwriting its role.
func authorizeAssign(a Actor, orgID uuid.UUID, role entity.UserRole, target *entity.User) error {
	if err := authorizeScope(a, orgID); err != nil {
		return err
	}
	if !isAssignableRole(role) {
		return ErrRoleNotAssignable
	}
	if err := canGrant(a.Role, role); err != nil {
		return err
	}
	if target == nil || a.Role == entity.UserRolePlatformAdmin {
		return nil
	}
	if target.ID == a.UserID {
		return ErrSelfMembership
	}
	if target.Role == entity.UserRoleAdmin || target.Role == entity.UserRolePlatformAdmin {
		return ErrTargetIsPrivileged
	}
	if target.OrganizationID != nil && *target.OrganizationID != orgID {
		return ErrBelongsToAnotherOrg
	}
	return nil
}

// authorizeRemove guards the unlink. Two rules keep an organization from losing
// its last owner: nobody removes themselves, and only the platform touches an
// admin account.
func authorizeRemove(a Actor, orgID uuid.UUID, target *entity.User) error {
	if err := authorizeScope(a, orgID); err != nil {
		return err
	}
	if target == nil {
		return ErrUserNotFound
	}
	if target.OrganizationID == nil || *target.OrganizationID != orgID {
		return ErrNotAMember
	}
	if target.ID == a.UserID {
		return ErrSelfMembership
	}
	if a.Role == entity.UserRolePlatformAdmin {
		return nil
	}
	if target.Role == entity.UserRoleAdmin || target.Role == entity.UserRolePlatformAdmin {
		return ErrTargetIsPrivileged
	}
	return nil
}

// CanRemove is the same rule the DELETE endpoint enforces, exposed per row so
// the team screen never has to re-implement it.
func CanRemove(a Actor, orgID uuid.UUID, target *entity.User) bool {
	return authorizeRemove(a, orgID, target) == nil
}

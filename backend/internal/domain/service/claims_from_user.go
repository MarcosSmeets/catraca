package service

import (
	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

// ClaimsFromUser builds the token claims that describe a user's identity and
// authority. It lives here, next to TokenClaims, because several use cases and
// handlers need to mint a token for a user and none of them should own a
// private copy of what belongs in the payload.
func ClaimsFromUser(u *entity.User) TokenClaims {
	c := TokenClaims{
		UserID: u.ID,
		Email:  u.Email,
		Role:   string(u.Role),
	}
	if u.OrganizationID != nil && *u.OrganizationID != uuid.Nil {
		id := *u.OrganizationID
		c.OrganizationID = &id
	}
	return c
}

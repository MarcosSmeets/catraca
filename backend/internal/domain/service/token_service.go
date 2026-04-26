package service

import (
	"github.com/google/uuid"
)

type TokenClaims struct {
	UserID           uuid.UUID
	Email            string
	Role             string
	OrganizationID   *uuid.UUID
	// SessionID identifies the device session this token belongs to. Refresh
	// rejects tokens whose session has been revoked (single-device policy).
	// Optional for legacy tokens issued before the feature shipped.
	SessionID        *uuid.UUID
}

type TokenPair struct {
	AccessToken  string
	RefreshToken string
}

type TokenService interface {
	GenerateTokenPair(claims TokenClaims) (*TokenPair, error)
	ValidateAccessToken(token string) (*TokenClaims, error)
	ValidateRefreshToken(token string) (*TokenClaims, error)
}

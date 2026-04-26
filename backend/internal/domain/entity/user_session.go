package entity

import (
	"time"

	"github.com/google/uuid"
)

// UserSession represents a single logged-in device for a user. Catraca enforces
// a single-active-session policy: a new login revokes any prior active sessions.
type UserSession struct {
	ID          uuid.UUID
	UserID      uuid.UUID
	DeviceLabel string
	IP          string
	CreatedAt   time.Time
	LastSeenAt  time.Time
	RevokedAt   *time.Time
}

func (s *UserSession) IsActive() bool {
	return s.RevokedAt == nil
}

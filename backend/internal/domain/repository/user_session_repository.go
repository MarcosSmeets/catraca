package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type UserSessionRepository interface {
	// CreateAndRevokeOthers atomically revokes every active session for the user
	// and inserts a new one. Returns the new session and the IDs of any sessions
	// that were revoked (so the caller can notify those devices).
	CreateAndRevokeOthers(ctx context.Context, userID uuid.UUID, deviceLabel, ip string) (*entity.UserSession, []uuid.UUID, error)
	// GetActive returns the session if it exists and is not revoked. Returns
	// ErrNotFound when revoked, deleted, or non-existent.
	GetActive(ctx context.Context, id uuid.UUID) (*entity.UserSession, error)
	// Revoke marks the given session as revoked (idempotent).
	Revoke(ctx context.Context, id uuid.UUID) error
	// TouchLastSeen bumps last_seen_at for the active session (best-effort).
	TouchLastSeen(ctx context.Context, id uuid.UUID) error
}

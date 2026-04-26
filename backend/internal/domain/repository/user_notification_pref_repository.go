package repository

import (
	"context"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type UserNotificationPrefRepository interface {
	List(ctx context.Context, userID uuid.UUID) ([]entity.UserNotificationPref, error)
	Upsert(ctx context.Context, p entity.UserNotificationPref) (entity.UserNotificationPref, error)
}

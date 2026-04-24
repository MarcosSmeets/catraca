package profile

import (
	"context"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

type NotificationsUseCase struct {
	repo repository.UserNotificationPrefRepository
}

func NewNotificationsUseCase(repo repository.UserNotificationPrefRepository) *NotificationsUseCase {
	return &NotificationsUseCase{repo: repo}
}

// List returns the user's notification preferences. If the user has no rows yet,
// the default set for all known groups is returned (without persisting) — first
// write through Update will materialize them.
func (u *NotificationsUseCase) List(ctx context.Context, userID uuid.UUID) ([]entity.UserNotificationPref, error) {
	rows, err := u.repo.List(ctx, userID)
	if err != nil {
		return nil, err
	}
	byGroup := make(map[entity.NotificationGroup]entity.UserNotificationPref, len(rows))
	for _, r := range rows {
		byGroup[r.Group] = r
	}
	out := make([]entity.UserNotificationPref, 0, len(entity.AllNotificationGroups()))
	for _, g := range entity.AllNotificationGroups() {
		if r, ok := byGroup[g]; ok {
			out = append(out, r)
			continue
		}
		out = append(out, entity.DefaultNotificationPref(userID, g))
	}
	return out, nil
}

type UpdateNotificationInput struct {
	UserID       uuid.UUID
	Group        entity.NotificationGroup
	ChannelEmail bool
	ChannelPush  bool
	ChannelSMS   bool
}

func (u *NotificationsUseCase) Update(ctx context.Context, in UpdateNotificationInput) (entity.UserNotificationPref, error) {
	return u.repo.Upsert(ctx, entity.UserNotificationPref{
		UserID:       in.UserID,
		Group:        in.Group,
		ChannelEmail: in.ChannelEmail,
		ChannelPush:  in.ChannelPush,
		ChannelSMS:   in.ChannelSMS,
	})
}

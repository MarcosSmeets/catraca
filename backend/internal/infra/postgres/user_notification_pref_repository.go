package postgres

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	pgdb "github.com/marcos-smeets/catraca/backend/internal/infra/postgres/db"
)

var _ repository.UserNotificationPrefRepository = (*UserNotificationPrefRepository)(nil)

type UserNotificationPrefRepository struct {
	pool    *pgxpool.Pool
	queries *pgdb.Queries
}

func NewUserNotificationPrefRepository(pool *pgxpool.Pool) *UserNotificationPrefRepository {
	return &UserNotificationPrefRepository{
		pool:    pool,
		queries: pgdb.New(pool),
	}
}

func (r *UserNotificationPrefRepository) List(ctx context.Context, userID uuid.UUID) ([]entity.UserNotificationPref, error) {
	rows, err := r.queries.ListUserNotificationPrefs(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("UserNotificationPrefRepository.List: %w", err)
	}
	out := make([]entity.UserNotificationPref, 0, len(rows))
	for _, row := range rows {
		out = append(out, dbNotificationPrefToEntity(row))
	}
	return out, nil
}

func (r *UserNotificationPrefRepository) Upsert(ctx context.Context, p entity.UserNotificationPref) (entity.UserNotificationPref, error) {
	row, err := r.queries.UpsertUserNotificationPref(ctx, pgdb.UpsertUserNotificationPrefParams{
		UserID:       p.UserID,
		GroupKey:     string(p.Group),
		ChannelEmail: p.ChannelEmail,
		ChannelPush:  p.ChannelPush,
		ChannelSms:   p.ChannelSMS,
	})
	if err != nil {
		return entity.UserNotificationPref{}, fmt.Errorf("UserNotificationPrefRepository.Upsert: %w", err)
	}
	return dbNotificationPrefToEntity(row), nil
}

func dbNotificationPrefToEntity(row pgdb.UserNotificationPref) entity.UserNotificationPref {
	return entity.UserNotificationPref{
		UserID:       row.UserID,
		Group:        entity.NotificationGroup(row.GroupKey),
		ChannelEmail: row.ChannelEmail,
		ChannelPush:  row.ChannelPush,
		ChannelSMS:   row.ChannelSms,
		UpdatedAt:    row.UpdatedAt,
	}
}

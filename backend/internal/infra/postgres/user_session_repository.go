package postgres

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var _ repository.UserSessionRepository = (*UserSessionRepository)(nil)

type UserSessionRepository struct {
	pool *pgxpool.Pool
}

func NewUserSessionRepository(pool *pgxpool.Pool) *UserSessionRepository {
	return &UserSessionRepository{pool: pool}
}

func (r *UserSessionRepository) CreateAndRevokeOthers(
	ctx context.Context,
	userID uuid.UUID,
	deviceLabel, ip string,
) (*entity.UserSession, []uuid.UUID, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return nil, nil, fmt.Errorf("UserSessionRepository.CreateAndRevokeOthers begin: %w", err)
	}
	defer tx.Rollback(ctx)

	rows, err := tx.Query(ctx, `
		UPDATE user_sessions
		SET revoked_at = NOW()
		WHERE user_id = $1 AND revoked_at IS NULL
		RETURNING id
	`, userID)
	if err != nil {
		return nil, nil, fmt.Errorf("UserSessionRepository.CreateAndRevokeOthers revoke: %w", err)
	}
	var revokedIDs []uuid.UUID
	for rows.Next() {
		var id uuid.UUID
		if err := rows.Scan(&id); err != nil {
			rows.Close()
			return nil, nil, fmt.Errorf("UserSessionRepository.CreateAndRevokeOthers scan revoked: %w", err)
		}
		revokedIDs = append(revokedIDs, id)
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, nil, err
	}

	row := tx.QueryRow(ctx, `
		INSERT INTO user_sessions (user_id, device_label, ip)
		VALUES ($1, $2, $3)
		RETURNING id, user_id, device_label, ip, created_at, last_seen_at, revoked_at
	`, userID, deviceLabel, ip)

	out := &entity.UserSession{}
	var revokedAt pgtype.Timestamptz
	if err := row.Scan(&out.ID, &out.UserID, &out.DeviceLabel, &out.IP, &out.CreatedAt, &out.LastSeenAt, &revokedAt); err != nil {
		return nil, nil, fmt.Errorf("UserSessionRepository.CreateAndRevokeOthers insert: %w", err)
	}
	if revokedAt.Valid {
		t := revokedAt.Time
		out.RevokedAt = &t
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, nil, fmt.Errorf("UserSessionRepository.CreateAndRevokeOthers commit: %w", err)
	}
	return out, revokedIDs, nil
}

func (r *UserSessionRepository) GetActive(ctx context.Context, id uuid.UUID) (*entity.UserSession, error) {
	row := r.pool.QueryRow(ctx, `
		SELECT id, user_id, device_label, ip, created_at, last_seen_at, revoked_at
		FROM user_sessions
		WHERE id = $1 AND revoked_at IS NULL
	`, id)
	out := &entity.UserSession{}
	var revokedAt pgtype.Timestamptz
	if err := row.Scan(&out.ID, &out.UserID, &out.DeviceLabel, &out.IP, &out.CreatedAt, &out.LastSeenAt, &revokedAt); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("UserSessionRepository.GetActive: %w", err)
	}
	return out, nil
}

func (r *UserSessionRepository) Revoke(ctx context.Context, id uuid.UUID) error {
	_, err := r.pool.Exec(ctx, `
		UPDATE user_sessions
		SET revoked_at = NOW()
		WHERE id = $1 AND revoked_at IS NULL
	`, id)
	if err != nil {
		return fmt.Errorf("UserSessionRepository.Revoke: %w", err)
	}
	return nil
}

func (r *UserSessionRepository) TouchLastSeen(ctx context.Context, id uuid.UUID) error {
	_, err := r.pool.Exec(ctx, `
		UPDATE user_sessions
		SET last_seen_at = NOW()
		WHERE id = $1 AND revoked_at IS NULL
	`, id)
	if err != nil {
		return fmt.Errorf("UserSessionRepository.TouchLastSeen: %w", err)
	}
	return nil
}

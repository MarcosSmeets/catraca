package postgres

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	pgdb "github.com/marcos-smeets/catraca/backend/internal/infra/postgres/db"
)

var _ repository.UserFavoriteSportRepository = (*UserFavoriteSportRepository)(nil)

type UserFavoriteSportRepository struct {
	pool    *pgxpool.Pool
	queries *pgdb.Queries
}

func NewUserFavoriteSportRepository(pool *pgxpool.Pool) *UserFavoriteSportRepository {
	return &UserFavoriteSportRepository{
		pool:    pool,
		queries: pgdb.New(pool),
	}
}

func (r *UserFavoriteSportRepository) List(ctx context.Context, userID uuid.UUID) ([]entity.FavoriteSport, error) {
	rows, err := r.queries.ListUserFavoriteSports(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("UserFavoriteSportRepository.List: %w", err)
	}
	out := make([]entity.FavoriteSport, 0, len(rows))
	for _, s := range rows {
		out = append(out, entity.FavoriteSport(s))
	}
	return out, nil
}

func (r *UserFavoriteSportRepository) Replace(ctx context.Context, userID uuid.UUID, sports []entity.FavoriteSport) error {
	tx, err := r.pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return fmt.Errorf("UserFavoriteSportRepository.Replace: begin tx: %w", err)
	}
	defer tx.Rollback(ctx) //nolint:errcheck

	q := r.queries.WithTx(tx)
	if err := q.DeleteUserFavoriteSports(ctx, userID); err != nil {
		return fmt.Errorf("UserFavoriteSportRepository.Replace: delete: %w", err)
	}
	for _, sp := range sports {
		if err := q.InsertUserFavoriteSport(ctx, pgdb.InsertUserFavoriteSportParams{UserID: userID, Sport: string(sp)}); err != nil {
			return fmt.Errorf("UserFavoriteSportRepository.Replace: insert %s: %w", sp, err)
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("UserFavoriteSportRepository.Replace: commit: %w", err)
	}
	return nil
}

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
	pgdb "github.com/marcos-smeets/catraca/backend/internal/infra/postgres/db"
)

var _ repository.UserPaymentMethodRepository = (*UserPaymentMethodRepository)(nil)

type UserPaymentMethodRepository struct {
	pool    *pgxpool.Pool
	queries *pgdb.Queries
}

func NewUserPaymentMethodRepository(pool *pgxpool.Pool) *UserPaymentMethodRepository {
	return &UserPaymentMethodRepository{
		pool:    pool,
		queries: pgdb.New(pool),
	}
}

func (r *UserPaymentMethodRepository) List(ctx context.Context, userID uuid.UUID) ([]*entity.UserPaymentMethod, error) {
	rows, err := r.queries.ListUserPaymentMethods(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("UserPaymentMethodRepository.List: %w", err)
	}
	out := make([]*entity.UserPaymentMethod, 0, len(rows))
	for _, row := range rows {
		out = append(out, dbPaymentMethodToEntity(row))
	}
	return out, nil
}

func (r *UserPaymentMethodRepository) Get(ctx context.Context, id, userID uuid.UUID) (*entity.UserPaymentMethod, error) {
	row, err := r.queries.GetUserPaymentMethod(ctx, pgdb.GetUserPaymentMethodParams{ID: id, UserID: userID})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("UserPaymentMethodRepository.Get: %w", err)
	}
	return dbPaymentMethodToEntity(row), nil
}

// Create inserts a payment method. If isPrimary is true, any existing primary
// for the same user is cleared in the same transaction.
func (r *UserPaymentMethodRepository) Create(ctx context.Context, m *entity.UserPaymentMethod) error {
	tx, err := r.pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return fmt.Errorf("UserPaymentMethodRepository.Create: begin tx: %w", err)
	}
	defer tx.Rollback(ctx) //nolint:errcheck

	q := r.queries.WithTx(tx)
	if m.IsPrimary {
		if err := q.ClearPrimaryUserPaymentMethod(ctx, m.UserID); err != nil {
			return fmt.Errorf("UserPaymentMethodRepository.Create: clear primary: %w", err)
		}
	}
	_, err = q.CreateUserPaymentMethod(ctx, pgdb.CreateUserPaymentMethodParams{
		ID:                   m.ID,
		UserID:               m.UserID,
		Brand:                m.Brand,
		Last4:                m.Last4,
		ExpMonth:             m.ExpMonth,
		ExpYear:              m.ExpYear,
		IsPrimary:            m.IsPrimary,
		AsaasCustomerID:      pgtype.Text{String: m.AsaasCustomerID, Valid: m.AsaasCustomerID != ""},
		AsaasCreditCardToken: pgtype.Text{String: m.AsaasCreditCardToken, Valid: m.AsaasCreditCardToken != ""},
	})
	if err != nil {
		return fmt.Errorf("UserPaymentMethodRepository.Create: insert: %w", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("UserPaymentMethodRepository.Create: commit: %w", err)
	}
	return nil
}

func (r *UserPaymentMethodRepository) Delete(ctx context.Context, id, userID uuid.UUID) error {
	if err := r.queries.DeleteUserPaymentMethod(ctx, pgdb.DeleteUserPaymentMethodParams{ID: id, UserID: userID}); err != nil {
		return fmt.Errorf("UserPaymentMethodRepository.Delete: %w", err)
	}
	return nil
}

func (r *UserPaymentMethodRepository) SetPrimary(ctx context.Context, id, userID uuid.UUID) error {
	tx, err := r.pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return fmt.Errorf("UserPaymentMethodRepository.SetPrimary: begin tx: %w", err)
	}
	defer tx.Rollback(ctx) //nolint:errcheck

	q := r.queries.WithTx(tx)
	if err := q.ClearPrimaryUserPaymentMethod(ctx, userID); err != nil {
		return fmt.Errorf("UserPaymentMethodRepository.SetPrimary: clear: %w", err)
	}
	if err := q.SetPrimaryUserPaymentMethod(ctx, pgdb.SetPrimaryUserPaymentMethodParams{ID: id, UserID: userID}); err != nil {
		return fmt.Errorf("UserPaymentMethodRepository.SetPrimary: set: %w", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("UserPaymentMethodRepository.SetPrimary: commit: %w", err)
	}
	return nil
}

func (r *UserPaymentMethodRepository) Count(ctx context.Context, userID uuid.UUID) (int, error) {
	n, err := r.queries.CountUserPaymentMethods(ctx, userID)
	if err != nil {
		return 0, fmt.Errorf("UserPaymentMethodRepository.Count: %w", err)
	}
	return int(n), nil
}

func dbPaymentMethodToEntity(row pgdb.UserPaymentMethod) *entity.UserPaymentMethod {
	return &entity.UserPaymentMethod{
		ID:                   row.ID,
		UserID:               row.UserID,
		Brand:                row.Brand,
		Last4:                row.Last4,
		ExpMonth:             row.ExpMonth,
		ExpYear:              row.ExpYear,
		IsPrimary:            row.IsPrimary,
		AsaasCustomerID:      row.AsaasCustomerID.String,
		AsaasCreditCardToken: row.AsaasCreditCardToken.String,
		CreatedAt:            row.CreatedAt,
	}
}

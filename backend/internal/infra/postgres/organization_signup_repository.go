package postgres

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgerrcode"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/infra/crypto"
	pgdb "github.com/marcos-smeets/catraca/backend/internal/infra/postgres/db"
)

var _ repository.OrganizationSignupRepository = (*OrganizationSignupRepository)(nil)

// OrganizationSignupRepository writes an entire onboarding in one transaction.
// It reuses the generated queries through WithTx rather than hand-rolling the
// INSERTs, so the user row keeps its encrypted phone and its column list stays
// defined in exactly one place.
type OrganizationSignupRepository struct {
	pool     *pgxpool.Pool
	queries  *pgdb.Queries
	phoneKey string
}

func NewOrganizationSignupRepository(pool *pgxpool.Pool, phoneKey string) *OrganizationSignupRepository {
	return &OrganizationSignupRepository{pool: pool, queries: pgdb.New(pool), phoneKey: phoneKey}
}

func (r *OrganizationSignupRepository) SlugExists(ctx context.Context, slug string) (bool, error) {
	var exists bool
	err := r.pool.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM organizations WHERE slug = $1 AND deleted_at IS NULL)`,
		slug).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("OrganizationSignupRepository.SlugExists: %w", err)
	}
	return exists, nil
}

func (r *OrganizationSignupRepository) Create(ctx context.Context, in repository.OrganizationSignup) error {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("OrganizationSignupRepository.Create: begin: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()

	q := r.queries.WithTx(tx)
	o := in.Organization
	if _, err := q.CreateOrganization(ctx, pgdb.CreateOrganizationParams{
		ID:                 o.ID,
		Name:               o.Name,
		Slug:               o.Slug,
		SubscriptionStatus: o.SubscriptionStatus,
		CountryCode:        o.CountryCode,
		Timezone:           o.Timezone,
		DefaultCurrency:    o.DefaultCurrency,
	}); err != nil {
		return mapSignupConstraint(err)
	}

	switch {
	case in.NewOwner != nil:
		u := in.NewOwner
		encPhone, encErr := crypto.Encrypt(u.Phone, r.phoneKey)
		if encErr != nil {
			return fmt.Errorf("OrganizationSignupRepository.Create: encrypt phone: %w", encErr)
		}
		if _, err := q.CreateUser(ctx, pgdb.CreateUserParams{
			ID:             u.ID,
			Name:           u.Name,
			Email:          u.Email,
			PasswordHash:   u.PasswordHash,
			CpfHash:        pgtype.Text{String: u.CPFHash, Valid: u.CPFHash != ""},
			Phone:          encPhone,
			Role:           string(in.OwnerRole),
			OrganizationID: pgtype.UUID{Bytes: o.ID, Valid: true},
			CountryCode:    u.CountryCode,
		}); err != nil {
			return mapSignupConstraint(err)
		}
	case in.PromoteUserID != nil:
		if err := q.SetUserOrganizationAndRole(ctx, pgdb.SetUserOrganizationAndRoleParams{
			ID:             *in.PromoteUserID,
			OrganizationID: pgtype.UUID{Bytes: o.ID, Valid: true},
			Role:           string(in.OwnerRole),
		}); err != nil {
			return mapSignupConstraint(err)
		}
	default:
		return errors.New("OrganizationSignupRepository.Create: no owner to attach")
	}

	if in.Payout != nil {
		if _, err := tx.Exec(ctx, payoutProfileUpsertSQL, payoutProfileUpsertArgs(in.Payout)...); err != nil {
			return fmt.Errorf("OrganizationSignupRepository.Create: payout profile: %w", err)
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("OrganizationSignupRepository.Create: commit: %w", err)
	}
	return nil
}

// mapSignupConstraint turns the two races worth reporting differently into
// domain errors. The slug probe cannot prevent either: two signups for the same
// club name can both pass it in the same instant, and the index is the arbiter.
func mapSignupConstraint(err error) error {
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) || pgErr.Code != pgerrcode.UniqueViolation {
		return fmt.Errorf("OrganizationSignupRepository.Create: %w", err)
	}
	switch pgErr.ConstraintName {
	case "idx_organizations_slug":
		return repository.ErrSlugTaken
	case "users_email_key", "idx_users_email":
		return repository.ErrDuplicateEmail
	}
	return fmt.Errorf("OrganizationSignupRepository.Create: %w", err)
}

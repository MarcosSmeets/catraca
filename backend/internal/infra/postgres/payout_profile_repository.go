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

var _ repository.OrganizationPayoutProfileRepository = (*OrganizationPayoutProfileRepository)(nil)

type OrganizationPayoutProfileRepository struct {
	pool *pgxpool.Pool
}

func NewOrganizationPayoutProfileRepository(pool *pgxpool.Pool) *OrganizationPayoutProfileRepository {
	return &OrganizationPayoutProfileRepository{pool: pool}
}

const payoutProfileColumns = `id, organization_id, legal_name, document_type, document_hash,
	document_last4, payout_country_code, payout_currency, status, completed_at, created_at, updated_at`

func (r *OrganizationPayoutProfileRepository) GetByOrganizationID(ctx context.Context, organizationID uuid.UUID) (*entity.OrganizationPayoutProfile, error) {
	row := r.pool.QueryRow(ctx,
		`SELECT `+payoutProfileColumns+` FROM organization_payout_profiles WHERE organization_id = $1`,
		organizationID)

	var (
		p           entity.OrganizationPayoutProfile
		completedAt pgtype.Timestamptz
	)
	err := row.Scan(&p.ID, &p.OrganizationID, &p.LegalName, &p.DocumentType, &p.DocumentHash,
		&p.DocumentLast4, &p.PayoutCountryCode, &p.PayoutCurrency, &p.Status, &completedAt,
		&p.CreatedAt, &p.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, repository.ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("OrganizationPayoutProfileRepository.GetByOrganizationID: %w", err)
	}
	if completedAt.Valid {
		t := completedAt.Time
		p.CompletedAt = &t
	}
	return &p, nil
}

func (r *OrganizationPayoutProfileRepository) Upsert(ctx context.Context, p *entity.OrganizationPayoutProfile) error {
	if _, err := r.pool.Exec(ctx, payoutProfileUpsertSQL, payoutProfileUpsertArgs(p)...); err != nil {
		return fmt.Errorf("OrganizationPayoutProfileRepository.Upsert: %w", err)
	}
	return nil
}

// The organization_id unique constraint makes this idempotent: the first write
// for a tenant inserts, every later one replaces the identity in place, so a
// profile is never duplicated and never silently forked.
const payoutProfileUpsertSQL = `
INSERT INTO organization_payout_profiles
	(id, organization_id, legal_name, document_type, document_hash, document_last4,
	 payout_country_code, payout_currency, status, completed_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
ON CONFLICT (organization_id) DO UPDATE SET
	legal_name = EXCLUDED.legal_name,
	document_type = EXCLUDED.document_type,
	document_hash = EXCLUDED.document_hash,
	document_last4 = EXCLUDED.document_last4,
	payout_country_code = EXCLUDED.payout_country_code,
	payout_currency = EXCLUDED.payout_currency,
	status = EXCLUDED.status,
	completed_at = EXCLUDED.completed_at`

func payoutProfileUpsertArgs(p *entity.OrganizationPayoutProfile) []any {
	var completedAt pgtype.Timestamptz
	if p.CompletedAt != nil {
		completedAt = pgtype.Timestamptz{Time: *p.CompletedAt, Valid: true}
	}
	id := p.ID
	if id == uuid.Nil {
		id = uuid.New()
	}
	return []any{id, p.OrganizationID, p.LegalName, p.DocumentType, p.DocumentHash,
		p.DocumentLast4, p.PayoutCountryCode, p.PayoutCurrency, p.Status, completedAt}
}

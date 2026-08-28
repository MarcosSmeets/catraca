package postgres

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

type FinanceRepository struct{ pool *pgxpool.Pool }

func NewFinanceRepository(pool *pgxpool.Pool) *FinanceRepository {
	return &FinanceRepository{pool: pool}
}

func (r *FinanceRepository) GetPaymentAccount(ctx context.Context, orgID uuid.UUID) (*entity.OrganizationPaymentAccount, error) {
	const q = `SELECT id, organization_id, provider, country_code, currency, provider_account_id,
status, charges_enabled, payouts_enabled, details_submitted, created_at, updated_at
FROM organization_payment_accounts WHERE organization_id=$1 ORDER BY created_at LIMIT 1`
	var a entity.OrganizationPaymentAccount
	err := r.pool.QueryRow(ctx, q, orgID).Scan(&a.ID, &a.OrganizationID, &a.Provider, &a.CountryCode,
		&a.Currency, &a.ProviderAccountID, &a.Status, &a.ChargesEnabled, &a.PayoutsEnabled,
		&a.DetailsSubmitted, &a.CreatedAt, &a.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, repository.ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("get payment account: %w", err)
	}
	return &a, nil
}

func (r *FinanceRepository) GetSummary(ctx context.Context, orgID uuid.UUID) ([]entity.FinanceSummary, error) {
	const q = `WITH settlements AS (
SELECT currency,SUM(gross_cents) gross,SUM(fees_cents) fees,SUM(refunds_cents) refunds,SUM(net_cents) net
FROM event_settlements WHERE organization_id=$1 GROUP BY currency), payouts AS (
SELECT currency,SUM(amount_cents) FILTER (WHERE status IN ('pending','processing')) pending,
SUM(amount_cents) FILTER (WHERE status='paid') paid FROM payout_transfers WHERE organization_id=$1 GROUP BY currency)
SELECT s.currency,s.gross,s.fees,s.refunds,s.net,COALESCE(p.pending,0),COALESCE(p.paid,0)
FROM settlements s LEFT JOIN payouts p USING(currency) ORDER BY s.currency`
	rows, err := r.pool.Query(ctx, q, orgID)
	if err != nil {
		return nil, fmt.Errorf("finance summary: %w", err)
	}
	defer rows.Close()
	out := make([]entity.FinanceSummary, 0)
	for rows.Next() {
		var v entity.FinanceSummary
		if err := rows.Scan(&v.Currency, &v.GrossCents, &v.FeeCents, &v.RefundCents, &v.NetCents, &v.PendingPayoutCents, &v.PaidPayoutCents); err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}

func (r *FinanceRepository) ListTransactions(ctx context.Context, orgID uuid.UUID, limit, offset int) ([]entity.LedgerTransaction, error) {
	const q = `SELECT t.id,t.event_id,t.transaction_type,t.description,t.currency,
COALESCE(SUM(e.amount_cents) FILTER (WHERE e.direction='credit'),0),t.occurred_at
FROM ledger_transactions t LEFT JOIN ledger_entries e ON e.transaction_id=t.id
WHERE t.organization_id=$1 GROUP BY t.id ORDER BY t.occurred_at DESC,t.id DESC LIMIT $2 OFFSET $3`
	rows, err := r.pool.Query(ctx, q, orgID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("list finance transactions: %w", err)
	}
	defer rows.Close()
	out := make([]entity.LedgerTransaction, 0)
	for rows.Next() {
		var v entity.LedgerTransaction
		if err := rows.Scan(&v.ID, &v.EventID, &v.Type, &v.Description, &v.Currency, &v.AmountCents, &v.OccurredAt); err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}

func (r *FinanceRepository) ListPayouts(ctx context.Context, orgID uuid.UUID, limit, offset int) ([]entity.PayoutTransfer, error) {
	const q = `SELECT p.id,s.event_id,p.provider,p.currency,p.status,p.failure_code,p.amount_cents,p.created_at,p.updated_at
FROM payout_transfers p JOIN event_settlements s ON s.id=p.settlement_id
WHERE p.organization_id=$1 ORDER BY p.created_at DESC,p.id DESC LIMIT $2 OFFSET $3`
	rows, err := r.pool.Query(ctx, q, orgID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("list payouts: %w", err)
	}
	defer rows.Close()
	out := make([]entity.PayoutTransfer, 0)
	for rows.Next() {
		var v entity.PayoutTransfer
		if err := rows.Scan(&v.ID, &v.EventID, &v.Provider, &v.Currency, &v.Status, &v.FailureCode, &v.AmountCents, &v.CreatedAt, &v.UpdatedAt); err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}

var _ repository.FinanceRepository = (*FinanceRepository)(nil)

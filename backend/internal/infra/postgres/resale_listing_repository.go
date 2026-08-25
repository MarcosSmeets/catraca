package postgres

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	pgdb "github.com/marcos-smeets/catraca/backend/internal/infra/postgres/db"
)

var _ repository.ResaleListingRepository = (*ResaleListingRepository)(nil)

type ResaleListingRepository struct {
	pool    *pgxpool.Pool
	queries *pgdb.Queries
}

const resaleMarketplaceBase = ` FROM ticket_resale_listings l JOIN tickets t ON t.id=l.ticket_id JOIN events e ON e.id=t.event_id JOIN venues v ON v.id=e.venue_id JOIN organizations o ON o.id=v.organization_id JOIN seats s ON s.id=t.seat_id WHERE l.status='active' AND t.status='VALID' AND e.starts_at>NOW() AND e.deleted_at IS NULL AND o.deleted_at IS NULL AND ($1='' OR e.home_team ILIKE '%'||$1||'%' OR e.away_team ILIKE '%'||$1||'%') AND ($2='' OR o.slug=$2) AND ($3::uuid IS NULL OR t.event_id=$3) AND ($4='' OR s.section=$4) AND ($5::bigint IS NULL OR l.price_cents >= $5) AND ($6::bigint IS NULL OR l.price_cents <= $6) AND ($7::timestamptz IS NULL OR e.starts_at >= $7) AND ($8::timestamptz IS NULL OR e.starts_at <= $8) AND ($9='' OR e.sport=$9)`

func (r *ResaleListingRepository) ListActiveMarketplacePaginated(ctx context.Context, f repository.ResaleMarketplaceFilter) ([]repository.ResaleListingMarketplaceRow, int64, error) {
	var event any
	if f.EventID != nil {
		event = *f.EventID
	}
	var min, max, from, to any
	if f.MinPriceCents != nil {
		min = *f.MinPriceCents
	}
	if f.MaxPriceCents != nil {
		max = *f.MaxPriceCents
	}
	if f.StartsFrom != nil {
		from = *f.StartsFrom
	}
	if f.StartsTo != nil {
		to = *f.StartsTo
	}
	args := []any{f.Query, f.OrganizationSlug, event, f.Section, min, max, from, to, f.Sport}
	var total int64
	if err := r.pool.QueryRow(ctx, `SELECT count(*)`+resaleMarketplaceBase, args...).Scan(&total); err != nil {
		return nil, 0, err
	}
	order := "e.starts_at ASC,l.price_cents ASC,l.created_at ASC"
	switch f.Sort {
	case "price_asc":
		order = "l.price_cents ASC,e.starts_at ASC"
	case "price_desc":
		order = "l.price_cents DESC,e.starts_at ASC"
	case "newest":
		order = "l.created_at DESC"
	}
	args = append(args, f.Limit, f.Offset)
	rows, err := r.pool.Query(ctx, `SELECT l.id,l.ticket_id,l.price_cents,l.status,l.created_at,t.event_id,e.starts_at,e.home_team,e.away_team,o.slug,s.section,s.row,s.number`+resaleMarketplaceBase+` ORDER BY `+order+` LIMIT $10 OFFSET $11`, args...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()
	out := make([]repository.ResaleListingMarketplaceRow, 0)
	for rows.Next() {
		var x repository.ResaleListingMarketplaceRow
		if err := rows.Scan(&x.ID, &x.TicketID, &x.PriceCents, &x.Status, &x.CreatedAt, &x.EventID, &x.EventStartsAt, &x.HomeTeam, &x.AwayTeam, &x.OrganizationSlug, &x.SeatSection, &x.SeatRow, &x.SeatNumber); err != nil {
			return nil, 0, err
		}
		out = append(out, x)
	}
	return out, total, rows.Err()
}

func NewResaleListingRepository(pool *pgxpool.Pool) *ResaleListingRepository {
	return &ResaleListingRepository{pool: pool, queries: pgdb.New(pool)}
}

func (r *ResaleListingRepository) Insert(ctx context.Context, listing repository.ResaleListing) error {
	_, err := r.queries.InsertTicketResaleListing(ctx, pgdb.InsertTicketResaleListingParams{
		ID:           listing.ID,
		TicketID:     listing.TicketID,
		SellerUserID: listing.SellerUserID,
		PriceCents:   listing.PriceCents,
		Status:       listing.Status,
	})
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return repository.ErrConflict
		}
		return fmt.Errorf("ResaleListingRepository.Insert: %w", err)
	}
	return nil
}

func (r *ResaleListingRepository) GetByID(ctx context.Context, id uuid.UUID) (*repository.ResaleListing, error) {
	row, err := r.queries.GetTicketResaleListingByID(ctx, id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("ResaleListingRepository.GetByID: %w", err)
	}
	return dbResaleListing(row), nil
}

func (r *ResaleListingRepository) IsActiveAndEligible(ctx context.Context, id uuid.UUID) (bool, error) {
	var eligible bool
	err := r.pool.QueryRow(ctx, `SELECT EXISTS (
		SELECT 1
		FROM ticket_resale_listings l
		JOIN tickets t ON t.id = l.ticket_id
		JOIN events e ON e.id = t.event_id
		JOIN venues v ON v.id = e.venue_id
		JOIN organizations o ON o.id = v.organization_id
		WHERE l.id = $1
		  AND l.status = 'active'
		  AND t.status = 'VALID'
		  AND e.starts_at > NOW()
		  AND e.deleted_at IS NULL
		  AND o.deleted_at IS NULL
	)`, id).Scan(&eligible)
	if err != nil {
		return false, fmt.Errorf("ResaleListingRepository.IsActiveAndEligible: %w", err)
	}
	return eligible, nil
}

func (r *ResaleListingRepository) GetActiveByTicketID(ctx context.Context, ticketID uuid.UUID) (*repository.ResaleListing, error) {
	row, err := r.queries.GetActiveTicketResaleListingByTicketID(ctx, ticketID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("ResaleListingRepository.GetActiveByTicketID: %w", err)
	}
	return dbResaleListing(row), nil
}

func (r *ResaleListingRepository) ListActiveByEventID(ctx context.Context, eventID uuid.UUID) ([]repository.ResaleListingEventRow, error) {
	rows, err := r.queries.ListActiveResaleListingsByEventID(ctx, eventID)
	if err != nil {
		return nil, fmt.Errorf("ResaleListingRepository.ListActiveByEventID: %w", err)
	}
	out := make([]repository.ResaleListingEventRow, 0, len(rows))
	for _, row := range rows {
		out = append(out, repository.ResaleListingEventRow{
			ID:           row.ID,
			TicketID:     row.TicketID,
			SellerUserID: row.SellerUserID,
			PriceCents:   row.PriceCents,
			Status:       row.Status,
			CreatedAt:    row.CreatedAt,
			UpdatedAt:    row.UpdatedAt,
			EventID:      row.EventID,
			SeatSection:  row.SeatSection,
			SeatRow:      row.SeatRow,
			SeatNumber:   row.SeatNumber,
		})
	}
	return out, nil
}

func (r *ResaleListingRepository) ListActiveMarketplace(ctx context.Context) ([]repository.ResaleListingMarketplaceRow, error) {
	rows, err := r.queries.ListActiveResaleListingsGlobal(ctx)
	if err != nil {
		return nil, fmt.Errorf("ResaleListingRepository.ListActiveMarketplace: %w", err)
	}
	out := make([]repository.ResaleListingMarketplaceRow, 0, len(rows))
	for _, row := range rows {
		out = append(out, repository.ResaleListingMarketplaceRow{
			ID:               row.ID,
			TicketID:         row.TicketID,
			PriceCents:       row.PriceCents,
			Status:           row.Status,
			CreatedAt:        row.CreatedAt,
			EventID:          row.EventID,
			EventStartsAt:    row.EventStartsAt,
			HomeTeam:         row.EventHomeTeam,
			AwayTeam:         row.EventAwayTeam,
			OrganizationSlug: row.OrganizationSlug,
			SeatSection:      row.SeatSection,
			SeatRow:          row.SeatRow,
			SeatNumber:       row.SeatNumber,
		})
	}
	return out, nil
}

func (r *ResaleListingRepository) ListBySellerUserID(ctx context.Context, sellerUserID uuid.UUID) ([]repository.ResaleListing, error) {
	rows, err := r.queries.ListTicketResaleListingsBySellerUserID(ctx, sellerUserID)
	if err != nil {
		return nil, fmt.Errorf("ResaleListingRepository.ListBySellerUserID: %w", err)
	}
	out := make([]repository.ResaleListing, 0, len(rows))
	for _, row := range rows {
		out = append(out, *dbResaleListing(row))
	}
	return out, nil
}

func (r *ResaleListingRepository) Cancel(ctx context.Context, id, sellerUserID uuid.UUID) error {
	if err := r.queries.CancelTicketResaleListing(ctx, pgdb.CancelTicketResaleListingParams{
		ID:           id,
		SellerUserID: sellerUserID,
	}); err != nil {
		return fmt.Errorf("ResaleListingRepository.Cancel: %w", err)
	}
	return nil
}

func (r *ResaleListingRepository) MarkSold(ctx context.Context, id uuid.UUID) error {
	if err := r.queries.MarkTicketResaleListingSold(ctx, id); err != nil {
		return fmt.Errorf("ResaleListingRepository.MarkSold: %w", err)
	}
	return nil
}

// FulfillPaidOrder atomically marks the resale listing sold, transfers the
// ticket and marks the matching order paid. Row locks serialize duplicate and
// competing webhook deliveries for the same listing.
func (r *ResaleListingRepository) FulfillPaidOrder(ctx context.Context, orderID, listingID, buyerUserID uuid.UUID) error {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("fulfill resale paid order: begin: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var orderStatus, orderKind string
	var orderBuyer uuid.UUID
	var orderListingID pgtype.UUID
	err = tx.QueryRow(ctx, `SELECT status,kind,user_id,resale_listing_id FROM orders WHERE id=$1 FOR UPDATE`, orderID).Scan(&orderStatus, &orderKind, &orderBuyer, &orderListingID)
	if errors.Is(err, pgx.ErrNoRows) {
		return repository.ErrNotFound
	}
	if err != nil {
		return fmt.Errorf("fulfill resale paid order: lock order: %w", err)
	}
	if orderKind != "resale" || !orderListingID.Valid || orderListingID.Bytes != listingID || orderBuyer != buyerUserID {
		return repository.ErrConflict
	}
	if orderStatus != "PENDING" && orderStatus != "PAID" {
		return repository.ErrConflict
	}

	var listingStatus string
	var ticketID, sellerUserID uuid.UUID
	err = tx.QueryRow(ctx, `SELECT status,ticket_id,seller_user_id FROM ticket_resale_listings WHERE id=$1 FOR UPDATE`, listingID).Scan(&listingStatus, &ticketID, &sellerUserID)
	if errors.Is(err, pgx.ErrNoRows) {
		return repository.ErrNotFound
	}
	if err != nil {
		return fmt.Errorf("fulfill resale paid order: lock listing: %w", err)
	}

	var holderUserID uuid.UUID
	var ticketStatus string
	var eventStartsAt time.Time
	var eventDeletedAt, organizationDeletedAt pgtype.Timestamptz
	err = tx.QueryRow(ctx, `
		SELECT t.holder_user_id,t.status,e.starts_at,e.deleted_at,o.deleted_at
		FROM tickets t
		JOIN events e ON e.id=t.event_id
		JOIN venues v ON v.id=e.venue_id
		JOIN organizations o ON o.id=v.organization_id
		WHERE t.id=$1
		FOR UPDATE OF t,e,o`, ticketID).Scan(&holderUserID, &ticketStatus, &eventStartsAt, &eventDeletedAt, &organizationDeletedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return repository.ErrNotFound
	}
	if err != nil {
		return fmt.Errorf("fulfill resale paid order: lock ticket: %w", err)
	}

	// Only the already-paid matching order is idempotent. A second pending
	// order must never inherit a transfer merely because it has the same buyer.
	if listingStatus == "sold" && holderUserID == buyerUserID && orderStatus == "PAID" {
		if err := tx.Commit(ctx); err != nil {
			return fmt.Errorf("fulfill resale paid order: commit idempotent result: %w", err)
		}
		return nil
	}
	if listingStatus != "active" || holderUserID != sellerUserID || ticketStatus != "VALID" || !eventStartsAt.After(time.Now()) || eventDeletedAt.Valid || organizationDeletedAt.Valid {
		return repository.ErrConflict
	}

	tag, err := tx.Exec(ctx, `UPDATE ticket_resale_listings SET status='sold' WHERE id=$1 AND status='active'`, listingID)
	if err != nil || tag.RowsAffected() != 1 {
		if err != nil {
			return fmt.Errorf("fulfill resale paid order: mark listing sold: %w", err)
		}
		return repository.ErrConflict
	}
	newQRCode := "CATRACA-TK-" + uuid.NewString()[:8]
	tag, err = tx.Exec(ctx, `UPDATE tickets SET holder_user_id=$2,qr_code=$4 WHERE id=$1 AND holder_user_id=$3`, ticketID, buyerUserID, sellerUserID, newQRCode)
	if err != nil || tag.RowsAffected() != 1 {
		if err != nil {
			return fmt.Errorf("fulfill resale paid order: transfer ticket: %w", err)
		}
		return repository.ErrConflict
	}
	tag, err = tx.Exec(ctx, `UPDATE orders SET status='PAID' WHERE id=$1 AND status IN ('PENDING','PAID')`, orderID)
	if err != nil || tag.RowsAffected() != 1 {
		if err != nil {
			return fmt.Errorf("fulfill resale paid order: mark order paid: %w", err)
		}
		return repository.ErrConflict
	}
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("fulfill resale paid order: commit: %w", err)
	}
	return nil
}

func (r *ResaleListingRepository) HasPendingOrderForListing(ctx context.Context, listingID uuid.UUID) (bool, error) {
	ok, err := r.queries.HasPendingResaleOrderForListing(ctx, pgtype.UUID{Bytes: listingID, Valid: true})
	if err != nil {
		return false, fmt.Errorf("ResaleListingRepository.HasPendingOrderForListing: %w", err)
	}
	return ok, nil
}

func dbResaleListing(row pgdb.TicketResaleListing) *repository.ResaleListing {
	return &repository.ResaleListing{
		ID:           row.ID,
		TicketID:     row.TicketID,
		SellerUserID: row.SellerUserID,
		PriceCents:   row.PriceCents,
		Status:       row.Status,
		CreatedAt:    row.CreatedAt,
		UpdatedAt:    row.UpdatedAt,
	}
}

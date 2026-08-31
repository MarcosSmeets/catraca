package postgres

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	pgdb "github.com/marcos-smeets/catraca/backend/internal/infra/postgres/db"
	"github.com/jackc/pgx/v5/pgtype"
)

var _ repository.TicketRepository = (*TicketRepository)(nil)

const ticketDetailsQuery = `
SELECT
    t.id, t.order_id, t.event_id, t.seat_id, t.holder_user_id, t.qr_code, t.status, t.purchased_at, t.created_at, t.updated_at,
    e.title, e.event_format, e.home_team, e.away_team, e.league, e.sport, e.starts_at, e.image_url,
    v.name  AS venue_name, v.city AS venue_city, v.state AS venue_state,
    s.section, s.row, s.number, s.price_cents
FROM tickets t
JOIN orders   o ON o.id = t.order_id
JOIN events   e ON e.id = t.event_id
JOIN seats    s ON s.id = t.seat_id
JOIN venues   v ON v.id = e.venue_id
WHERE t.holder_user_id = $1
ORDER BY t.purchased_at DESC
`

const ticketDetailsQueryByID = `
SELECT
    t.id, t.order_id, t.event_id, t.seat_id, t.holder_user_id, t.qr_code, t.status, t.purchased_at, t.created_at, t.updated_at,
    e.title, e.event_format, e.home_team, e.away_team, e.league, e.sport, e.starts_at, e.image_url,
    v.name  AS venue_name, v.city AS venue_city, v.state AS venue_state,
    s.section, s.row, s.number, s.price_cents
FROM tickets t
JOIN orders   o ON o.id = t.order_id
JOIN events   e ON e.id = t.event_id
JOIN seats    s ON s.id = t.seat_id
JOIN venues   v ON v.id = e.venue_id
WHERE t.id = $1
`

type TicketRepository struct {
	pool    *pgxpool.Pool
	queries *pgdb.Queries
}

func NewTicketRepository(pool *pgxpool.Pool) *TicketRepository {
	return &TicketRepository{
		pool:    pool,
		queries: pgdb.New(pool),
	}
}

func (r *TicketRepository) Create(ctx context.Context, t *entity.Ticket) error {
	_, err := r.queries.CreateTicket(ctx, pgdb.CreateTicketParams{
		ID:           t.ID,
		OrderID:      t.OrderID,
		EventID:      t.EventID,
		SeatID:       t.SeatID,
		QrCode:       t.QRCode,
		Status:       t.Status.String(),
		PurchasedAt:  t.PurchasedAt,
		HolderUserID: t.HolderUserID,
	})
	if err != nil {
		return fmt.Errorf("TicketRepository.Create: %w", err)
	}
	return nil
}

func (r *TicketRepository) GetByID(ctx context.Context, id uuid.UUID) (*entity.Ticket, error) {
	row, err := r.queries.GetTicketByID(ctx, id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("TicketRepository.GetByID: %w", err)
	}
	return dbTicketToEntity(row), nil
}

func (r *TicketRepository) GetByIDWithDetails(ctx context.Context, id uuid.UUID) (*repository.TicketWithDetails, error) {
	row := r.pool.QueryRow(ctx, ticketDetailsQueryByID, id)
	d, err := scanTicketDetails(row)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("TicketRepository.GetByIDWithDetails: %w", err)
	}
	return d, nil
}

func (r *TicketRepository) ListByUserID(ctx context.Context, userID uuid.UUID) ([]*entity.Ticket, error) {
	rows, err := r.queries.ListTicketsByUserID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("TicketRepository.ListByUserID: %w", err)
	}
	tickets := make([]*entity.Ticket, 0, len(rows))
	for _, row := range rows {
		tickets = append(tickets, dbTicketToEntity(row))
	}
	return tickets, nil
}

func (r *TicketRepository) ListByUserIDWithDetails(ctx context.Context, userID uuid.UUID) ([]*repository.TicketWithDetails, error) {
	rows, err := r.pool.Query(ctx, ticketDetailsQuery, userID)
	if err != nil {
		return nil, fmt.Errorf("TicketRepository.ListByUserIDWithDetails: %w", err)
	}
	defer rows.Close()

	var tickets []*repository.TicketWithDetails
	for rows.Next() {
		d, err := scanTicketDetails(rows)
		if err != nil {
			return nil, fmt.Errorf("TicketRepository.ListByUserIDWithDetails scan: %w", err)
		}
		tickets = append(tickets, d)
	}
	return tickets, rows.Err()
}

const ticketScopeUpcomingWhere = `t.status = 'VALID' AND e.starts_at >= NOW()`
const ticketScopePastWhere = `NOT (t.status = 'VALID' AND e.starts_at >= NOW())`

func (r *TicketRepository) ListByUserIDWithDetailsPaginated(
	ctx context.Context,
	userID uuid.UUID,
	scope repository.TicketScope,
	limit, offset int,
) ([]*repository.TicketWithDetails, int64, error) {
	var scopeWhere string
	switch scope {
	case repository.TicketScopeUpcoming:
		scopeWhere = ticketScopeUpcomingWhere
	case repository.TicketScopePast:
		scopeWhere = ticketScopePastWhere
	default:
		return nil, 0, fmt.Errorf("TicketRepository.ListByUserIDWithDetailsPaginated: unknown scope %q", scope)
	}

	countSQL := fmt.Sprintf(`
		SELECT COUNT(*)
		FROM tickets t
		JOIN events e ON e.id = t.event_id
		WHERE t.holder_user_id = $1 AND %s
	`, scopeWhere)

	var total int64
	if err := r.pool.QueryRow(ctx, countSQL, userID).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("TicketRepository.ListByUserIDWithDetailsPaginated count: %w", err)
	}

	listSQL := fmt.Sprintf(`
		SELECT
		    t.id, t.order_id, t.event_id, t.seat_id, t.holder_user_id, t.qr_code, t.status, t.purchased_at, t.created_at, t.updated_at,
		    e.title, e.event_format, e.home_team, e.away_team, e.league, e.sport, e.starts_at, e.image_url,
		    v.name  AS venue_name, v.city AS venue_city, v.state AS venue_state,
		    s.section, s.row, s.number, s.price_cents
		FROM tickets t
		JOIN orders   o ON o.id = t.order_id
		JOIN events   e ON e.id = t.event_id
		JOIN seats    s ON s.id = t.seat_id
		JOIN venues   v ON v.id = e.venue_id
		WHERE t.holder_user_id = $1 AND %s
		ORDER BY t.purchased_at DESC
		LIMIT $2 OFFSET $3
	`, scopeWhere)

	rows, err := r.pool.Query(ctx, listSQL, userID, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("TicketRepository.ListByUserIDWithDetailsPaginated: %w", err)
	}
	defer rows.Close()

	var tickets []*repository.TicketWithDetails
	for rows.Next() {
		d, err := scanTicketDetails(rows)
		if err != nil {
			return nil, 0, fmt.Errorf("TicketRepository.ListByUserIDWithDetailsPaginated scan: %w", err)
		}
		tickets = append(tickets, d)
	}
	if err := rows.Err(); err != nil {
		return nil, 0, err
	}
	return tickets, total, nil
}

func (r *TicketRepository) ListByOrderID(ctx context.Context, orderID uuid.UUID) ([]*entity.Ticket, error) {
	rows, err := r.queries.ListTicketsByOrderID(ctx, orderID)
	if err != nil {
		return nil, fmt.Errorf("TicketRepository.ListByOrderID: %w", err)
	}
	tickets := make([]*entity.Ticket, 0, len(rows))
	for _, row := range rows {
		tickets = append(tickets, dbTicketToEntity(row))
	}
	return tickets, nil
}

const getTicketByQRCode = `
SELECT id, order_id, event_id, seat_id, holder_user_id, qr_code, status, used_at, purchased_at, created_at, updated_at
FROM tickets
WHERE LOWER(qr_code) = LOWER($1)
`

func (r *TicketRepository) GetByQRCode(ctx context.Context, qrCode string) (*entity.Ticket, error) {
	row := r.pool.QueryRow(ctx, getTicketByQRCode, qrCode)
	var (
		t      entity.Ticket
		usedAt pgtype.Timestamptz
	)
	err := row.Scan(
		&t.ID,
		&t.OrderID,
		&t.EventID,
		&t.SeatID,
		&t.HolderUserID,
		&t.QRCode,
		&t.Status,
		&usedAt,
		&t.PurchasedAt,
		&t.CreatedAt,
		&t.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("TicketRepository.GetByQRCode: %w", err)
	}
	if usedAt.Valid {
		ts := usedAt.Time
		t.UsedAt = &ts
	}
	return &t, nil
}

func (r *TicketRepository) UpdateStatus(ctx context.Context, id uuid.UUID, status entity.TicketStatus, usedAt *time.Time) error {
	var pgUsedAt pgtype.Timestamptz
	if usedAt != nil {
		pgUsedAt = pgtype.Timestamptz{Time: *usedAt, Valid: true}
	}
	_, err := r.pool.Exec(ctx,
		`UPDATE tickets SET status = $2, used_at = $3, updated_at = NOW() WHERE id = $1`,
		id, status.String(), pgUsedAt,
	)
	if err != nil {
		return fmt.Errorf("TicketRepository.UpdateStatus: %w", err)
	}
	return nil
}

func (r *TicketRepository) UpdateHolderUserID(ctx context.Context, ticketID, holderUserID uuid.UUID) error {
	if err := r.queries.UpdateTicketHolderUserID(ctx, pgdb.UpdateTicketHolderUserIDParams{
		ID:           ticketID,
		HolderUserID: holderUserID,
	}); err != nil {
		return fmt.Errorf("TicketRepository.UpdateHolderUserID: %w", err)
	}
	return nil
}

// scanner is implemented by both pgx.Row and pgx.Rows
type scanner interface {
	Scan(dest ...any) error
}

func scanTicketDetails(row scanner) (*repository.TicketWithDetails, error) {
	var (
		d        repository.TicketWithDetails
		startsAt time.Time
	)
	err := row.Scan(
		&d.ID,
		&d.OrderID,
		&d.EventID,
		&d.SeatID,
		&d.HolderUserID,
		&d.QRCode,
		&d.Status,
		&d.PurchasedAt,
		&d.CreatedAt,
		&d.UpdatedAt,
		&d.EventTitle,
		&d.EventFormat,
		&d.EventHomeTeam,
		&d.EventAwayTeam,
		&d.EventLeague,
		&d.EventSport,
		&startsAt,
		&d.EventImageURL,
		&d.VenueName,
		&d.VenueCity,
		&d.VenueState,
		&d.SeatSection,
		&d.SeatRow,
		&d.SeatNumber,
		&d.SeatPriceCents,
	)
	if err != nil {
		return nil, err
	}
	d.EventStartsAt = startsAt
	return &d, nil
}

func dbTicketToEntity(t pgdb.Ticket) *entity.Ticket {
	out := &entity.Ticket{
		ID:           t.ID,
		OrderID:      t.OrderID,
		EventID:      t.EventID,
		SeatID:       t.SeatID,
		HolderUserID: t.HolderUserID,
		QRCode:       t.QrCode,
		Status:       entity.TicketStatus(t.Status),
		PurchasedAt:  t.PurchasedAt,
		CreatedAt:    t.CreatedAt,
		UpdatedAt:    t.UpdatedAt,
	}
	if t.UsedAt.Valid {
		ts := t.UsedAt.Time
		out.UsedAt = &ts
	}
	return out
}

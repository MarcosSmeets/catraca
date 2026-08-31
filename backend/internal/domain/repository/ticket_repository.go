package repository

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

// TicketWithDetails extends a Ticket with denormalized event and seat data.
type TicketWithDetails struct {
	entity.Ticket
	// Event fields
	EventTitle string
	// Whether the event has an opponent. A road race has none, so its ticket
	// must lead with the event title instead of "home vs away".
	EventFormat   string
	EventHomeTeam string
	EventAwayTeam string
	EventLeague   string
	EventSport    string
	EventStartsAt time.Time
	EventImageURL string
	VenueName     string
	VenueCity     string
	VenueState    string
	// Seat fields
	SeatSection    string
	SeatRow        string
	SeatNumber     string
	SeatPriceCents int64
}

// TicketScope filters a paginated ticket list by lifecycle stage.
type TicketScope string

const (
	TicketScopeUpcoming TicketScope = "upcoming" // status=VALID AND event.starts_at >= NOW()
	TicketScopePast     TicketScope = "past"     // everything else (USED / EXPIRED / CANCELLED / VALID past event)
)

type TicketRepository interface {
	Create(ctx context.Context, ticket *entity.Ticket) error
	GetByID(ctx context.Context, id uuid.UUID) (*entity.Ticket, error)
	GetByIDWithDetails(ctx context.Context, id uuid.UUID) (*TicketWithDetails, error)
	GetByQRCode(ctx context.Context, qrCode string) (*entity.Ticket, error)
	UpdateStatus(ctx context.Context, id uuid.UUID, status entity.TicketStatus, usedAt *time.Time) error
	UpdateHolderUserID(ctx context.Context, ticketID, holderUserID uuid.UUID) error
	ListByUserID(ctx context.Context, userID uuid.UUID) ([]*entity.Ticket, error)
	ListByUserIDWithDetails(ctx context.Context, userID uuid.UUID) ([]*TicketWithDetails, error)
	ListByUserIDWithDetailsPaginated(ctx context.Context, userID uuid.UUID, scope TicketScope, limit, offset int) ([]*TicketWithDetails, int64, error)
	ListByOrderID(ctx context.Context, orderID uuid.UUID) ([]*entity.Ticket, error)
}

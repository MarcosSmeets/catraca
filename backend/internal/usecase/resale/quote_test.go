package resale

import (
	"context"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

type quoteTicketRepo struct{ ticket *repository.TicketWithDetails }

func (f *quoteTicketRepo) Create(context.Context, *entity.Ticket) error { return nil }
func (f *quoteTicketRepo) GetByID(context.Context, uuid.UUID) (*entity.Ticket, error) {
	return &f.ticket.Ticket, nil
}
func (f *quoteTicketRepo) GetByIDWithDetails(context.Context, uuid.UUID) (*repository.TicketWithDetails, error) {
	if f.ticket == nil {
		return nil, repository.ErrNotFound
	}
	return f.ticket, nil
}
func (f *quoteTicketRepo) GetByQRCode(context.Context, string) (*entity.Ticket, error) {
	return nil, repository.ErrNotFound
}
func (f *quoteTicketRepo) UpdateStatus(context.Context, uuid.UUID, entity.TicketStatus, *time.Time) error {
	return nil
}
func (f *quoteTicketRepo) UpdateHolderUserID(context.Context, uuid.UUID, uuid.UUID) error { return nil }
func (f *quoteTicketRepo) ListByUserID(context.Context, uuid.UUID) ([]*entity.Ticket, error) {
	return nil, nil
}
func (f *quoteTicketRepo) ListByUserIDWithDetails(context.Context, uuid.UUID) ([]*repository.TicketWithDetails, error) {
	return nil, nil
}
func (f *quoteTicketRepo) ListByUserIDWithDetailsPaginated(context.Context, uuid.UUID, repository.TicketScope, int, int) ([]*repository.TicketWithDetails, int64, error) {
	return nil, 0, nil
}
func (f *quoteTicketRepo) ListByOrderID(context.Context, uuid.UUID) ([]*entity.Ticket, error) {
	return nil, nil
}

type quoteListingRepo struct{ active bool }

func (f *quoteListingRepo) Insert(context.Context, repository.ResaleListing) error { return nil }
func (f *quoteListingRepo) GetByID(context.Context, uuid.UUID) (*repository.ResaleListing, error) {
	return nil, repository.ErrNotFound
}
func (f *quoteListingRepo) IsActiveAndEligible(context.Context, uuid.UUID) (bool, error) {
	return true, nil
}
func (f *quoteListingRepo) GetActiveByTicketID(context.Context, uuid.UUID) (*repository.ResaleListing, error) {
	if f.active {
		return &repository.ResaleListing{}, nil
	}
	return nil, repository.ErrNotFound
}
func (f *quoteListingRepo) ListActiveByEventID(context.Context, uuid.UUID) ([]repository.ResaleListingEventRow, error) {
	return nil, nil
}
func (f *quoteListingRepo) ListActiveMarketplace(context.Context) ([]repository.ResaleListingMarketplaceRow, error) {
	return nil, nil
}
func (f *quoteListingRepo) ListActiveMarketplacePaginated(context.Context, repository.ResaleMarketplaceFilter) ([]repository.ResaleListingMarketplaceRow, int64, error) {
	return nil, 0, nil
}
func (f *quoteListingRepo) ListBySellerUserID(context.Context, uuid.UUID) ([]repository.ResaleListing, error) {
	return nil, nil
}
func (f *quoteListingRepo) Cancel(context.Context, uuid.UUID, uuid.UUID) error { return nil }
func (f *quoteListingRepo) MarkSold(context.Context, uuid.UUID) error          { return nil }
func (f *quoteListingRepo) FulfillPaidOrder(context.Context, uuid.UUID, uuid.UUID, uuid.UUID) error {
	return nil
}
func (f *quoteListingRepo) HasPendingOrderForListing(context.Context, uuid.UUID) (bool, error) {
	return false, nil
}

func validQuoteTicket(holder uuid.UUID) *repository.TicketWithDetails {
	return &repository.TicketWithDetails{Ticket: entity.Ticket{ID: uuid.New(), HolderUserID: holder, Status: entity.TicketStatusValid}, EventStartsAt: time.Now().Add(time.Hour), SeatPriceCents: 10000}
}

func TestQuoteResalePriceBoundariesAndFee(t *testing.T) {
	holder := uuid.New()
	uc := NewQuoteResaleUseCase(&quoteTicketRepo{validQuoteTicket(holder)}, &quoteListingRepo{})
	for _, tc := range []struct {
		price    int64
		eligible bool
		reason   string
		fee      int64
	}{{15000, true, "", 750}, {15001, false, "price_above_cap", 750}, {1000, true, "", 50}} {
		q, err := uc.Execute(context.Background(), uuid.New(), holder, &tc.price)
		if err != nil {
			t.Fatal(err)
		}
		if q.Eligible != tc.eligible || q.Reason != tc.reason || q.FeeCents == nil || *q.FeeCents != tc.fee {
			t.Fatalf("price %d: %#v", tc.price, q)
		}
	}
}
func TestQuoteResaleOwnershipIsHidden(t *testing.T) {
	owner := uuid.New()
	uc := NewQuoteResaleUseCase(&quoteTicketRepo{validQuoteTicket(owner)}, &quoteListingRepo{})
	if _, err := uc.Execute(context.Background(), uuid.New(), uuid.New(), nil); err != repository.ErrNotFound {
		t.Fatalf("got %v", err)
	}
}
func TestQuoteResaleKeepsTicketReasonAndOmitsNegativeMath(t *testing.T) {
	holder := uuid.New()
	ticket := validQuoteTicket(holder)
	ticket.Status = entity.TicketStatusUsed
	price := int64(-1)
	q, err := NewQuoteResaleUseCase(&quoteTicketRepo{ticket}, &quoteListingRepo{}).Execute(context.Background(), ticket.ID, holder, &price)
	if err != nil {
		t.Fatal(err)
	}
	if q.Reason != "ticket_not_valid" || q.FeeCents != nil || q.SellerNetCents != nil {
		t.Fatalf("unexpected quote: %#v", q)
	}
}

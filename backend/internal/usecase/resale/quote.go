package resale

import (
	"context"
	"errors"
	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"time"
)

type ResaleQuote struct {
	TicketID                             uuid.UUID
	Eligible                             bool
	Reason                               string
	OriginalPriceCents, MaxPriceCents    int64
	PriceCents, FeeCents, SellerNetCents *int64
	HasActiveListing                     bool
}
type QuoteResaleUseCase struct {
	tickets  repository.TicketRepository
	listings repository.ResaleListingRepository
}

func NewQuoteResaleUseCase(t repository.TicketRepository, l repository.ResaleListingRepository) *QuoteResaleUseCase {
	return &QuoteResaleUseCase{t, l}
}
func (u *QuoteResaleUseCase) Execute(ctx context.Context, ticketID, userID uuid.UUID, price *int64) (*ResaleQuote, error) {
	t, err := u.tickets.GetByIDWithDetails(ctx, ticketID)
	if err != nil {
		return nil, err
	}
	if t.HolderUserID != userID {
		return nil, repository.ErrNotFound
	}
	q := &ResaleQuote{TicketID: ticketID, OriginalPriceCents: t.SeatPriceCents, PriceCents: price}
	if _, err = u.listings.GetActiveByTicketID(ctx, ticketID); err == nil {
		q.HasActiveListing = true
	} else if !errors.Is(err, repository.ErrNotFound) {
		return nil, err
	}
	policy := evaluateResalePolicy(resalePolicyInput{TicketStatus: t.Status, EventStartsAt: t.EventStartsAt, OriginalPriceCents: t.SeatPriceCents, HasActiveListing: q.HasActiveListing, PriceCents: price, Now: time.Now()})
	q.Eligible, q.Reason, q.MaxPriceCents = policy.Eligible, policy.Reason, policy.MaxPriceCents
	q.FeeCents, q.SellerNetCents = policy.FeeCents, policy.SellerNetCents
	return q, nil
}

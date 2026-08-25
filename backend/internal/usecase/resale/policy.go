package resale

import (
	"time"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

const (
	resaleReasonTicketNotValid    = "ticket_not_valid"
	resaleReasonEventStarted      = "event_started"
	resaleReasonAlreadyListed     = "already_listed"
	resaleReasonTicketNotEligible = "ticket_not_eligible"
	resaleReasonPriceNotPositive  = "price_not_positive"
	resaleReasonPriceAboveCap     = "price_above_cap"
)

type resalePolicyInput struct {
	TicketStatus       entity.TicketStatus
	EventStartsAt      time.Time
	OriginalPriceCents int64
	HasActiveListing   bool
	PriceCents         *int64
	Now                time.Time
}

type resalePolicyResult struct {
	Eligible       bool
	Reason         string
	MaxPriceCents  int64
	FeeCents       *int64
	SellerNetCents *int64
}

// evaluateResalePolicy is the authoritative eligibility and pricing rule used by
// both quote and listing creation. Repository-specific ownership checks remain
// outside this pure policy so callers can preserve their not-found semantics.
func evaluateResalePolicy(in resalePolicyInput) resalePolicyResult {
	result := resalePolicyResult{MaxPriceCents: in.OriginalPriceCents + in.OriginalPriceCents/2}
	switch {
	case in.TicketStatus != entity.TicketStatusValid:
		result.Reason = resaleReasonTicketNotValid
	case !in.EventStartsAt.After(in.Now):
		result.Reason = resaleReasonEventStarted
	case in.HasActiveListing:
		result.Reason = resaleReasonAlreadyListed
	case in.OriginalPriceCents <= 0:
		result.Reason = resaleReasonTicketNotEligible
	default:
		result.Eligible = true
	}

	if in.PriceCents == nil {
		return result
	}
	if result.Eligible {
		switch {
		case *in.PriceCents <= 0:
			result.Eligible = false
			result.Reason = resaleReasonPriceNotPositive
		case *in.PriceCents > result.MaxPriceCents:
			result.Eligible = false
			result.Reason = resaleReasonPriceAboveCap
		}
	}
	if *in.PriceCents > 0 {
		fee := ApplicationFeeCents(*in.PriceCents)
		net := *in.PriceCents - fee
		result.FeeCents = &fee
		result.SellerNetCents = &net
	}
	return result
}

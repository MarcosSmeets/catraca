package resale

import (
	"testing"
	"time"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

func TestEvaluateResalePolicySharedBoundaries(t *testing.T) {
	now := time.Date(2026, time.August, 25, 12, 0, 0, 0, time.UTC)
	for _, tc := range []struct {
		name     string
		status   entity.TicketStatus
		startsAt time.Time
		original int64
		active   bool
		price    int64
		eligible bool
		reason   string
	}{
		{"eligible at cap", entity.TicketStatusValid, now.Add(time.Hour), 10000, false, 15000, true, ""},
		{"above cap", entity.TicketStatusValid, now.Add(time.Hour), 10000, false, 15001, false, resaleReasonPriceAboveCap},
		{"invalid ticket", entity.TicketStatusUsed, now.Add(time.Hour), 10000, false, 10000, false, resaleReasonTicketNotValid},
		{"event started", entity.TicketStatusValid, now, 10000, false, 10000, false, resaleReasonEventStarted},
		{"already listed", entity.TicketStatusValid, now.Add(time.Hour), 10000, true, 10000, false, resaleReasonAlreadyListed},
		{"non-positive", entity.TicketStatusValid, now.Add(time.Hour), 10000, false, 0, false, resaleReasonPriceNotPositive},
	} {
		t.Run(tc.name, func(t *testing.T) {
			result := evaluateResalePolicy(resalePolicyInput{TicketStatus: tc.status, EventStartsAt: tc.startsAt, OriginalPriceCents: tc.original, HasActiveListing: tc.active, PriceCents: &tc.price, Now: now})
			if result.Eligible != tc.eligible || result.Reason != tc.reason {
				t.Fatalf("eligible=%v reason=%q", result.Eligible, result.Reason)
			}
		})
	}
}

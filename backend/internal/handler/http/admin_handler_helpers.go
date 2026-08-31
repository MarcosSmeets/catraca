package http

import (
	"errors"
	"net/http"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

var (
	errEventNotInScope      = errors.New("event not in scope")
	errVenueNotInScope      = errors.New("venue not in scope")
	errSubscriptionInactive = errors.New("subscription does not allow this action")
)

func (h *AdminHandler) assertEventInAdminScope(r *http.Request, e *entity.Event) error {
	scoped, allOrgs, err := parseAdminOrganizationScope(r)
	if err != nil {
		return err
	}
	if allOrgs {
		return nil
	}
	if scoped == nil || e.Venue == nil || e.Venue.OrganizationID != *scoped {
		return errEventNotInScope
	}
	return nil
}

func (h *AdminHandler) assertVenueOrgInAdminScope(r *http.Request, venueOrgID uuid.UUID) error {
	scoped, allOrgs, err := parseAdminOrganizationScope(r)
	if err != nil {
		return err
	}
	if allOrgs {
		return nil
	}
	if scoped == nil || venueOrgID != *scoped {
		return errVenueNotInScope
	}
	return nil
}

func (h *AdminHandler) ensureOrgSubscriptionForMutation(r *http.Request, orgID uuid.UUID) error {
	return nil
}

func writeAdminScopeError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, errEventNotInScope), errors.Is(err, errVenueNotInScope):
		writeError(w, http.StatusNotFound, "not found")
	case errors.Is(err, errSubscriptionInactive):
		writeError(w, http.StatusPaymentRequired, "active subscription required")
	case errors.Is(err, errMissingOrganizationIDQuery):
		writeError(w, http.StatusBadRequest, "organizationId is required")
	case errors.Is(err, errMissingTenantOnUser):
		writeError(w, http.StatusForbidden, "account is not linked to an organization")
	default:
		writeError(w, http.StatusForbidden, err.Error())
	}
}

// errPayoutProfileRequired names the one thing a self-serve organization has to
// do before money can change hands: say who is being paid.
var errPayoutProfileRequired = errors.New("payout profile required to publish paid events")

// ensurePayoutReadyForPaidEvent blocks putting a paid event on sale while the
// organization has no completed payout profile. A free event is a real product
// here — seats have been allowed to cost zero since migration 035 — so it
// publishes untouched, and so does an organization that already filled the
// profile in. Publishing is rare enough that listing the seats costs nothing.
func (h *AdminHandler) ensurePayoutReadyForPaidEvent(r *http.Request, event *entity.Event) error {
	if h.payoutProfiles == nil || h.seatRepo == nil || event.Venue == nil {
		return nil
	}
	seats, err := h.seatRepo.ListByEventID(r.Context(), event.ID)
	if err != nil {
		// A read failure is not evidence the event is free; let the publish
		// proceed rather than blocking on an unrelated outage.
		return nil
	}
	paid := false
	for _, s := range seats {
		if s.PriceCents > 0 {
			paid = true
			break
		}
	}
	if !paid {
		return nil
	}
	profile, err := h.payoutProfiles.GetByOrganizationID(r.Context(), event.Venue.OrganizationID)
	if err != nil || !profile.IsComplete() {
		return errPayoutProfileRequired
	}
	return nil
}

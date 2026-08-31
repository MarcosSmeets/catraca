package http

import (
	"errors"
	"net/http"
	"strings"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	"github.com/marcos-smeets/catraca/backend/internal/handler/dto"
)

// AdminOrganizationHandler serves the organization its own settings. It is the
// singular counterpart of AdminOrganizationsHandler, which is the platform's
// view across every tenant: here the organization is never named in the request,
// it is always the one on the caller's token.
type AdminOrganizationHandler struct {
	orgRepo      repository.OrganizationRepository
	payoutRepo   repository.OrganizationPayoutProfileRepository
	markets      *service.MarketCapabilitiesService
	payoutPepper string
}

func NewAdminOrganizationHandler(
	orgRepo repository.OrganizationRepository,
	payoutRepo repository.OrganizationPayoutProfileRepository,
	markets *service.MarketCapabilitiesService,
	payoutPepper string,
) *AdminOrganizationHandler {
	return &AdminOrganizationHandler{orgRepo: orgRepo, payoutRepo: payoutRepo, markets: markets, payoutPepper: payoutPepper}
}

// resolveOrg refuses to guess for a platform admin. Their token has no tenant,
// so an unqualified request would silently act on nothing.
func (h *AdminOrganizationHandler) resolveOrg(w http.ResponseWriter, r *http.Request) (uuid.UUID, bool) {
	scoped, allOrganizations, err := parseAdminOrganizationScope(r)
	if err != nil {
		writeAdminScopeError(w, err)
		return uuid.Nil, false
	}
	if allOrganizations || scoped == nil {
		writeError(w, http.StatusBadRequest, errMissingOrganizationIDQuery.Error())
		return uuid.Nil, false
	}
	return *scoped, true
}

func (h *AdminOrganizationHandler) load(w http.ResponseWriter, r *http.Request) (*entity.Organization, *entity.OrganizationPayoutProfile, bool) {
	orgID, ok := h.resolveOrg(w, r)
	if !ok {
		return nil, nil, false
	}
	org, err := h.orgRepo.GetByID(r.Context(), orgID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "organization not found")
		} else {
			writeError(w, http.StatusInternalServerError, "failed to load organization")
		}
		return nil, nil, false
	}
	profile, err := h.payoutRepo.GetByOrganizationID(r.Context(), orgID)
	if err != nil && !errors.Is(err, repository.ErrNotFound) {
		writeError(w, http.StatusInternalServerError, "failed to load payout profile")
		return nil, nil, false
	}
	if profile == nil {
		// Organizations created before the profile table exists read as pending
		// rather than as an error the panel would have to special-case.
		profile = entity.NewPendingPayoutProfile(org.ID, org.CountryCode, org.DefaultCurrency)
	}
	return org, profile, true
}

// Get answers both halves in one request: the panel reads it on every page load
// to decide whether the pending-payout banner belongs on screen.
func (h *AdminOrganizationHandler) Get(w http.ResponseWriter, r *http.Request) {
	org, profile, ok := h.load(w, r)
	if !ok {
		return
	}
	writeJSON(w, http.StatusOK, dto.OrganizationWithPayoutResponse{
		Organization: toOrganizationSummary(org),
		Payout:       toPayoutResponse(profile),
	})
}

func (h *AdminOrganizationHandler) Patch(w http.ResponseWriter, r *http.Request) {
	org, profile, ok := h.load(w, r)
	if !ok {
		return
	}
	var body dto.PatchOrganizationRequest
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if body.Name != nil && strings.TrimSpace(*body.Name) != "" {
		org.Name = strings.TrimSpace(*body.Name)
	}
	if body.Timezone != nil && strings.TrimSpace(*body.Timezone) != "" {
		org.Timezone = strings.TrimSpace(*body.Timezone)
	}
	if err := org.Validate(); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := h.orgRepo.Update(r.Context(), org); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update organization")
		return
	}
	writeJSON(w, http.StatusOK, dto.OrganizationWithPayoutResponse{
		Organization: toOrganizationSummary(org),
		Payout:       toPayoutResponse(profile),
	})
}

func (h *AdminOrganizationHandler) GetPayoutProfile(w http.ResponseWriter, r *http.Request) {
	_, profile, ok := h.load(w, r)
	if !ok {
		return
	}
	writeJSON(w, http.StatusOK, toPayoutResponse(profile))
}

// PutPayoutProfile replaces the fiscal identity wholesale. There is no partial
// update: the document is stored as a hash, so it cannot be read back and
// merged with a new legal name.
func (h *AdminOrganizationHandler) PutPayoutProfile(w http.ResponseWriter, r *http.Request) {
	org, profile, ok := h.load(w, r)
	if !ok {
		return
	}
	var body dto.OrganizationPayoutInput
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	allowed, err := h.payoutDocumentTypes(r, org.CountryCode)
	if err != nil {
		marketError(w, err)
		return
	}
	if err := profile.SetIdentity(body.LegalName, body.DocumentType, body.Document, h.payoutPepper, allowed); err != nil {
		writePayoutIdentityError(w, err)
		return
	}
	if err := h.payoutRepo.Upsert(r.Context(), profile); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to save payout profile")
		return
	}
	writeJSON(w, http.StatusOK, toPayoutResponse(profile))
}

// payoutDocumentTypes asks the market which documents this country accepts —
// the first consumer of the payout document schema seeded with the markets.
func (h *AdminOrganizationHandler) payoutDocumentTypes(r *http.Request, countryCode string) ([]string, error) {
	if h.markets == nil {
		return nil, nil
	}
	market, err := h.markets.Authorize(r.Context(), countryCode, service.MarketActionPublish)
	if err != nil {
		return nil, err
	}
	return market.ActiveRevision.Config.Documents.Payout, nil
}

func writePayoutIdentityError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, entity.ErrPayoutLegalNameRequired):
		writeError(w, http.StatusBadRequest, "payout legal name is required")
	case errors.Is(err, entity.ErrPayoutDocumentRequired):
		writeError(w, http.StatusBadRequest, "payout document is required")
	case errors.Is(err, entity.ErrPayoutDocumentTypeNotSet):
		writeError(w, http.StatusBadRequest, "payout document type is not accepted in this country")
	case errors.Is(err, entity.ErrInvalidPayoutDocument):
		writeError(w, http.StatusBadRequest, "invalid payout document")
	default:
		writeError(w, http.StatusBadRequest, err.Error())
	}
}

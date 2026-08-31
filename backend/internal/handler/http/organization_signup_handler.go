package http

import (
	"errors"
	"net/http"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/handler/dto"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	orguc "github.com/marcos-smeets/catraca/backend/internal/usecase/organization"
)

// OrganizationSignupHandler serves self-serve onboarding on two paths: one
// public, for a brand-new account, and one authenticated, for a marketplace
// account that decided to start organizing. The work is identical, so the two
// share a handler and differ only in where the owner comes from.
type OrganizationSignupHandler struct {
	signupUC         *orguc.SignupUseCase
	authCookieSecure bool
}

func NewOrganizationSignupHandler(signupUC *orguc.SignupUseCase, authCookieSecure bool) *OrganizationSignupHandler {
	return &OrganizationSignupHandler{signupUC: signupUC, authCookieSecure: authCookieSecure}
}

func (h *OrganizationSignupHandler) Post(w http.ResponseWriter, r *http.Request) {
	var body dto.OrganizationSignupRequest
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	in := orguc.SignupInput{
		OrgName:     body.Organization.Name,
		OrgSlug:     body.Organization.Slug,
		CountryCode: body.Organization.CountryCode,
		Timezone:    body.Organization.Timezone,
		Currency:    body.Organization.DefaultCurrency,
		DeviceLabel: deviceLabelFromRequest(r),
		IP:          clientIPFromRequest(r),
	}
	if body.Payout != nil {
		in.Payout = &orguc.PayoutIdentityInput{
			LegalName:    body.Payout.LegalName,
			DocumentType: body.Payout.DocumentType,
			Document:     body.Payout.Document,
		}
	}

	// A signed-in caller is promoted; the owner block in the body is ignored so
	// nobody can create an organization owned by someone else's email.
	claims := authmw.GetUserClaims(r.Context())
	if claims != nil {
		userID := claims.UserID
		in.ExistingUserID = &userID
		in.ExistingSession = claims.SessionID
	} else {
		if body.Owner == nil {
			writeError(w, http.StatusBadRequest, "owner account details are required")
			return
		}
		in.OwnerName = body.Owner.Name
		in.OwnerEmail = body.Owner.Email
		in.OwnerPassword = body.Owner.Password
		in.OwnerDocument = body.Owner.CPF
		in.OwnerPhone = body.Owner.Phone
	}

	out, err := h.signupUC.Execute(r.Context(), in)
	if err != nil {
		writeOrganizationSignupError(w, err)
		return
	}

	// Onboarding ends inside the panel: the refresh cookie carries the session,
	// the admin cookie lets the Next proxy render /admin without a second login.
	if out.CreatedUser {
		setRefreshCookie(w, out.TokenPair.RefreshToken, h.authCookieSecure)
	}
	setAdminTokenCookie(w, out.TokenPair.AccessToken, h.authCookieSecure)

	writeJSON(w, http.StatusCreated, dto.OrganizationSignupResponse{
		AccessToken:  out.TokenPair.AccessToken,
		User:         toUserResponse(out.User),
		Organization: toOrganizationSummary(out.Organization),
		Payout:       toPayoutResponse(out.Payout),
	})
}

func writeOrganizationSignupError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, orguc.ErrEmailAlreadyExists):
		writeError(w, http.StatusConflict, "email already registered")
	case errors.Is(err, orguc.ErrCPFAlreadyExists):
		writeError(w, http.StatusConflict, "CPF already registered")
	case errors.Is(err, orguc.ErrOwnerAlreadyHasOrganization):
		writeError(w, http.StatusConflict, "account already belongs to an organization")
	case errors.Is(err, orguc.ErrSlugUnavailable):
		writeError(w, http.StatusConflict, "organization slug is unavailable")
	case errors.Is(err, orguc.ErrOrganizationNameRequired):
		writeError(w, http.StatusBadRequest, "organization name is required")
	case errors.Is(err, orguc.ErrOwnerRequired):
		writeError(w, http.StatusBadRequest, "owner account details are required")
	case errors.Is(err, entity.ErrInvalidCPF):
		writeError(w, http.StatusBadRequest, "invalid CPF")
	case errors.Is(err, entity.ErrInvalidPayoutDocument):
		writeError(w, http.StatusBadRequest, "invalid payout document")
	case errors.Is(err, entity.ErrPayoutDocumentTypeNotSet):
		writeError(w, http.StatusBadRequest, "payout document type is not accepted in this country")
	case errors.Is(err, entity.ErrPayoutLegalNameRequired):
		writeError(w, http.StatusBadRequest, "payout legal name is required")
	case errors.Is(err, entity.ErrPayoutDocumentRequired):
		writeError(w, http.StatusBadRequest, "payout document is required")
	default:
		// Market refusals ("this country is not open yet") arrive here and carry
		// their own status; anything else is a genuine failure.
		marketError(w, err)
	}
}

func toOrganizationSummary(o *entity.Organization) dto.OrganizationSummaryResponse {
	return dto.OrganizationSummaryResponse{
		ID:                 o.ID.String(),
		Name:               o.Name,
		Slug:               o.Slug,
		CountryCode:        o.CountryCode,
		Timezone:           o.Timezone,
		DefaultCurrency:    o.DefaultCurrency,
		SubscriptionStatus: o.SubscriptionStatus,
	}
}

func toPayoutResponse(p *entity.OrganizationPayoutProfile) dto.OrganizationPayoutResponse {
	if p == nil {
		return dto.OrganizationPayoutResponse{Status: entity.PayoutStatusPending}
	}
	return dto.OrganizationPayoutResponse{
		Status:        p.Status,
		Complete:      p.IsComplete(),
		LegalName:     p.LegalName,
		DocumentType:  p.DocumentType,
		DocumentLast4: p.DocumentLast4,
		CountryCode:   p.PayoutCountryCode,
		Currency:      p.PayoutCurrency,
	}
}

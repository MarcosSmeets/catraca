package http

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type AdminFinanceHandler struct {
	finance       repository.FinanceRepository
	organizations repository.OrganizationRepository
	router        *service.PaymentProviderRouter
}

func NewAdminFinanceHandler(finance repository.FinanceRepository, organizations repository.OrganizationRepository, router *service.PaymentProviderRouter) *AdminFinanceHandler {
	return &AdminFinanceHandler{finance: finance, organizations: organizations, router: router}
}

func (h *AdminFinanceHandler) organizationID(w http.ResponseWriter, r *http.Request) (id string, ok bool) {
	orgID, all, err := parseAdminOrganizationScope(r)
	if err != nil {
		writeError(w, http.StatusForbidden, err.Error())
		return "", false
	}
	if all || orgID == nil {
		writeError(w, http.StatusBadRequest, errMissingOrganizationIDQuery.Error())
		return "", false
	}
	return orgID.String(), true
}

func (h *AdminFinanceHandler) GetPaymentAccount(w http.ResponseWriter, r *http.Request) {
	id, ok := h.organizationID(w, r)
	if !ok {
		return
	}
	orgID, _ := uuid.Parse(id)
	a, err := h.finance.GetPaymentAccount(r.Context(), orgID)
	if err == nil {
		writeJSON(w, http.StatusOK, map[string]any{"id": a.ID, "organizationId": a.OrganizationID, "provider": a.Provider, "countryCode": a.CountryCode, "currency": a.Currency, "status": a.Status, "chargesEnabled": a.ChargesEnabled, "payoutsEnabled": a.PayoutsEnabled, "detailsSubmitted": a.DetailsSubmitted})
		return
	}
	if !errors.Is(err, repository.ErrNotFound) {
		writeError(w, http.StatusInternalServerError, "failed to load payment account")
		return
	}
	org, err := h.organizations.GetByID(r.Context(), orgID)
	if err != nil {
		writeError(w, http.StatusNotFound, "organization not found")
		return
	}
	route := h.router.Route(org.CountryCode, org.DefaultCurrency)
	writeJSON(w, http.StatusOK, map[string]any{"organizationId": org.ID, "provider": route.Provider, "countryCode": org.CountryCode, "currency": org.DefaultCurrency, "status": "unavailable", "chargesEnabled": false, "payoutsEnabled": false, "detailsSubmitted": false, "reason": route.Reason})
}

func (h *AdminFinanceHandler) GetSummary(w http.ResponseWriter, r *http.Request) {
	id, ok := h.organizationID(w, r)
	if !ok {
		return
	}
	orgID, _ := uuid.Parse(id)
	rows, err := h.finance.GetSummary(r.Context(), orgID)
	if err != nil {
		writeError(w, 500, "failed to load finance summary")
		return
	}
	writeJSON(w, 200, map[string]any{"items": rows})
}

func pagination(r *http.Request) (int, int) {
	limit := 50
	offset := 0
	if n, e := strconv.Atoi(r.URL.Query().Get("limit")); e == nil && n > 0 && n <= 200 {
		limit = n
	}
	if n, e := strconv.Atoi(r.URL.Query().Get("offset")); e == nil && n >= 0 {
		offset = n
	}
	return limit, offset
}

func (h *AdminFinanceHandler) ListTransactions(w http.ResponseWriter, r *http.Request) {
	id, ok := h.organizationID(w, r)
	if !ok {
		return
	}
	orgID, _ := uuid.Parse(id)
	limit, offset := pagination(r)
	rows, err := h.finance.ListTransactions(r.Context(), orgID, limit, offset)
	if err != nil {
		writeError(w, 500, "failed to load finance transactions")
		return
	}
	writeJSON(w, 200, map[string]any{"items": rows, "limit": limit, "offset": offset})
}
func (h *AdminFinanceHandler) ListPayouts(w http.ResponseWriter, r *http.Request) {
	id, ok := h.organizationID(w, r)
	if !ok {
		return
	}
	orgID, _ := uuid.Parse(id)
	limit, offset := pagination(r)
	rows, err := h.finance.ListPayouts(r.Context(), orgID, limit, offset)
	if err != nil {
		writeError(w, 500, "failed to load payouts")
		return
	}
	writeJSON(w, 200, map[string]any{"items": rows, "limit": limit, "offset": offset})
}

package http

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
)

type MarketHandler struct {
	repo         repository.MarketRepository
	capabilities *service.MarketCapabilitiesService
	events       repository.EventRepository
}

func NewMarketHandler(repo repository.MarketRepository, capabilities *service.MarketCapabilitiesService, eventRepos ...repository.EventRepository) *MarketHandler {
	h := &MarketHandler{repo: repo, capabilities: capabilities}
	if len(eventRepos) > 0 {
		h.events = eventRepos[0]
	}
	return h
}

func (h *MarketHandler) ListCountries(w http.ResponseWriter, r *http.Request) {
	countries, err := h.repo.ListCountries(r.Context())
	if err != nil {
		writeError(w, 500, "failed to list countries")
		return
	}
	writeJSON(w, 200, map[string]any{"items": countries})
}

type publicMarket struct {
	CountryCode    string              `json:"countryCode"`
	CountryName    string              `json:"countryName"`
	Version        int                 `json:"version"`
	MinorUnit      int16               `json:"minorUnit"`
	Config         entity.MarketConfig `json:"config"`
	PaymentMethods []string            `json:"paymentMethods"`
}

func marketPublic(m entity.Market) publicMarket {
	out := publicMarket{CountryCode: m.CountryCode, CountryName: m.CountryName, MinorUnit: m.CurrencyMinorUnit}
	if m.ActiveRevision != nil {
		out.Version = m.ActiveRevision.Version
		out.Config = m.ActiveRevision.Config
	}
	seen := map[string]bool{}
	for _, route := range m.Routes {
		if route.Operation == "charge" && route.Enabled && route.ProviderReady && !seen[route.Method] {
			out.PaymentMethods = append(out.PaymentMethods, route.Method)
			seen[route.Method] = true
		}
	}
	return out
}

func (h *MarketHandler) ListPublic(w http.ResponseWriter, r *http.Request) {
	markets, err := h.repo.ListMarkets(r.Context())
	if err != nil {
		writeError(w, 500, "failed to list markets")
		return
	}
	out := make([]publicMarket, 0, len(markets))
	for _, m := range markets {
		if m.ActiveRevision != nil {
			out = append(out, marketPublic(m))
		}
	}
	writeJSON(w, 200, map[string]any{"items": out})
}

func (h *MarketHandler) GetPublic(w http.ResponseWriter, r *http.Request) {
	market, err := h.capabilities.Get(r.Context(), chi.URLParam(r, "countryCode"))
	if err != nil {
		marketError(w, err)
		return
	}
	writeJSON(w, 200, marketPublic(*market))
}

func (h *MarketHandler) GetEventCapabilities(w http.ResponseWriter, r *http.Request) {
	code := strings.ToUpper(strings.TrimSpace(r.URL.Query().Get("countryCode")))
	if eventID := strings.TrimSpace(r.URL.Query().Get("eventId")); eventID != "" {
		if h.events == nil {
			writeError(w, http.StatusServiceUnavailable, "event capabilities are not configured")
			return
		}
		id, err := uuid.Parse(eventID)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid eventId")
			return
		}
		event, err := h.events.GetByID(r.Context(), id)
		if err != nil {
			writeError(w, http.StatusNotFound, "event not found")
			return
		}
		code = event.CountryCode
	}
	if code == "" {
		writeError(w, 400, "countryCode is required")
		return
	}
	market, err := h.capabilities.Get(r.Context(), code)
	if err != nil {
		marketError(w, err)
		return
	}
	out := marketPublic(*market)
	buyer := strings.ToUpper(strings.TrimSpace(r.URL.Query().Get("buyerCountryCode")))
	if buyer != "" {
		methods := out.PaymentMethods[:0]
		for _, route := range market.Routes {
			if route.Operation == "charge" && route.Enabled && route.ProviderReady && (len(route.BuyerCountryCodes) == 0 || containsCountry(route.BuyerCountryCodes, buyer)) {
				methods = append(methods, route.Method)
			}
		}
		out.PaymentMethods = methods
	}
	writeJSON(w, 200, out)
}

func containsCountry(values []string, wanted string) bool {
	for _, v := range values {
		if strings.EqualFold(v, wanted) {
			return true
		}
	}
	return false
}

func (h *MarketHandler) ListAdmin(w http.ResponseWriter, r *http.Request) {
	if !platformAdmin(w, r) {
		return
	}
	items, err := h.repo.ListMarkets(r.Context())
	if err != nil {
		writeError(w, 500, "failed to list markets")
		return
	}
	writeJSON(w, 200, map[string]any{"items": items})
}

type createMarketRequest struct {
	CountryCode     string `json:"countryCode"`
	CountryName     string `json:"countryName"`
	DefaultCurrency string `json:"defaultCurrency"`
	CurrencyName    string `json:"currencyName"`
	MinorUnit       int    `json:"minorUnit"`
	DefaultLocale   string `json:"defaultLocale"`
}

func (h *MarketHandler) CreateAdmin(w http.ResponseWriter, r *http.Request) {
	if !platformAdmin(w, r) {
		return
	}
	var body createMarketRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	body.CountryCode = strings.ToUpper(strings.TrimSpace(body.CountryCode))
	body.DefaultCurrency = strings.ToUpper(strings.TrimSpace(body.DefaultCurrency))
	body.CountryName, body.CurrencyName, body.DefaultLocale = strings.TrimSpace(body.CountryName), strings.TrimSpace(body.CurrencyName), strings.TrimSpace(body.DefaultLocale)
	if len(body.CountryCode) != 2 || len(body.DefaultCurrency) != 3 || body.CountryName == "" || body.CurrencyName == "" || body.DefaultLocale == "" || (body.MinorUnit != 0 && body.MinorUnit != 2 && body.MinorUnit != 3) {
		writeError(w, http.StatusBadRequest, "invalid ISO market reference")
		return
	}
	claims := authmw.GetUserClaims(r.Context())
	err := h.repo.CreateMarket(r.Context(), repository.Country{Code: body.CountryCode, Name: body.CountryName, DefaultCurrency: body.DefaultCurrency, DefaultLocale: body.DefaultLocale}, body.CurrencyName, body.MinorUnit, claims.UserID)
	if err != nil {
		writeError(w, http.StatusConflict, "market already exists or is invalid")
		return
	}
	writeJSON(w, http.StatusCreated, map[string]string{"countryCode": body.CountryCode})
}
func (h *MarketHandler) GetAdmin(w http.ResponseWriter, r *http.Request) {
	if !platformAdmin(w, r) {
		return
	}
	market, err := h.repo.Get(r.Context(), strings.ToUpper(chi.URLParam(r, "countryCode")))
	if err != nil {
		marketError(w, err)
		return
	}
	revisions, err := h.repo.ListRevisions(r.Context(), market.CountryCode)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list market revisions")
		return
	}
	if len(revisions) > 0 {
		w.Header().Set("ETag", strconv.Itoa(revisions[0].Version))
	}
	writeJSON(w, 200, market)
}
func (h *MarketHandler) ListRevisions(w http.ResponseWriter, r *http.Request) {
	if !platformAdmin(w, r) {
		return
	}
	items, err := h.repo.ListRevisions(r.Context(), strings.ToUpper(chi.URLParam(r, "countryCode")))
	if err != nil {
		marketError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"items": items})
}

type draftMarketRequest struct {
	Config entity.MarketConfig         `json:"config"`
	Routes []entity.MarketPaymentRoute `json:"routes"`
	Reason string                      `json:"reason"`
}

func (h *MarketHandler) PutDraft(w http.ResponseWriter, r *http.Request) {
	if !platformAdmin(w, r) {
		return
	}
	expected, ok := ifMatchVersion(r.Header.Get("If-Match"))
	if !ok {
		writeError(w, 428, "If-Match market version is required")
		return
	}
	var body draftMarketRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, 400, "invalid JSON body")
		return
	}
	claims := authmw.GetUserClaims(r.Context())
	revision, err := h.repo.CreateDraft(r.Context(), strings.ToUpper(chi.URLParam(r, "countryCode")), expected, body.Config, body.Routes, claims.UserID, strings.TrimSpace(body.Reason))
	if err != nil {
		marketError(w, err)
		return
	}
	w.Header().Set("ETag", strconv.Itoa(revision.Version))
	writeJSON(w, 201, revision)
}

type activateMarketRequest struct {
	RevisionID string `json:"revisionId"`
	Reason     string `json:"reason"`
	Confirm    bool   `json:"confirm"`
}

func (h *MarketHandler) Activate(w http.ResponseWriter, r *http.Request) {
	if !platformAdmin(w, r) {
		return
	}
	expected, ok := ifMatchVersion(r.Header.Get("If-Match"))
	if !ok {
		writeError(w, 428, "If-Match market version is required")
		return
	}
	var body activateMarketRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, 400, "invalid JSON body")
		return
	}
	if !body.Confirm || strings.TrimSpace(body.Reason) == "" {
		writeError(w, 400, "activation confirmation and reason are required")
		return
	}
	id, err := uuid.Parse(body.RevisionID)
	if err != nil {
		writeError(w, 400, "invalid revision id")
		return
	}
	claims := authmw.GetUserClaims(r.Context())
	market, err := h.repo.Activate(r.Context(), strings.ToUpper(chi.URLParam(r, "countryCode")), id, expected, claims.UserID, strings.TrimSpace(body.Reason))
	if err != nil {
		marketError(w, err)
		return
	}
	w.Header().Set("ETag", strconv.Itoa(market.ActiveRevision.Version))
	writeJSON(w, 200, market)
}

func platformAdmin(w http.ResponseWriter, r *http.Request) bool {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil || claims.Role != string(entity.UserRolePlatformAdmin) {
		writeError(w, 403, "insufficient permissions")
		return false
	}
	return true
}
func ifMatchVersion(raw string) (int, bool) {
	raw = strings.Trim(strings.TrimSpace(raw), `"`)
	v, err := strconv.Atoi(raw)
	return v, err == nil && v >= 0
}
func marketError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, repository.ErrNotFound), errors.Is(err, service.ErrMarketNotConfigured):
		writeError(w, 404, err.Error())
	case errors.Is(err, repository.ErrVersionConflict):
		writeError(w, 409, "market_version_conflict")
	default:
		writeError(w, 400, err.Error())
	}
}

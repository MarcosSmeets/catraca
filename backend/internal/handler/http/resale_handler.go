package http

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	"github.com/marcos-smeets/catraca/backend/internal/handler/dto"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	eventuc "github.com/marcos-smeets/catraca/backend/internal/usecase/event"
	resaleuc "github.com/marcos-smeets/catraca/backend/internal/usecase/resale"
)

type ResaleHandler struct {
	createListing  *resaleuc.CreateResaleListingUseCase
	cancelListing  *resaleuc.CancelResaleListingUseCase
	listMine       *resaleuc.ListMyResaleListingsUseCase
	listByEvent    *resaleuc.ListEventResaleListingsUseCase
	listGlobal     *resaleuc.ListGlobalResaleListingsUseCase
	quote          *resaleuc.QuoteResaleUseCase
	reserveHold    *resaleuc.ReserveResaleListingUseCase
	releaseHold    *resaleuc.ReleaseResaleListingHoldUseCase
	createCheckout *resaleuc.CreateResaleCheckoutUseCase
	orgRepo        repository.OrganizationRepository
	getEventUC     *eventuc.GetEventUseCase
	paymentEnabled bool
	markets        *service.MarketCapabilitiesService
	listingRepo    repository.ResaleListingRepository
	ticketRepo     repository.TicketRepository
	eventRepo      repository.EventRepository
}

type ResaleHandlerDeps struct {
	CreateListing      *resaleuc.CreateResaleListingUseCase
	CancelListing      *resaleuc.CancelResaleListingUseCase
	ListMine           *resaleuc.ListMyResaleListingsUseCase
	ListByEvent        *resaleuc.ListEventResaleListingsUseCase
	ListGlobal         *resaleuc.ListGlobalResaleListingsUseCase
	Quote              *resaleuc.QuoteResaleUseCase
	ReserveHold        *resaleuc.ReserveResaleListingUseCase
	ReleaseHold        *resaleuc.ReleaseResaleListingHoldUseCase
	CreateCheckout     *resaleuc.CreateResaleCheckoutUseCase
	OrganizationRepo   repository.OrganizationRepository
	GetEventUC         *eventuc.GetEventUseCase
	PaymentEnabled     bool
	MarketCapabilities *service.MarketCapabilitiesService
	ListingRepository  repository.ResaleListingRepository
	TicketRepository   repository.TicketRepository
	EventRepository    repository.EventRepository
}

func NewResaleHandler(d ResaleHandlerDeps) *ResaleHandler {
	return &ResaleHandler{
		createListing:  d.CreateListing,
		cancelListing:  d.CancelListing,
		listMine:       d.ListMine,
		listByEvent:    d.ListByEvent,
		listGlobal:     d.ListGlobal,
		quote:          d.Quote,
		reserveHold:    d.ReserveHold,
		releaseHold:    d.ReleaseHold,
		createCheckout: d.CreateCheckout,
		orgRepo:        d.OrganizationRepo,
		getEventUC:     d.GetEventUC,
		paymentEnabled: d.PaymentEnabled,
		markets:        d.MarketCapabilities, listingRepo: d.ListingRepository,
		ticketRepo: d.TicketRepository, eventRepo: d.EventRepository,
	}
}

func (h *ResaleHandler) authorizeResaleEvent(r *http.Request, eventID uuid.UUID, action service.MarketAction) error {
	if h.markets == nil || h.eventRepo == nil {
		return nil
	}
	event, err := h.eventRepo.GetByID(r.Context(), eventID)
	if err != nil {
		return err
	}
	_, err = h.markets.Authorize(r.Context(), event.CountryCode, action)
	return err
}

func (h *ResaleHandler) authorizeResaleTicket(r *http.Request, ticketID uuid.UUID, action service.MarketAction) error {
	if h.ticketRepo == nil {
		return nil
	}
	ticket, err := h.ticketRepo.GetByID(r.Context(), ticketID)
	if err != nil {
		return err
	}
	return h.authorizeResaleEvent(r, ticket.EventID, action)
}

func (h *ResaleHandler) authorizeResaleListing(r *http.Request, listingID uuid.UUID, action service.MarketAction) error {
	if h.listingRepo == nil {
		return nil
	}
	listing, err := h.listingRepo.GetByID(r.Context(), listingID)
	if err != nil {
		return err
	}
	return h.authorizeResaleTicket(r, listing.TicketID, action)
}

func marketplaceDTO(row repository.ResaleListingMarketplaceRow) dto.ResaleMarketplaceListingResponse {
	return dto.ResaleMarketplaceListingResponse{ID: row.ID.String(), TicketID: row.TicketID.String(), PriceCents: row.PriceCents, Status: row.Status, CreatedAt: row.CreatedAt.UTC().Format(time.RFC3339), OrganizationSlug: row.OrganizationSlug, EventID: row.EventID.String(), HomeTeam: row.HomeTeam, AwayTeam: row.AwayTeam, EventStartsAt: row.EventStartsAt.UTC().Format(time.RFC3339), Section: row.SeatSection, Row: row.SeatRow, Number: row.SeatNumber}
}

func (h *ResaleHandler) ListGlobalResaleListingsPage(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	limit, page := 24, 1
	if raw := q.Get("pageSize"); raw == "" {
		raw = q.Get("limit")
		if raw != "" {
			v, err := strconv.Atoi(raw)
			if err != nil || v < 1 {
				writeError(w, http.StatusBadRequest, "invalid pageSize")
				return
			}
			if v > 100 {
				v = 100
			}
			limit = v
		}
	} else {
		v, err := strconv.Atoi(raw)
		if err != nil || v < 1 {
			writeError(w, http.StatusBadRequest, "invalid pageSize")
			return
		}
		if v > 100 {
			v = 100
		}
		limit = v
	}
	if raw := q.Get("page"); raw != "" {
		v, err := strconv.Atoi(raw)
		if err != nil || v < 1 {
			writeError(w, http.StatusBadRequest, "invalid page")
			return
		}
		page = v
	}
	f := repository.ResaleMarketplaceFilter{Query: strings.TrimSpace(q.Get("q")), OrganizationSlug: strings.TrimSpace(q.Get("organizationSlug")), Sport: strings.TrimSpace(strings.ToLower(q.Get("sport"))), Section: strings.TrimSpace(q.Get("section")), Sort: strings.TrimSpace(q.Get("sort")), Limit: limit, Offset: (page - 1) * limit}
	if f.Sport != "" && !entity.SportType(f.Sport).IsValid() {
		writeError(w, http.StatusBadRequest, "invalid sport")
		return
	}
	if f.Sort == "" {
		f.Sort = "soonest"
	}
	if f.Sort != "soonest" && f.Sort != "price_asc" && f.Sort != "price_desc" && f.Sort != "newest" {
		writeError(w, 400, "invalid sort")
		return
	}
	if s := q.Get("eventId"); s != "" {
		v, e := uuid.Parse(s)
		if e != nil {
			writeError(w, 400, "invalid eventId")
			return
		}
		f.EventID = &v
	}
	parseInt := func(k string) (*int64, bool) {
		s := q.Get(k)
		if s == "" {
			return nil, true
		}
		v, e := strconv.ParseInt(s, 10, 64)
		if e != nil || v < 0 {
			writeError(w, 400, "invalid "+k)
			return nil, false
		}
		return &v, true
	}
	var ok bool
	if f.MinPriceCents, ok = parseInt("minPriceCents"); !ok {
		return
	}
	if f.MaxPriceCents, ok = parseInt("maxPriceCents"); !ok {
		return
	}
	if f.MinPriceCents != nil && f.MaxPriceCents != nil && *f.MinPriceCents > *f.MaxPriceCents {
		writeError(w, 400, "invalid price range")
		return
	}
	parseTime := func(k string) (*time.Time, bool) {
		s := q.Get(k)
		if s == "" {
			return nil, true
		}
		v, e := time.Parse(time.RFC3339, s)
		if e != nil {
			writeError(w, 400, "invalid "+k)
			return nil, false
		}
		return &v, true
	}
	if f.StartsFrom, ok = parseTime("startsFrom"); !ok {
		return
	}
	if f.StartsTo, ok = parseTime("startsTo"); !ok {
		return
	}
	if f.StartsFrom != nil && f.StartsTo != nil && f.StartsFrom.After(*f.StartsTo) {
		writeError(w, http.StatusBadRequest, "invalid date range")
		return
	}
	rows, total, err := h.listGlobal.ExecutePaginated(r.Context(), f)
	if err != nil {
		writeError(w, 500, "failed to list resale listings")
		return
	}
	items := make([]dto.ResaleMarketplaceListingResponse, 0, len(rows))
	for _, row := range rows {
		if err := h.authorizeResaleEvent(r, row.EventID, service.MarketActionResaleBuy); err != nil {
			continue
		}
		items = append(items, marketplaceDTO(row))
	}
	if h.markets != nil {
		total = int64(len(items))
	}
	writeJSON(w, 200, dto.ResaleMarketplacePageResponse{Items: items, Total: total, Page: page, PageSize: limit})
}

func (h *ResaleHandler) GetResaleQuote(w http.ResponseWriter, r *http.Request) {
	c := authmw.GetUserClaims(r.Context())
	if c == nil {
		writeError(w, 401, "unauthorized")
		return
	}
	id, e := uuid.Parse(chi.URLParam(r, "id"))
	if e != nil {
		writeError(w, 400, "invalid ticket id")
		return
	}
	if err := h.authorizeResaleTicket(r, id, service.MarketActionResaleList); err != nil {
		marketError(w, err)
		return
	}
	var price *int64
	if s := r.URL.Query().Get("priceCents"); s != "" {
		v, e := strconv.ParseInt(s, 10, 64)
		if e != nil {
			writeError(w, 400, "invalid priceCents")
			return
		}
		price = &v
	}
	q, e := h.quote.Execute(r.Context(), id, c.UserID, price)
	if errors.Is(e, repository.ErrNotFound) {
		writeError(w, 404, "ticket not found")
		return
	}
	if e != nil {
		writeError(w, 500, "failed to quote resale")
		return
	}
	writeJSON(w, 200, dto.ResaleQuoteResponse{TicketID: q.TicketID.String(), Eligible: q.Eligible, Reason: q.Reason, OriginalPriceCents: q.OriginalPriceCents, MaxPriceCents: q.MaxPriceCents, PriceCents: q.PriceCents, FeeCents: q.FeeCents, SellerNetCents: q.SellerNetCents, HasActiveListing: q.HasActiveListing})
}

func (h *ResaleHandler) ListGlobalResaleListings(w http.ResponseWriter, r *http.Request) {
	rows, err := h.listGlobal.Execute(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list resale listings")
		return
	}
	out := make([]dto.ResaleMarketplaceListingResponse, 0, len(rows))
	for _, row := range rows {
		if err := h.authorizeResaleEvent(r, row.EventID, service.MarketActionResaleBuy); err != nil {
			continue
		}
		out = append(out, marketplaceDTO(row))
	}
	writeJSON(w, http.StatusOK, out)
}

func (h *ResaleHandler) PostResaleListingHold(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	listingID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid listing id")
		return
	}
	if err := h.authorizeResaleListing(r, listingID, service.MarketActionResaleBuy); err != nil {
		marketError(w, err)
		return
	}
	out, err := h.reserveHold.Execute(r.Context(), resaleuc.ReserveResaleListingInput{
		UserID:    claims.UserID,
		ListingID: listingID,
	})
	if err != nil {
		switch {
		case errors.Is(err, repository.ErrNotFound):
			writeError(w, http.StatusNotFound, "listing not found")
		case errors.Is(err, resaleuc.ErrCannotBuyOwnListing):
			writeError(w, http.StatusBadRequest, err.Error())
		case errors.Is(err, resaleuc.ErrResaleHoldListingNotActive):
			writeError(w, http.StatusBadRequest, err.Error())
		case errors.Is(err, resaleuc.ErrResaleHoldConflict):
			writeError(w, http.StatusConflict, err.Error())
		default:
			writeError(w, http.StatusInternalServerError, "failed to reserve listing")
		}
		return
	}
	writeJSON(w, http.StatusCreated, dto.ResaleHoldResponse{
		HoldID:    out.HoldID.String(),
		ExpiresAt: out.ExpiresAt.UTC().Format(time.RFC3339),
	})
}

func (h *ResaleHandler) DeleteResaleListingHold(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	holdID, err := uuid.Parse(chi.URLParam(r, "holdId"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid hold id")
		return
	}
	err = h.releaseHold.Execute(r.Context(), resaleuc.ReleaseResaleListingHoldInput{
		UserID: claims.UserID,
		HoldID: holdID,
	})
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "hold not found")
			return
		}
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *ResaleHandler) PostTicketResaleListing(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	ticketID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid ticket id")
		return
	}
	if err := h.authorizeResaleTicket(r, ticketID, service.MarketActionResaleList); err != nil {
		marketError(w, err)
		return
	}
	var body dto.CreateResaleListingRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	l, err := h.createListing.Execute(r.Context(), resaleuc.CreateResaleListingInput{
		UserID:     claims.UserID,
		TicketID:   ticketID,
		PriceCents: body.PriceCents,
	})
	if err != nil {
		switch {
		case errors.Is(err, repository.ErrNotFound):
			writeError(w, http.StatusNotFound, "ticket not found")
		case errors.Is(err, resaleuc.ErrAlreadyListed):
			writeError(w, http.StatusConflict, err.Error())
		case errors.Is(err, resaleuc.ErrPriceAboveCap):
			writeError(w, http.StatusBadRequest, err.Error())
		case errors.Is(err, resaleuc.ErrPriceNotPositive):
			writeError(w, http.StatusBadRequest, err.Error())
		case errors.Is(err, resaleuc.ErrTicketNotEligible):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			writeError(w, http.StatusInternalServerError, "failed to create listing")
		}
		return
	}
	writeJSON(w, http.StatusCreated, toResaleListingResponseFromRepoPtr(l))
}

func (h *ResaleHandler) DeleteResaleListing(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid listing id")
		return
	}
	err = h.cancelListing.Execute(r.Context(), resaleuc.CancelResaleListingInput{
		UserID:    claims.UserID,
		ListingID: id,
	})
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "listing not found")
			return
		}
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *ResaleHandler) ListMyResaleListings(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	list, err := h.listMine.Execute(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list listings")
		return
	}
	out := make([]dto.ResaleListingResponse, 0, len(list))
	for i := range list {
		out = append(out, toResaleListingResponseFromRepo(&list[i]))
	}
	writeJSON(w, http.StatusOK, out)
}

func (h *ResaleHandler) ListResaleListingsByEventForOrganization(w http.ResponseWriter, r *http.Request) {
	if h.orgRepo == nil || h.getEventUC == nil {
		writeError(w, http.StatusInternalServerError, "server misconfiguration")
		return
	}
	slug := strings.TrimSpace(strings.ToLower(chi.URLParam(r, "slug")))
	if slug == "" {
		writeError(w, http.StatusBadRequest, "organization slug is required")
		return
	}
	org, err := h.orgRepo.GetBySlug(r.Context(), slug)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "organization not found")
		} else {
			writeError(w, http.StatusInternalServerError, "failed to resolve organization")
		}
		return
	}
	eventID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event id")
		return
	}
	_, err = h.getEventUC.Execute(r.Context(), eventuc.GetEventInput{
		EventID:            eventID,
		OrganizationID:     &org.ID,
		TenantBuyerCatalog: true,
	})
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "event not found")
		} else {
			writeError(w, http.StatusInternalServerError, "failed to load event")
		}
		return
	}
	h.writeResaleListingsForEvent(w, r, eventID)
}

func (h *ResaleHandler) writeResaleListingsForEvent(w http.ResponseWriter, r *http.Request, eventID uuid.UUID) {
	if err := h.authorizeResaleEvent(r, eventID, service.MarketActionResaleBuy); err != nil {
		marketError(w, err)
		return
	}
	rows, err := h.listByEvent.Execute(r.Context(), eventID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list resale listings")
		return
	}
	out := make([]dto.ResaleListingResponse, 0, len(rows))
	for _, row := range rows {
		out = append(out, dto.ResaleListingResponse{
			ID:         row.ID.String(),
			TicketID:   row.TicketID.String(),
			PriceCents: row.PriceCents,
			Status:     row.Status,
			CreatedAt:  row.CreatedAt.Format(time.RFC3339),
			Section:    row.SeatSection,
			Row:        row.SeatRow,
			Number:     row.SeatNumber,
		})
	}
	writeJSON(w, http.StatusOK, out)
}

func (h *ResaleHandler) ListResaleListingsByEvent(w http.ResponseWriter, r *http.Request) {
	eventID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event id")
		return
	}
	h.writeResaleListingsForEvent(w, r, eventID)
}

func (h *ResaleHandler) PostResaleListingCheckout(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	if !h.paymentEnabled {
		writeError(w, http.StatusServiceUnavailable, "payment gateway is not configured")
		return
	}
	listingID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid listing id")
		return
	}
	if err := h.authorizeResaleListing(r, listingID, service.MarketActionResaleBuy); err != nil {
		marketError(w, err)
		return
	}
	var body dto.ResaleCheckoutRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	holdID, err := uuid.Parse(strings.TrimSpace(body.HoldID))
	if err != nil || holdID == uuid.Nil {
		writeError(w, http.StatusBadRequest, "holdId is required")
		return
	}
	buyer := entity.BuyerDetails{
		Name: body.BuyerName, Email: body.BuyerEmail, CPF: body.BuyerCpf, Phone: body.BuyerPhone,
		CEP: body.BuyerCep, Street: body.BuyerStreet, Neighborhood: body.BuyerNeighborhood,
		City: body.BuyerCity, State: body.BuyerState,
	}
	out, err := h.createCheckout.Execute(r.Context(), resaleuc.CreateResaleCheckoutInput{
		BuyerUserID: claims.UserID,
		ListingID:   listingID,
		HoldID:      holdID,
		Buyer:       buyer,
	})
	if err != nil {
		switch {
		case errors.Is(err, repository.ErrNotFound):
			writeError(w, http.StatusNotFound, "listing not found")
		case errors.Is(err, resaleuc.ErrCannotBuyOwnListing):
			writeError(w, http.StatusBadRequest, err.Error())
		case errors.Is(err, resaleuc.ErrInvalidResaleHold):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			writeError(w, http.StatusBadRequest, err.Error())
		}
		return
	}
	writeJSON(w, http.StatusOK, dto.ResaleCheckoutResponse{
		OrderID:    out.OrderID.String(),
		TotalCents: out.TotalCents,
	})
}

func toResaleListingResponseFromRepoPtr(l *repository.ResaleListing) dto.ResaleListingResponse {
	return toResaleListingResponseFromRepo(l)
}

func toResaleListingResponseFromRepo(l *repository.ResaleListing) dto.ResaleListingResponse {
	if l == nil {
		return dto.ResaleListingResponse{}
	}
	return dto.ResaleListingResponse{
		ID:         l.ID.String(),
		TicketID:   l.TicketID.String(),
		PriceCents: l.PriceCents,
		Status:     l.Status,
		CreatedAt:  l.CreatedAt.UTC().Format(time.RFC3339),
	}
}

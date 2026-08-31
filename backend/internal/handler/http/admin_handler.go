package http

import (
	"context"
	"errors"
	"net/http"
	"strconv"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	"github.com/marcos-smeets/catraca/backend/internal/handler/dto"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	eventuc "github.com/marcos-smeets/catraca/backend/internal/usecase/event"
)

// AdminHandler handles venue and event management for admin/organizer users.
type AdminHandler struct {
	venueRepo      repository.VenueRepository
	eventRepo      repository.EventRepository
	seatRepo       repository.SeatRepository
	sectionRepo    repository.SectionRepository
	orgRepo        repository.OrganizationRepository
	userRepo       repository.UserRepository
	sportRepo      repository.SportRepository
	leagueRepo     repository.LeagueRepository
	cancelEventUC  CancelEventUseCase
	payoutProfiles repository.OrganizationPayoutProfileRepository
	markets        *service.MarketCapabilitiesService
}

// CancelEventUseCase is the narrow contract the admin handler needs from the
// event-cancellation use case. The concrete implementation lives in
// internal/usecase/event.
type CancelEventUseCase interface {
	Execute(ctx context.Context, eventID uuid.UUID) (*eventuc.CancelEventResult, error)
}

func NewAdminHandler(
	venueRepo repository.VenueRepository,
	eventRepo repository.EventRepository,
	seatRepo repository.SeatRepository,
	sectionRepo repository.SectionRepository,
	orgRepo repository.OrganizationRepository,
	userRepo repository.UserRepository,
	sportRepo repository.SportRepository,
	leagueRepo repository.LeagueRepository,
	cancelEventUC CancelEventUseCase,
	payoutProfiles repository.OrganizationPayoutProfileRepository,
	marketServices ...*service.MarketCapabilitiesService,
) *AdminHandler {
	h := &AdminHandler{
		venueRepo:      venueRepo,
		eventRepo:      eventRepo,
		seatRepo:       seatRepo,
		sectionRepo:    sectionRepo,
		orgRepo:        orgRepo,
		userRepo:       userRepo,
		sportRepo:      sportRepo,
		leagueRepo:     leagueRepo,
		cancelEventUC:  cancelEventUC,
		payoutProfiles: payoutProfiles,
	}
	if len(marketServices) > 0 {
		h.markets = marketServices[0]
	}
	return h
}

// ----- Venue -----

type CreateVenueRequest struct {
	Name               string `json:"name"`
	City               string `json:"city"`
	State              string `json:"state"`
	Capacity           int    `json:"capacity"`
	OrganizationID     string `json:"organizationId,omitempty"`
	CountryCode        string `json:"countryCode"`
	AdministrativeArea string `json:"administrativeArea"`
	Address            string `json:"address"`
	AddressLine1       string `json:"addressLine1"`
	AddressLine2       string `json:"addressLine2"`
	PostalCode         string `json:"postalCode"`
	Timezone           string `json:"timeZone"`
}

func (h *AdminHandler) ListVenues(w http.ResponseWriter, r *http.Request) {
	filter := repository.VenueFilter{}

	if q := r.URL.Query().Get("q"); q != "" {
		filter.Q = &q
	}
	if s := r.URL.Query().Get("state"); s != "" {
		filter.State = &s
	}
	if c := r.URL.Query().Get("city"); c != "" {
		filter.City = &c
	}

	limit, page := parsePagination(r, 20, 100)
	filter.Limit = limit
	filter.Offset = (page - 1) * limit

	scoped, allOrgs, err := parseAdminOrganizationScope(r)
	if err != nil {
		writeAdminScopeError(w, err)
		return
	}
	if !allOrgs {
		filter.OrganizationID = scoped
	}

	venues, err := h.venueRepo.List(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list venues")
		return
	}
	total, err := h.venueRepo.Count(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to count venues")
		return
	}

	resp := make([]dto.VenueResponse, 0, len(venues))
	for _, v := range venues {
		resp = append(resp, dto.VenueResponse{
			ID:          v.ID.String(),
			Name:        v.Name,
			City:        v.City,
			State:       v.State,
			Capacity:    v.Capacity,
			CountryCode: v.CountryCode, AdministrativeArea: v.AdministrativeArea, Address: v.Address, PostalCode: v.PostalCode, Timezone: v.Timezone,
		})
	}
	writeJSON(w, http.StatusOK, dto.VenueListResponse{
		Venues: resp,
		Total:  total,
		Page:   page,
		Limit:  limit,
	})
}

func (h *AdminHandler) ListVenueStates(w http.ResponseWriter, r *http.Request) {
	states, err := h.venueRepo.ListStates(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list venue states")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"states": states})
}

func (h *AdminHandler) CreateVenue(w http.ResponseWriter, r *http.Request) {
	if authmw.GetUserClaims(r.Context()) == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	var req CreateVenueRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if req.Name == "" || req.City == "" || (req.State == "" && req.AdministrativeArea == "") || req.Capacity <= 0 {
		writeError(w, http.StatusBadRequest, "name, city, administrativeArea, and capacity are required")
		return
	}

	scoped, allOrgs, err := parseAdminOrganizationScope(r)
	if err != nil {
		writeAdminScopeError(w, err)
		return
	}

	var targetOrg uuid.UUID
	if allOrgs {
		if req.OrganizationID == "" {
			writeError(w, http.StatusBadRequest, "organizationId is required")
			return
		}
		targetOrg, err = uuid.Parse(req.OrganizationID)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid organizationId")
			return
		}
	} else {
		targetOrg = *scoped
	}

	if err := h.ensureOrgSubscriptionForMutation(r, targetOrg); err != nil {
		writeAdminScopeError(w, err)
		return
	}
	organization, err := h.orgRepo.GetByID(r.Context(), targetOrg)
	if err != nil {
		writeError(w, http.StatusBadRequest, "organization not found")
		return
	}
	requestedCountry := req.CountryCode
	if requestedCountry == "" {
		requestedCountry = organization.CountryCode
	}
	if requestedCountry != organization.CountryCode {
		writeError(w, http.StatusBadRequest, "venue country must match organization country")
		return
	}

	state := req.State
	if req.AdministrativeArea != "" {
		state = req.AdministrativeArea
	}
	venue, err := entity.NewVenue(targetOrg, req.Name, req.City, state, req.Capacity)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if req.CountryCode != "" {
		venue.CountryCode = req.CountryCode
	}
	if req.AdministrativeArea != "" {
		venue.AdministrativeArea = req.AdministrativeArea
	}
	if req.AddressLine1 != "" {
		venue.Address = req.AddressLine1
		if req.AddressLine2 != "" {
			venue.Address += ", " + req.AddressLine2
		}
	} else if req.Address != "" {
		venue.Address = req.Address
	}
	if req.PostalCode != "" {
		venue.PostalCode = req.PostalCode
	}
	if req.Timezone != "" {
		venue.Timezone = req.Timezone
	}
	if err := venue.Validate(); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := h.venueRepo.Create(r.Context(), venue); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create venue")
		return
	}
	writeJSON(w, http.StatusCreated, dto.VenueResponse{
		ID:          venue.ID.String(),
		Name:        venue.Name,
		City:        venue.City,
		State:       venue.State,
		Capacity:    venue.Capacity,
		CountryCode: venue.CountryCode, AdministrativeArea: venue.AdministrativeArea, Address: venue.Address, PostalCode: venue.PostalCode, Timezone: venue.Timezone,
	})
}

// ----- Events -----

type CreateEventRequest struct {
	Title             string   `json:"title"`
	Sport             string   `json:"sport"`
	League            string   `json:"league"`
	VenueID           string   `json:"venueId"`
	StartsAt          string   `json:"startsAt,omitempty"`
	StartsAtLocal     string   `json:"startsAtLocal"`
	EndsAtLocal       string   `json:"endsAtLocal"`
	Timezone          string   `json:"timeZone"`
	Format            string   `json:"format"`
	SeatingMode       string   `json:"seatingMode"`
	HomeTeam          string   `json:"homeTeam"`
	AwayTeam          string   `json:"awayTeam"`
	ImageURL          string   `json:"imageUrl"`
	ServiceFeePercent float64  `json:"serviceFeePercent"`
	VibeChips         []string `json:"vibeChips"`
}

func (h *AdminHandler) ListEvents(w http.ResponseWriter, r *http.Request) {
	filter := repository.EventFilter{}

	if q := r.URL.Query().Get("q"); q != "" {
		filter.Q = &q
	}
	if s := r.URL.Query().Get("status"); s != "" {
		status := entity.EventStatus(s)
		filter.Status = &status
	}
	if df := r.URL.Query().Get("date_from"); df != "" {
		filter.DateFrom = &df
	}
	if dt := r.URL.Query().Get("date_to"); dt != "" {
		filter.DateTo = &dt
	}

	limit, page := parsePagination(r, 20, 100)
	filter.Limit = limit
	filter.Offset = (page - 1) * limit

	scoped, allOrgs, err := parseAdminOrganizationScope(r)
	if err != nil {
		writeAdminScopeError(w, err)
		return
	}
	if !allOrgs {
		filter.OrganizationID = scoped
	}
	filter.TenantBuyerCatalog = false

	events, err := h.eventRepo.List(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list events")
		return
	}
	total, err := h.eventRepo.Count(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to count events")
		return
	}

	resp := make([]dto.EventResponse, 0, len(events))
	for _, e := range events {
		resp = append(resp, toEventResponse(e))
	}
	writeJSON(w, http.StatusOK, dto.EventListResponse{
		Events: resp,
		Total:  total,
		Page:   page,
		Limit:  limit,
	})
}

func (h *AdminHandler) GetEvent(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	eventID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event ID")
		return
	}

	event, err := h.eventRepo.GetByID(r.Context(), eventID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "event not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get event")
		return
	}
	if err := h.assertEventInAdminScope(r, event); err != nil {
		writeAdminScopeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, toEventResponse(event))
}

func (h *AdminHandler) ListEventSeats(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	eventID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event ID")
		return
	}

	event, err := h.eventRepo.GetByID(r.Context(), eventID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "event not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get event")
		return
	}
	if err := h.assertEventInAdminScope(r, event); err != nil {
		writeAdminScopeError(w, err)
		return
	}

	seats, err := h.seatRepo.ListByEventID(r.Context(), eventID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list seats")
		return
	}
	resp := make([]dto.SeatResponse, 0, len(seats))
	for _, s := range seats {
		resp = append(resp, toSeatResponse(s))
	}
	writeJSON(w, http.StatusOK, resp)
}

// parsePagination extracts page and limit from query params with defaults and a cap.
func parsePagination(r *http.Request, defaultLimit, maxLimit int) (limit, page int) {
	limit = defaultLimit
	if lim := r.URL.Query().Get("limit"); lim != "" {
		if v, err := strconv.Atoi(lim); err == nil && v > 0 {
			if v > maxLimit {
				v = maxLimit
			}
			limit = v
		}
	}
	page = 1
	if p := r.URL.Query().Get("page"); p != "" {
		if v, err := strconv.Atoi(p); err == nil && v > 0 {
			page = v
		}
	}
	return limit, page
}

func (h *AdminHandler) CreateEvent(w http.ResponseWriter, r *http.Request) {
	var req CreateEventRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	venueID, err := uuid.Parse(req.VenueID)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid venueId")
		return
	}
	venue, err := h.venueRepo.GetByID(r.Context(), venueID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusBadRequest, "venue not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to load venue")
		return
	}
	zone := req.Timezone
	if zone == "" {
		zone = venue.Timezone
	}
	if zone != venue.Timezone {
		writeError(w, http.StatusBadRequest, "event timeZone must match venue timeZone")
		return
	}
	startsAt, endsAt, err := entity.ParseEventLocalTimes(req.StartsAtLocal, req.EndsAtLocal, zone)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := h.assertVenueOrgInAdminScope(r, venue.OrganizationID); err != nil {
		writeAdminScopeError(w, err)
		return
	}
	if err := h.ensureOrgSubscriptionForMutation(r, venue.OrganizationID); err != nil {
		writeAdminScopeError(w, err)
		return
	}

	if h.sportRepo != nil {
		sport, err := h.sportRepo.GetBySlug(r.Context(), req.Sport)
		if err != nil {
			if errors.Is(err, repository.ErrNotFound) {
				writeError(w, http.StatusBadRequest, "sport not found in catalog")
				return
			}
			writeError(w, http.StatusInternalServerError, "failed to validate sport")
			return
		}
		if !sport.Active {
			writeError(w, http.StatusBadRequest, "sport is inactive")
			return
		}
	}

	// Omitted json serviceFeePercent unmarshals as 0 — use platform default (8%).
	serviceFee := req.ServiceFeePercent
	if serviceFee == 0 {
		serviceFee = 8
	}

	// Both fields are optional: a client that predates them keeps creating
	// matches sold on an arena map, which is what it has always done.
	format := entity.EventFormat(req.Format)
	if format == "" {
		format = entity.EventFormatMatch
	}
	if !format.IsValid() {
		writeError(w, http.StatusBadRequest, "invalid event format")
		return
	}
	seatingMode := entity.SeatingMode(req.SeatingMode)
	if seatingMode == "" {
		seatingMode = entity.SeatingModeReserved
	}
	if !seatingMode.IsValid() {
		writeError(w, http.StatusBadRequest, "invalid seating mode")
		return
	}

	event := &entity.Event{
		ID:                uuid.New(),
		Title:             req.Title,
		Sport:             entity.SportType(req.Sport),
		League:            req.League,
		VenueID:           venueID,
		StartsAt:          startsAt,
		EndsAt:            &endsAt,
		Timezone:          zone,
		CountryCode:       venue.CountryCode,
		Currency:          "BRL",
		Status:            entity.EventStatusDraft,
		Format:            format,
		SeatingMode:       seatingMode,
		HomeTeam:          req.HomeTeam,
		AwayTeam:          req.AwayTeam,
		ImageURL:          req.ImageURL,
		ServiceFeePercent: serviceFee,
		VibeChips:         req.VibeChips,
		CreatedAt:         time.Now(),
		UpdatedAt:         time.Now(),
	}
	if org, err := h.orgRepo.GetByID(r.Context(), venue.OrganizationID); err == nil {
		event.Currency = org.DefaultCurrency
	}
	if err := event.Validate(); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := h.eventRepo.Create(r.Context(), event); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create event")
		return
	}
	writeJSON(w, http.StatusCreated, toEventResponse(event))
}

func (h *AdminHandler) UpdateEvent(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	eventID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event ID")
		return
	}

	event, err := h.eventRepo.GetByID(r.Context(), eventID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "event not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get event")
		return
	}
	if err := h.assertEventInAdminScope(r, event); err != nil {
		writeAdminScopeError(w, err)
		return
	}

	var req CreateEventRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if event.Venue != nil {
		if err := h.ensureOrgSubscriptionForMutation(r, event.Venue.OrganizationID); err != nil {
			writeAdminScopeError(w, err)
			return
		}
	}
	if req.Title != "" {
		event.Title = req.Title
	}
	if req.HomeTeam != "" {
		event.HomeTeam = req.HomeTeam
	}
	if req.AwayTeam != "" {
		event.AwayTeam = req.AwayTeam
	}
	if req.ImageURL != "" {
		event.ImageURL = req.ImageURL
	}
	if req.VibeChips != nil {
		event.VibeChips = req.VibeChips
	}
	event.UpdatedAt = time.Now()

	if err := h.eventRepo.Update(r.Context(), event); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update event")
		return
	}
	writeJSON(w, http.StatusOK, toEventResponse(event))
}

func (h *AdminHandler) PublishEvent(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	eventID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event ID")
		return
	}

	event, err := h.eventRepo.GetByID(r.Context(), eventID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "event not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get event")
		return
	}
	if err := h.assertEventInAdminScope(r, event); err != nil {
		writeAdminScopeError(w, err)
		return
	}
	if h.markets != nil {
		if _, err := h.markets.Authorize(r.Context(), event.CountryCode, service.MarketActionPublish); err != nil {
			marketError(w, err)
			return
		}
	}
	if event.Venue != nil {
		if err := h.ensureOrgSubscriptionForMutation(r, event.Venue.OrganizationID); err != nil {
			writeAdminScopeError(w, err)
			return
		}
		if err := h.ensurePayoutReadyForPaidEvent(r, event); err != nil {
			writeError(w, http.StatusPaymentRequired, err.Error())
			return
		}
	}

	if err := event.Publish(); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := h.eventRepo.Update(r.Context(), event); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to publish event")
		return
	}
	writeJSON(w, http.StatusOK, toEventResponse(event))
}

type CancelEventResponse struct {
	Event           dto.EventResponse `json:"event"`
	RefundsEnqueued int               `json:"refundsEnqueued"`
	TicketsAffected int               `json:"ticketsAffected"`
}

func (h *AdminHandler) CancelEvent(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	eventID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event ID")
		return
	}

	event, err := h.eventRepo.GetByID(r.Context(), eventID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "event not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get event")
		return
	}
	if err := h.assertEventInAdminScope(r, event); err != nil {
		writeAdminScopeError(w, err)
		return
	}

	if h.cancelEventUC == nil {
		writeError(w, http.StatusServiceUnavailable, "cancellation use case not configured")
		return
	}
	result, err := h.cancelEventUC.Execute(r.Context(), eventID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, CancelEventResponse{
		Event:           toEventResponse(result.Event),
		RefundsEnqueued: result.RefundsEnqueued,
		TicketsAffected: result.TicketsAffected,
	})
}

// ----- Sections -----

type CreateSectionRequest struct {
	Name     string `json:"name"`
	ImageURL string `json:"imageUrl"`
}

type SectionResponse struct {
	ID       string `json:"id"`
	EventID  string `json:"eventId"`
	Name     string `json:"name"`
	ImageURL string `json:"imageUrl"`
}

func (h *AdminHandler) ListSections(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	eventID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event ID")
		return
	}

	ev, err := h.eventRepo.GetByID(r.Context(), eventID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "event not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get event")
		return
	}
	if err := h.assertEventInAdminScope(r, ev); err != nil {
		writeAdminScopeError(w, err)
		return
	}

	sections, err := h.sectionRepo.ListByEventID(r.Context(), eventID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list sections")
		return
	}

	resp := make([]SectionResponse, 0, len(sections))
	for _, s := range sections {
		resp = append(resp, SectionResponse{
			ID:       s.ID.String(),
			EventID:  s.EventID.String(),
			Name:     s.Name,
			ImageURL: s.ImageURL,
		})
	}
	writeJSON(w, http.StatusOK, map[string]any{"sections": resp})
}

func (h *AdminHandler) CreateSection(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	eventID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event ID")
		return
	}

	ev, err := h.eventRepo.GetByID(r.Context(), eventID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "event not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get event")
		return
	}
	if err := h.assertEventInAdminScope(r, ev); err != nil {
		writeAdminScopeError(w, err)
		return
	}
	if ev.Venue != nil {
		if err := h.ensureOrgSubscriptionForMutation(r, ev.Venue.OrganizationID); err != nil {
			writeAdminScopeError(w, err)
			return
		}
	}

	var req CreateSectionRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if req.Name == "" {
		writeError(w, http.StatusBadRequest, "section name is required")
		return
	}

	section, err := entity.NewSection(eventID, req.Name, req.ImageURL)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := h.sectionRepo.Create(r.Context(), section); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create section")
		return
	}
	writeJSON(w, http.StatusCreated, SectionResponse{
		ID:       section.ID.String(),
		EventID:  section.EventID.String(),
		Name:     section.Name,
		ImageURL: section.ImageURL,
	})
}

// ----- Seats -----

type SeatInput struct {
	Section    string `json:"section"`
	Row        string `json:"row"`
	Number     string `json:"number"`
	PriceCents int64  `json:"priceCents"`
	Col        int    `json:"col"`
	RowIndex   int    `json:"rowIndex"`
}

type BatchCreateSeatsRequest struct {
	Seats []SeatInput `json:"seats"`
}

type SeatResponse struct {
	ID         string `json:"id"`
	EventID    string `json:"eventId"`
	Section    string `json:"section"`
	Row        string `json:"row"`
	Number     string `json:"number"`
	PriceCents int64  `json:"priceCents"`
	Status     string `json:"status"`
	Col        int    `json:"col"`
	RowIndex   int    `json:"rowIndex"`
}

func (h *AdminHandler) BatchCreateSeats(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	eventID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid event ID")
		return
	}

	ev, err := h.eventRepo.GetByID(r.Context(), eventID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "event not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get event")
		return
	}
	if err := h.assertEventInAdminScope(r, ev); err != nil {
		writeAdminScopeError(w, err)
		return
	}
	if ev.Venue != nil {
		if err := h.ensureOrgSubscriptionForMutation(r, ev.Venue.OrganizationID); err != nil {
			writeAdminScopeError(w, err)
			return
		}
	}

	var req BatchCreateSeatsRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if len(req.Seats) == 0 {
		writeError(w, http.StatusBadRequest, "at least one seat is required")
		return
	}

	seats := make([]*entity.Seat, 0, len(req.Seats))
	for _, input := range req.Seats {
		seat, err := entity.NewSeat(eventID, input.Section, input.Row, input.Number, input.PriceCents, input.Col, input.RowIndex)
		if err != nil {
			writeError(w, http.StatusBadRequest, err.Error())
			return
		}
		seats = append(seats, seat)
	}

	if err := h.seatRepo.CreateBatch(r.Context(), seats); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create seats")
		return
	}

	resp := make([]SeatResponse, 0, len(seats))
	for _, s := range seats {
		resp = append(resp, SeatResponse{
			ID:         s.ID.String(),
			EventID:    s.EventID.String(),
			Section:    s.Section,
			Row:        s.Row,
			Number:     s.Number,
			PriceCents: s.PriceCents,
			Status:     s.Status.String(),
			Col:        s.Col,
			RowIndex:   s.RowIndex,
		})
	}
	writeJSON(w, http.StatusCreated, map[string]any{"seats": resp})
}

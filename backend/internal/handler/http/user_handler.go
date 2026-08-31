package http

import (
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
	"github.com/marcos-smeets/catraca/backend/internal/handler/http/sse"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	asaasinfra "github.com/marcos-smeets/catraca/backend/internal/infra/asaas"
	orderuc "github.com/marcos-smeets/catraca/backend/internal/usecase/order"
	reservationuc "github.com/marcos-smeets/catraca/backend/internal/usecase/reservation"
	ticketuc "github.com/marcos-smeets/catraca/backend/internal/usecase/ticket"
)

// UserHandler handles profile, orders, tickets, and reservation routes.
type UserHandler struct {
	userRepo               repository.UserRepository
	orgRepo                repository.OrganizationRepository
	sseHub                 *sse.Hub
	reserveSeatUC          *reservationuc.ReserveSeatUseCase
	releaseSeatUC          *reservationuc.ReleaseSeatUseCase
	createOrderUC          *orderuc.CreateOrderUseCase
	createPaymentUC        *orderuc.CreatePaymentUseCase
	regeneratePixUC        *orderuc.RegeneratePixUseCase
	confirmFreeOrderUC     *orderuc.ConfirmFreeOrderUseCase
	getOrderUC             *orderuc.GetOrderUseCase
	listOrdersUC           *orderuc.ListOrdersUseCase
	listTicketsUC          *ticketuc.ListTicketsUseCase
	listTicketsPaginatedUC *ticketuc.ListTicketsPaginatedUseCase
	getTicketUC            *ticketuc.GetTicketUseCase
	paymentEnabled         bool
}

// UserDeps holds all dependencies for UserHandler.
type UserDeps struct {
	UserRepo               repository.UserRepository
	OrganizationRepo       repository.OrganizationRepository
	SSEHub                 *sse.Hub
	ReserveSeatUC          *reservationuc.ReserveSeatUseCase
	ReleaseSeatUC          *reservationuc.ReleaseSeatUseCase
	CreateOrderUC          *orderuc.CreateOrderUseCase
	CreatePaymentUC        *orderuc.CreatePaymentUseCase
	RegeneratePixUC        *orderuc.RegeneratePixUseCase
	ConfirmFreeOrderUC     *orderuc.ConfirmFreeOrderUseCase
	GetOrderUC             *orderuc.GetOrderUseCase
	ListOrdersUC           *orderuc.ListOrdersUseCase
	ListTicketsUC          *ticketuc.ListTicketsUseCase
	ListTicketsPaginatedUC *ticketuc.ListTicketsPaginatedUseCase
	GetTicketUC            *ticketuc.GetTicketUseCase
	PaymentEnabled         bool
}

func NewUserHandler(deps UserDeps) *UserHandler {
	return &UserHandler{
		userRepo:               deps.UserRepo,
		orgRepo:                deps.OrganizationRepo,
		sseHub:                 deps.SSEHub,
		reserveSeatUC:          deps.ReserveSeatUC,
		releaseSeatUC:          deps.ReleaseSeatUC,
		createOrderUC:          deps.CreateOrderUC,
		createPaymentUC:        deps.CreatePaymentUC,
		regeneratePixUC:        deps.RegeneratePixUC,
		confirmFreeOrderUC:     deps.ConfirmFreeOrderUC,
		getOrderUC:             deps.GetOrderUC,
		listOrdersUC:           deps.ListOrdersUC,
		listTicketsUC:          deps.ListTicketsUC,
		listTicketsPaginatedUC: deps.ListTicketsPaginatedUC,
		getTicketUC:            deps.GetTicketUC,
		paymentEnabled:         deps.PaymentEnabled,
	}
}

// ----- Profile -----

func (h *UserHandler) GetProfile(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	user, err := h.userRepo.GetByID(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to get profile")
		return
	}
	writeJSON(w, http.StatusOK, dto.ProfileResponse{
		ID:        user.ID.String(),
		Name:      user.Name,
		Email:     user.Email,
		Phone:     user.Phone,
		Role:      string(user.Role),
		CreatedAt: user.CreatedAt.Format(time.RFC3339),
	})
}

func (h *UserHandler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	var req dto.UpdateProfileRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	user, err := h.userRepo.GetByID(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to get profile")
		return
	}
	if req.Name != "" {
		user.Name = req.Name
	}
	if req.Email != "" {
		user.Email = req.Email
	}
	if req.Phone != "" {
		user.Phone = req.Phone
	}
	if err := h.userRepo.Update(r.Context(), user); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update profile")
		return
	}
	writeJSON(w, http.StatusOK, dto.ProfileResponse{
		ID:        user.ID.String(),
		Name:      user.Name,
		Email:     user.Email,
		Phone:     user.Phone,
		Role:      string(user.Role),
		CreatedAt: user.CreatedAt.Format(time.RFC3339),
	})
}

// ----- Reservations -----

func (h *UserHandler) CreateReservation(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	var req dto.CreateReservationRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if req.EventID == "" || len(req.SeatIDs) == 0 {
		writeError(w, http.StatusBadRequest, "eventId and at least one seatId are required")
		return
	}
	orgSlug := strings.TrimSpace(strings.ToLower(req.OrgSlug))
	if orgSlug == "" {
		writeError(w, http.StatusBadRequest, "orgSlug is required")
		return
	}
	org, err := h.orgRepo.GetBySlug(r.Context(), orgSlug)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "organization not found")
		} else {
			writeError(w, http.StatusInternalServerError, "failed to resolve organization")
		}
		return
	}

	eventID, err := uuid.Parse(req.EventID)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid eventId")
		return
	}

	seatIDs := make([]uuid.UUID, 0, len(req.SeatIDs))
	for _, s := range req.SeatIDs {
		id, err := uuid.Parse(s)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid seatId: "+s)
			return
		}
		seatIDs = append(seatIDs, id)
	}

	output, err := h.reserveSeatUC.Execute(r.Context(), reservationuc.ReserveSeatInput{
		UserID:                 claims.UserID,
		EventID:                eventID,
		SeatIDs:                seatIDs,
		ExpectedOrganizationID: &org.ID,
	})
	if err != nil {
		switch {
		case isMarketGateError(err):
			writeError(w, http.StatusServiceUnavailable, err.Error())
			return
		case errors.Is(err, reservationuc.ErrOrganizationMismatch):
			writeError(w, http.StatusForbidden, "event does not belong to this organization")
			return
		case errors.Is(err, reservationuc.ErrSeatWrongEvent):
			writeError(w, http.StatusBadRequest, "seat does not belong to the event")
			return
		case errors.Is(err, reservationuc.ErrSeatNotAvailable):
			writeError(w, http.StatusConflict, "one or more seats are not available")
		case errors.Is(err, reservationuc.ErrSeatAlreadyLocked):
			writeError(w, http.StatusConflict, "one or more seats are already reserved by another user")
		case errors.Is(err, reservationuc.ErrMaxSeatsExceeded):
			writeError(w, http.StatusBadRequest, "cannot reserve more than 6 seats per order")
		default:
			writeError(w, http.StatusInternalServerError, "failed to create reservation")
		}
		return
	}

	resResp := make([]dto.ReservationResponse, 0, len(output.Reservations))
	var expiresAt string
	for _, res := range output.Reservations {
		resResp = append(resResp, dto.ReservationResponse{
			ID:        res.ID.String(),
			SeatID:    res.SeatID.String(),
			UserID:    res.UserID.String(),
			ExpiresAt: res.ExpiresAt.Format(time.RFC3339),
			Status:    res.Status.String(),
		})
		expiresAt = res.ExpiresAt.Format(time.RFC3339)
		if h.sseHub != nil {
			h.sseHub.Broadcast(eventID, sse.SeatUpdateEvent{
				Type:    "seat_update",
				SeatID:  res.SeatID.String(),
				Status:  "RESERVED",
				EventID: eventID.String(),
			})
		}
	}

	writeJSON(w, http.StatusCreated, dto.CreateReservationResponse{
		Reservations: resResp,
		ExpiresAt:    expiresAt,
	})
}

func (h *UserHandler) DeleteReservation(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	resID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid reservation ID")
		return
	}

	var eventID uuid.UUID
	if eventIDStr := r.URL.Query().Get("eventId"); eventIDStr != "" {
		eventID, _ = uuid.Parse(eventIDStr)
	}

	err = h.releaseSeatUC.Execute(r.Context(), reservationuc.ReleaseSeatInput{
		UserID:        claims.UserID,
		ReservationID: resID,
		EventID:       eventID,
	})
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "reservation not found")
			return
		}
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// ----- Orders -----

func (h *UserHandler) CreateOrder(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	var req dto.CreateOrderRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if len(req.ReservationIDs) == 0 {
		writeError(w, http.StatusBadRequest, "at least one reservationId is required")
		return
	}
	orgSlug := strings.TrimSpace(strings.ToLower(req.OrgSlug))
	if orgSlug == "" {
		writeError(w, http.StatusBadRequest, "orgSlug is required")
		return
	}
	org, err := h.orgRepo.GetBySlug(r.Context(), orgSlug)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "organization not found")
		} else {
			writeError(w, http.StatusInternalServerError, "failed to resolve organization")
		}
		return
	}

	resIDs := make([]uuid.UUID, 0, len(req.ReservationIDs))
	for _, s := range req.ReservationIDs {
		id, err := uuid.Parse(s)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid reservationId: "+s)
			return
		}
		resIDs = append(resIDs, id)
	}
	buyerCountryCode := strings.ToUpper(strings.TrimSpace(req.BuyerCountryCode))
	if buyerCountryCode == "" {
		buyerCountryCode = org.CountryCode
	}
	buyerDocumentType := strings.ToUpper(strings.TrimSpace(req.BuyerDocumentType))
	if buyerDocumentType == "" && buyerCountryCode == "BR" {
		buyerDocumentType = "CPF"
	}

	output, err := h.createOrderUC.Execute(r.Context(), orderuc.CreateOrderInput{
		UserID:                 claims.UserID,
		ReservationIDs:         resIDs,
		ExpectedOrganizationID: &org.ID,
		Buyer: entity.BuyerDetails{
			Name:         req.BuyerName,
			Email:        req.BuyerEmail,
			CPF:          req.BuyerCPF,
			CountryCode:  buyerCountryCode,
			DocumentType: buyerDocumentType,
			Phone:        req.BuyerPhone,
			CEP:          req.BuyerCEP,
			Street:       req.BuyerStreet,
			Neighborhood: req.BuyerNeighborhood,
			City:         req.BuyerCity,
			State:        req.BuyerState,
		},
	})
	if err != nil {
		switch {
		case isMarketGateError(err):
			writeError(w, http.StatusServiceUnavailable, err.Error())
			return
		case errors.Is(err, orderuc.ErrOrganizationMismatch):
			writeError(w, http.StatusForbidden, "reservations do not belong to this organization")
			return
		case errors.Is(err, orderuc.ErrReservationNotFound):
			writeError(w, http.StatusNotFound, "reservation not found")
		case errors.Is(err, orderuc.ErrReservationExpired):
			writeError(w, http.StatusGone, "reservation has expired")
		case errors.Is(err, orderuc.ErrReservationWrongUser):
			writeError(w, http.StatusForbidden, "reservation does not belong to you")
		case errors.Is(err, orderuc.ErrMixedEvents):
			writeError(w, http.StatusBadRequest, "reservations must belong to the same event")
		case errors.Is(err, entity.ErrBuyerDocumentRequired):
			writeError(w, http.StatusBadRequest, "buyer document is required for this market")
		case errors.Is(err, entity.ErrBuyerDocumentTypeNotAccepted):
			writeError(w, http.StatusBadRequest, "buyer document type is not accepted in this market")
		case errors.Is(err, entity.ErrInvalidCPF):
			writeError(w, http.StatusBadRequest, "invalid CPF")
		default:
			writeError(w, http.StatusInternalServerError, "failed to create order")
		}
		return
	}

	writeJSON(w, http.StatusCreated, dto.CreateOrderResponse{
		OrderID:           output.Order.ID.String(),
		TotalCents:        output.Order.TotalCents,
		TotalMinor:        output.Order.TotalMinor,
		Currency:          output.Order.Currency,
		CurrencyMinorUnit: output.Order.CurrencyMinorUnit,
		Status:            string(output.Order.Status),
		PaymentEnabled:    h.paymentEnabled,
	})
}

// CreatePayment processes payment for an order via Asaas (PIX or credit card).
func (h *UserHandler) CreatePayment(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	orderID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid order ID")
		return
	}

	var req dto.CreatePaymentRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	ord, err := h.getOrderUC.Execute(r.Context(), orderID, claims.UserID)
	if err != nil {
		writeError(w, http.StatusNotFound, "order not found")
		return
	}
	method := service.PaymentMethod(strings.ToUpper(strings.TrimSpace(req.Method)))
	in := orderuc.CreatePaymentInput{
		UserID:       claims.UserID,
		OrderID:      orderID,
		Method:       method,
		Installments: req.Installments,
		RemoteIP:     clientIP(r),
	}
	if savedID := strings.TrimSpace(req.SavedCardID); savedID != "" {
		uid, err := uuid.Parse(savedID)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid savedCardId")
			return
		}
		in.SavedPaymentMethodID = &uid
	}
	if req.Card != nil {
		in.Card = &service.CardInput{
			HolderName:  req.Card.HolderName,
			Number:      req.Card.Number,
			ExpiryMonth: req.Card.ExpiryMonth,
			ExpiryYear:  req.Card.ExpiryYear,
			CCV:         req.Card.CCV,
		}
	}

	// Build CardHolderInfo from the order buyer details (loaded by the use case).
	// We let the use case fetch order/user; but we also need to pass holder data — populate from request body fallback.
	if in.Card != nil && in.Holder == nil {
		// The use case needs holder info for tokenization. Fetch the order to populate it.
		in.Holder = &service.CardHolderInfo{
			Name:          ord.BuyerName,
			Email:         ord.BuyerEmail,
			CpfCnpj:       ord.BuyerCPF,
			PostalCode:    ord.BuyerCEP,
			AddressNumber: pickAddressNumber(ord.BuyerStreet),
			Phone:         ord.BuyerPhone,
		}
	}

	out, err := h.createPaymentUC.Execute(r.Context(), in)
	if err != nil {
		var apiErr *asaasinfra.APIError
		if errors.As(err, &apiErr) {
			writeError(w, http.StatusBadRequest, apiErr.Message)
			return
		}
		switch {
		case errors.Is(err, repository.ErrNotFound):
			writeError(w, http.StatusNotFound, "order not found")
		case errors.Is(err, orderuc.ErrOrderNotPending):
			writeError(w, http.StatusConflict, "order is not pending payment")
		case errors.Is(err, orderuc.ErrPaymentNotConfigured):
			writeError(w, http.StatusServiceUnavailable, "payment gateway is not configured")
		case errors.Is(err, orderuc.ErrInvalidPaymentMethod):
			writeError(w, http.StatusBadRequest, "invalid payment method")
		case errors.Is(err, orderuc.ErrCardDataRequired):
			writeError(w, http.StatusBadRequest, "card data is required")
		case isMarketGateError(err):
			writeError(w, http.StatusServiceUnavailable, err.Error())
		default:
			writeError(w, http.StatusInternalServerError, "failed to create payment")
		}
		return
	}

	resp := dto.CreatePaymentResponse{
		PaymentID:       out.PaymentID,
		Status:          out.Status,
		Method:          string(out.Method),
		AmountCents:     out.AmountCents,
		PixEncodedImage: out.PixEncodedImage,
		PixPayload:      out.PixPayload,
		CardBrand:       out.CardBrand,
		CardLast4:       out.CardLast4,
	}
	if out.PixExpirationDate != nil {
		resp.PixExpirationDate = out.PixExpirationDate.Format(time.RFC3339)
	}
	writeJSON(w, http.StatusOK, resp)
}

func isMarketGateError(err error) bool {
	return errors.Is(err, service.ErrMarketNotConfigured) ||
		errors.Is(err, service.ErrCatalogDisabled) ||
		errors.Is(err, service.ErrCheckoutDisabled) ||
		errors.Is(err, service.ErrPaymentsDisabled) ||
		errors.Is(err, service.ErrPayoutsDisabled) ||
		errors.Is(err, service.ErrResaleDisabled) ||
		errors.Is(err, service.ErrPaymentMethodUnavailable) ||
		errors.Is(err, service.ErrBuyerCountryNotSupported)
}

// RegeneratePixPayment issues a fresh Asaas PIX charge for a still-pending order
// whose previous QR has expired. The seat reservation must still be active.
func (h *UserHandler) RegeneratePixPayment(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	idStr := chi.URLParam(r, "id")
	orderID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid order ID")
		return
	}
	out, err := h.regeneratePixUC.Execute(r.Context(), orderuc.RegeneratePixInput{
		UserID:   claims.UserID,
		OrderID:  orderID,
		RemoteIP: clientIP(r),
	})
	if err != nil {
		var apiErr *asaasinfra.APIError
		if errors.As(err, &apiErr) {
			writeError(w, http.StatusBadRequest, apiErr.Message)
			return
		}
		switch {
		case errors.Is(err, repository.ErrNotFound):
			writeError(w, http.StatusNotFound, "order not found")
		case errors.Is(err, orderuc.ErrOrderNotPending):
			writeError(w, http.StatusConflict, "order is not pending payment")
		case errors.Is(err, orderuc.ErrReservationExpired):
			writeError(w, http.StatusGone, "reservation expired")
		case errors.Is(err, orderuc.ErrPaymentNotConfigured):
			writeError(w, http.StatusServiceUnavailable, "payment gateway is not configured")
		default:
			writeError(w, http.StatusInternalServerError, "failed to regenerate pix")
		}
		return
	}

	resp := dto.CreatePaymentResponse{
		PaymentID:       out.PaymentID,
		Status:          out.Status,
		Method:          string(out.Method),
		AmountCents:     out.AmountCents,
		PixEncodedImage: out.PixEncodedImage,
		PixPayload:      out.PixPayload,
	}
	if out.PixExpirationDate != nil {
		resp.PixExpirationDate = out.PixExpirationDate.Format(time.RFC3339)
	}
	writeJSON(w, http.StatusOK, resp)
}

// ConfirmFreeOrder fulfills a zero-cost order without touching the payment
// gateway. Demo events ship with zero-priced seats; the buyer still has to
// click "confirm" on the checkout page to trigger this — fulfillment is not
// automatic at order creation.
func (h *UserHandler) ConfirmFreeOrder(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	idStr := chi.URLParam(r, "id")
	orderID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid order ID")
		return
	}

	out, err := h.confirmFreeOrderUC.Execute(r.Context(), orderuc.ConfirmFreeOrderInput{
		UserID:  claims.UserID,
		OrderID: orderID,
	})
	if err != nil {
		switch {
		case errors.Is(err, repository.ErrNotFound):
			writeError(w, http.StatusNotFound, "order not found")
		case errors.Is(err, orderuc.ErrOrderNotPending):
			writeError(w, http.StatusConflict, "order is not pending")
		case errors.Is(err, orderuc.ErrOrderNotFree):
			writeError(w, http.StatusBadRequest, "order requires payment")
		case errors.Is(err, orderuc.ErrReservationExpired):
			writeError(w, http.StatusGone, "reservation expired")
		default:
			writeError(w, http.StatusInternalServerError, "failed to confirm free order")
		}
		return
	}

	writeJSON(w, http.StatusOK, dto.ConfirmFreeOrderResponse{
		OrderID: out.Order.ID.String(),
		Status:  string(out.Order.Status),
	})
}

func (h *UserHandler) GetOrder(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	orderID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid order ID")
		return
	}

	order, err := h.getOrderUC.Execute(r.Context(), orderID, claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "order not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get order")
		return
	}

	writeJSON(w, http.StatusOK, toOrderResponse(order))
}

func (h *UserHandler) ListOrders(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	orders, err := h.listOrdersUC.Execute(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list orders")
		return
	}

	resp := make([]dto.OrderResponse, 0, len(orders))
	for _, o := range orders {
		resp = append(resp, toOrderResponse(o))
	}
	writeJSON(w, http.StatusOK, resp)
}

// ----- Tickets -----

func (h *UserHandler) ListTickets(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	tickets, err := h.listTicketsUC.Execute(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list tickets")
		return
	}

	resp := make([]dto.TicketResponse, 0, len(tickets))
	for _, t := range tickets {
		resp = append(resp, toTicketResponse(t))
	}
	writeJSON(w, http.StatusOK, resp)
}

func (h *UserHandler) ListTicketsPaginated(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	scope := repository.TicketScopePast
	switch r.URL.Query().Get("scope") {
	case "upcoming":
		scope = repository.TicketScopeUpcoming
	case "past", "":
		scope = repository.TicketScopePast
	default:
		writeError(w, http.StatusBadRequest, "invalid scope")
		return
	}

	limit := 10
	if lim := r.URL.Query().Get("limit"); lim != "" {
		if v, err := strconv.Atoi(lim); err == nil && v > 0 {
			limit = v
		}
	}
	if limit > 50 {
		limit = 50
	}

	page := 1
	if p := r.URL.Query().Get("page"); p != "" {
		if v, err := strconv.Atoi(p); err == nil && v > 0 {
			page = v
		}
	}
	offset := (page - 1) * limit

	tickets, total, err := h.listTicketsPaginatedUC.Execute(r.Context(), claims.UserID, scope, limit, offset)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list tickets")
		return
	}

	items := make([]dto.TicketResponse, 0, len(tickets))
	for _, t := range tickets {
		items = append(items, toTicketResponse(t))
	}
	writeJSON(w, http.StatusOK, dto.TicketListResponse{
		Tickets: items,
		Total:   total,
		Page:    page,
		Limit:   limit,
	})
}

func (h *UserHandler) GetTicket(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	ticketID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid ticket ID")
		return
	}

	ticket, err := h.getTicketUC.Execute(r.Context(), ticketID, claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "ticket not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to get ticket")
		return
	}

	writeJSON(w, http.StatusOK, toTicketResponse(ticket))
}

// ----- Helpers -----

func toOrderResponse(o *entity.Order) dto.OrderResponse {
	resIDs := make([]string, 0, len(o.ReservationIDs))
	for _, id := range o.ReservationIDs {
		resIDs = append(resIDs, id.String())
	}
	return dto.OrderResponse{
		ID:             o.ID.String(),
		TotalCents:     o.TotalCents,
		Status:         o.Status.String(),
		CreatedAt:      o.CreatedAt.Format(time.RFC3339),
		ReservationIDs: resIDs,
	}
}

func toTicketResponse(t *repository.TicketWithDetails) dto.TicketResponse {
	resp := dto.TicketResponse{
		ID:          t.ID.String(),
		OrderID:     t.OrderID.String(),
		EventID:     t.EventID.String(),
		SeatID:      t.SeatID.String(),
		QRCode:      t.QRCode,
		Status:      t.Status.String(),
		PurchasedAt: t.PurchasedAt.Format(time.RFC3339),
		Event: &dto.TicketEventInfo{
			ID:        t.EventID.String(),
			Title:     t.EventTitle,
			Format:    defaultString(t.EventFormat, "MATCH"),
			HomeTeam:  t.EventHomeTeam,
			AwayTeam:  t.EventAwayTeam,
			League:    t.EventLeague,
			Sport:     t.EventSport,
			StartsAt:  t.EventStartsAt.Format(time.RFC3339),
			ImageURL:  t.EventImageURL,
			VenueName: t.VenueName,
			VenueCity: t.VenueCity,
		},
		Seat: &dto.TicketSeatInfo{
			ID:         t.SeatID.String(),
			Section:    t.SeatSection,
			Row:        t.SeatRow,
			Number:     t.SeatNumber,
			PriceCents: t.SeatPriceCents,
		},
	}
	return resp
}

// clientIP extracts the public client IP, honoring chi's RealIP middleware (which already
// rewrites RemoteAddr from X-Forwarded-For / X-Real-IP).
func clientIP(r *http.Request) string {
	addr := r.RemoteAddr
	if i := strings.LastIndex(addr, ":"); i > 0 {
		// Strip port: handles both "1.2.3.4:5678" and "[::1]:5678".
		host := addr[:i]
		host = strings.TrimPrefix(host, "[")
		host = strings.TrimSuffix(host, "]")
		return host
	}
	return addr
}

// pickAddressNumber pulls a numeric address number out of a free-form street string.
// Asaas requires it for risk analysis. If we can't find one, we send the whole string
// (Asaas accepts arbitrary text on this field).
func pickAddressNumber(street string) string {
	street = strings.TrimSpace(street)
	if street == "" {
		return "S/N"
	}
	// Look for the last token that looks like a number.
	tokens := strings.Fields(street)
	for i := len(tokens) - 1; i >= 0; i-- {
		t := strings.TrimRight(tokens[i], ",.")
		if _, err := strconv.Atoi(t); err == nil {
			return t
		}
	}
	return street
}

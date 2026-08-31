package order

import (
	"context"
	"errors"
	"fmt"
	"math"
	"strings"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

var (
	ErrReservationNotFound  = errors.New("reservation not found")
	ErrReservationExpired   = errors.New("reservation has expired")
	ErrReservationWrongUser = errors.New("reservation does not belong to this user")
	ErrOrganizationMismatch = errors.New("order does not belong to this organization")
	ErrMixedEvents          = errors.New("reservations must belong to the same event")
)

type CreateOrderInput struct {
	UserID                 uuid.UUID
	ReservationIDs         []uuid.UUID
	Buyer                  entity.BuyerDetails
	ExpectedOrganizationID *uuid.UUID
}

type CreateOrderOutput struct {
	Order *entity.Order
}

type CreateOrderUseCase struct {
	reservationRepo repository.ReservationRepository
	seatRepo        repository.SeatRepository
	eventRepo       repository.EventRepository
	orderRepo       repository.OrderRepository
	markets         *service.MarketCapabilitiesService
}

func NewCreateOrderUseCase(
	reservationRepo repository.ReservationRepository,
	seatRepo repository.SeatRepository,
	eventRepo repository.EventRepository,
	orderRepo repository.OrderRepository,
	marketServices ...*service.MarketCapabilitiesService,
) *CreateOrderUseCase {
	uc := &CreateOrderUseCase{
		reservationRepo: reservationRepo,
		seatRepo:        seatRepo,
		eventRepo:       eventRepo,
		orderRepo:       orderRepo,
	}
	if len(marketServices) > 0 {
		uc.markets = marketServices[0]
	}
	return uc
}

func (uc *CreateOrderUseCase) Execute(ctx context.Context, input CreateOrderInput) (*CreateOrderOutput, error) {
	if len(input.ReservationIDs) == 0 {
		return nil, errors.New("at least one reservation is required")
	}

	reservations := make([]*entity.Reservation, 0, len(input.ReservationIDs))
	for _, resID := range input.ReservationIDs {
		res, err := uc.reservationRepo.GetByID(ctx, resID)
		if err != nil {
			if errors.Is(err, repository.ErrNotFound) {
				return nil, ErrReservationNotFound
			}
			return nil, fmt.Errorf("create order: get reservation: %w", err)
		}
		if res.UserID != input.UserID {
			return nil, ErrReservationWrongUser
		}
		if res.Status != entity.ReservationStatusActive || res.IsExpired() {
			return nil, ErrReservationExpired
		}
		reservations = append(reservations, res)
	}

	var totalCents int64
	var serviceFeePercent float64
	var orderEvent *entity.Event
	for _, res := range reservations {
		seat, err := uc.seatRepo.GetByID(ctx, res.SeatID)
		if err != nil {
			return nil, fmt.Errorf("create order: get seat: %w", err)
		}
		if orderEvent == nil {
			event, err := uc.eventRepo.GetByID(ctx, seat.EventID)
			if err != nil {
				return nil, fmt.Errorf("create order: get event: %w", err)
			}
			orderEvent = event
		} else if seat.EventID != orderEvent.ID {
			return nil, ErrMixedEvents
		}
		if input.ExpectedOrganizationID != nil {
			event := orderEvent
			if event.Venue == nil || event.Venue.OrganizationID != *input.ExpectedOrganizationID {
				return nil, ErrOrganizationMismatch
			}
		}
		totalCents += seat.PriceCents

		if serviceFeePercent == 0 {
			serviceFeePercent = orderEvent.ServiceFeePercent
		}
	}
	fee := int64(math.Round(float64(totalCents) * serviceFeePercent / 100))
	totalCents += fee

	order, err := entity.NewOrder(input.UserID, entity.OrderKindPrimary, input.ReservationIDs, nil, totalCents, "", input.Buyer)
	if err != nil {
		return nil, fmt.Errorf("create order: new order: %w", err)
	}
	if orderEvent == nil || orderEvent.Venue == nil {
		return nil, errors.New("create order: event organization context is unavailable")
	}
	var revisionID *uuid.UUID
	minorUnit := entity.KnownCurrencyMinorUnit(orderEvent.Currency)
	if uc.markets != nil {
		market, err := uc.markets.Authorize(ctx, orderEvent.CountryCode, service.MarketActionCheckout)
		if err != nil {
			return nil, err
		}
		if market.ActiveRevision == nil {
			return nil, service.ErrMarketNotConfigured
		}
		revisionID = &market.ActiveRevision.ID
		minorUnit = market.CurrencyMinorUnit
		currencyAllowed := false
		for _, configuredCurrency := range market.ActiveRevision.Config.Currencies {
			if strings.EqualFold(configuredCurrency, orderEvent.Currency) {
				currencyAllowed = true
				break
			}
		}
		if !currencyAllowed {
			return nil, errors.New("create order: event currency is not enabled for its market")
		}
		// The market of the event decides which fiscal document the sale needs.
		if err := entity.ValidateBuyerDocument(
			input.Buyer.DocumentType,
			input.Buyer.CPF,
			market.ActiveRevision.Config.Documents.Checkout,
		); err != nil {
			return nil, err
		}
	}
	if err := order.SetCommerceSnapshot(orderEvent.ID, orderEvent.Venue.OrganizationID, orderEvent.CountryCode, orderEvent.Currency, minorUnit, revisionID); err != nil {
		return nil, fmt.Errorf("create order: snapshot commerce context: %w", err)
	}
	if err := uc.orderRepo.Create(ctx, order); err != nil {
		return nil, fmt.Errorf("create order: persist: %w", err)
	}

	return &CreateOrderOutput{Order: order}, nil
}

// GetOrderUseCase fetches a single order by ID, enforcing ownership.
type GetOrderUseCase struct {
	orderRepo repository.OrderRepository
}

func NewGetOrderUseCase(orderRepo repository.OrderRepository) *GetOrderUseCase {
	return &GetOrderUseCase{orderRepo: orderRepo}
}

func (uc *GetOrderUseCase) Execute(ctx context.Context, orderID, userID uuid.UUID) (*entity.Order, error) {
	order, err := uc.orderRepo.GetByID(ctx, orderID)
	if err != nil {
		return nil, err
	}
	if order.UserID != userID {
		return nil, repository.ErrNotFound
	}
	return order, nil
}

// ListOrdersUseCase lists all orders for a user.
type ListOrdersUseCase struct {
	orderRepo repository.OrderRepository
}

func NewListOrdersUseCase(orderRepo repository.OrderRepository) *ListOrdersUseCase {
	return &ListOrdersUseCase{orderRepo: orderRepo}
}

func (uc *ListOrdersUseCase) Execute(ctx context.Context, userID uuid.UUID) ([]*entity.Order, error) {
	return uc.orderRepo.ListByUserID(ctx, userID)
}

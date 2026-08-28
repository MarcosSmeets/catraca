package order

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

var ErrOrderNotFree = errors.New("order is not zero-cost")

// SeatBroadcaster lets fulfillment publish seat status changes without
// depending on the SSE handler package (which lives in the outer ring).
type SeatBroadcaster interface {
	BroadcastSeatUpdate(eventID, seatID uuid.UUID, status string)
}

type ConfirmFreeOrderInput struct {
	UserID  uuid.UUID
	OrderID uuid.UUID
}

type ConfirmFreeOrderOutput struct {
	Order *entity.Order
}

type ConfirmFreeOrderUseCase struct {
	orderRepo       repository.OrderRepository
	reservationRepo repository.ReservationRepository
	seatRepo        repository.SeatRepository
	ticketRepo      repository.TicketRepository
	broadcaster     SeatBroadcaster
	markets         *service.MarketCapabilitiesService
}

func NewConfirmFreeOrderUseCase(
	orderRepo repository.OrderRepository,
	reservationRepo repository.ReservationRepository,
	seatRepo repository.SeatRepository,
	ticketRepo repository.TicketRepository,
	broadcaster SeatBroadcaster,
	marketServices ...*service.MarketCapabilitiesService,
) *ConfirmFreeOrderUseCase {
	uc := &ConfirmFreeOrderUseCase{
		orderRepo:       orderRepo,
		reservationRepo: reservationRepo,
		seatRepo:        seatRepo,
		ticketRepo:      ticketRepo,
		broadcaster:     broadcaster,
	}
	if len(marketServices) > 0 {
		uc.markets = marketServices[0]
	}
	return uc
}

func (uc *ConfirmFreeOrderUseCase) Execute(ctx context.Context, in ConfirmFreeOrderInput) (*ConfirmFreeOrderOutput, error) {
	order, err := uc.orderRepo.GetByID(ctx, in.OrderID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("confirm free order: get order: %w", err)
	}
	if order.UserID != in.UserID {
		return nil, repository.ErrNotFound
	}
	if order.Status != entity.OrderStatusPending {
		return nil, ErrOrderNotPending
	}
	if order.TotalCents != 0 {
		return nil, ErrOrderNotFree
	}
	if uc.markets != nil {
		if _, err := uc.markets.Authorize(ctx, order.MarketCountryCode, service.MarketActionConfirmFree); err != nil {
			return nil, err
		}
	}

	reservations := make([]*entity.Reservation, 0, len(order.ReservationIDs))
	for _, resID := range order.ReservationIDs {
		res, err := uc.reservationRepo.GetByID(ctx, resID)
		if err != nil {
			return nil, fmt.Errorf("confirm free order: get reservation: %w", err)
		}
		if res.Status != entity.ReservationStatusActive || res.IsExpired() {
			return nil, ErrReservationExpired
		}
		reservations = append(reservations, res)
	}

	if err := order.MarkPaid(); err != nil {
		return nil, fmt.Errorf("confirm free order: mark paid: %w", err)
	}
	if err := uc.orderRepo.UpdateStatus(ctx, order.ID, order.Status); err != nil {
		return nil, fmt.Errorf("confirm free order: update order status: %w", err)
	}

	for _, res := range reservations {
		if err := res.Convert(); err != nil {
			log.Warn().Err(err).Stringer("reservation_id", res.ID).Msg("convert reservation failed, force-converting")
			res.Status = entity.ReservationStatusConverted
		}
		if err := uc.reservationRepo.UpdateStatus(ctx, res.ID, res.Status); err != nil {
			log.Error().Err(err).Stringer("reservation_id", res.ID).Msg("persist reservation status failed")
		}

		seat, err := uc.seatRepo.GetByID(ctx, res.SeatID)
		if err != nil {
			log.Error().Err(err).Stringer("seat_id", res.SeatID).Msg("get seat failed")
			continue
		}
		if err := seat.Sell(); err != nil {
			log.Warn().Err(err).Stringer("seat_id", seat.ID).Msg("sell seat failed")
		}
		if err := uc.seatRepo.UpdateStatus(ctx, seat.ID, entity.SeatStatusSold); err != nil {
			log.Error().Err(err).Stringer("seat_id", seat.ID).Msg("persist seat status failed")
		}

		ticket, err := entity.NewTicket(order.ID, seat.EventID, seat.ID, order.UserID)
		if err != nil {
			log.Error().Err(err).Msg("new ticket failed")
			continue
		}
		if err := uc.ticketRepo.Create(ctx, ticket); err != nil {
			log.Error().Err(err).Msg("create ticket failed")
			continue
		}

		if uc.broadcaster != nil {
			uc.broadcaster.BroadcastSeatUpdate(seat.EventID, seat.ID, entity.SeatStatusSold.String())
		}
	}

	log.Info().Stringer("order_id", order.ID).Msg("free order confirmed")
	return &ConfirmFreeOrderOutput{Order: order}, nil
}

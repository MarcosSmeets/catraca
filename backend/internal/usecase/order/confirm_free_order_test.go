package order_test

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	orderuc "github.com/marcos-smeets/catraca/backend/internal/usecase/order"
)

// ----- in-memory fakes -----

type fakeOrderRepo struct {
	orders map[uuid.UUID]*entity.Order
}

func newFakeOrderRepo() *fakeOrderRepo {
	return &fakeOrderRepo{orders: map[uuid.UUID]*entity.Order{}}
}

func (r *fakeOrderRepo) Create(_ context.Context, o *entity.Order) error {
	r.orders[o.ID] = o
	return nil
}
func (r *fakeOrderRepo) GetByID(_ context.Context, id uuid.UUID) (*entity.Order, error) {
	o, ok := r.orders[id]
	if !ok {
		return nil, repository.ErrNotFound
	}
	return o, nil
}
func (r *fakeOrderRepo) GetByGatewayPaymentID(context.Context, string) (*entity.Order, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeOrderRepo) ListByUserID(context.Context, uuid.UUID) ([]*entity.Order, error) {
	return nil, nil
}
func (r *fakeOrderRepo) ListPaidByEventID(context.Context, uuid.UUID) ([]*entity.Order, error) {
	return nil, nil
}
func (r *fakeOrderRepo) UpdateStatus(_ context.Context, id uuid.UUID, status entity.OrderStatus) error {
	o, ok := r.orders[id]
	if !ok {
		return repository.ErrNotFound
	}
	o.Status = status
	return nil
}
func (r *fakeOrderRepo) UpdateGatewayPaymentID(context.Context, uuid.UUID, string) error {
	return nil
}
func (r *fakeOrderRepo) HasPendingOrderForReservation(context.Context, uuid.UUID) (bool, error) {
	return false, nil
}

type fakeReservationRepo struct {
	reservations map[uuid.UUID]*entity.Reservation
}

func newFakeReservationRepo() *fakeReservationRepo {
	return &fakeReservationRepo{reservations: map[uuid.UUID]*entity.Reservation{}}
}

func (r *fakeReservationRepo) Create(_ context.Context, res *entity.Reservation) error {
	r.reservations[res.ID] = res
	return nil
}
func (r *fakeReservationRepo) GetByID(_ context.Context, id uuid.UUID) (*entity.Reservation, error) {
	res, ok := r.reservations[id]
	if !ok {
		return nil, repository.ErrNotFound
	}
	return res, nil
}
func (r *fakeReservationRepo) GetActiveBySeatID(context.Context, uuid.UUID) (*entity.Reservation, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeReservationRepo) GetActiveStatusBySeatID(context.Context, uuid.UUID) (*entity.Reservation, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeReservationRepo) UpdateStatus(_ context.Context, id uuid.UUID, status entity.ReservationStatus) error {
	res, ok := r.reservations[id]
	if !ok {
		return repository.ErrNotFound
	}
	res.Status = status
	return nil
}
func (r *fakeReservationRepo) ListByUserID(context.Context, uuid.UUID) ([]*entity.Reservation, error) {
	return nil, nil
}
func (r *fakeReservationRepo) ListExpiredActive(context.Context) ([]repository.ExpiredActiveReservationRow, error) {
	return nil, nil
}

type fakeSeatRepo struct {
	seats map[uuid.UUID]*entity.Seat
}

func newFakeSeatRepo() *fakeSeatRepo {
	return &fakeSeatRepo{seats: map[uuid.UUID]*entity.Seat{}}
}

func (r *fakeSeatRepo) CreateBatch(_ context.Context, seats []*entity.Seat) error {
	for _, s := range seats {
		r.seats[s.ID] = s
	}
	return nil
}
func (r *fakeSeatRepo) GetByID(_ context.Context, id uuid.UUID) (*entity.Seat, error) {
	s, ok := r.seats[id]
	if !ok {
		return nil, repository.ErrNotFound
	}
	return s, nil
}
func (r *fakeSeatRepo) ListByEventID(context.Context, uuid.UUID) ([]*entity.Seat, error) {
	return nil, nil
}
func (r *fakeSeatRepo) UpdateStatus(_ context.Context, id uuid.UUID, status entity.SeatStatus) error {
	s, ok := r.seats[id]
	if !ok {
		return repository.ErrNotFound
	}
	s.Status = status
	return nil
}

type fakeTicketRepo struct {
	tickets map[uuid.UUID]*entity.Ticket
}

func newFakeTicketRepo() *fakeTicketRepo {
	return &fakeTicketRepo{tickets: map[uuid.UUID]*entity.Ticket{}}
}

func (r *fakeTicketRepo) Create(_ context.Context, t *entity.Ticket) error {
	r.tickets[t.ID] = t
	return nil
}
func (r *fakeTicketRepo) GetByID(context.Context, uuid.UUID) (*entity.Ticket, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeTicketRepo) GetByIDWithDetails(context.Context, uuid.UUID) (*repository.TicketWithDetails, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeTicketRepo) GetByQRCode(context.Context, string) (*entity.Ticket, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeTicketRepo) UpdateStatus(context.Context, uuid.UUID, entity.TicketStatus, *time.Time) error {
	return nil
}
func (r *fakeTicketRepo) UpdateHolderUserID(context.Context, uuid.UUID, uuid.UUID) error {
	return nil
}
func (r *fakeTicketRepo) ListByUserID(context.Context, uuid.UUID) ([]*entity.Ticket, error) {
	return nil, nil
}
func (r *fakeTicketRepo) ListByUserIDWithDetails(context.Context, uuid.UUID) ([]*repository.TicketWithDetails, error) {
	return nil, nil
}
func (r *fakeTicketRepo) ListByUserIDWithDetailsPaginated(context.Context, uuid.UUID, repository.TicketScope, int, int) ([]*repository.TicketWithDetails, int64, error) {
	return nil, 0, nil
}
func (r *fakeTicketRepo) ListByOrderID(_ context.Context, orderID uuid.UUID) ([]*entity.Ticket, error) {
	out := make([]*entity.Ticket, 0)
	for _, t := range r.tickets {
		if t.OrderID == orderID {
			out = append(out, t)
		}
	}
	return out, nil
}

type fakeBroadcaster struct {
	calls int
}

func (b *fakeBroadcaster) BroadcastSeatUpdate(_, _ uuid.UUID, _ string) {
	b.calls++
}

// ----- helpers -----

func newFreeOrderFixture(t *testing.T) (
	uc *orderuc.ConfirmFreeOrderUseCase,
	orderRepo *fakeOrderRepo,
	resRepo *fakeReservationRepo,
	seatRepo *fakeSeatRepo,
	ticketRepo *fakeTicketRepo,
	bc *fakeBroadcaster,
	userID uuid.UUID,
	order *entity.Order,
	reservation *entity.Reservation,
	seat *entity.Seat,
) {
	t.Helper()

	orderRepo = newFakeOrderRepo()
	resRepo = newFakeReservationRepo()
	seatRepo = newFakeSeatRepo()
	ticketRepo = newFakeTicketRepo()
	bc = &fakeBroadcaster{}

	userID = uuid.New()
	eventID := uuid.New()

	seat = &entity.Seat{
		ID:         uuid.New(),
		EventID:    eventID,
		Section:    "A",
		Row:        "1",
		Number:     "1",
		PriceCents: 0,
		Status:     entity.SeatStatusReserved,
	}
	require.NoError(t, seatRepo.CreateBatch(context.Background(), []*entity.Seat{seat}))

	reservation = &entity.Reservation{
		ID:        uuid.New(),
		SeatID:    seat.ID,
		UserID:    userID,
		ExpiresAt: time.Now().Add(10 * time.Minute),
		Status:    entity.ReservationStatusActive,
	}
	require.NoError(t, resRepo.Create(context.Background(), reservation))

	o, err := entity.NewOrder(userID, entity.OrderKindPrimary, []uuid.UUID{reservation.ID}, nil, 0, "", entity.BuyerDetails{
		Name:  "Tester",
		Email: "t@example.com",
		CPF:   "00000000000",
	})
	require.NoError(t, err)
	require.NoError(t, orderRepo.Create(context.Background(), o))
	order = o

	uc = orderuc.NewConfirmFreeOrderUseCase(orderRepo, resRepo, seatRepo, ticketRepo, bc)
	return
}

// ----- tests -----

func TestConfirmFreeOrder_Success(t *testing.T) {
	uc, orderRepo, resRepo, seatRepo, ticketRepo, bc, userID, order, res, seat := newFreeOrderFixture(t)

	out, err := uc.Execute(context.Background(), orderuc.ConfirmFreeOrderInput{
		UserID:  userID,
		OrderID: order.ID,
	})
	require.NoError(t, err)
	require.NotNil(t, out)
	assert.Equal(t, entity.OrderStatusPaid, out.Order.Status)
	assert.Equal(t, entity.OrderStatusPaid, orderRepo.orders[order.ID].Status)
	assert.Equal(t, entity.ReservationStatusConverted, resRepo.reservations[res.ID].Status)
	assert.Equal(t, entity.SeatStatusSold, seatRepo.seats[seat.ID].Status)

	tickets, _ := ticketRepo.ListByOrderID(context.Background(), order.ID)
	assert.Len(t, tickets, 1)
	assert.Equal(t, 1, bc.calls)
}

func TestConfirmFreeOrder_RejectsWhenNotPending(t *testing.T) {
	uc, orderRepo, _, _, _, _, userID, order, _, _ := newFreeOrderFixture(t)
	order.Status = entity.OrderStatusPaid
	orderRepo.orders[order.ID] = order

	_, err := uc.Execute(context.Background(), orderuc.ConfirmFreeOrderInput{
		UserID:  userID,
		OrderID: order.ID,
	})
	assert.ErrorIs(t, err, orderuc.ErrOrderNotPending)
}

func TestConfirmFreeOrder_RejectsWhenTotalNonZero(t *testing.T) {
	uc, orderRepo, _, _, _, _, userID, order, _, _ := newFreeOrderFixture(t)
	order.TotalCents = 5000
	orderRepo.orders[order.ID] = order

	_, err := uc.Execute(context.Background(), orderuc.ConfirmFreeOrderInput{
		UserID:  userID,
		OrderID: order.ID,
	})
	assert.ErrorIs(t, err, orderuc.ErrOrderNotFree)
}

func TestConfirmFreeOrder_RejectsWhenNotOwner(t *testing.T) {
	uc, _, _, _, _, _, _, order, _, _ := newFreeOrderFixture(t)

	_, err := uc.Execute(context.Background(), orderuc.ConfirmFreeOrderInput{
		UserID:  uuid.New(), // different user
		OrderID: order.ID,
	})
	assert.True(t, errors.Is(err, repository.ErrNotFound))
}

func TestConfirmFreeOrder_RejectsExpiredReservation(t *testing.T) {
	uc, _, resRepo, _, _, _, userID, order, res, _ := newFreeOrderFixture(t)
	res.ExpiresAt = time.Now().Add(-time.Minute)
	resRepo.reservations[res.ID] = res

	_, err := uc.Execute(context.Background(), orderuc.ConfirmFreeOrderInput{
		UserID:  userID,
		OrderID: order.ID,
	})
	assert.ErrorIs(t, err, orderuc.ErrReservationExpired)
}

func TestConfirmFreeOrder_NotFound(t *testing.T) {
	uc, _, _, _, _, _, userID, _, _, _ := newFreeOrderFixture(t)

	_, err := uc.Execute(context.Background(), orderuc.ConfirmFreeOrderInput{
		UserID:  userID,
		OrderID: uuid.New(),
	})
	assert.True(t, errors.Is(err, repository.ErrNotFound))
}

package event_test

import (
	"context"
	"sync"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/usecase/event"
	"github.com/marcos-smeets/catraca/backend/test/factory"
	"github.com/marcos-smeets/catraca/backend/test/mock"
)

// --- in-file fakes (not worth a /test/mock package for one suite) ---

type fakeOrderRepo struct {
	orders map[uuid.UUID]*entity.Order
	// events ordered by event_id
	byEvent map[uuid.UUID][]*entity.Order
}

func (r *fakeOrderRepo) Create(context.Context, *entity.Order) error { return nil }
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
func (r *fakeOrderRepo) ListPaidByEventID(_ context.Context, eventID uuid.UUID) ([]*entity.Order, error) {
	return r.byEvent[eventID], nil
}
func (r *fakeOrderRepo) UpdateStatus(context.Context, uuid.UUID, entity.OrderStatus) error {
	return nil
}
func (r *fakeOrderRepo) UpdateGatewayPaymentID(context.Context, uuid.UUID, string) error {
	return nil
}
func (r *fakeOrderRepo) HasPendingOrderForReservation(context.Context, uuid.UUID) (bool, error) {
	return false, nil
}

type fakeTicketRepo struct {
	byOrder map[uuid.UUID][]*entity.Ticket
	updated map[uuid.UUID]entity.TicketStatus
}

func (r *fakeTicketRepo) Create(context.Context, *entity.Ticket) error { return nil }
func (r *fakeTicketRepo) GetByID(context.Context, uuid.UUID) (*entity.Ticket, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeTicketRepo) GetByIDWithDetails(context.Context, uuid.UUID) (*repository.TicketWithDetails, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeTicketRepo) GetByQRCode(context.Context, string) (*entity.Ticket, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeTicketRepo) UpdateStatus(_ context.Context, id uuid.UUID, status entity.TicketStatus, _ *time.Time) error {
	r.updated[id] = status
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
	return r.byOrder[orderID], nil
}

type fakeRefundRepo struct {
	mu       sync.Mutex
	enqueued map[uuid.UUID][]uuid.UUID // event_id -> order_ids
}

func (r *fakeRefundRepo) Enqueue(_ context.Context, eventID, orderID uuid.UUID) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, existing := range r.enqueued[eventID] {
		if existing == orderID {
			return nil // idempotent
		}
	}
	r.enqueued[eventID] = append(r.enqueued[eventID], orderID)
	return nil
}
func (r *fakeRefundRepo) ClaimNext(context.Context) (*entity.EventCancellationRefund, error) {
	return nil, repository.ErrNotFound
}
func (r *fakeRefundRepo) MarkSucceeded(context.Context, uuid.UUID) error          { return nil }
func (r *fakeRefundRepo) MarkFailed(context.Context, uuid.UUID, string) error     { return nil }
func (r *fakeRefundRepo) RescheduleForRetry(context.Context, uuid.UUID, string) error {
	return nil
}

// --- tests ---

func TestCancelEvent_NoOrders(t *testing.T) {
	eventRepo := mock.NewEventRepository()
	orderRepo := &fakeOrderRepo{orders: map[uuid.UUID]*entity.Order{}, byEvent: map[uuid.UUID][]*entity.Order{}}
	ticketRepo := &fakeTicketRepo{byOrder: map[uuid.UUID][]*entity.Ticket{}, updated: map[uuid.UUID]entity.TicketStatus{}}
	refundRepo := &fakeRefundRepo{enqueued: map[uuid.UUID][]uuid.UUID{}}

	venue := factory.NewTestVenue(uuid.New())
	e := factory.NewTestEvent(venue.ID)
	e.Venue = venue
	require.NoError(t, eventRepo.Create(context.Background(), e))

	uc := event.NewCancelEventUseCase(eventRepo, orderRepo, ticketRepo, refundRepo)
	res, err := uc.Execute(context.Background(), e.ID)
	require.NoError(t, err)
	assert.Equal(t, entity.EventStatusCancelled, res.Event.Status)
	assert.Equal(t, 0, res.RefundsEnqueued)
	assert.Equal(t, 0, res.TicketsAffected)
}

func TestCancelEvent_EnqueuesRefundsAndCancelsTickets(t *testing.T) {
	eventRepo := mock.NewEventRepository()
	venue := factory.NewTestVenue(uuid.New())
	e := factory.NewTestEvent(venue.ID)
	e.Venue = venue
	require.NoError(t, eventRepo.Create(context.Background(), e))

	user := uuid.New()
	order1 := mustOrder(t, user, "asaas_pay_1")
	order2 := mustOrder(t, user, "asaas_pay_2")
	t1 := mustTicket(t, order1.ID, e.ID, user)
	t2 := mustTicket(t, order2.ID, e.ID, user)

	orderRepo := &fakeOrderRepo{
		orders: map[uuid.UUID]*entity.Order{order1.ID: order1, order2.ID: order2},
		byEvent: map[uuid.UUID][]*entity.Order{e.ID: {order1, order2}},
	}
	ticketRepo := &fakeTicketRepo{
		byOrder: map[uuid.UUID][]*entity.Ticket{order1.ID: {t1}, order2.ID: {t2}},
		updated: map[uuid.UUID]entity.TicketStatus{},
	}
	refundRepo := &fakeRefundRepo{enqueued: map[uuid.UUID][]uuid.UUID{}}

	uc := event.NewCancelEventUseCase(eventRepo, orderRepo, ticketRepo, refundRepo)
	res, err := uc.Execute(context.Background(), e.ID)
	require.NoError(t, err)

	assert.Equal(t, entity.EventStatusCancelled, res.Event.Status)
	assert.Equal(t, 2, res.RefundsEnqueued)
	assert.Equal(t, 2, res.TicketsAffected)
	assert.Equal(t, entity.TicketStatusCancelled, ticketRepo.updated[t1.ID])
	assert.Equal(t, entity.TicketStatusCancelled, ticketRepo.updated[t2.ID])
	assert.Len(t, refundRepo.enqueued[e.ID], 2)
}

func TestCancelEvent_Idempotent(t *testing.T) {
	eventRepo := mock.NewEventRepository()
	venue := factory.NewTestVenue(uuid.New())
	e := factory.NewTestEvent(venue.ID)
	e.Venue = venue
	require.NoError(t, eventRepo.Create(context.Background(), e))

	user := uuid.New()
	order := mustOrder(t, user, "asaas_pay_x")
	tk := mustTicket(t, order.ID, e.ID, user)

	orderRepo := &fakeOrderRepo{
		orders: map[uuid.UUID]*entity.Order{order.ID: order},
		byEvent: map[uuid.UUID][]*entity.Order{e.ID: {order}},
	}
	ticketRepo := &fakeTicketRepo{
		byOrder: map[uuid.UUID][]*entity.Ticket{order.ID: {tk}},
		updated: map[uuid.UUID]entity.TicketStatus{},
	}
	refundRepo := &fakeRefundRepo{enqueued: map[uuid.UUID][]uuid.UUID{}}

	uc := event.NewCancelEventUseCase(eventRepo, orderRepo, ticketRepo, refundRepo)
	_, err := uc.Execute(context.Background(), e.ID)
	require.NoError(t, err)

	// Second call should be a no-op on enqueue (idempotent) and not error.
	res, err := uc.Execute(context.Background(), e.ID)
	require.NoError(t, err)
	assert.Equal(t, entity.EventStatusCancelled, res.Event.Status)
	assert.Len(t, refundRepo.enqueued[e.ID], 1, "refund should be deduplicated")
}

// --- helpers ---

func mustOrder(t *testing.T, userID uuid.UUID, gwID string) *entity.Order {
	t.Helper()
	o, err := entity.NewOrder(userID, entity.OrderKindPrimary, []uuid.UUID{uuid.New()}, nil, 5000, gwID, entity.BuyerDetails{
		Name: "x", Email: "x@x.com", CPF: "123", Phone: "1", CEP: "1", Street: "s", Neighborhood: "n", City: "c", State: "SP",
	})
	require.NoError(t, err)
	require.NoError(t, o.MarkPaid())
	return o
}

func mustTicket(t *testing.T, orderID, eventID, holder uuid.UUID) *entity.Ticket {
	t.Helper()
	tk, err := entity.NewTicket(orderID, eventID, uuid.New(), holder)
	require.NoError(t, err)
	return tk
}

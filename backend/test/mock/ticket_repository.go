package mock

import (
	"context"
	"sync"
	"time"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var _ repository.TicketRepository = (*TicketRepository)(nil)

type TicketRepository struct {
	mu      sync.RWMutex
	tickets map[uuid.UUID]*entity.Ticket
}

func NewTicketRepository() *TicketRepository {
	return &TicketRepository{
		tickets: make(map[uuid.UUID]*entity.Ticket),
	}
}

// Seed inserts a ticket without going through Create, for arranging a test.
func (r *TicketRepository) Seed(tickets ...*entity.Ticket) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, t := range tickets {
		r.tickets[t.ID] = t
	}
}

func (r *TicketRepository) Create(_ context.Context, ticket *entity.Ticket) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.tickets[ticket.ID] = ticket
	return nil
}

func (r *TicketRepository) GetByID(_ context.Context, id uuid.UUID) (*entity.Ticket, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	t, ok := r.tickets[id]
	if !ok {
		return nil, repository.ErrNotFound
	}
	return t, nil
}

func (r *TicketRepository) GetByIDWithDetails(_ context.Context, id uuid.UUID) (*repository.TicketWithDetails, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	t, ok := r.tickets[id]
	if !ok {
		return nil, repository.ErrNotFound
	}
	return &repository.TicketWithDetails{Ticket: *t}, nil
}

func (r *TicketRepository) GetByQRCode(_ context.Context, qrCode string) (*entity.Ticket, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	for _, t := range r.tickets {
		if t.QRCode == qrCode {
			return t, nil
		}
	}
	return nil, repository.ErrNotFound
}

func (r *TicketRepository) UpdateStatus(_ context.Context, id uuid.UUID, status entity.TicketStatus, usedAt *time.Time) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	t, ok := r.tickets[id]
	if !ok {
		return repository.ErrNotFound
	}
	t.Status = status
	t.UsedAt = usedAt
	return nil
}

func (r *TicketRepository) UpdateHolderUserID(_ context.Context, ticketID, holderUserID uuid.UUID) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	t, ok := r.tickets[ticketID]
	if !ok {
		return repository.ErrNotFound
	}
	t.HolderUserID = holderUserID
	return nil
}

func (r *TicketRepository) ListByUserID(_ context.Context, userID uuid.UUID) ([]*entity.Ticket, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	var result []*entity.Ticket
	for _, t := range r.tickets {
		if t.HolderUserID == userID {
			result = append(result, t)
		}
	}
	return result, nil
}

func (r *TicketRepository) ListByUserIDWithDetails(ctx context.Context, userID uuid.UUID) ([]*repository.TicketWithDetails, error) {
	tickets, err := r.ListByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}
	result := make([]*repository.TicketWithDetails, 0, len(tickets))
	for _, t := range tickets {
		result = append(result, &repository.TicketWithDetails{Ticket: *t})
	}
	return result, nil
}

func (r *TicketRepository) ListByUserIDWithDetailsPaginated(ctx context.Context, userID uuid.UUID, _ repository.TicketScope, limit, offset int) ([]*repository.TicketWithDetails, int64, error) {
	all, err := r.ListByUserIDWithDetails(ctx, userID)
	if err != nil {
		return nil, 0, err
	}
	total := int64(len(all))
	if offset >= len(all) {
		return nil, total, nil
	}
	end := offset + limit
	if limit <= 0 || end > len(all) {
		end = len(all)
	}
	return all[offset:end], total, nil
}

func (r *TicketRepository) ListByOrderID(_ context.Context, orderID uuid.UUID) ([]*entity.Ticket, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	var result []*entity.Ticket
	for _, t := range r.tickets {
		if t.OrderID == orderID {
			result = append(result, t)
		}
	}
	return result, nil
}

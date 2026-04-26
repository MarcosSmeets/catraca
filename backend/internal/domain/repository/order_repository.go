package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type OrderRepository interface {
	Create(ctx context.Context, order *entity.Order) error
	GetByID(ctx context.Context, id uuid.UUID) (*entity.Order, error)
	GetByGatewayPaymentID(ctx context.Context, gatewayPaymentID string) (*entity.Order, error)
	ListByUserID(ctx context.Context, userID uuid.UUID) ([]*entity.Order, error)
	// ListPaidByEventID returns every PAID order that has at least one ticket for the given event.
	ListPaidByEventID(ctx context.Context, eventID uuid.UUID) ([]*entity.Order, error)
	UpdateStatus(ctx context.Context, id uuid.UUID, status entity.OrderStatus) error
	UpdateGatewayPaymentID(ctx context.Context, id uuid.UUID, gatewayPaymentID string) error
	HasPendingOrderForReservation(ctx context.Context, reservationID uuid.UUID) (bool, error)
}

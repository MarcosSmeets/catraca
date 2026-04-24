package repository

import (
	"context"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type UserPaymentMethodRepository interface {
	List(ctx context.Context, userID uuid.UUID) ([]*entity.UserPaymentMethod, error)
	Get(ctx context.Context, id, userID uuid.UUID) (*entity.UserPaymentMethod, error)
	Create(ctx context.Context, m *entity.UserPaymentMethod) error
	Delete(ctx context.Context, id, userID uuid.UUID) error
	SetPrimary(ctx context.Context, id, userID uuid.UUID) error
	Count(ctx context.Context, userID uuid.UUID) (int, error)
}

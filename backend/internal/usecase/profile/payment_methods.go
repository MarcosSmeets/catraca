package profile

import (
	"context"
	"errors"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

const MaxPaymentMethodsPerUser = 5

var ErrPaymentMethodLimit = errors.New("user has reached the maximum number of payment methods")

type PaymentMethodsUseCase struct {
	repo repository.UserPaymentMethodRepository
}

func NewPaymentMethodsUseCase(repo repository.UserPaymentMethodRepository) *PaymentMethodsUseCase {
	return &PaymentMethodsUseCase{repo: repo}
}

func (u *PaymentMethodsUseCase) List(ctx context.Context, userID uuid.UUID) ([]*entity.UserPaymentMethod, error) {
	return u.repo.List(ctx, userID)
}

type CreatePaymentMethodInput struct {
	UserID    uuid.UUID
	Brand     string
	Last4     string
	ExpMonth  int16
	ExpYear   int16
	IsPrimary bool
}

func (u *PaymentMethodsUseCase) Create(ctx context.Context, in CreatePaymentMethodInput) (*entity.UserPaymentMethod, error) {
	count, err := u.repo.Count(ctx, in.UserID)
	if err != nil {
		return nil, err
	}
	if count >= MaxPaymentMethodsPerUser {
		return nil, ErrPaymentMethodLimit
	}
	// Default to primary on first card.
	primary := in.IsPrimary || count == 0
	m, err := entity.NewUserPaymentMethod(in.UserID, in.Brand, in.Last4, in.ExpMonth, in.ExpYear, primary)
	if err != nil {
		return nil, err
	}
	if err := u.repo.Create(ctx, m); err != nil {
		return nil, err
	}
	return m, nil
}

func (u *PaymentMethodsUseCase) Delete(ctx context.Context, id, userID uuid.UUID) error {
	if _, err := u.repo.Get(ctx, id, userID); err != nil {
		return err
	}
	return u.repo.Delete(ctx, id, userID)
}

func (u *PaymentMethodsUseCase) SetPrimary(ctx context.Context, id, userID uuid.UUID) error {
	if _, err := u.repo.Get(ctx, id, userID); err != nil {
		return err
	}
	return u.repo.SetPrimary(ctx, id, userID)
}

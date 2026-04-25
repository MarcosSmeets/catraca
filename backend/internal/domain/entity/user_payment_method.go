package entity

import (
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
)

var (
	ErrInvalidCardLast4    = errors.New("card last4 must be exactly 4 digits")
	ErrInvalidCardExpMonth = errors.New("card exp_month must be between 1 and 12")
	ErrInvalidCardExpYear  = errors.New("card exp_year must be a valid year")
	ErrInvalidCardBrand    = errors.New("card brand is required")
)

type UserPaymentMethod struct {
	ID                   uuid.UUID
	UserID               uuid.UUID
	Brand                string
	Last4                string
	ExpMonth             int16
	ExpYear              int16
	IsPrimary            bool
	AsaasCustomerID      string
	AsaasCreditCardToken string
	CreatedAt            time.Time
}

func NewUserPaymentMethod(userID uuid.UUID, brand, last4 string, expMonth, expYear int16, isPrimary bool) (*UserPaymentMethod, error) {
	brand = strings.TrimSpace(brand)
	if brand == "" {
		return nil, ErrInvalidCardBrand
	}
	if len(last4) != 4 {
		return nil, ErrInvalidCardLast4
	}
	for _, r := range last4 {
		if r < '0' || r > '9' {
			return nil, ErrInvalidCardLast4
		}
	}
	if expMonth < 1 || expMonth > 12 {
		return nil, ErrInvalidCardExpMonth
	}
	if expYear < 2024 || expYear > 2100 {
		return nil, ErrInvalidCardExpYear
	}
	return &UserPaymentMethod{
		ID:        uuid.New(),
		UserID:    userID,
		Brand:     brand,
		Last4:     last4,
		ExpMonth:  expMonth,
		ExpYear:   expYear,
		IsPrimary: isPrimary,
		CreatedAt: time.Now(),
	}, nil
}

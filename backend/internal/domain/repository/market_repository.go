package repository

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

var ErrVersionConflict = errors.New("version conflict")

type MarketRepository interface {
	CreateMarket(context.Context, Country, string, int, uuid.UUID) error
	ListCountries(context.Context) ([]Country, error)
	ListMarkets(context.Context) ([]entity.Market, error)
	GetActive(context.Context, string) (*entity.Market, error)
	Get(context.Context, string) (*entity.Market, error)
	ListRevisions(context.Context, string) ([]entity.MarketRevision, error)
	CreateDraft(context.Context, string, int, entity.MarketConfig, []entity.MarketPaymentRoute, uuid.UUID, string) (*entity.MarketRevision, error)
	Activate(context.Context, string, uuid.UUID, int, uuid.UUID, string) (*entity.Market, error)
}

type Country struct {
	Code            string `json:"code"`
	Name            string `json:"name"`
	DefaultCurrency string `json:"defaultCurrency"`
	DefaultLocale   string `json:"defaultLocale"`
}

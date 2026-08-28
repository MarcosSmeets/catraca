package service

import (
	"context"
	"errors"
	"strings"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

var (
	ErrMarketNotConfigured      = errors.New("market_not_configured")
	ErrCatalogDisabled          = errors.New("catalog_disabled")
	ErrCheckoutDisabled         = errors.New("checkout_disabled")
	ErrPaymentsDisabled         = errors.New("payments_disabled")
	ErrPayoutsDisabled          = errors.New("payouts_disabled")
	ErrResaleDisabled           = errors.New("resale_disabled")
	ErrPaymentMethodUnavailable = errors.New("payment_method_unavailable")
	ErrBuyerCountryNotSupported = errors.New("buyer_country_not_supported")
)

type MarketAction string

const (
	MarketActionPublish     MarketAction = "publish_catalog"
	MarketActionReserve     MarketAction = "reserve"
	MarketActionCheckout    MarketAction = "checkout"
	MarketActionPayment     MarketAction = "payment"
	MarketActionConfirmFree MarketAction = "confirm_free"
	MarketActionPayout      MarketAction = "payout"
	MarketActionResaleList  MarketAction = "resale_list"
	MarketActionResaleBuy   MarketAction = "resale_buy"
)

type MarketCapabilitiesService struct{ repo repository.MarketRepository }

func NewMarketCapabilitiesService(repo repository.MarketRepository) *MarketCapabilitiesService {
	return &MarketCapabilitiesService{repo: repo}
}

func (s *MarketCapabilitiesService) Get(ctx context.Context, countryCode string) (*entity.Market, error) {
	market, err := s.repo.GetActive(ctx, strings.ToUpper(strings.TrimSpace(countryCode)))
	if errors.Is(err, repository.ErrNotFound) {
		return nil, ErrMarketNotConfigured
	}
	return market, err
}

func (s *MarketCapabilitiesService) Authorize(ctx context.Context, countryCode string, action MarketAction) (*entity.Market, error) {
	market, err := s.Get(ctx, countryCode)
	if err != nil {
		return nil, err
	}
	c := market.ActiveRevision.Config.Capabilities
	switch action {
	case MarketActionPublish:
		if !c.CatalogEnabled {
			return nil, ErrCatalogDisabled
		}
	case MarketActionReserve, MarketActionCheckout, MarketActionConfirmFree:
		if !c.CheckoutEnabled {
			return nil, ErrCheckoutDisabled
		}
	case MarketActionPayment:
		if !c.CheckoutEnabled {
			return nil, ErrCheckoutDisabled
		}
		if !c.PaymentsEnabled {
			return nil, ErrPaymentsDisabled
		}
	case MarketActionPayout:
		if !c.PayoutsEnabled {
			return nil, ErrPayoutsDisabled
		}
	case MarketActionResaleList, MarketActionResaleBuy:
		if !c.ResaleEnabled {
			return nil, ErrResaleDisabled
		}
	}
	return market, nil
}

func (s *MarketCapabilitiesService) ResolveCharge(ctx context.Context, countryCode, currency, method, buyerCountryCode string) (*entity.MarketPaymentRoute, error) {
	market, err := s.Authorize(ctx, countryCode, MarketActionPayment)
	if err != nil {
		return nil, err
	}
	for i := range market.Routes {
		route := &market.Routes[i]
		if route.Operation != "charge" || !route.Enabled || !route.ProviderReady || !strings.EqualFold(route.Currency, currency) || !strings.EqualFold(route.Method, method) {
			continue
		}
		if len(route.BuyerCountryCodes) > 0 && !containsFold(route.BuyerCountryCodes, buyerCountryCode) {
			return nil, ErrBuyerCountryNotSupported
		}
		return route, nil
	}
	return nil, ErrPaymentMethodUnavailable
}

func containsFold(values []string, wanted string) bool {
	for _, value := range values {
		if strings.EqualFold(value, wanted) {
			return true
		}
	}
	return false
}

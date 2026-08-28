package service

import (
	"context"
	"testing"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/stretchr/testify/require"
)

type marketRepoStub struct{ market *entity.Market }

func (s marketRepoStub) CreateMarket(context.Context, repository.Country, string, int, uuid.UUID) error {
	return nil
}

func (s marketRepoStub) ListCountries(context.Context) ([]repository.Country, error) { return nil, nil }
func (s marketRepoStub) ListMarkets(context.Context) ([]entity.Market, error)        { return nil, nil }
func (s marketRepoStub) GetActive(context.Context, string) (*entity.Market, error) {
	if s.market == nil {
		return nil, repository.ErrNotFound
	}
	return s.market, nil
}
func (s marketRepoStub) Get(context.Context, string) (*entity.Market, error) {
	return s.GetActive(context.Background(), "")
}
func (s marketRepoStub) ListRevisions(context.Context, string) ([]entity.MarketRevision, error) {
	return nil, nil
}
func (s marketRepoStub) CreateDraft(context.Context, string, int, entity.MarketConfig, []entity.MarketPaymentRoute, uuid.UUID, string) (*entity.MarketRevision, error) {
	return nil, nil
}
func (s marketRepoStub) Activate(context.Context, string, uuid.UUID, int, uuid.UUID, string) (*entity.Market, error) {
	return nil, nil
}

func TestMarketCapabilitiesFailClosed(t *testing.T) {
	svc := NewMarketCapabilitiesService(marketRepoStub{})
	_, err := svc.Authorize(context.Background(), "US", MarketActionPayment)
	require.ErrorIs(t, err, ErrMarketNotConfigured)
}

func TestResolveChargeChecksBuyerCountry(t *testing.T) {
	market := &entity.Market{ActiveRevision: &entity.MarketRevision{Config: entity.MarketConfig{Capabilities: entity.MarketCapabilities{CheckoutEnabled: true, PaymentsEnabled: true}}}, Routes: []entity.MarketPaymentRoute{{Operation: "charge", Currency: "BRL", Method: "card", Provider: "asaas", Enabled: true, ProviderReady: true, BuyerCountryCodes: []string{"BR"}}}}
	svc := NewMarketCapabilitiesService(marketRepoStub{market: market})
	_, err := svc.ResolveCharge(context.Background(), "BR", "BRL", "card", "ZA")
	require.ErrorIs(t, err, ErrBuyerCountryNotSupported)
	route, err := svc.ResolveCharge(context.Background(), "BR", "BRL", "card", "BR")
	require.NoError(t, err)
	require.Equal(t, "asaas", route.Provider)
}

func TestMarketConfigValidation(t *testing.T) {
	valid := entity.MarketConfig{DefaultCurrency: "JPY", Currencies: []string{"JPY"}, DefaultLocale: "en", Locales: []string{"en"}, TimeZones: []string{"Asia/Tokyo"}, Capabilities: entity.MarketCapabilities{CatalogEnabled: true}}
	require.NoError(t, valid.Validate())
	valid.Capabilities.PayoutsEnabled = true
	require.Error(t, valid.Validate())
}

package entity

import (
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
)

type MarketCapabilities struct {
	CatalogEnabled  bool `json:"catalogEnabled"`
	CheckoutEnabled bool `json:"checkoutEnabled"`
	PaymentsEnabled bool `json:"paymentsEnabled"`
	PayoutsEnabled  bool `json:"payoutsEnabled"`
	ResaleEnabled   bool `json:"resaleEnabled"`
}

type MarketAddressSchema struct {
	PostalCodeRequired         bool `json:"postalCodeRequired"`
	AdministrativeAreaRequired bool `json:"administrativeAreaRequired"`
}

type MarketDocumentSchema struct {
	Checkout []string `json:"checkout"`
	Payout   []string `json:"payout"`
}

type MarketConfig struct {
	DefaultCurrency string               `json:"defaultCurrency"`
	Currencies      []string             `json:"currencies"`
	DefaultLocale   string               `json:"defaultLocale"`
	Locales         []string             `json:"locales"`
	TimeZones       []string             `json:"timeZones"`
	Address         MarketAddressSchema  `json:"address"`
	Documents       MarketDocumentSchema `json:"documents"`
	Capabilities    MarketCapabilities   `json:"capabilities"`
}

func (c MarketConfig) Validate() error {
	if len(c.DefaultCurrency) != 3 || !contains(c.Currencies, c.DefaultCurrency) {
		return errors.New("default currency must be an allowed ISO 4217 currency")
	}
	if c.DefaultLocale == "" || !contains(c.Locales, c.DefaultLocale) {
		return errors.New("default locale must be allowed")
	}
	if len(c.TimeZones) == 0 {
		return errors.New("at least one timezone is required")
	}
	for _, zone := range c.TimeZones {
		if _, err := time.LoadLocation(zone); err != nil {
			return errors.New("all timezones must be valid IANA identifiers")
		}
	}
	if c.Capabilities.PaymentsEnabled && !c.Capabilities.CheckoutEnabled {
		return errors.New("payments require checkout")
	}
	if c.Capabilities.PayoutsEnabled && !c.Capabilities.PaymentsEnabled {
		return errors.New("payouts require payments")
	}
	if c.Capabilities.ResaleEnabled && (!c.Capabilities.CheckoutEnabled || !c.Capabilities.PaymentsEnabled) {
		return errors.New("resale requires checkout and payments")
	}
	return nil
}

func contains(values []string, expected string) bool {
	for _, value := range values {
		if strings.EqualFold(value, expected) {
			return true
		}
	}
	return false
}

type MarketRevision struct {
	ID          uuid.UUID    `json:"id"`
	CountryCode string       `json:"countryCode"`
	Version     int          `json:"version"`
	Status      string       `json:"status"`
	Config      MarketConfig `json:"config"`
	Reason      string       `json:"reason"`
	CreatedBy   *uuid.UUID   `json:"createdBy,omitempty"`
	CreatedAt   time.Time    `json:"createdAt"`
	ActivatedAt *time.Time   `json:"activatedAt,omitempty"`
}

type MarketPaymentRoute struct {
	Operation         string   `json:"operation"`
	Currency          string   `json:"currency"`
	Provider          string   `json:"provider"`
	Method            string   `json:"method"`
	Priority          int      `json:"priority"`
	Enabled           bool     `json:"enabled"`
	ProviderReady     bool     `json:"providerReady"`
	BuyerCountryCodes []string `json:"buyerCountryCodes"`
}

type Market struct {
	CountryCode       string               `json:"countryCode"`
	CountryName       string               `json:"countryName"`
	CurrencyMinorUnit int16                `json:"minorUnit"`
	ActiveRevision    *MarketRevision      `json:"activeRevision,omitempty"`
	Routes            []MarketPaymentRoute `json:"routes"`
}

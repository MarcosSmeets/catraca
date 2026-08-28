package entity

import (
	"errors"
	"strings"
)

// Money represents an amount in the currency's smallest unit. AmountMinor is
// deliberately integer-only so payment calculations never depend on floats.
type Money struct {
	AmountMinor int64
	Currency    string
	MinorUnit   int16
}

func NewMoney(amountMinor int64, currency string, minorUnit int16) (Money, error) {
	m := Money{AmountMinor: amountMinor, Currency: strings.ToUpper(strings.TrimSpace(currency)), MinorUnit: minorUnit}
	if err := m.Validate(); err != nil {
		return Money{}, err
	}
	return m, nil
}

func (m Money) Validate() error {
	if m.AmountMinor < 0 {
		return errors.New("money amount must not be negative")
	}
	if len(m.Currency) != 3 {
		return errors.New("money currency must be an ISO 4217 code")
	}
	if m.MinorUnit != 0 && m.MinorUnit != 2 && m.MinorUnit != 3 {
		return errors.New("money minor unit is not supported")
	}
	return nil
}

// KnownCurrencyMinorUnit covers currencies whose exponent differs from the
// ISO 4217 default of two. Market activation remains responsible for rejecting
// unknown currency codes.
func KnownCurrencyMinorUnit(currency string) int16 {
	switch strings.ToUpper(strings.TrimSpace(currency)) {
	case "BIF", "CLP", "DJF", "GNF", "ISK", "JPY", "KMF", "KRW", "PYG", "RWF", "UGX", "UYI", "VND", "VUV", "XAF", "XOF", "XPF":
		return 0
	case "BHD", "IQD", "JOD", "KWD", "LYD", "OMR", "TND":
		return 3
	default:
		return 2
	}
}

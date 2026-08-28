package entity_test

import (
	"testing"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestMoneySupportsISO4217MinorUnits(t *testing.T) {
	t.Parallel()
	for _, tc := range []struct {
		currency  string
		minorUnit int16
	}{
		{currency: "BRL", minorUnit: 2},
		{currency: "JPY", minorUnit: 0},
		{currency: "KWD", minorUnit: 3},
	} {
		t.Run(tc.currency, func(t *testing.T) {
			money, err := entity.NewMoney(1234, tc.currency, tc.minorUnit)
			require.NoError(t, err)
			assert.Equal(t, tc.currency, money.Currency)
			assert.Equal(t, tc.minorUnit, money.MinorUnit)
		})
	}
}

func TestMoneyRejectsUnsupportedMinorUnit(t *testing.T) {
	t.Parallel()
	_, err := entity.NewMoney(100, "USD", 1)
	require.ErrorContains(t, err, "minor unit")
}

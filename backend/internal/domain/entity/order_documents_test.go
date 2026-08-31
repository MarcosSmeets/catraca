package entity_test

import (
	"testing"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

// The bug this locks down: a Brazilian buyer entering a South African road race
// was refused because the order demanded a CPF the South African market never
// asks for — and the checkout form, reading that same market, had not collected.
func TestValidateBuyerDocument_MarketAsksForNothing(t *testing.T) {
	assert.NoError(t, entity.ValidateBuyerDocument("", "", nil))
	assert.NoError(t, entity.ValidateBuyerDocument("", "", []string{}))
	assert.NoError(t, entity.ValidateBuyerDocument("", "", []string{"  "}))
}

func TestValidateBuyerDocument_MarketAsksForCPF(t *testing.T) {
	required := []string{"cpf"}

	require.NoError(t, entity.ValidateBuyerDocument("CPF", validCPF, required))
	// An unlabelled document can only be the one kind this market takes.
	require.NoError(t, entity.ValidateBuyerDocument("", validCPF, required))

	assert.ErrorIs(t, entity.ValidateBuyerDocument("CPF", "", required), entity.ErrBuyerDocumentRequired)
	assert.ErrorIs(t, entity.ValidateBuyerDocument("CPF", "   ", required), entity.ErrBuyerDocumentRequired)
	assert.ErrorIs(t, entity.ValidateBuyerDocument("CPF", "111.111.111-11", required), entity.ErrInvalidCPF)
}

func TestValidateBuyerDocument_TypeNotAccepted(t *testing.T) {
	assert.ErrorIs(t,
		entity.ValidateBuyerDocument("cpf", validCPF, []string{"vat"}),
		entity.ErrBuyerDocumentTypeNotAccepted)
}

// A foreign registration number has no check digit the platform can verify; the
// provider judges it at capture.
func TestValidateBuyerDocument_ForeignDocumentOnlyNeedsToBePresent(t *testing.T) {
	assert.NoError(t, entity.ValidateBuyerDocument("vat", "ZA4123456789", []string{"vat"}))
	assert.ErrorIs(t,
		entity.ValidateBuyerDocument("vat", "", []string{"vat"}),
		entity.ErrBuyerDocumentRequired)
}

func newOrderForMarket(t *testing.T, buyerCountry, cpf string) *entity.Order {
	t.Helper()
	o, err := entity.NewOrder(uuid.New(), entity.OrderKindPrimary, []uuid.UUID{uuid.New()}, nil, 0, "",
		entity.BuyerDetails{Name: "Marcos", Email: "m@example.com", CPF: cpf, CountryCode: buyerCountry})
	require.NoError(t, err, "an order is not refused before its jurisdiction is known")
	return o
}

// The jurisdiction of the sale decides, not the nationality of the buyer.
func TestOrder_SnapshotDecidesWhetherDocumentWasOwed(t *testing.T) {
	brazilianBuyer := newOrderForMarket(t, "BR", "")

	require.NoError(t,
		brazilianBuyer.SetCommerceSnapshot(uuid.New(), uuid.New(), "ZA", "ZAR", 2, nil),
		"a Brazilian buying a South African race owes no CPF")

	brazilianEvent := newOrderForMarket(t, "ZA", "")
	require.ErrorIs(t,
		brazilianEvent.SetCommerceSnapshot(uuid.New(), uuid.New(), "BR", "BRL", 2, nil),
		entity.ErrBuyerDocumentRequired,
		"a Brazilian sale still owes a CPF, whoever is buying")

	withCPF := newOrderForMarket(t, "ZA", validCPF)
	require.NoError(t, withCPF.SetCommerceSnapshot(uuid.New(), uuid.New(), "BR", "BRL", 2, nil))
}

// A resale order never carries a commerce snapshot, so the buyer country stays
// the only stand-in for the jurisdiction. Dropping the rule there would let a
// Brazilian sale through with no CPF at all.
func TestOrder_ResaleFallsBackToBuyerCountry(t *testing.T) {
	listingID := uuid.New()

	_, err := entity.NewOrder(uuid.New(), entity.OrderKindResale, nil, &listingID, 5000, "",
		entity.BuyerDetails{Name: "Marcos", Email: "m@example.com", CountryCode: "BR"})
	require.ErrorIs(t, err, entity.ErrBuyerDocumentRequired)

	_, err = entity.NewOrder(uuid.New(), entity.OrderKindResale, nil, &listingID, 5000, "",
		entity.BuyerDetails{Name: "Marcos", Email: "m@example.com", CountryCode: "ZA"})
	require.NoError(t, err)
}

package entity_test

import (
	"testing"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

// 11.222.333/0001-81 is a well-known valid test CNPJ; validCPF and testPepper
// come from user_test.go, in this same package.
const validCNPJ = "11.222.333/0001-81"

func TestNewPendingPayoutProfile(t *testing.T) {
	orgID := uuid.New()
	p := entity.NewPendingPayoutProfile(orgID, "br", " usd ")

	assert.Equal(t, orgID, p.OrganizationID)
	assert.Equal(t, "BR", p.PayoutCountryCode)
	assert.Equal(t, "USD", p.PayoutCurrency)
	assert.Equal(t, entity.PayoutStatusPending, p.Status)
	assert.Nil(t, p.CompletedAt)
	assert.False(t, p.IsComplete(), "a fresh profile is not payable")
}

func TestIsComplete_NilProfile(t *testing.T) {
	var p *entity.OrganizationPayoutProfile
	assert.False(t, p.IsComplete(), "the publish gate must read a missing profile as not payable")
}

func TestSetIdentity_CNPJ(t *testing.T) {
	p := entity.NewPendingPayoutProfile(uuid.New(), "BR", "BRL")

	require.NoError(t, p.SetIdentity(" Clube Atlético ", "CNPJ", validCNPJ, testPepper, []string{"cnpj", "cpf"}))

	assert.Equal(t, "Clube Atlético", p.LegalName)
	assert.Equal(t, entity.PayoutDocumentCNPJ, p.DocumentType, "the type is normalized to lower case")
	assert.Equal(t, "0181", p.DocumentLast4)
	assert.Equal(t, entity.HashDocument("11222333000181", testPepper), p.DocumentHash,
		"the mask is stripped before hashing, so the same document always hashes the same")
	assert.NotContains(t, p.DocumentHash, "11222333000181", "the document itself is never stored")
	assert.Equal(t, entity.PayoutStatusComplete, p.Status)
	assert.True(t, p.IsComplete())
	require.NotNil(t, p.CompletedAt, "the column check requires completed_at alongside the complete status")
}

func TestSetIdentity_CPF(t *testing.T) {
	p := entity.NewPendingPayoutProfile(uuid.New(), "BR", "BRL")

	require.NoError(t, p.SetIdentity("Maria Souza", "cpf", "529.982.247-25", testPepper, []string{"cnpj", "cpf"}))

	assert.Equal(t, entity.PayoutDocumentCPF, p.DocumentType)
	assert.Equal(t, "4725", p.DocumentLast4)
	assert.True(t, p.IsComplete())
}

// A VAT number carries letters and has no shared check-digit scheme; the
// payment provider validates it at onboarding.
func TestSetIdentity_VATKeepsLetters(t *testing.T) {
	p := entity.NewPendingPayoutProfile(uuid.New(), "PT", "EUR")

	require.NoError(t, p.SetIdentity("Clube Lda", "vat", "pt-123 456 789", testPepper, []string{"vat"}))

	assert.Equal(t, entity.PayoutDocumentVAT, p.DocumentType)
	assert.Equal(t, "6789", p.DocumentLast4)
	assert.Equal(t, entity.HashDocument("PT123456789", testPepper), p.DocumentHash)
}

func TestSetIdentity_Rejects(t *testing.T) {
	tests := []struct {
		name         string
		legalName    string
		documentType string
		document     string
		allowed      []string
		wantErr      error
	}{
		{
			name:         "blank legal name",
			legalName:    "   ",
			documentType: "cnpj",
			document:     validCNPJ,
			allowed:      []string{"cnpj"},
			wantErr:      entity.ErrPayoutLegalNameRequired,
		},
		{
			name:         "missing document type",
			legalName:    "Clube",
			documentType: "",
			document:     validCNPJ,
			allowed:      []string{"cnpj"},
			wantErr:      entity.ErrPayoutDocumentTypeNotSet,
		},
		{
			name:         "type the country does not accept",
			legalName:    "Clube",
			documentType: "cnpj",
			document:     validCNPJ,
			allowed:      []string{"vat"},
			wantErr:      entity.ErrPayoutDocumentTypeNotSet,
		},
		{
			name:         "empty document",
			legalName:    "Clube",
			documentType: "cnpj",
			document:     "  ",
			allowed:      []string{"cnpj"},
			wantErr:      entity.ErrPayoutDocumentRequired,
		},
		{
			name:         "CNPJ with a bad check digit",
			legalName:    "Clube",
			documentType: "cnpj",
			document:     "11.222.333/0001-82",
			allowed:      []string{"cnpj"},
			wantErr:      entity.ErrInvalidPayoutDocument,
		},
		{
			name:         "CPF with a bad check digit",
			legalName:    "Clube",
			documentType: "cpf",
			document:     "529.982.247-26",
			allowed:      []string{"cpf"},
			wantErr:      entity.ErrInvalidPayoutDocument,
		},
		{
			name:         "stub VAT number",
			legalName:    "Clube",
			documentType: "vat",
			document:     "12",
			allowed:      []string{"vat"},
			wantErr:      entity.ErrInvalidPayoutDocument,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			p := entity.NewPendingPayoutProfile(uuid.New(), "BR", "BRL")

			err := p.SetIdentity(tc.legalName, tc.documentType, tc.document, testPepper, tc.allowed)

			require.ErrorIs(t, err, tc.wantErr)
			assert.False(t, p.IsComplete(), "a refused identity leaves the profile pending")
			assert.Empty(t, p.DocumentHash)
		})
	}
}

// A market that declares no payout documents accepts the built-in set rather
// than blocking every organization in the country.
func TestSetIdentity_EmptyAllowListFallsBackToBuiltIns(t *testing.T) {
	p := entity.NewPendingPayoutProfile(uuid.New(), "BR", "BRL")
	require.NoError(t, p.SetIdentity("Clube", "cnpj", validCNPJ, testPepper, nil))

	other := entity.NewPendingPayoutProfile(uuid.New(), "BR", "BRL")
	require.ErrorIs(t,
		other.SetIdentity("Clube", "passport", "AB123456", testPepper, nil),
		entity.ErrPayoutDocumentTypeNotSet)
}

func TestValidateCNPJ(t *testing.T) {
	assert.True(t, entity.ValidateCNPJ("11222333000181"))
	assert.False(t, entity.ValidateCNPJ("11222333000182"), "wrong second check digit")
	assert.False(t, entity.ValidateCNPJ("1122233300018"), "too short")
	assert.False(t, entity.ValidateCNPJ("11111111111111"), "a repeated digit is a placeholder, not a company")
}

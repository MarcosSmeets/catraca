package entity

import (
	"errors"
	"strings"
	"time"
	"unicode"

	"github.com/google/uuid"
)

const (
	PayoutStatusPending  = "pending"
	PayoutStatusComplete = "complete"
	PayoutStatusRejected = "rejected"

	PayoutDocumentCNPJ = "cnpj"
	PayoutDocumentCPF  = "cpf"
	PayoutDocumentVAT  = "vat"
)

var (
	ErrPayoutLegalNameRequired  = errors.New("payout legal name is required")
	ErrPayoutDocumentRequired   = errors.New("payout document is required")
	ErrPayoutDocumentTypeNotSet = errors.New("payout document type is required")
	ErrInvalidPayoutDocument    = errors.New("invalid payout document")
)

// OrganizationPayoutProfile is who gets paid, in fiscal terms. It deliberately
// holds no bank account or PIX key: the destination is opened later through the
// payment provider, and until then there is nothing here worth stealing beyond
// a name.
type OrganizationPayoutProfile struct {
	ID                uuid.UUID
	OrganizationID    uuid.UUID
	LegalName         string
	DocumentType      string
	DocumentHash      string
	DocumentLast4     string
	PayoutCountryCode string
	PayoutCurrency    string
	Status            string
	CompletedAt       *time.Time
	CreatedAt         time.Time
	UpdatedAt         time.Time
}

// NewPendingPayoutProfile creates the empty profile every organization starts
// with, so the publish gate and the admin banner always read a row rather than
// branching on its absence.
func NewPendingPayoutProfile(orgID uuid.UUID, countryCode, currency string) *OrganizationPayoutProfile {
	now := time.Now()
	return &OrganizationPayoutProfile{
		ID:                uuid.New(),
		OrganizationID:    orgID,
		PayoutCountryCode: strings.ToUpper(strings.TrimSpace(countryCode)),
		PayoutCurrency:    strings.ToUpper(strings.TrimSpace(currency)),
		Status:            PayoutStatusPending,
		CreatedAt:         now,
		UpdatedAt:         now,
	}
}

// IsComplete reports whether the organization may be paid — the single
// predicate the publish gate and the pending banner both ask.
func (p *OrganizationPayoutProfile) IsComplete() bool {
	return p != nil && p.Status == PayoutStatusComplete
}

// SetIdentity records the fiscal identity, hashing the document rather than
// storing it. allowedTypes comes from the market configuration, so a country
// that accepts only a VAT number cannot be given a CNPJ.
func (p *OrganizationPayoutProfile) SetIdentity(legalName, documentType, document, pepper string, allowedTypes []string) error {
	legalName = strings.TrimSpace(legalName)
	if legalName == "" {
		return ErrPayoutLegalNameRequired
	}
	documentType = strings.ToLower(strings.TrimSpace(documentType))
	if documentType == "" {
		return ErrPayoutDocumentTypeNotSet
	}
	if !payoutTypeAllowed(documentType, allowedTypes) {
		return ErrPayoutDocumentTypeNotSet
	}

	normalized := normalizePayoutDocument(documentType, document)
	if normalized == "" {
		return ErrPayoutDocumentRequired
	}
	switch documentType {
	case PayoutDocumentCNPJ:
		if !ValidateCNPJ(normalized) {
			return ErrInvalidPayoutDocument
		}
	case PayoutDocumentCPF:
		if !ValidateCPF(normalized) {
			return ErrInvalidPayoutDocument
		}
	default:
		// Foreign registration numbers have no shared check-digit scheme; the
		// provider validates them at onboarding. Guard only against a stub value.
		if len(normalized) < 4 {
			return ErrInvalidPayoutDocument
		}
	}

	now := time.Now()
	p.LegalName = legalName
	p.DocumentType = documentType
	p.DocumentHash = HashDocument(normalized, pepper)
	p.DocumentLast4 = lastFour(normalized)
	p.Status = PayoutStatusComplete
	p.CompletedAt = &now
	p.UpdatedAt = now
	return nil
}

func payoutTypeAllowed(documentType string, allowed []string) bool {
	// A market that declares no payout documents accepts the built-in set rather
	// than blocking every organization in the country.
	if len(allowed) == 0 {
		return documentType == PayoutDocumentCNPJ ||
			documentType == PayoutDocumentCPF ||
			documentType == PayoutDocumentVAT
	}
	for _, a := range allowed {
		if strings.EqualFold(strings.TrimSpace(a), documentType) {
			return true
		}
	}
	return false
}

// normalizePayoutDocument keeps digits for Brazilian documents and
// alphanumerics for everything else, since VAT numbers carry letters.
func normalizePayoutDocument(documentType, document string) string {
	document = strings.ToUpper(strings.TrimSpace(document))
	brazilian := documentType == PayoutDocumentCNPJ || documentType == PayoutDocumentCPF
	return strings.Map(func(r rune) rune {
		if unicode.IsDigit(r) || (!brazilian && r >= 'A' && r <= 'Z') {
			return r
		}
		return -1
	}, document)
}

func lastFour(s string) string {
	runes := []rune(s)
	if len(runes) <= 4 {
		return string(runes)
	}
	return string(runes[len(runes)-4:])
}

// ValidateCNPJ checks the two verification digits of a normalized (digits-only)
// CNPJ, the company counterpart of ValidateCPF.
func ValidateCNPJ(cnpj string) bool {
	if len(cnpj) != 14 {
		return false
	}
	allSame := true
	for i := 1; i < 14; i++ {
		if cnpj[i] != cnpj[0] {
			allSame = false
			break
		}
	}
	if allSame {
		return false
	}
	first := []int{5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2}
	second := []int{6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2}
	return cnpjCheckDigit(cnpj, first) == int(cnpj[12]-'0') &&
		cnpjCheckDigit(cnpj, second) == int(cnpj[13]-'0')
}

func cnpjCheckDigit(cnpj string, weights []int) int {
	sum := 0
	for i, w := range weights {
		sum += int(cnpj[i]-'0') * w
	}
	rem := sum % 11
	if rem < 2 {
		return 0
	}
	return 11 - rem
}

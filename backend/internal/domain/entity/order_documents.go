package entity

import (
	"errors"
	"strings"
)

var (
	// ErrBuyerDocumentRequired is the market asking for a fiscal document the
	// buyer did not supply.
	ErrBuyerDocumentRequired = errors.New("buyer document is required for this market")
	// ErrBuyerDocumentTypeNotAccepted is a document of a kind this market does
	// not take — a CPF offered to a market that only accepts a VAT number.
	ErrBuyerDocumentTypeNotAccepted = errors.New("buyer document type is not accepted in this market")
)

// ValidateBuyerDocument checks a buyer's fiscal document against what the market
// of the sale actually asks for, which is the only thing that should decide it.
//
// A market that lists no checkout documents wants none: South Africa sells a
// race entry without asking a Brazilian buyer for a CPF. A market that lists one
// wants exactly that, and gets it checked when the format is knowable.
func ValidateBuyerDocument(documentType, document string, required []string) error {
	accepted := make([]string, 0, len(required))
	for _, kind := range required {
		if trimmed := strings.ToLower(strings.TrimSpace(kind)); trimmed != "" {
			accepted = append(accepted, trimmed)
		}
	}
	if len(accepted) == 0 {
		return nil
	}

	if strings.TrimSpace(document) == "" {
		return ErrBuyerDocumentRequired
	}

	// The type is optional on the wire. When the market accepts exactly one
	// kind, an unlabelled document can only be that kind.
	kind := strings.ToLower(strings.TrimSpace(documentType))
	if kind == "" && len(accepted) == 1 {
		kind = accepted[0]
	}
	if !containsFold(accepted, kind) {
		return ErrBuyerDocumentTypeNotAccepted
	}

	// Only Brazilian documents carry a check digit the platform can verify on
	// its own; anything else is the payment provider's to judge.
	if kind == "cpf" && !ValidateCPF(NormalizeCPF(document)) {
		return ErrInvalidCPF
	}
	return nil
}

func containsFold(values []string, wanted string) bool {
	for _, value := range values {
		if strings.EqualFold(value, wanted) {
			return true
		}
	}
	return false
}

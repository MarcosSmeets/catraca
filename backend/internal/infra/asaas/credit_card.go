package asaas

import (
	"context"
	"fmt"
	"strings"

	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type tokenizeRequest struct {
	Customer       string             `json:"customer"`
	CreditCard     creditCardPayload  `json:"creditCard"`
	CardHolderInfo holderInfoPayload  `json:"creditCardHolderInfo"`
	RemoteIP       string             `json:"remoteIp"`
}

type creditCardPayload struct {
	HolderName  string `json:"holderName"`
	Number      string `json:"number"`
	ExpiryMonth string `json:"expiryMonth"`
	ExpiryYear  string `json:"expiryYear"`
	CCV         string `json:"ccv"`
}

type holderInfoPayload struct {
	Name          string `json:"name"`
	Email         string `json:"email"`
	CpfCnpj       string `json:"cpfCnpj"`
	PostalCode    string `json:"postalCode"`
	AddressNumber string `json:"addressNumber"`
	Phone         string `json:"phone,omitempty"`
}

type tokenizeResponse struct {
	CreditCardNumber string `json:"creditCardNumber"`
	CreditCardBrand  string `json:"creditCardBrand"`
	CreditCardToken  string `json:"creditCardToken"`
}

// TokenizeCard sends raw card data to Asaas and returns a reusable token.
// Caller must NOT log or persist the returned card number/brand together with
// any user-controlled identifiers in plaintext.
func (g *Gateway) TokenizeCard(ctx context.Context, in service.TokenizeCardInput) (*service.CardTokenResult, error) {
	if strings.TrimSpace(in.CustomerID) == "" {
		return nil, fmt.Errorf("asaas tokenize: customer id required")
	}
	if strings.TrimSpace(in.RemoteIP) == "" {
		return nil, fmt.Errorf("asaas tokenize: remote ip required")
	}
	body := tokenizeRequest{
		Customer: in.CustomerID,
		CreditCard: creditCardPayload{
			HolderName:  strings.TrimSpace(in.Card.HolderName),
			Number:      onlyDigits(in.Card.Number),
			ExpiryMonth: strings.TrimSpace(in.Card.ExpiryMonth),
			ExpiryYear:  strings.TrimSpace(in.Card.ExpiryYear),
			CCV:         strings.TrimSpace(in.Card.CCV),
		},
		CardHolderInfo: holderInfoPayload{
			Name:          strings.TrimSpace(in.Holder.Name),
			Email:         strings.TrimSpace(in.Holder.Email),
			CpfCnpj:       onlyDigits(in.Holder.CpfCnpj),
			PostalCode:    onlyDigits(in.Holder.PostalCode),
			AddressNumber: strings.TrimSpace(in.Holder.AddressNumber),
			Phone:         onlyDigits(in.Holder.Phone),
		},
		RemoteIP: strings.TrimSpace(in.RemoteIP),
	}
	var out tokenizeResponse
	if err := g.do(ctx, "POST", "/creditCard/tokenizeCreditCard", body, &out); err != nil {
		return nil, err
	}
	return &service.CardTokenResult{
		CreditCardToken:  out.CreditCardToken,
		CreditCardNumber: out.CreditCardNumber,
		CreditCardBrand:  out.CreditCardBrand,
	}, nil
}

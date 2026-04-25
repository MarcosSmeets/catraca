package asaas

import (
	"context"
	"strings"

	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type customerRequest struct {
	Name          string `json:"name"`
	CpfCnpj       string `json:"cpfCnpj"`
	Email         string `json:"email,omitempty"`
	MobilePhone   string `json:"mobilePhone,omitempty"`
	PostalCode    string `json:"postalCode,omitempty"`
	AddressNumber string `json:"addressNumber,omitempty"`
}

type customerResponse struct {
	ID string `json:"id"`
}

// EnsureCustomer creates a new Asaas customer and returns its id. Callers are
// expected to persist the returned id and skip re-creation on subsequent calls
// (idempotency is a database concern, not an API one).
func (g *Gateway) EnsureCustomer(ctx context.Context, in service.CustomerInput) (string, error) {
	body := customerRequest{
		Name:          strings.TrimSpace(in.Name),
		CpfCnpj:       onlyDigits(in.CpfCnpj),
		Email:         strings.TrimSpace(in.Email),
		MobilePhone:   onlyDigits(in.MobilePhone),
		PostalCode:    onlyDigits(in.PostalCode),
		AddressNumber: strings.TrimSpace(in.AddressNumber),
	}
	var out customerResponse
	if err := g.do(ctx, "POST", "/customers", body, &out); err != nil {
		return "", err
	}
	return out.ID, nil
}

package asaas

import (
	"context"
	"fmt"
	"strings"
	"time"

	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type paymentRequest struct {
	Customer          string             `json:"customer"`
	BillingType       string             `json:"billingType"`
	Value             float64            `json:"value,omitempty"`
	TotalValue        float64            `json:"totalValue,omitempty"`
	InstallmentCount  int                `json:"installmentCount,omitempty"`
	DueDate           string             `json:"dueDate"`
	Description       string             `json:"description,omitempty"`
	ExternalReference string             `json:"externalReference,omitempty"`
	RemoteIP          string             `json:"remoteIp,omitempty"`

	CreditCard         *creditCardPayload `json:"creditCard,omitempty"`
	CreditCardHolder   *holderInfoPayload `json:"creditCardHolderInfo,omitempty"`
	CreditCardToken    string             `json:"creditCardToken,omitempty"`

	Split []paymentSplit `json:"split,omitempty"`
}

type paymentSplit struct {
	WalletID   string  `json:"walletId"`
	FixedValue float64 `json:"fixedValue"`
}

type paymentResponse struct {
	ID                string  `json:"id"`
	Status            string  `json:"status"`
	BillingType       string  `json:"billingType"`
	Value             float64 `json:"value"`
	NetValue          float64 `json:"netValue"`
	InvoiceURL        string  `json:"invoiceUrl"`
	DueDate           string  `json:"dueDate"`
	CreditCard        struct {
		CreditCardNumber string `json:"creditCardNumber"`
		CreditCardBrand  string `json:"creditCardBrand"`
		CreditCardToken  string `json:"creditCardToken"`
	} `json:"creditCard"`
}

func (r paymentResponse) toEntity() *service.Payment {
	due, _ := time.Parse("2006-01-02", r.DueDate)
	return &service.Payment{
		ID:              r.ID,
		Status:          service.PaymentStatus(r.Status),
		BillingType:     service.PaymentMethod(r.BillingType),
		Value:           brlCents(r.Value),
		NetValue:        brlCents(r.NetValue),
		InvoiceURL:      r.InvoiceURL,
		DueDate:         due,
		CreditCardToken: r.CreditCard.CreditCardToken,
		CreditCardBrand: r.CreditCard.CreditCardBrand,
		CreditCardLast4: lastFourFromMasked(r.CreditCard.CreditCardNumber),
	}
}

func lastFourFromMasked(s string) string {
	digits := onlyDigits(s)
	if len(digits) < 4 {
		return digits
	}
	return digits[len(digits)-4:]
}

// CreatePayment creates a one-shot charge in Asaas (PIX or credit card).
func (g *Gateway) CreatePayment(ctx context.Context, in service.CreatePaymentInput) (*service.Payment, error) {
	if strings.TrimSpace(in.CustomerID) == "" {
		return nil, fmt.Errorf("asaas payment: customer id required")
	}
	if in.AmountCents <= 0 {
		return nil, fmt.Errorf("asaas payment: amount must be positive")
	}
	dueDate := in.DueDate
	if dueDate.IsZero() {
		dueDate = time.Now().AddDate(0, 0, 1)
	}
	body := paymentRequest{
		Customer:          in.CustomerID,
		BillingType:       string(in.Method),
		DueDate:           formatDate(dueDate),
		Description:       in.Description,
		ExternalReference: in.ExternalReference,
		RemoteIP:          in.RemoteIP,
	}
	if in.Installments > 1 {
		body.InstallmentCount = in.Installments
		body.TotalValue = formatBRL(in.AmountCents)
	} else {
		body.Value = formatBRL(in.AmountCents)
	}
	if in.Method == service.PaymentMethodCreditCard {
		switch {
		case strings.TrimSpace(in.CreditCardToken) != "":
			body.CreditCardToken = strings.TrimSpace(in.CreditCardToken)
		case in.Card != nil && in.CardHolder != nil:
			body.CreditCard = &creditCardPayload{
				HolderName:  in.Card.HolderName,
				Number:      onlyDigits(in.Card.Number),
				ExpiryMonth: in.Card.ExpiryMonth,
				ExpiryYear:  in.Card.ExpiryYear,
				CCV:         in.Card.CCV,
			}
			body.CreditCardHolder = &holderInfoPayload{
				Name:          in.CardHolder.Name,
				Email:         in.CardHolder.Email,
				CpfCnpj:       onlyDigits(in.CardHolder.CpfCnpj),
				PostalCode:    onlyDigits(in.CardHolder.PostalCode),
				AddressNumber: in.CardHolder.AddressNumber,
				Phone:         onlyDigits(in.CardHolder.Phone),
			}
		default:
			return nil, fmt.Errorf("asaas payment: credit card requires token or full card+holder")
		}
	}
	if strings.TrimSpace(in.SplitWalletID) != "" && in.SplitFixedCents > 0 {
		body.Split = []paymentSplit{
			{WalletID: in.SplitWalletID, FixedValue: formatBRL(in.SplitFixedCents)},
		}
	}

	var out paymentResponse
	if err := g.do(ctx, "POST", "/payments", body, &out); err != nil {
		return nil, err
	}
	return out.toEntity(), nil
}

// GetPayment retrieves an Asaas payment by id.
func (g *Gateway) GetPayment(ctx context.Context, paymentID string) (*service.Payment, error) {
	id := strings.TrimSpace(paymentID)
	if id == "" {
		return nil, fmt.Errorf("asaas payment: id required")
	}
	var out paymentResponse
	if err := g.do(ctx, "GET", "/payments/"+id, nil, &out); err != nil {
		return nil, err
	}
	return out.toEntity(), nil
}

type pixQrResponse struct {
	EncodedImage   string `json:"encodedImage"`
	Payload        string `json:"payload"`
	ExpirationDate string `json:"expirationDate"`
}

// GetPixQrCode fetches the PIX QR code for an existing payment.
func (g *Gateway) GetPixQrCode(ctx context.Context, paymentID string) (*service.PixQrCode, error) {
	id := strings.TrimSpace(paymentID)
	if id == "" {
		return nil, fmt.Errorf("asaas pix: payment id required")
	}
	var out pixQrResponse
	if err := g.do(ctx, "GET", "/payments/"+id+"/pixQrCode", nil, &out); err != nil {
		return nil, err
	}
	exp, _ := time.Parse("2006-01-02 15:04:05", out.ExpirationDate)
	return &service.PixQrCode{
		EncodedImage:   out.EncodedImage,
		Payload:        out.Payload,
		ExpirationDate: exp,
	}, nil
}

// RefundPayment requests a full refund for a captured payment.
func (g *Gateway) RefundPayment(ctx context.Context, paymentID string) error {
	id := strings.TrimSpace(paymentID)
	if id == "" {
		return fmt.Errorf("asaas refund: payment id required")
	}
	return g.do(ctx, "POST", "/payments/"+id+"/refund", struct{}{}, nil)
}

package asaas

import (
	"context"
	"fmt"
	"strings"
	"time"

	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type subscriptionRequest struct {
	Customer          string             `json:"customer"`
	BillingType       string             `json:"billingType"`
	Value             float64            `json:"value"`
	NextDueDate       string             `json:"nextDueDate"`
	Cycle             string             `json:"cycle"`
	Description       string             `json:"description,omitempty"`
	ExternalReference string             `json:"externalReference,omitempty"`
	CreditCardToken   string             `json:"creditCardToken,omitempty"`
	RemoteIP          string             `json:"remoteIp,omitempty"`
}

type subscriptionResponse struct {
	ID          string  `json:"id"`
	Status      string  `json:"status"`
	NextDueDate string  `json:"nextDueDate"`
	Cycle       string  `json:"cycle"`
	Value       float64 `json:"value"`
}

// CreateSubscription creates a recurring agreement in Asaas.
func (g *Gateway) CreateSubscription(ctx context.Context, in service.CreateSubscriptionInput) (*service.Subscription, error) {
	if strings.TrimSpace(in.CustomerID) == "" {
		return nil, fmt.Errorf("asaas subscription: customer id required")
	}
	if in.AmountCents <= 0 {
		return nil, fmt.Errorf("asaas subscription: amount must be positive")
	}
	if strings.TrimSpace(in.Cycle) == "" {
		return nil, fmt.Errorf("asaas subscription: cycle required")
	}
	due := in.NextDueDate
	if due.IsZero() {
		due = time.Now().AddDate(0, 0, 1)
	}
	body := subscriptionRequest{
		Customer:          in.CustomerID,
		BillingType:       string(in.BillingType),
		Value:             formatBRL(in.AmountCents),
		NextDueDate:       formatDate(due),
		Cycle:             in.Cycle,
		Description:       in.Description,
		ExternalReference: in.ExternalReference,
		CreditCardToken:   strings.TrimSpace(in.CreditCardToken),
		RemoteIP:          strings.TrimSpace(in.RemoteIP),
	}
	var out subscriptionResponse
	if err := g.do(ctx, "POST", "/subscriptions", body, &out); err != nil {
		return nil, err
	}
	next, _ := time.Parse("2006-01-02", out.NextDueDate)
	return &service.Subscription{
		ID:          out.ID,
		Status:      out.Status,
		NextDueDate: next,
		Cycle:       out.Cycle,
	}, nil
}

// CancelSubscription cancels (deletes) a subscription in Asaas.
func (g *Gateway) CancelSubscription(ctx context.Context, subscriptionID string) error {
	id := strings.TrimSpace(subscriptionID)
	if id == "" {
		return fmt.Errorf("asaas cancel subscription: id required")
	}
	return g.do(ctx, "DELETE", "/subscriptions/"+id, nil, nil)
}

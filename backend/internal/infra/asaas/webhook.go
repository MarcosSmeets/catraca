package asaas

import (
	"crypto/subtle"
	"encoding/json"
	"fmt"

	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

// asaasWebhookPayload mirrors the body Asaas POSTs to the configured webhook URL.
// Reference: https://docs.asaas.com/docs/sobre-os-webhooks
type asaasWebhookPayload struct {
	ID      string `json:"id"`
	Event   string `json:"event"`
	Payment struct {
		ID                string  `json:"id"`
		Status            string  `json:"status"`
		BillingType       string  `json:"billingType"`
		Value             float64 `json:"value"`
		Subscription      string  `json:"subscription"`
		ExternalReference string  `json:"externalReference"`
	} `json:"payment"`
	Subscription struct {
		ID                string `json:"id"`
		Status            string `json:"status"`
		ExternalReference string `json:"externalReference"`
	} `json:"subscription"`
}

// ParseWebhook validates the asaas-access-token header and decodes the event.
// Asaas does not sign payloads with HMAC; instead a static token chosen by us
// is sent on every request and we constant-time compare it.
func (g *Gateway) ParseWebhook(payload []byte, token string) (*service.WebhookEvent, error) {
	if g.webhookToken == "" {
		return nil, fmt.Errorf("asaas webhook: token not configured")
	}
	if subtle.ConstantTimeCompare([]byte(token), []byte(g.webhookToken)) != 1 {
		return nil, fmt.Errorf("asaas webhook: invalid token")
	}
	var raw asaasWebhookPayload
	if err := json.Unmarshal(payload, &raw); err != nil {
		return nil, fmt.Errorf("asaas webhook: decode: %w", err)
	}
	ev := &service.WebhookEvent{
		ID:        raw.ID,
		EventType: raw.Event,
		Raw:       payload,
	}
	if raw.Payment.ID != "" {
		ev.PaymentID = raw.Payment.ID
		ev.PaymentStatus = service.PaymentStatus(raw.Payment.Status)
		ev.BillingType = service.PaymentMethod(raw.Payment.BillingType)
		if raw.Payment.Subscription != "" {
			ev.SubscriptionID = raw.Payment.Subscription
		}
	}
	if raw.Subscription.ID != "" && ev.SubscriptionID == "" {
		ev.SubscriptionID = raw.Subscription.ID
	}
	return ev, nil
}

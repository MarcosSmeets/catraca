// Package asaas implements the PaymentGateway interface against the Asaas v3 API.
package asaas

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

const (
	defaultTimeout = 20 * time.Second
)

var _ service.PaymentGateway = (*Gateway)(nil)

// Gateway is a thin HTTP client around the Asaas v3 REST API.
type Gateway struct {
	apiKey       string
	baseURL      string
	webhookToken string
	httpClient   *http.Client
}

// NewGateway constructs a configured client. Passing an empty apiKey returns
// a non-configured gateway, which short-circuits all operations (dev mode).
func NewGateway(apiKey, baseURL, webhookToken string) *Gateway {
	base := strings.TrimRight(strings.TrimSpace(baseURL), "/")
	if base == "" {
		base = "https://api-sandbox.asaas.com/v3"
	}
	return &Gateway{
		apiKey:       strings.TrimSpace(apiKey),
		baseURL:      base,
		webhookToken: strings.TrimSpace(webhookToken),
		httpClient:   &http.Client{Timeout: defaultTimeout},
	}
}

// IsConfigured reports whether real Asaas credentials are present.
func (g *Gateway) IsConfigured() bool { return g.apiKey != "" }


// APIError wraps a non-2xx Asaas response so callers can surface its message.
type APIError struct {
	Status  int
	Message string
	Errors  []asaasError
}

func (e *APIError) Error() string {
	if e.Message != "" {
		return fmt.Sprintf("asaas: %d: %s", e.Status, e.Message)
	}
	return fmt.Sprintf("asaas: %d", e.Status)
}

type asaasError struct {
	Code        string `json:"code"`
	Description string `json:"description"`
}

type errorEnvelope struct {
	Errors []asaasError `json:"errors"`
}

// do issues a request, marshalling body to JSON and decoding the response into out.
func (g *Gateway) do(ctx context.Context, method, path string, body, out any) error {
	if !g.IsConfigured() {
		return fmt.Errorf("asaas: not configured")
	}

	var reqBody io.Reader
	if body != nil {
		buf, err := json.Marshal(body)
		if err != nil {
			return fmt.Errorf("asaas: marshal body: %w", err)
		}
		reqBody = bytes.NewReader(buf)
	}

	url := g.baseURL + path
	req, err := http.NewRequestWithContext(ctx, method, url, reqBody)
	if err != nil {
		return fmt.Errorf("asaas: build request: %w", err)
	}
	req.Header.Set("access_token", g.apiKey)
	req.Header.Set("User-Agent", "catraca-backend/1.0")
	if reqBody != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	req.Header.Set("Accept", "application/json")
	if key, ok := service.IdempotencyKeyFromContext(ctx); ok {
		// Asaas supports the standard idempotency-key header on POST /payments.
		// Safe to send on all writes; ignored by GETs.
		req.Header.Set("idempotency-key", key)
	}

	resp, err := g.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("asaas: %s %s: %w", method, path, err)
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return fmt.Errorf("asaas: read response: %w", err)
	}

	if resp.StatusCode >= 400 {
		var env errorEnvelope
		_ = json.Unmarshal(respBody, &env)
		msg := ""
		if len(env.Errors) > 0 {
			msg = env.Errors[0].Description
		}
		return &APIError{Status: resp.StatusCode, Message: msg, Errors: env.Errors}
	}
	if out == nil || len(respBody) == 0 {
		return nil
	}
	if err := json.Unmarshal(respBody, out); err != nil {
		return fmt.Errorf("asaas: decode response: %w", err)
	}
	return nil
}

// formatBRL converts cents to the Asaas decimal representation (e.g. 1990 -> 19.90).
func formatBRL(cents int64) float64 {
	return float64(cents) / 100.0
}

// brlCents converts an Asaas decimal value to int64 cents.
func brlCents(v float64) int64 {
	// Round to nearest cent without importing math.
	if v < 0 {
		return int64(v*100 - 0.5)
	}
	return int64(v*100 + 0.5)
}

// formatDate returns "YYYY-MM-DD" for an Asaas date field.
func formatDate(t time.Time) string {
	if t.IsZero() {
		t = time.Now()
	}
	return t.Format("2006-01-02")
}

// onlyDigits strips everything except digits (used to send CPF/CNPJ/CEP/phone).
func onlyDigits(s string) string {
	var b strings.Builder
	for _, r := range s {
		if r >= '0' && r <= '9' {
			b.WriteRune(r)
		}
	}
	return b.String()
}

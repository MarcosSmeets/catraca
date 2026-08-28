package service

import "testing"

func TestPaymentProviderRouter(t *testing.T) {
	r := NewPaymentProviderRouter(true, false)
	tests := []struct {
		country, currency, provider string
		available                   bool
	}{
		{"BR", "BRL", "asaas", true},
		{"ZA", "ZAR", "stripe", false},
		{"US", "USD", "", false},
		{"BR", "USD", "", false},
	}
	for _, tt := range tests {
		got := r.Route(tt.country, tt.currency)
		if got.Provider != tt.provider || got.Available != tt.available {
			t.Fatalf("Route(%s,%s) = %#v", tt.country, tt.currency, got)
		}
	}
}

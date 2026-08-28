package service

import "strings"

type PaymentProviderRoute struct {
	Provider  string
	Available bool
	Reason    string
}

// PaymentProviderRouter keeps provider rollout explicit. Unsupported or
// unconfigured markets fail closed; it never falls back across currencies.
type PaymentProviderRouter struct {
	asaasConfigured  bool
	stripeConfigured bool
}

func NewPaymentProviderRouter(asaasConfigured, stripeConfigured bool) *PaymentProviderRouter {
	return &PaymentProviderRouter{asaasConfigured: asaasConfigured, stripeConfigured: stripeConfigured}
}

func (r *PaymentProviderRouter) Route(countryCode, currency string) PaymentProviderRoute {
	countryCode = strings.ToUpper(strings.TrimSpace(countryCode))
	currency = strings.ToUpper(strings.TrimSpace(currency))
	switch {
	case countryCode == "BR" && currency == "BRL":
		if r.asaasConfigured {
			return PaymentProviderRoute{Provider: "asaas", Available: true}
		}
		return PaymentProviderRoute{Provider: "asaas", Reason: "provider_not_configured"}
	case countryCode == "ZA" && currency == "ZAR":
		if r.stripeConfigured {
			return PaymentProviderRoute{Provider: "stripe", Available: true}
		}
		return PaymentProviderRoute{Provider: "stripe", Reason: "provider_not_configured"}
	default:
		return PaymentProviderRoute{Reason: "market_not_allowlisted"}
	}
}

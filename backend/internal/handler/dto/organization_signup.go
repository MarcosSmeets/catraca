package dto

// OrganizationSignupRequest is the self-serve onboarding form. Owner is absent
// when an already-signed-in account is creating its organization; Payout is
// absent whenever the organizer chose to fill it in later.
type OrganizationSignupRequest struct {
	Organization OrganizationSignupOrgInput    `json:"organization"`
	Owner        *OrganizationSignupOwnerInput `json:"owner,omitempty"`
	Payout       *OrganizationPayoutInput      `json:"payout,omitempty"`
}

type OrganizationSignupOrgInput struct {
	Name            string `json:"name"`
	Slug            string `json:"slug"`
	CountryCode     string `json:"countryCode"`
	Timezone        string `json:"timeZone"`
	DefaultCurrency string `json:"defaultCurrency"`
}

type OrganizationSignupOwnerInput struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
	CPF      string `json:"cpf"`
	Phone    string `json:"phone"`
}

// OrganizationPayoutInput carries the document in plaintext exactly once, on
// the way in. It is hashed before it is stored and never appears in a response.
type OrganizationPayoutInput struct {
	LegalName    string `json:"legalName"`
	DocumentType string `json:"documentType"`
	Document     string `json:"document"`
}

// OrganizationPayoutResponse deliberately omits the hash. A person recognises
// their own document by its last four characters; nothing else needs more.
type OrganizationPayoutResponse struct {
	Status        string `json:"status"`
	Complete      bool   `json:"complete"`
	LegalName     string `json:"legalName"`
	DocumentType  string `json:"documentType"`
	DocumentLast4 string `json:"documentLast4"`
	CountryCode   string `json:"countryCode"`
	Currency      string `json:"currency"`
}

type OrganizationSummaryResponse struct {
	ID                 string `json:"id"`
	Name               string `json:"name"`
	Slug               string `json:"slug"`
	CountryCode        string `json:"countryCode"`
	Timezone           string `json:"timeZone"`
	DefaultCurrency    string `json:"defaultCurrency"`
	SubscriptionStatus string `json:"subscriptionStatus"`
}

type OrganizationSignupResponse struct {
	AccessToken  string                      `json:"accessToken"`
	User         UserResponse                `json:"user"`
	Organization OrganizationSummaryResponse `json:"organization"`
	Payout       OrganizationPayoutResponse  `json:"payout"`
}

// OrganizationWithPayoutResponse is what the panel reads on every page load to
// decide whether to show the pending-payout banner, so it answers both halves
// in one request.
type OrganizationWithPayoutResponse struct {
	Organization OrganizationSummaryResponse `json:"organization"`
	Payout       OrganizationPayoutResponse  `json:"payout"`
}

// PatchOrganizationRequest is intentionally narrow. Slug, country and currency
// are not editable here: a slug change breaks every shared link, and country or
// currency would desync the organization from its venues and from the currency
// snapshotted on past orders.
type PatchOrganizationRequest struct {
	Name     *string `json:"name"`
	Timezone *string `json:"timeZone"`
}

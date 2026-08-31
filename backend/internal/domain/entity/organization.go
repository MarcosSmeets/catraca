package entity

import (
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
)

const (
	SubscriptionInactive = "inactive"
	SubscriptionTrialing = "trialing"
	SubscriptionActive   = "active"
	SubscriptionPastDue  = "past_due"
	SubscriptionCanceled = "canceled"
	SubscriptionUnpaid   = "unpaid"
)

type Organization struct {
	ID                    uuid.UUID
	Name                  string
	Slug                  string
	GatewayCustomerID     string
	GatewaySubscriptionID string
	SubscriptionStatus    string
	CurrentPeriodEnd      *time.Time
	CountryCode           string
	Timezone              string
	DefaultCurrency       string
	CreatedAt             time.Time
	UpdatedAt             time.Time
	DeletedAt             *time.Time
}

func NewOrganization(name, slug string) (*Organization, error) {
	slug = normalizeOrgSlug(slug)
	o := &Organization{
		ID:                 uuid.New(),
		Name:               strings.TrimSpace(name),
		Slug:               slug,
		SubscriptionStatus: SubscriptionInactive,
		CountryCode:        "BR",
		Timezone:           "America/Sao_Paulo",
		DefaultCurrency:    "BRL",
		CreatedAt:          time.Now(),
		UpdatedAt:          time.Now(),
	}
	if err := o.Validate(); err != nil {
		return nil, err
	}
	return o, nil
}

func (o *Organization) Validate() error {
	if o.Name == "" {
		return errors.New("organization name is required")
	}
	if o.Slug == "" {
		return errors.New("organization slug is required")
	}
	if len(o.CountryCode) != 2 {
		return errors.New("organization country code must be ISO 3166-1 alpha-2")
	}
	if len(o.DefaultCurrency) != 3 {
		return errors.New("organization currency must be ISO 4217")
	}
	if _, err := time.LoadLocation(o.Timezone); err != nil {
		return errors.New("organization timezone must be a valid IANA timezone")
	}
	if len(o.Slug) < 2 || len(o.Slug) > 100 {
		return errors.New("organization slug must be between 2 and 100 characters")
	}
	for _, r := range o.Slug {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			continue
		}
		return errors.New("organization slug must be lowercase letters, digits, and hyphens only")
	}
	return nil
}

func normalizeOrgSlug(s string) string {
	return strings.ToLower(strings.TrimSpace(s))
}

// NormalizeOrganizationSlug lowercases and trims an organization slug input (for APIs / PATCH).
func NormalizeOrganizationSlug(s string) string {
	return normalizeOrgSlug(s)
}

// slugDiacritics folds the accented letters Brazilian and Portuguese club names
// actually use. A full Unicode normalizer would pull in golang.org/x/text for a
// table this short, and would still need a hand-written rule for "ç".
var slugDiacritics = map[rune]rune{
	'á': 'a', 'à': 'a', 'ã': 'a', 'â': 'a', 'ä': 'a',
	'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
	'í': 'i', 'ì': 'i', 'î': 'i', 'ï': 'i',
	'ó': 'o', 'ò': 'o', 'õ': 'o', 'ô': 'o', 'ö': 'o',
	'ú': 'u', 'ù': 'u', 'û': 'u', 'ü': 'u',
	'ç': 'c', 'ñ': 'n',
}

// SlugFromName derives the public URL segment of an organization from its name,
// so someone signing up types a name and gets catraca/e/clube-atletico rather
// than having to invent a slug. The result still has to pass Validate.
func SlugFromName(name string) string {
	var b strings.Builder
	lastHyphen := true // leading hyphens are never written
	for _, r := range strings.ToLower(strings.TrimSpace(name)) {
		if folded, ok := slugDiacritics[r]; ok {
			r = folded
		}
		switch {
		case (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9'):
			b.WriteRune(r)
			lastHyphen = false
		case !lastHyphen:
			b.WriteRune('-')
			lastHyphen = true
		}
	}
	slug := strings.Trim(b.String(), "-")
	if len(slug) > 100 {
		slug = strings.Trim(slug[:100], "-")
	}
	return slug
}

// SubscriptionAllowsMutations returns whether organizers may create venues, events, publish, etc.
func SubscriptionAllowsMutations(status string) bool {
	switch status {
	case SubscriptionActive, SubscriptionTrialing:
		return true
	default:
		return false
	}
}

package entity

import (
	"errors"
	"net/mail"
	"strings"
	"time"

	"github.com/google/uuid"
)

const (
	OrganizerLeadNew       = "new"
	OrganizerLeadContacted = "contacted"
	OrganizerLeadQualified = "qualified"
	OrganizerLeadWon       = "won"
	OrganizerLeadLost      = "lost"
)

type OrganizerLead struct {
	ID                                                           uuid.UUID
	Name, Email, Organization, Phone, Description, Status, Notes string
	CreatedAt, UpdatedAt                                         time.Time
}

func NewOrganizerLead(name, email, organization, phone, description string) (*OrganizerLead, error) {
	l := &OrganizerLead{ID: uuid.New(), Name: strings.TrimSpace(name), Email: strings.ToLower(strings.TrimSpace(email)), Organization: strings.TrimSpace(organization), Phone: strings.TrimSpace(phone), Description: strings.TrimSpace(description), Status: OrganizerLeadNew, CreatedAt: time.Now(), UpdatedAt: time.Now()}
	if l.Name == "" || l.Organization == "" || l.Email == "" {
		return nil, errors.New("name, email and organization are required")
	}
	if len(l.Name) > 120 || len(l.Email) > 254 || len(l.Organization) > 160 || len(l.Phone) > 32 || len(l.Description) > 4000 {
		return nil, errors.New("one or more fields exceed the allowed length")
	}
	if a, err := mail.ParseAddress(l.Email); err != nil || a.Address != l.Email {
		return nil, errors.New("invalid email")
	}
	return l, nil
}

func ValidOrganizerLeadStatus(s string) bool {
	switch s {
	case OrganizerLeadNew, OrganizerLeadContacted, OrganizerLeadQualified, OrganizerLeadWon, OrganizerLeadLost:
		return true
	}
	return false
}

package entity

import (
	"errors"
	"time"

	"github.com/google/uuid"
)

type Venue struct {
	ID                 uuid.UUID
	OrganizationID     uuid.UUID
	Name               string
	City               string
	State              string
	CountryCode        string
	AdministrativeArea string
	Address            string
	PostalCode         string
	Timezone           string
	Capacity           int
	CreatedAt          time.Time
	UpdatedAt          time.Time
	DeletedAt          *time.Time
}

func NewVenue(organizationID uuid.UUID, name, city, state string, capacity int) (*Venue, error) {
	v := &Venue{
		ID:                 uuid.New(),
		OrganizationID:     organizationID,
		Name:               name,
		City:               city,
		State:              state,
		CountryCode:        "BR",
		AdministrativeArea: state,
		Timezone:           "America/Sao_Paulo",
		Capacity:           capacity,
		CreatedAt:          time.Now(),
		UpdatedAt:          time.Now(),
	}
	if err := v.Validate(); err != nil {
		return nil, err
	}
	return v, nil
}

func (v *Venue) Validate() error {
	if v.OrganizationID == uuid.Nil {
		return errors.New("venue organization ID is required")
	}
	if v.Name == "" {
		return errors.New("venue name is required")
	}
	if v.City == "" {
		return errors.New("venue city is required")
	}
	if len(v.CountryCode) != 2 {
		return errors.New("venue country code must be ISO 3166-1 alpha-2")
	}
	if v.CountryCode == "BR" && len(v.State) != 2 {
		return errors.New("venue state must be 2 characters (UF)")
	}
	if v.AdministrativeArea == "" {
		return errors.New("venue administrative area is required")
	}
	if _, err := time.LoadLocation(v.Timezone); err != nil {
		return errors.New("venue timezone must be a valid IANA timezone")
	}
	if v.Capacity <= 0 {
		return errors.New("venue capacity must be positive")
	}
	return nil
}

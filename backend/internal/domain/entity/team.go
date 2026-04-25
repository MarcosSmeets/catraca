package entity

import (
	"time"

	"github.com/google/uuid"
)

type Team struct {
	ID        uuid.UUID
	SportID   uuid.UUID
	SportSlug string
	LeagueID  *uuid.UUID
	LeagueSlug string
	Slug      string
	Name      string
	ShortName string
	City      string
	LogoURL   string
	Active    bool
	CreatedAt time.Time
	UpdatedAt time.Time
}

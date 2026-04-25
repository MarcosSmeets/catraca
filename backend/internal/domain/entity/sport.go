package entity

import (
	"time"

	"github.com/google/uuid"
)

type Sport struct {
	ID         uuid.UUID
	Slug       string
	Label      string
	Icon       string
	ColorToken string
	Active     bool
	CreatedAt  time.Time
	UpdatedAt  time.Time
}

type League struct {
	ID        uuid.UUID
	SportID   uuid.UUID
	SportSlug string
	Slug      string
	Label     string
	Active    bool
	CreatedAt time.Time
	UpdatedAt time.Time
}

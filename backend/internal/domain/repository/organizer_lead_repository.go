package repository

import (
	"context"
	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type OrganizerLeadRepository interface {
	Create(context.Context, *entity.OrganizerLead) error
	GetByID(context.Context, uuid.UUID) (*entity.OrganizerLead, error)
	List(context.Context, string, string, int, int) ([]*entity.OrganizerLead, int64, error)
	Update(context.Context, *entity.OrganizerLead) error
}

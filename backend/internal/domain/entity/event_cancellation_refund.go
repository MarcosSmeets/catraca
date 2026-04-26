package entity

import (
	"time"

	"github.com/google/uuid"
)

type EventCancellationRefundStatus string

const (
	EventCancellationRefundPending    EventCancellationRefundStatus = "PENDING"
	EventCancellationRefundProcessing EventCancellationRefundStatus = "PROCESSING"
	EventCancellationRefundSucceeded  EventCancellationRefundStatus = "SUCCEEDED"
	EventCancellationRefundFailed     EventCancellationRefundStatus = "FAILED"
)

type EventCancellationRefund struct {
	ID        uuid.UUID
	EventID   uuid.UUID
	OrderID   uuid.UUID
	Status    EventCancellationRefundStatus
	Attempts  int
	LastError string
	CreatedAt time.Time
	UpdatedAt time.Time
}

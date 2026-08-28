package entity

import (
	"time"

	"github.com/google/uuid"
)

type OrganizationPaymentAccount struct {
	ID, OrganizationID                                         uuid.UUID
	Provider, CountryCode, Currency, ProviderAccountID, Status string
	ChargesEnabled, PayoutsEnabled, DetailsSubmitted           bool
	CreatedAt, UpdatedAt                                       time.Time
}

type FinanceSummary struct {
	Currency           string `json:"currency"`
	GrossCents         int64  `json:"grossCents"`
	FeeCents           int64  `json:"feeCents"`
	RefundCents        int64  `json:"refundCents"`
	NetCents           int64  `json:"netCents"`
	PendingPayoutCents int64  `json:"pendingPayoutCents"`
	PaidPayoutCents    int64  `json:"paidPayoutCents"`
}

type LedgerTransaction struct {
	ID          uuid.UUID  `json:"id"`
	EventID     *uuid.UUID `json:"eventId,omitempty"`
	Type        string     `json:"type"`
	Description string     `json:"description"`
	Currency    string     `json:"currency"`
	AmountCents int64      `json:"amountCents"`
	OccurredAt  time.Time  `json:"occurredAt"`
}

type PayoutTransfer struct {
	ID          uuid.UUID `json:"id"`
	EventID     uuid.UUID `json:"eventId"`
	Provider    string    `json:"provider"`
	Currency    string    `json:"currency"`
	Status      string    `json:"status"`
	FailureCode string    `json:"failureCode,omitempty"`
	AmountCents int64     `json:"amountCents"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

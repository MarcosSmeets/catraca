package entity

import (
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
)

type OrderKind string

const (
	OrderKindPrimary OrderKind = "primary"
	OrderKindResale  OrderKind = "resale"
)

type Order struct {
	ID              uuid.UUID
	UserID          uuid.UUID
	Kind            OrderKind
	ReservationIDs  []uuid.UUID
	ResaleListingID *uuid.UUID
	TotalCents      int64
	// TotalMinor is the canonical monetary amount. TotalCents remains as a
	// compatibility alias while all currently enabled markets have 2 decimals.
	TotalMinor        int64
	EventID           *uuid.UUID
	OrganizationID    *uuid.UUID
	MarketCountryCode string
	Currency          string
	CurrencyMinorUnit int16
	MarketRevisionID  *uuid.UUID
	// SellerPayoutCents is set for resale orders: listing price minus platform fee (ledger for manual payout).
	SellerPayoutCents *int64
	GatewayPaymentID  string
	Status            OrderStatus
	CreatedAt         time.Time
	UpdatedAt         time.Time

	// Buyer details captured at checkout
	BuyerName         string
	BuyerEmail        string
	BuyerCPF          string
	BuyerCountryCode  string
	BuyerDocumentType string
	BuyerPhone        string
	BuyerCEP          string
	BuyerStreet       string
	BuyerNeighborhood string
	BuyerCity         string
	BuyerState        string
}

// BuyerDetails groups buyer information for order creation.
type BuyerDetails struct {
	Name         string
	Email        string
	CPF          string
	CountryCode  string
	DocumentType string
	Phone        string
	CEP          string
	Street       string
	Neighborhood string
	City         string
	State        string
}

func NewOrder(
	userID uuid.UUID,
	kind OrderKind,
	reservationIDs []uuid.UUID,
	resaleListingID *uuid.UUID,
	totalCents int64,
	gatewayPaymentID string,
	buyer BuyerDetails,
) (*Order, error) {
	buyer.CountryCode = strings.ToUpper(strings.TrimSpace(buyer.CountryCode))
	if buyer.CountryCode == "" {
		buyer.CountryCode = "BR"
	}
	if buyer.DocumentType == "" && buyer.CountryCode == "BR" {
		buyer.DocumentType = "CPF"
	}
	o := &Order{
		ID:                uuid.New(),
		UserID:            userID,
		Kind:              kind,
		ReservationIDs:    reservationIDs,
		ResaleListingID:   resaleListingID,
		TotalCents:        totalCents,
		TotalMinor:        totalCents,
		GatewayPaymentID:  gatewayPaymentID,
		Status:            OrderStatusPending,
		CreatedAt:         time.Now(),
		UpdatedAt:         time.Now(),
		BuyerName:         buyer.Name,
		BuyerEmail:        buyer.Email,
		BuyerCPF:          buyer.CPF,
		BuyerCountryCode:  buyer.CountryCode,
		BuyerDocumentType: buyer.DocumentType,
		BuyerPhone:        buyer.Phone,
		BuyerCEP:          buyer.CEP,
		BuyerStreet:       buyer.Street,
		BuyerNeighborhood: buyer.Neighborhood,
		BuyerCity:         buyer.City,
		BuyerState:        buyer.State,
	}
	if err := o.Validate(); err != nil {
		return nil, err
	}
	return o, nil
}

// SetCommerceSnapshot freezes the event market used to price this order.
func (o *Order) SetCommerceSnapshot(eventID, organizationID uuid.UUID, countryCode, currency string, minorUnit int16, revisionID *uuid.UUID) error {
	money, err := NewMoney(o.TotalMinor, currency, minorUnit)
	if err != nil {
		return err
	}
	if eventID == uuid.Nil || organizationID == uuid.Nil || len(strings.TrimSpace(countryCode)) != 2 {
		return errors.New("order commerce snapshot is invalid")
	}
	o.EventID = &eventID
	o.OrganizationID = &organizationID
	o.MarketCountryCode = strings.ToUpper(strings.TrimSpace(countryCode))
	o.Currency = money.Currency
	o.CurrencyMinorUnit = money.MinorUnit
	o.MarketRevisionID = revisionID
	return nil
}

func (o *Order) Validate() error {
	if o.UserID == uuid.Nil {
		return errors.New("order user ID is required")
	}
	if o.Kind == OrderKindPrimary {
		if len(o.ReservationIDs) == 0 {
			return errors.New("order must have at least one reservation")
		}
		if o.ResaleListingID != nil {
			return errors.New("primary order must not reference a resale listing")
		}
	}
	if o.Kind == OrderKindResale {
		if len(o.ReservationIDs) != 0 {
			return errors.New("resale order must not have seat reservations")
		}
		if o.ResaleListingID == nil || *o.ResaleListingID == uuid.Nil {
			return errors.New("resale order requires resale listing id")
		}
	}
	if o.Kind != OrderKindPrimary && o.Kind != OrderKindResale {
		return errors.New("invalid order kind")
	}
	if o.TotalCents < 0 {
		return errors.New("order total must not be negative")
	}
	if o.TotalMinor != o.TotalCents {
		return errors.New("order total aliases do not match")
	}
	if o.BuyerCountryCode == "BR" && strings.TrimSpace(o.BuyerCPF) == "" {
		return errors.New("buyer CPF is required for Brazilian orders")
	}
	return nil
}

func (o *Order) MarkPaid() error {
	if o.Status != OrderStatusPending {
		return ErrOrderNotPending
	}
	o.Status = OrderStatusPaid
	o.UpdatedAt = time.Now()
	return nil
}

func (o *Order) MarkFailed() error {
	if o.Status != OrderStatusPending {
		return ErrOrderNotPending
	}
	o.Status = OrderStatusFailed
	o.UpdatedAt = time.Now()
	return nil
}

func (o *Order) Refund() error {
	if o.Status != OrderStatusPaid {
		return ErrOrderNotPaid
	}
	o.Status = OrderStatusRefunded
	o.UpdatedAt = time.Now()
	return nil
}

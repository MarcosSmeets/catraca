package service

import (
	"context"
	"time"

	"github.com/google/uuid"
)

// PaymentMethod is the gateway-level billing type. Mirrors Asaas billingType.
type PaymentMethod string

const (
	PaymentMethodCreditCard PaymentMethod = "CREDIT_CARD"
	PaymentMethodPix        PaymentMethod = "PIX"
)

// PaymentStatus is the canonical status reported by the gateway.
type PaymentStatus string

const (
	PaymentStatusPending   PaymentStatus = "PENDING"
	PaymentStatusConfirmed PaymentStatus = "CONFIRMED"
	PaymentStatusReceived  PaymentStatus = "RECEIVED"
	PaymentStatusOverdue   PaymentStatus = "OVERDUE"
	PaymentStatusRefunded  PaymentStatus = "REFUNDED"
	PaymentStatusDeleted   PaymentStatus = "DELETED"
)

// CustomerInput is the data required to ensure a customer exists in the gateway.
type CustomerInput struct {
	Name          string
	Email         string
	CpfCnpj       string
	MobilePhone   string
	PostalCode    string
	AddressNumber string
}

// CardInput is raw PAN data (only handled in-process; never persisted).
type CardInput struct {
	HolderName  string
	Number      string
	ExpiryMonth string
	ExpiryYear  string
	CCV         string
}

// CardHolderInfo identifies the cardholder for risk analysis.
type CardHolderInfo struct {
	Name          string
	Email         string
	CpfCnpj       string
	PostalCode    string
	AddressNumber string
	Phone         string
}

// TokenizeCardInput captures PAN + holder for server-side tokenization.
type TokenizeCardInput struct {
	CustomerID string
	Card       CardInput
	Holder     CardHolderInfo
	RemoteIP   string
}

// CardTokenResult is what the gateway returns after tokenizing a card.
type CardTokenResult struct {
	CreditCardToken  string
	CreditCardNumber string // masked, last 4
	CreditCardBrand  string
}

// CreatePaymentInput configures a one-shot charge (PIX or credit card).
type CreatePaymentInput struct {
	CustomerID        string
	Method            PaymentMethod
	AmountCents       int64
	DueDate           time.Time
	Description       string
	ExternalReference string

	// Credit-card-only fields
	Installments    int    // >=1
	CreditCardToken string // pre-tokenized; preferred
	Card            *CardInput
	CardHolder      *CardHolderInfo
	RemoteIP        string

	// Optional Asaas split (resale flow): a fixed value in cents goes to SplitWalletID.
	SplitWalletID   string
	SplitFixedCents int64
}

// Payment is the gateway's view of a charge.
type Payment struct {
	ID              string
	Status          PaymentStatus
	BillingType     PaymentMethod
	Value           int64 // cents
	NetValue        int64 // cents
	InvoiceURL      string
	DueDate         time.Time
	CreditCardToken string
	CreditCardBrand string
	CreditCardLast4 string
}

// PixQrCode bundles the data the frontend needs to render the PIX payment.
type PixQrCode struct {
	EncodedImage   string // base64 PNG
	Payload        string // copy & paste BR Code
	ExpirationDate time.Time
}

// CreateSubscriptionInput configures a recurring charge.
type CreateSubscriptionInput struct {
	CustomerID        string
	BillingType       PaymentMethod
	AmountCents       int64
	NextDueDate       time.Time
	Cycle             string // MONTHLY, YEARLY, ...
	Description       string
	ExternalReference string
	CreditCardToken   string
	RemoteIP          string
}

// Subscription is the gateway's view of a recurring agreement.
type Subscription struct {
	ID          string
	Status      string
	NextDueDate time.Time
	Cycle       string
}

// SubaccountInput is the payload to create a subaccount/wallet for a resale seller.
type SubaccountInput struct {
	Name        string
	Email       string
	CpfCnpj     string
	MobilePhone string
	BirthDate   string // YYYY-MM-DD
}

// SubaccountResult is the wallet id we use for split payments.
type SubaccountResult struct {
	WalletID  string
	APIKey    string
	OnboardingURL string
}

// WebhookEvent is the parsed gateway event.
type WebhookEvent struct {
	ID             string
	EventType      string
	PaymentID      string
	PaymentStatus  PaymentStatus
	BillingType    PaymentMethod
	SubscriptionID string
	OrganizationID uuid.UUID // optional, when external_reference encodes it
	Raw            []byte
}

type idempotencyKeyCtxKey struct{}

// WithIdempotencyKey returns a context carrying an idempotency key. Gateway
// implementations forward the key as a header on outbound writes so that
// retries of the same logical operation cannot create duplicate charges.
func WithIdempotencyKey(ctx context.Context, key string) context.Context {
	if key == "" {
		return ctx
	}
	return context.WithValue(ctx, idempotencyKeyCtxKey{}, key)
}

// IdempotencyKeyFromContext extracts a previously-set key. Used by gateway impls.
func IdempotencyKeyFromContext(ctx context.Context) (string, bool) {
	v, _ := ctx.Value(idempotencyKeyCtxKey{}).(string)
	return v, v != ""
}

// PaymentGateway abstracts the payment provider (Asaas).
type PaymentGateway interface {
	IsConfigured() bool

	// Customers
	EnsureCustomer(ctx context.Context, in CustomerInput) (customerID string, err error)

	// Tokenization
	TokenizeCard(ctx context.Context, in TokenizeCardInput) (*CardTokenResult, error)

	// Payments
	CreatePayment(ctx context.Context, in CreatePaymentInput) (*Payment, error)
	GetPayment(ctx context.Context, paymentID string) (*Payment, error)
	GetPixQrCode(ctx context.Context, paymentID string) (*PixQrCode, error)
	RefundPayment(ctx context.Context, paymentID string) error

	// Subscriptions
	CreateSubscription(ctx context.Context, in CreateSubscriptionInput) (*Subscription, error)
	CancelSubscription(ctx context.Context, subscriptionID string) error

	// Webhooks
	ParseWebhook(payload []byte, token string) (*WebhookEvent, error)
}

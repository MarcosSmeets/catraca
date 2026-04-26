package organization

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

var ErrSubscriptionNotConfigured = errors.New("organization subscription is not configured")

// CreateSubscriptionUseCase activates the recurring billing for an organization
// using a card token previously stored for the operator user.
type CreateSubscriptionUseCase struct {
	orgRepo  repository.OrganizationRepository
	userRepo repository.UserRepository
	pmRepo   repository.UserPaymentMethodRepository
	gw       service.PaymentGateway

	cycle       string
	amountCents int64
	dueDays     int
}

type CreateSubscriptionConfig struct {
	Cycle       string // MONTHLY, YEARLY
	AmountCents int64
	DueDays     int // first charge date offset
}

func NewCreateSubscriptionUseCase(
	orgRepo repository.OrganizationRepository,
	userRepo repository.UserRepository,
	pmRepo repository.UserPaymentMethodRepository,
	gw service.PaymentGateway,
	cfg CreateSubscriptionConfig,
) *CreateSubscriptionUseCase {
	cycle := strings.ToUpper(strings.TrimSpace(cfg.Cycle))
	if cycle == "" {
		cycle = "MONTHLY"
	}
	due := cfg.DueDays
	if due <= 0 {
		due = 7
	}
	return &CreateSubscriptionUseCase{
		orgRepo:     orgRepo,
		userRepo:    userRepo,
		pmRepo:      pmRepo,
		gw:          gw,
		cycle:       cycle,
		amountCents: cfg.AmountCents,
		dueDays:     due,
	}
}

type CreateSubscriptionInput struct {
	OrganizationID uuid.UUID
	OperatorUserID uuid.UUID // user whose saved card funds the org subscription
	CustomerEmail  string
	BillingType    service.PaymentMethod
	RemoteIP       string
}

type CreateSubscriptionOutput struct {
	SubscriptionID string
	Status         string
	NextDueDate    time.Time
}

func (uc *CreateSubscriptionUseCase) Execute(ctx context.Context, in CreateSubscriptionInput) (*CreateSubscriptionOutput, error) {
	if !uc.gw.IsConfigured() || uc.amountCents <= 0 {
		return nil, ErrSubscriptionNotConfigured
	}
	org, err := uc.orgRepo.GetByID(ctx, in.OrganizationID)
	if err != nil {
		return nil, err
	}
	user, err := uc.userRepo.GetByID(ctx, in.OperatorUserID)
	if err != nil {
		return nil, fmt.Errorf("create subscription: get operator: %w", err)
	}

	customerID := strings.TrimSpace(org.GatewayCustomerID)
	if customerID == "" {
		customerID, err = uc.gw.EnsureCustomer(ctx, service.CustomerInput{
			Name:    org.Name,
			Email:   firstNonEmpty(in.CustomerEmail, user.Email),
			CpfCnpj: "", // organizations may not have CPF/CNPJ collected — Asaas allows empty for legal entities once configured
		})
		if err != nil {
			return nil, fmt.Errorf("create subscription: ensure customer: %w", err)
		}
	}

	billing := in.BillingType
	if billing == "" {
		billing = service.PaymentMethodCreditCard
	}

	subInput := service.CreateSubscriptionInput{
		CustomerID:        customerID,
		BillingType:       billing,
		AmountCents:       uc.amountCents,
		Cycle:             uc.cycle,
		NextDueDate:       time.Now().AddDate(0, 0, uc.dueDays),
		Description:       fmt.Sprintf("Plano %s — %s", org.Name, uc.cycle),
		ExternalReference: org.ID.String(),
		RemoteIP:          in.RemoteIP,
	}

	if billing == service.PaymentMethodCreditCard {
		// Pull the operator's primary card token to fund the subscription.
		methods, err := uc.pmRepo.List(ctx, in.OperatorUserID)
		if err != nil {
			return nil, fmt.Errorf("create subscription: list cards: %w", err)
		}
		var token string
		for _, m := range methods {
			if m.AsaasCreditCardToken != "" {
				token = m.AsaasCreditCardToken
				if m.IsPrimary {
					break
				}
			}
		}
		if token == "" {
			return nil, fmt.Errorf("create subscription: operator has no saved card")
		}
		subInput.CreditCardToken = token
	}

	sub, err := uc.gw.CreateSubscription(ctx, subInput)
	if err != nil {
		return nil, fmt.Errorf("create subscription: gateway: %w", err)
	}

	periodEnd := sub.NextDueDate
	if err := uc.orgRepo.UpdateSubscription(ctx, org.ID, customerID, sub.ID, statusOrActive(sub.Status), &periodEnd); err != nil {
		return nil, fmt.Errorf("create subscription: persist: %w", err)
	}

	return &CreateSubscriptionOutput{
		SubscriptionID: sub.ID,
		Status:         statusOrActive(sub.Status),
		NextDueDate:    sub.NextDueDate,
	}, nil
}

func statusOrActive(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	if s == "" {
		return entity.SubscriptionActive
	}
	return s
}

func firstNonEmpty(values ...string) string {
	for _, v := range values {
		if t := strings.TrimSpace(v); t != "" {
			return t
		}
	}
	return ""
}

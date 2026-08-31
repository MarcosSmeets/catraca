package organization

import (
	"context"
	"errors"
	"strconv"
	"strings"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

// How many suffixed slugs to try before giving up. Two organizations picking the
// same name is ordinary; five collisions in a row is someone scripting.
const slugAttempts = 5

var (
	ErrEmailAlreadyExists          = errors.New("email already registered")
	ErrCPFAlreadyExists            = errors.New("CPF already registered")
	ErrOwnerAlreadyHasOrganization = errors.New("account already belongs to an organization")
	ErrOrganizationNameRequired    = errors.New("organization name is required")
	ErrSlugUnavailable             = errors.New("organization slug is unavailable")
	ErrOwnerRequired               = errors.New("owner account details are required")
)

// PayoutIdentityInput is the optional "who gets paid" block of the signup form.
// Leaving it out is a supported answer: the organization can publish free events
// and fill this in before it sells a ticket.
type PayoutIdentityInput struct {
	LegalName    string
	DocumentType string
	Document     string
}

type SignupInput struct {
	// ExistingUserID promotes a marketplace account instead of creating one.
	// When set, the Owner* fields are ignored.
	ExistingUserID  *uuid.UUID
	ExistingSession *uuid.UUID

	OwnerName     string
	OwnerEmail    string
	OwnerPassword string
	OwnerDocument string
	OwnerPhone    string

	OrgName     string
	OrgSlug     string
	CountryCode string
	Timezone    string
	Currency    string

	Payout *PayoutIdentityInput

	DeviceLabel string
	IP          string
}

type SignupOutput struct {
	User              *entity.User
	Organization      *entity.Organization
	Payout            *entity.OrganizationPayoutProfile
	TokenPair         *service.TokenPair
	SessionID         uuid.UUID
	RevokedSessionIDs []uuid.UUID
	CreatedUser       bool
}

// SignupUseCase turns a filled-in form into a tenant that can start working: an
// organization, an owner who can reach the panel, and a payout profile that
// records whether the money side is ready.
type SignupUseCase struct {
	signupRepo   repository.OrganizationSignupRepository
	userRepo     repository.UserRepository
	tokenService service.TokenService
	sessionRepo  repository.UserSessionRepository
	markets      *service.MarketCapabilitiesService
	cpfPepper    string
	payoutPepper string
}

func NewSignupUseCase(
	signupRepo repository.OrganizationSignupRepository,
	userRepo repository.UserRepository,
	tokenService service.TokenService,
	sessionRepo repository.UserSessionRepository,
	markets *service.MarketCapabilitiesService,
	cpfPepper string,
	payoutPepper string,
) *SignupUseCase {
	return &SignupUseCase{
		signupRepo:   signupRepo,
		userRepo:     userRepo,
		tokenService: tokenService,
		sessionRepo:  sessionRepo,
		markets:      markets,
		cpfPepper:    cpfPepper,
		payoutPepper: payoutPepper,
	}
}

func (uc *SignupUseCase) Execute(ctx context.Context, in SignupInput) (*SignupOutput, error) {
	orgName := strings.TrimSpace(in.OrgName)
	if orgName == "" {
		return nil, ErrOrganizationNameRequired
	}

	config, countryCode, err := uc.resolveMarket(ctx, in.CountryCode)
	if err != nil {
		return nil, err
	}
	timezone := firstNonEmpty(strings.TrimSpace(in.Timezone), firstTimeZone(config.TimeZones))
	currency := strings.ToUpper(firstNonEmpty(strings.TrimSpace(in.Currency), config.DefaultCurrency))

	owner, createdUser, err := uc.resolveOwner(ctx, in, countryCode)
	if err != nil {
		return nil, err
	}

	baseSlug := entity.SlugFromName(firstNonEmpty(strings.TrimSpace(in.OrgSlug), orgName))
	if baseSlug == "" {
		return nil, ErrOrganizationNameRequired
	}

	org, payout, err := uc.persist(ctx, persistArgs{
		name: orgName, baseSlug: baseSlug, countryCode: countryCode,
		timezone: timezone, currency: currency,
		owner: owner, createdUser: createdUser, payoutIn: in.Payout,
		payoutDocs: config.Documents.Payout,
	})
	if err != nil {
		return nil, err
	}

	owner.OrganizationID = &org.ID
	owner.Role = entity.UserRoleAdmin

	pair, sessionID, revoked, err := uc.issueTokens(ctx, owner, in, createdUser)
	if err != nil {
		return nil, err
	}

	return &SignupOutput{
		User: owner, Organization: org, Payout: payout,
		TokenPair: pair, SessionID: sessionID, RevokedSessionIDs: revoked,
		CreatedUser: createdUser,
	}, nil
}

// resolveMarket refuses countries the platform has not opened. Publishing a
// catalog is the weakest thing a new organization does, so it is the right gate:
// asking for payout capability here would reject Brazil, where payouts are still
// switched off in the seeded market configuration.
func (uc *SignupUseCase) resolveMarket(ctx context.Context, countryCode string) (entity.MarketConfig, string, error) {
	countryCode = strings.ToUpper(strings.TrimSpace(countryCode))
	if countryCode == "" {
		countryCode = "BR"
	}
	if uc.markets == nil {
		return entity.MarketConfig{DefaultCurrency: "BRL", TimeZones: []string{"America/Sao_Paulo"}}, countryCode, nil
	}
	market, err := uc.markets.Authorize(ctx, countryCode, service.MarketActionPublish)
	if err != nil {
		return entity.MarketConfig{}, "", err
	}
	return market.ActiveRevision.Config, countryCode, nil
}

func (uc *SignupUseCase) resolveOwner(ctx context.Context, in SignupInput, countryCode string) (*entity.User, bool, error) {
	if in.ExistingUserID != nil {
		u, err := uc.userRepo.GetByID(ctx, *in.ExistingUserID)
		if err != nil {
			return nil, false, err
		}
		if u.OrganizationID != nil {
			return nil, false, ErrOwnerAlreadyHasOrganization
		}
		return u, false, nil
	}

	if strings.TrimSpace(in.OwnerEmail) == "" || in.OwnerPassword == "" {
		return nil, false, ErrOwnerRequired
	}
	if existing, _ := uc.userRepo.GetByEmail(ctx, in.OwnerEmail); existing != nil {
		return nil, false, ErrEmailAlreadyExists
	}
	if countryCode == "BR" {
		hash := entity.HashCPF(entity.NormalizeCPF(in.OwnerDocument), uc.cpfPepper)
		taken, err := uc.userRepo.ExistsByCPFHash(ctx, hash)
		if err != nil {
			return nil, false, err
		}
		if taken {
			return nil, false, ErrCPFAlreadyExists
		}
	}
	pwHash, err := bcrypt.GenerateFromPassword([]byte(in.OwnerPassword), 12)
	if err != nil {
		return nil, false, err
	}
	u, err := entity.NewUserForCountry(in.OwnerName, in.OwnerEmail, string(pwHash),
		countryCode, in.OwnerDocument, in.OwnerPhone, uc.cpfPepper)
	if err != nil {
		return nil, false, err
	}
	return u, true, nil
}

type persistArgs struct {
	name, baseSlug, countryCode, timezone, currency string
	owner                                           *entity.User
	createdUser                                     bool
	payoutIn                                        *PayoutIdentityInput
	payoutDocs                                      []string
}

// persist retries on slug collisions. The existence probe is advisory — the
// partial unique index is the arbiter — so a lost race moves to the next suffix
// instead of surfacing as a 500.
func (uc *SignupUseCase) persist(ctx context.Context, a persistArgs) (*entity.Organization, *entity.OrganizationPayoutProfile, error) {
	for attempt := 0; attempt < slugAttempts; attempt++ {
		slug := suffixedSlug(a.baseSlug, attempt)
		taken, err := uc.signupRepo.SlugExists(ctx, slug)
		if err != nil {
			return nil, nil, err
		}
		if taken {
			continue
		}

		org, err := entity.NewOrganization(a.name, slug)
		if err != nil {
			return nil, nil, err
		}
		org.CountryCode = a.countryCode
		org.Timezone = a.timezone
		org.DefaultCurrency = a.currency
		if err := org.Validate(); err != nil {
			return nil, nil, err
		}

		payout := entity.NewPendingPayoutProfile(org.ID, a.countryCode, a.currency)
		if a.payoutIn != nil {
			if err := payout.SetIdentity(a.payoutIn.LegalName, a.payoutIn.DocumentType,
				a.payoutIn.Document, uc.payoutPepper, a.payoutDocs); err != nil {
				return nil, nil, err
			}
		}

		signup := repository.OrganizationSignup{
			Organization: org,
			OwnerRole:    entity.UserRoleAdmin,
			Payout:       payout,
		}
		if a.createdUser {
			signup.NewOwner = a.owner
		} else {
			id := a.owner.ID
			signup.PromoteUserID = &id
		}

		switch err := uc.signupRepo.Create(ctx, signup); {
		case err == nil:
			return org, payout, nil
		case errors.Is(err, repository.ErrSlugTaken):
			continue
		case errors.Is(err, repository.ErrDuplicateEmail):
			return nil, nil, ErrEmailAlreadyExists
		default:
			return nil, nil, err
		}
	}
	return nil, nil, ErrSlugUnavailable
}

// issueTokens mints a pair carrying the new role and organization. The caller's
// old token still says "user" with no tenant, and every admin endpoint reads
// exactly those claims.
func (uc *SignupUseCase) issueTokens(ctx context.Context, owner *entity.User, in SignupInput, createdUser bool) (*service.TokenPair, uuid.UUID, []uuid.UUID, error) {
	claims := service.ClaimsFromUser(owner)
	var (
		sessionID uuid.UUID
		revoked   []uuid.UUID
	)
	switch {
	case uc.sessionRepo == nil:
	case createdUser:
		session, revokedIDs, err := uc.sessionRepo.CreateAndRevokeOthers(ctx, owner.ID, in.DeviceLabel, in.IP)
		if err != nil {
			return nil, uuid.Nil, nil, err
		}
		sessionID, revoked = session.ID, revokedIDs
		claims.SessionID = &session.ID
	default:
		// Someone already signed in keeps their device session: opening a new one
		// here would revoke the very session that made this request.
		if in.ExistingSession != nil {
			sessionID = *in.ExistingSession
			claims.SessionID = in.ExistingSession
		}
	}

	pair, err := uc.tokenService.GenerateTokenPair(claims)
	if err != nil {
		return nil, uuid.Nil, nil, err
	}
	return pair, sessionID, revoked, nil
}

func suffixedSlug(base string, attempt int) string {
	if attempt == 0 {
		return base
	}
	suffix := "-" + strconv.Itoa(attempt+1)
	if len(base)+len(suffix) > 100 {
		base = strings.Trim(base[:100-len(suffix)], "-")
	}
	return base + suffix
}

func firstTimeZone(values []string) string {
	if len(values) == 0 {
		return ""
	}
	return values[0]
}

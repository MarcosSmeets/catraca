package user

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

var (
	ErrEmailAlreadyExists = errors.New("email already registered")
	ErrCPFAlreadyExists   = errors.New("CPF already registered")
	ErrInvalidCredentials = errors.New("invalid credentials")
)

type RegisterInput struct {
	Name        string
	Email       string
	Password    string
	CPF         string
	CountryCode string
	Phone       string
	DeviceLabel string
	IP          string
}

type RegisterOutput struct {
	User              *entity.User
	TokenPair         *service.TokenPair
	SessionID         uuid.UUID
	RevokedSessionIDs []uuid.UUID
}

type RegisterUseCase struct {
	userRepo     repository.UserRepository
	tokenService service.TokenService
	sessionRepo  repository.UserSessionRepository
	cpfPepper    string
}

func NewRegisterUseCase(
	userRepo repository.UserRepository,
	tokenService service.TokenService,
	sessionRepo repository.UserSessionRepository,
	cpfPepper string,
) *RegisterUseCase {
	return &RegisterUseCase{
		userRepo:     userRepo,
		tokenService: tokenService,
		sessionRepo:  sessionRepo,
		cpfPepper:    cpfPepper,
	}
}

func (uc *RegisterUseCase) Execute(ctx context.Context, input RegisterInput) (*RegisterOutput, error) {
	existing, _ := uc.userRepo.GetByEmail(ctx, input.Email)
	if existing != nil {
		return nil, ErrEmailAlreadyExists
	}

	countryCode := strings.ToUpper(strings.TrimSpace(input.CountryCode))
	if countryCode == "" {
		countryCode = "BR"
	}
	if countryCode == "BR" {
		cpfHash := entity.HashCPF(entity.NormalizeCPF(input.CPF), uc.cpfPepper)
		cpfTaken, err := uc.userRepo.ExistsByCPFHash(ctx, cpfHash)
		if err != nil {
			return nil, err
		}
		if cpfTaken {
			return nil, ErrCPFAlreadyExists
		}
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), 12)
	if err != nil {
		return nil, err
	}

	u, err := entity.NewUserForCountry(input.Name, input.Email, string(hash), countryCode, input.CPF, input.Phone, uc.cpfPepper)
	if err != nil {
		return nil, err
	}

	if err := uc.userRepo.Create(ctx, u); err != nil {
		return nil, err
	}

	claims := tokenClaimsFromUser(u)
	var (
		sessionID         uuid.UUID
		revokedSessionIDs []uuid.UUID
	)
	if uc.sessionRepo != nil {
		session, revoked, err := uc.sessionRepo.CreateAndRevokeOthers(ctx, u.ID, input.DeviceLabel, input.IP)
		if err != nil {
			return nil, err
		}
		sessionID = session.ID
		revokedSessionIDs = revoked
		claims.SessionID = &session.ID
	}

	pair, err := uc.tokenService.GenerateTokenPair(claims)
	if err != nil {
		return nil, err
	}

	return &RegisterOutput{
		User:              u,
		TokenPair:         pair,
		SessionID:         sessionID,
		RevokedSessionIDs: revokedSessionIDs,
	}, nil
}

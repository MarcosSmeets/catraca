package user

import (
	"context"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type LoginInput struct {
	Email       string
	Password    string
	DeviceLabel string
	IP          string
}

type LoginOutput struct {
	User              *entity.User
	TokenPair         *service.TokenPair
	SessionID         uuid.UUID
	RevokedSessionIDs []uuid.UUID
}

type LoginUseCase struct {
	userRepo     repository.UserRepository
	tokenService service.TokenService
	sessionRepo  repository.UserSessionRepository
}

func NewLoginUseCase(
	userRepo repository.UserRepository,
	tokenService service.TokenService,
	sessionRepo repository.UserSessionRepository,
) *LoginUseCase {
	return &LoginUseCase{
		userRepo:     userRepo,
		tokenService: tokenService,
		sessionRepo:  sessionRepo,
	}
}

func (uc *LoginUseCase) Execute(ctx context.Context, input LoginInput) (*LoginOutput, error) {
	u, err := uc.userRepo.GetByEmail(ctx, input.Email)
	if err != nil {
		return nil, ErrInvalidCredentials
	}

	if err := bcrypt.CompareHashAndPassword([]byte(u.PasswordHash), []byte(input.Password)); err != nil {
		return nil, ErrInvalidCredentials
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

	return &LoginOutput{
		User:              u,
		TokenPair:         pair,
		SessionID:         sessionID,
		RevokedSessionIDs: revokedSessionIDs,
	}, nil
}

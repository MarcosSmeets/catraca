package user

import (
	"context"
	"errors"

	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type RefreshOutput struct {
	TokenPair *service.TokenPair
}

type RefreshUseCase struct {
	userRepo     repository.UserRepository
	tokenService service.TokenService
	sessionRepo  repository.UserSessionRepository
}

func NewRefreshUseCase(
	userRepo repository.UserRepository,
	tokenService service.TokenService,
	sessionRepo repository.UserSessionRepository,
) *RefreshUseCase {
	return &RefreshUseCase{
		userRepo:     userRepo,
		tokenService: tokenService,
		sessionRepo:  sessionRepo,
	}
}

func (uc *RefreshUseCase) Execute(ctx context.Context, refreshToken string) (*RefreshOutput, error) {
	claims, err := uc.tokenService.ValidateRefreshToken(refreshToken)
	if err != nil {
		return nil, ErrInvalidCredentials
	}

	// Single-device policy: if the token carries a sid (issued post-feature),
	// require an active session row in the DB. Tokens without sid are legacy —
	// reject so users re-login under the new model.
	if uc.sessionRepo != nil {
		if claims.SessionID == nil {
			return nil, ErrInvalidCredentials
		}
		session, err := uc.sessionRepo.GetActive(ctx, *claims.SessionID)
		if err != nil {
			if errors.Is(err, repository.ErrNotFound) {
				return nil, ErrInvalidCredentials
			}
			return nil, err
		}
		_ = uc.sessionRepo.TouchLastSeen(ctx, session.ID)
	}

	u, err := uc.userRepo.GetByID(ctx, claims.UserID)
	if err != nil {
		return nil, ErrInvalidCredentials
	}

	newClaims := tokenClaimsFromUser(u)
	if claims.SessionID != nil {
		sid := *claims.SessionID
		newClaims.SessionID = &sid
	}
	pair, err := uc.tokenService.GenerateTokenPair(newClaims)
	if err != nil {
		return nil, err
	}

	return &RefreshOutput{
		TokenPair: pair,
	}, nil
}

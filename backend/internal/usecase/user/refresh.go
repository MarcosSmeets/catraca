package user

import (
	"context"
	"errors"

	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type RefreshInput struct {
	RefreshToken string
	DeviceLabel  string
	IP           string
}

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

// Execute keeps the legacy single-arg signature for callers/tests that don't
// carry device context. The new path is ExecuteWith.
func (uc *RefreshUseCase) Execute(ctx context.Context, refreshToken string) (*RefreshOutput, error) {
	return uc.ExecuteWith(ctx, RefreshInput{RefreshToken: refreshToken})
}

func (uc *RefreshUseCase) ExecuteWith(ctx context.Context, in RefreshInput) (*RefreshOutput, error) {
	claims, err := uc.tokenService.ValidateRefreshToken(in.RefreshToken)
	if err != nil {
		return nil, ErrInvalidCredentials
	}

	u, err := uc.userRepo.GetByID(ctx, claims.UserID)
	if err != nil {
		return nil, ErrInvalidCredentials
	}

	newClaims := tokenClaimsFromUser(u)

	if uc.sessionRepo != nil {
		if claims.SessionID == nil {
			// Legacy refresh token issued before the single-device policy shipped.
			// Silently upgrade: open a new session for this user and re-issue tokens
			// with sid. Users keep their state without being kicked to /login.
			// The 7-day refresh TTL caps how long this upgrade path stays exploitable.
			session, _, err := uc.sessionRepo.CreateAndRevokeOthers(ctx, u.ID, in.DeviceLabel, in.IP)
			if err != nil {
				return nil, err
			}
			newClaims.SessionID = &session.ID
		} else {
			session, err := uc.sessionRepo.GetActive(ctx, *claims.SessionID)
			if err != nil {
				if errors.Is(err, repository.ErrNotFound) {
					return nil, ErrInvalidCredentials
				}
				return nil, err
			}
			_ = uc.sessionRepo.TouchLastSeen(ctx, session.ID)
			sid := session.ID
			newClaims.SessionID = &sid
		}
	}

	pair, err := uc.tokenService.GenerateTokenPair(newClaims)
	if err != nil {
		return nil, err
	}

	return &RefreshOutput{
		TokenPair: pair,
	}, nil
}

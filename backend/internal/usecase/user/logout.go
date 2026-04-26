package user

import (
	"context"

	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type LogoutUseCase struct {
	tokenService service.TokenService
	sessionRepo  repository.UserSessionRepository
}

func NewLogoutUseCase(tokenService service.TokenService, sessionRepo repository.UserSessionRepository) *LogoutUseCase {
	return &LogoutUseCase{tokenService: tokenService, sessionRepo: sessionRepo}
}

// Execute revokes the session bound to the supplied refresh token. It silently
// succeeds for tokens without a sid (legacy) or already-revoked sessions —
// logout is a best-effort hint, not a security boundary.
func (uc *LogoutUseCase) Execute(ctx context.Context, refreshToken string) error {
	if refreshToken == "" || uc.sessionRepo == nil {
		return nil
	}
	claims, err := uc.tokenService.ValidateRefreshToken(refreshToken)
	if err != nil {
		return nil
	}
	if claims.SessionID == nil {
		return nil
	}
	return uc.sessionRepo.Revoke(ctx, *claims.SessionID)
}

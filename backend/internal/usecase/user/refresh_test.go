package user_test

import (
	"context"
	"testing"

	jwtinfra "github.com/marcos-smeets/catraca/backend/internal/infra/jwt"
	"github.com/marcos-smeets/catraca/backend/internal/usecase/user"
	"github.com/marcos-smeets/catraca/backend/test/mock"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestRefresh_Success(t *testing.T) {
	repo := mock.NewUserRepository()
	tokenSvc := jwtinfra.NewTokenService("access-secret", "refresh-secret")
	sessionRepo := mock.NewUserSessionRepository()
	registerUC := user.NewRegisterUseCase(repo, tokenSvc, sessionRepo, testPepper)
	refreshUC := user.NewRefreshUseCase(repo, tokenSvc, sessionRepo)

	regOutput, err := registerUC.Execute(context.Background(), user.RegisterInput{
		Name:     "Rafael Souza",
		Email:    "rafael@exemplo.com.br",
		Password: "senhaforte123",
		CPF:      validCPF,
	})
	require.NoError(t, err)

	output, err := refreshUC.Execute(context.Background(), regOutput.TokenPair.RefreshToken)
	require.NoError(t, err)
	assert.NotEmpty(t, output.TokenPair.AccessToken)
	assert.NotEmpty(t, output.TokenPair.RefreshToken)
}

func TestRefresh_InvalidToken(t *testing.T) {
	repo := mock.NewUserRepository()
	tokenSvc := jwtinfra.NewTokenService("access-secret", "refresh-secret")
	refreshUC := user.NewRefreshUseCase(repo, tokenSvc, mock.NewUserSessionRepository())

	_, err := refreshUC.Execute(context.Background(), "invalid-token")
	assert.ErrorIs(t, err, user.ErrInvalidCredentials)
}

// TestRefresh_RevokedByNewLogin ensures the single-device policy: after a fresh
// login, the previous session's refresh token is rejected.
func TestRefresh_RevokedByNewLogin(t *testing.T) {
	repo := mock.NewUserRepository()
	tokenSvc := jwtinfra.NewTokenService("access-secret", "refresh-secret")
	sessionRepo := mock.NewUserSessionRepository()
	registerUC := user.NewRegisterUseCase(repo, tokenSvc, sessionRepo, testPepper)
	loginUC := user.NewLoginUseCase(repo, tokenSvc, sessionRepo)
	refreshUC := user.NewRefreshUseCase(repo, tokenSvc, sessionRepo)

	first, err := registerUC.Execute(context.Background(), user.RegisterInput{
		Name:     "Rafael Souza",
		Email:    "rafael@exemplo.com.br",
		Password: "senhaforte123",
		CPF:      validCPF,
	})
	require.NoError(t, err)

	// New device logs in — first session is revoked.
	second, err := loginUC.Execute(context.Background(), user.LoginInput{
		Email:       "rafael@exemplo.com.br",
		Password:    "senhaforte123",
		DeviceLabel: "iPhone",
		IP:          "10.0.0.2",
	})
	require.NoError(t, err)
	require.Len(t, second.RevokedSessionIDs, 1)

	// First device's refresh must now fail.
	_, err = refreshUC.Execute(context.Background(), first.TokenPair.RefreshToken)
	assert.ErrorIs(t, err, user.ErrInvalidCredentials)

	// Second device's refresh still works.
	_, err = refreshUC.Execute(context.Background(), second.TokenPair.RefreshToken)
	assert.NoError(t, err)
}

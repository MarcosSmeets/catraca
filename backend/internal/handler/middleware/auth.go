package middleware

import (
	"context"
	"net/http"
	"strings"

	"github.com/marcos-smeets/catraca/backend/internal/domain/errcode"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

type contextKey string

const UserClaimsKey contextKey = "user_claims"

func Auth(tokenService service.TokenService) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			token := extractBearerToken(r)
			if token == "" {
				// EventSource cannot set the Authorization header, so SSE clients
				// fall back to ?access_token=... on the URL.
				token = r.URL.Query().Get("access_token")
			}
			if token == "" {
				writeAuthError(w, http.StatusUnauthorized, errcode.CodeMissingAuthentication, "missing authorization header")
				return
			}

			claims, err := tokenService.ValidateAccessToken(token)
			if err != nil {
				writeAuthError(w, http.StatusUnauthorized, errcode.CodeInvalidOrExpiredToken, "invalid or expired token")
				return
			}

			ctx := context.WithValue(r.Context(), UserClaimsKey, claims)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func extractBearerToken(r *http.Request) string {
	authHeader := r.Header.Get("Authorization")
	if authHeader == "" {
		return ""
	}
	parts := strings.SplitN(authHeader, " ", 2)
	if len(parts) != 2 || !strings.EqualFold(parts[0], "bearer") {
		return ""
	}
	return parts[1]
}

func GetUserClaims(ctx context.Context) *service.TokenClaims {
	claims, ok := ctx.Value(UserClaimsKey).(*service.TokenClaims)
	if !ok {
		return nil
	}
	return claims
}

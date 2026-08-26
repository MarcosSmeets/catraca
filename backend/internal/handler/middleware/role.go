package middleware

import (
	"net/http"

	"github.com/marcos-smeets/catraca/backend/internal/domain/errcode"
)

// RequireRole returns a middleware that checks the user's role from context.
// Accepts a list of allowed roles; returns 403 if the user's role is not in the list.
func RequireRole(roles ...string) func(http.Handler) http.Handler {
	allowed := make(map[string]bool, len(roles))
	for _, r := range roles {
		allowed[r] = true
	}
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			claims := GetUserClaims(r.Context())
			if claims == nil {
				writeAuthError(w, http.StatusUnauthorized, errcode.CodeMissingAuthentication, "missing authentication")
				return
			}
			if !allowed[claims.Role] {
				writeAuthError(w, http.StatusForbidden, errcode.CodeInsufficientPermissions, "insufficient permissions")
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

package middleware

import (
	"encoding/json"
	"net/http"

	"github.com/marcos-smeets/catraca/backend/internal/domain/errcode"
)

// writeAuthError answers with the same error envelope the HTTP handlers use, so
// clients resolve one shape everywhere. It replaces http.Error, which labelled
// these JSON bodies as text/plain.
func writeAuthError(w http.ResponseWriter, status int, code errcode.Code, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]string{
		"error":   message,
		"code":    string(code),
		"message": message,
	})
}

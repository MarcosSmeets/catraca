package http

import (
	"encoding/json"
	"net/http"

	"github.com/marcos-smeets/catraca/backend/internal/domain/errcode"
)

func writeJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

// errorBody is the error envelope. `error` keeps the English message for logs
// and unlocalized clients; `code` is the stable identifier localized clients
// translate. Rewording a message must never change its code.
type errorBody struct {
	Error string       `json:"error"`
	Code  errcode.Code `json:"code"`
}

// writeError answers with a message and the stable code registered for it.
// Messages with no registered code fall back to the generic code for the
// status, which clients render as a single localized sentence.
func writeError(w http.ResponseWriter, status int, errMsg string) {
	writeJSON(w, status, errorBody{Error: errMsg, Code: errcode.For(errMsg, status)})
}

// writeErrorFrom answers from an error value, preferring a code the error
// carries over one looked up by message.
func writeErrorFrom(w http.ResponseWriter, status int, err error) {
	msg := err.Error()
	writeJSON(w, status, errorBody{Error: msg, Code: errcode.Of(err, errcode.For(msg, status))})
}

func decodeJSON(r *http.Request, v interface{}) error {
	defer r.Body.Close()
	return json.NewDecoder(r.Body).Decode(v)
}

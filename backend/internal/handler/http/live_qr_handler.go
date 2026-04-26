package http

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	ticketuc "github.com/marcos-smeets/catraca/backend/internal/usecase/ticket"
)

// LiveQRHandler streams rotating signed payloads for a ticket QR code.
// The buyer's device keeps an SSE connection open while showing the ticket;
// the backend pushes a fresh payload every LiveQRTTL - 5s so the displayed
// QR is always within its validity window.
type LiveQRHandler struct {
	uc *ticketuc.IssueLiveQRUseCase
}

func NewLiveQRHandler(uc *ticketuc.IssueLiveQRUseCase) *LiveQRHandler {
	return &LiveQRHandler{uc: uc}
}

func (h *LiveQRHandler) Stream(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	idStr := chi.URLParam(r, "id")
	ticketID, err := uuid.Parse(idStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid ticket id")
		return
	}

	flusher, ok := w.(http.Flusher)
	if !ok {
		writeError(w, http.StatusInternalServerError, "streaming not supported")
		return
	}

	// First payload is fetched eagerly so we can surface ownership/state errors
	// before upgrading to SSE — clients can fall back to the legacy QR if this 4xxs.
	first, err := h.uc.Execute(r.Context(), ticketID, claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) || errors.Is(err, ticketuc.ErrTicketNotOwned) {
			writeError(w, http.StatusNotFound, "ticket not found")
			return
		}
		writeError(w, http.StatusServiceUnavailable, err.Error())
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no")

	writePayload(w, first)
	flusher.Flush()

	// Refresh slightly before TTL so the client is never holding an expired QR.
	interval := ticketuc.LiveQRTTL - 5*time.Second
	if interval <= 0 {
		interval = ticketuc.LiveQRTTL / 2
	}
	ticker := time.NewTicker(interval)
	defer ticker.Stop()

	for {
		select {
		case <-r.Context().Done():
			return
		case <-ticker.C:
			next, err := h.uc.Execute(r.Context(), ticketID, claims.UserID)
			if err != nil {
				return
			}
			writePayload(w, next)
			flusher.Flush()
		}
	}
}

func writePayload(w http.ResponseWriter, q *ticketuc.LiveQR) {
	body, _ := json.Marshal(map[string]any{
		"type":      "qr",
		"payload":   q.Payload,
		"expiresAt": q.ExpiresAt.UTC().Format(time.RFC3339),
		"ttlSecs":   int(time.Until(q.ExpiresAt).Seconds()),
	})
	fmt.Fprintf(w, "data: %s\n\n", body)
}

package http

import (
	"io"
	"net/http"

	"github.com/rs/zerolog/log"

	postgresinfra "github.com/marcos-smeets/catraca/backend/internal/infra/postgres"
)

// AsaasWebhookHandler stores raw Asaas webhook bodies for asynchronous processing.
type AsaasWebhookHandler struct {
	inbox *postgresinfra.PaymentWebhookInboxRepository
}

func NewAsaasWebhookHandler(inbox *postgresinfra.PaymentWebhookInboxRepository) *AsaasWebhookHandler {
	return &AsaasWebhookHandler{inbox: inbox}
}

// Handle persists the request body and the asaas-access-token header, then returns 200.
// Validation runs in the inbox worker so we don't keep Asaas waiting on domain side-effects.
func (h *AsaasWebhookHandler) Handle(w http.ResponseWriter, r *http.Request) {
	const maxBodyBytes = 65536
	r.Body = http.MaxBytesReader(w, r.Body, maxBodyBytes)

	payload, err := io.ReadAll(r.Body)
	if err != nil {
		writeError(w, http.StatusBadRequest, "failed to read request body")
		return
	}
	token := r.Header.Get("asaas-access-token")

	id, err := h.inbox.InsertPending(r.Context(), payload, token, "asaas")
	if err != nil {
		log.Error().Err(err).Msg("asaas webhook inbox insert failed")
		writeError(w, http.StatusInternalServerError, "failed to store webhook")
		return
	}

	log.Debug().Stringer("inbox_id", id).Msg("asaas webhook stored")
	w.WriteHeader(http.StatusOK)
}

package http

import (
	"encoding/json"
	"errors"
	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	"net/http"
	"strings"
	"time"
)

type OrganizerLeadHandler struct {
	repo repository.OrganizerLeadRepository
}

func NewOrganizerLeadHandler(r repository.OrganizerLeadRepository) *OrganizerLeadHandler {
	return &OrganizerLeadHandler{r}
}

type organizerLeadRequest struct {
	Name         string `json:"name"`
	Email        string `json:"email"`
	Organization string `json:"organization"`
	Phone        string `json:"phone"`
	Description  string `json:"description"`
}
type organizerLeadPatch struct {
	Status *string `json:"status"`
	Notes  *string `json:"notes"`
}
type organizerLeadDTO struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Email        string `json:"email"`
	Organization string `json:"organization"`
	Phone        string `json:"phone"`
	Description  string `json:"description"`
	Status       string `json:"status"`
	Notes        string `json:"notes"`
	CreatedAt    string `json:"createdAt"`
	UpdatedAt    string `json:"updatedAt"`
}

func leadDTO(l *entity.OrganizerLead) organizerLeadDTO {
	return organizerLeadDTO{l.ID.String(), l.Name, l.Email, l.Organization, l.Phone, l.Description, l.Status, l.Notes, l.CreatedAt.UTC().Format(time.RFC3339), l.UpdatedAt.UTC().Format(time.RFC3339)}
}
func (h *OrganizerLeadHandler) Create(w http.ResponseWriter, r *http.Request) {
	var b organizerLeadRequest
	if err := json.NewDecoder(r.Body).Decode(&b); err != nil {
		writeError(w, 400, "invalid JSON body")
		return
	}
	l, err := entity.NewOrganizerLead(b.Name, b.Email, b.Organization, b.Phone, b.Description)
	if err != nil {
		writeError(w, 400, err.Error())
		return
	}
	if err = h.repo.Create(r.Context(), l); err != nil {
		writeError(w, 500, "failed to create organizer lead")
		return
	}
	writeJSON(w, 201, map[string]string{"id": l.ID.String(), "status": l.Status, "createdAt": l.CreatedAt.UTC().Format(time.RFC3339)})
}
func requireLeadAdmin(w http.ResponseWriter, r *http.Request) bool {
	c := authmw.GetUserClaims(r.Context())
	if c == nil || c.Role != string(entity.UserRolePlatformAdmin) {
		writeError(w, 403, "insufficient permissions")
		return false
	}
	return true
}
func (h *OrganizerLeadHandler) List(w http.ResponseWriter, r *http.Request) {
	if !requireLeadAdmin(w, r) {
		return
	}
	limit, page := parsePagination(r, 50, 100)
	status := strings.TrimSpace(r.URL.Query().Get("status"))
	if status != "" && !entity.ValidOrganizerLeadStatus(status) {
		writeError(w, 400, "invalid status")
		return
	}
	items, total, err := h.repo.List(r.Context(), status, strings.TrimSpace(r.URL.Query().Get("q")), limit, (page-1)*limit)
	if err != nil {
		writeError(w, 500, "failed to list organizer leads")
		return
	}
	out := make([]organizerLeadDTO, 0, len(items))
	for _, l := range items {
		out = append(out, leadDTO(l))
	}
	writeJSON(w, 200, map[string]any{"items": out, "total": total, "page": page, "pageSize": limit})
}
func (h *OrganizerLeadHandler) Patch(w http.ResponseWriter, r *http.Request) {
	if !requireLeadAdmin(w, r) {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, 400, "invalid lead id")
		return
	}
	var b organizerLeadPatch
	if err = json.NewDecoder(r.Body).Decode(&b); err != nil {
		writeError(w, 400, "invalid JSON body")
		return
	}
	if b.Status == nil && b.Notes == nil {
		writeError(w, 400, "status or notes is required")
		return
	}
	l, err := h.repo.GetByID(r.Context(), id)
	if errors.Is(err, repository.ErrNotFound) {
		writeError(w, 404, "organizer lead not found")
		return
	}
	if err != nil {
		writeError(w, 500, "failed to load organizer lead")
		return
	}
	if b.Status != nil {
		v := strings.TrimSpace(*b.Status)
		if !entity.ValidOrganizerLeadStatus(v) {
			writeError(w, 400, "invalid status")
			return
		}
		l.Status = v
	}
	if b.Notes != nil {
		l.Notes = strings.TrimSpace(*b.Notes)
		if len(l.Notes) > 8000 {
			writeError(w, 400, "notes exceed the allowed length")
			return
		}
	}
	if err = h.repo.Update(r.Context(), l); err != nil {
		writeError(w, 500, "failed to update organizer lead")
		return
	}
	l, err = h.repo.GetByID(r.Context(), id)
	if err != nil {
		writeError(w, 500, "failed to reload organizer lead")
		return
	}
	writeJSON(w, 200, leadDTO(l))
}

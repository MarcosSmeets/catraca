package http

import (
	"bytes"
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

type fakeLeadRepo struct{ leads []*entity.OrganizerLead }

func (f *fakeLeadRepo) Create(_ context.Context, l *entity.OrganizerLead) error {
	f.leads = append(f.leads, l)
	return nil
}
func (f *fakeLeadRepo) GetByID(_ context.Context, id uuid.UUID) (*entity.OrganizerLead, error) {
	for _, l := range f.leads {
		if l.ID == id {
			return l, nil
		}
	}
	return nil, repository.ErrNotFound
}
func (f *fakeLeadRepo) List(context.Context, string, string, int, int) ([]*entity.OrganizerLead, int64, error) {
	return f.leads, int64(len(f.leads)), nil
}
func (f *fakeLeadRepo) Update(context.Context, *entity.OrganizerLead) error { return nil }

func TestOrganizerLeadCreate(t *testing.T) {
	r := &fakeLeadRepo{}
	h := NewOrganizerLeadHandler(r)
	req := httptest.NewRequest(http.MethodPost, "/leads/organizer", bytes.NewBufferString(`{"name":"Ana","email":"ANA@example.com","organization":"Clube","phone":"11","description":"Quero vender"}`))
	w := httptest.NewRecorder()
	h.Create(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("status=%d body=%s", w.Code, w.Body.String())
	}
	if len(r.leads) != 1 || r.leads[0].Email != "ana@example.com" {
		t.Fatalf("lead not persisted correctly: %#v", r.leads)
	}
}

func TestOrganizerLeadCreateRejectsInvalidEmail(t *testing.T) {
	h := NewOrganizerLeadHandler(&fakeLeadRepo{})
	req := httptest.NewRequest(http.MethodPost, "/leads/organizer", bytes.NewBufferString(`{"name":"Ana","email":"bad","organization":"Clube"}`))
	w := httptest.NewRecorder()
	h.Create(w, req)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("status=%d body=%s", w.Code, w.Body.String())
	}
}

package http

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	orguc "github.com/marcos-smeets/catraca/backend/internal/usecase/organization"
	"github.com/marcos-smeets/catraca/backend/test/mock"
)

func newTestOrganizationsHandler(orgRepo *mock.OrganizationRepository, userRepo *mock.UserRepository) *AdminOrganizationsHandler {
	return NewAdminOrganizationsHandler(
		orgRepo, userRepo, nil,
		orguc.NewListMembersUseCase(userRepo),
		orguc.NewAddMemberUseCase(userRepo),
		orguc.NewRemoveMemberUseCase(userRepo),
	)
}

func memberRequest(t *testing.T, method, orgID string, params map[string]string, body any, claims *service.TokenClaims) *http.Request {
	t.Helper()
	var payload []byte
	if body != nil {
		payload, _ = json.Marshal(body)
	}
	req := httptest.NewRequest(method, "/admin/organizations/"+orgID+"/members", bytes.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")

	rctx := chi.NewRouteContext()
	rctx.URLParams.Add("id", orgID)
	for k, v := range params {
		rctx.URLParams.Add(k, v)
	}
	ctx := context.WithValue(req.Context(), chi.RouteCtxKey, rctx)
	ctx = context.WithValue(ctx, authmw.UserClaimsKey, claims)
	return req.WithContext(ctx)
}

func responseCode(t *testing.T, rr *httptest.ResponseRecorder) string {
	t.Helper()
	var body struct {
		Code string `json:"code"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode error body %q: %v", rr.Body.String(), err)
	}
	return body.Code
}

// TestPostMember_errorCodes pins down the diagnosis. Both cases used to answer
// the same opaque "insufficient permissions", which is exactly what left an org
// admin unable to tell a missing organization link from a stale one.
func TestPostMember_errorCodes(t *testing.T) {
	orgID := uuid.New()
	otherOrgID := uuid.New()

	tests := []struct {
		name       string
		claims     *service.TokenClaims
		wantStatus int
		wantCode   string
	}{
		{
			name:       "admin with no organization",
			claims:     &service.TokenClaims{UserID: uuid.New(), Role: string(entity.UserRoleAdmin)},
			wantStatus: http.StatusForbidden,
			wantCode:   "ACCOUNT_IS_NOT_LINKED_TO_AN_ORGANIZATION",
		},
		{
			name:       "admin pointing at another organization",
			claims:     &service.TokenClaims{UserID: uuid.New(), Role: string(entity.UserRoleAdmin), OrganizationID: &otherOrgID},
			wantStatus: http.StatusForbidden,
			wantCode:   "CAN_ONLY_MANAGE_OWN_ORGANIZATION_MEMBERS",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			h := newTestOrganizationsHandler(mock.NewOrganizationRepository(), mock.NewUserRepository())

			rr := httptest.NewRecorder()
			h.PostMember(rr, memberRequest(t, http.MethodPost, orgID.String(), nil,
				map[string]string{"email": "alguem@exemplo.com", "role": "staff"}, tt.claims))

			if rr.Code != tt.wantStatus {
				t.Fatalf("status: got %d want %d body=%s", rr.Code, tt.wantStatus, rr.Body.String())
			}
			if got := responseCode(t, rr); got != tt.wantCode {
				t.Fatalf("code: got %s want %s", got, tt.wantCode)
			}
		})
	}
}

func TestPostMember_targetGuards(t *testing.T) {
	orgID := uuid.New()
	otherOrgID := uuid.New()
	ownerID := uuid.New()
	ownerClaims := &service.TokenClaims{UserID: ownerID, Role: string(entity.UserRoleAdmin), OrganizationID: &orgID}
	platformClaims := &service.TokenClaims{UserID: uuid.New(), Role: string(entity.UserRolePlatformAdmin)}

	tests := []struct {
		name       string
		claims     *service.TokenClaims
		target     *entity.User
		role       string
		wantStatus int
		wantCode   string
	}{
		{
			name:       "platform admin promotes to admin",
			claims:     platformClaims,
			target:     &entity.User{ID: uuid.New(), Email: "novo@exemplo.com", Role: entity.UserRoleUser},
			role:       "admin",
			wantStatus: http.StatusNoContent,
		},
		{
			name:       "owner adds an organizer",
			claims:     ownerClaims,
			target:     &entity.User{ID: uuid.New(), Email: "novo@exemplo.com", Role: entity.UserRoleUser},
			role:       "organizer",
			wantStatus: http.StatusNoContent,
		},
		{
			name:       "owner cannot grant admin",
			claims:     ownerClaims,
			target:     &entity.User{ID: uuid.New(), Email: "novo@exemplo.com", Role: entity.UserRoleUser},
			role:       "admin",
			wantStatus: http.StatusForbidden,
			wantCode:   "ONLY_PLATFORM_ADMINISTRATORS_MAY_ASSIGN_THE_ADMIN_ROLE",
		},
		{
			name:       "owner cannot change their own membership",
			claims:     ownerClaims,
			target:     &entity.User{ID: ownerID, Email: "dono@exemplo.com", Role: entity.UserRoleAdmin, OrganizationID: &orgID},
			role:       "staff",
			wantStatus: http.StatusConflict,
			wantCode:   "CANNOT_CHANGE_YOUR_OWN_MEMBERSHIP",
		},
		{
			name:       "owner cannot steal a member of another organization",
			claims:     ownerClaims,
			target:     &entity.User{ID: uuid.New(), Email: "outro@exemplo.com", Role: entity.UserRoleStaff, OrganizationID: &otherOrgID},
			role:       "staff",
			wantStatus: http.StatusConflict,
			wantCode:   "USER_ALREADY_BELONGS_TO_ANOTHER_ORGANIZATION",
		},
		{
			name:       "owner cannot demote a fellow admin",
			claims:     ownerClaims,
			target:     &entity.User{ID: uuid.New(), Email: "socio@exemplo.com", Role: entity.UserRoleAdmin, OrganizationID: &orgID},
			role:       "staff",
			wantStatus: http.StatusForbidden,
			wantCode:   "ONLY_PLATFORM_ADMIN_MAY_MANAGE_THIS_ACCOUNT",
		},
		{
			name:       "unknown email",
			claims:     ownerClaims,
			target:     nil,
			role:       "staff",
			wantStatus: http.StatusNotFound,
			wantCode:   "USER_NOT_FOUND",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			userRepo := mock.NewUserRepository()
			email := "ausente@exemplo.com"
			if tt.target != nil {
				email = tt.target.Email
				if err := userRepo.Create(context.Background(), tt.target); err != nil {
					t.Fatal(err)
				}
			}
			h := newTestOrganizationsHandler(mock.NewOrganizationRepository(), userRepo)

			rr := httptest.NewRecorder()
			h.PostMember(rr, memberRequest(t, http.MethodPost, orgID.String(), nil,
				map[string]string{"email": email, "role": tt.role}, tt.claims))

			if rr.Code != tt.wantStatus {
				t.Fatalf("status: got %d want %d body=%s", rr.Code, tt.wantStatus, rr.Body.String())
			}
			if tt.wantCode != "" {
				if got := responseCode(t, rr); got != tt.wantCode {
					t.Fatalf("code: got %s want %s", got, tt.wantCode)
				}
			}
		})
	}
}

func TestListMembers(t *testing.T) {
	orgID := uuid.New()
	otherOrgID := uuid.New()
	ownerID := uuid.New()

	userRepo := mock.NewUserRepository()
	seed := []*entity.User{
		{ID: ownerID, Name: "Dona da Casa", Email: "dono@exemplo.com", Role: entity.UserRoleAdmin, OrganizationID: &orgID},
		{ID: uuid.New(), Name: "Zulmira Organiza", Email: "zulmira@exemplo.com", Role: entity.UserRoleOrganizer, OrganizationID: &orgID},
		{ID: uuid.New(), Name: "Ana Portaria", Email: "ana@exemplo.com", Role: entity.UserRoleStaff, OrganizationID: &orgID},
		{ID: uuid.New(), Name: "De Outra Org", Email: "fora@exemplo.com", Role: entity.UserRoleStaff, OrganizationID: &otherOrgID},
	}
	for _, u := range seed {
		if err := userRepo.Create(context.Background(), u); err != nil {
			t.Fatal(err)
		}
	}
	h := newTestOrganizationsHandler(mock.NewOrganizationRepository(), userRepo)

	t.Run("owner sees their own team", func(t *testing.T) {
		claims := &service.TokenClaims{UserID: ownerID, Role: string(entity.UserRoleAdmin), OrganizationID: &orgID}
		rr := httptest.NewRecorder()
		h.ListMembers(rr, memberRequest(t, http.MethodGet, orgID.String(), nil, nil, claims))

		if rr.Code != http.StatusOK {
			t.Fatalf("status: got %d want 200 body=%s", rr.Code, rr.Body.String())
		}
		var body orgMembersResponse
		if err := json.Unmarshal(rr.Body.Bytes(), &body); err != nil {
			t.Fatal(err)
		}
		if body.Total != 3 {
			t.Fatalf("total: got %d want 3 (another org's members must not leak)", body.Total)
		}
		if body.Items[0].Role != "admin" || body.Items[1].Role != "organizer" || body.Items[2].Role != "staff" {
			t.Fatalf("order: got %s, %s, %s want admin, organizer, staff",
				body.Items[0].Role, body.Items[1].Role, body.Items[2].Role)
		}
		if !body.Items[0].IsSelf || body.Items[0].CanRemove {
			t.Fatalf("the caller's own row must be flagged and not removable: %+v", body.Items[0])
		}
		if !body.Items[2].CanRemove {
			t.Fatalf("staff must be removable by the owner: %+v", body.Items[2])
		}
	})

	t.Run("another organization is out of reach", func(t *testing.T) {
		claims := &service.TokenClaims{UserID: ownerID, Role: string(entity.UserRoleAdmin), OrganizationID: &otherOrgID}
		rr := httptest.NewRecorder()
		h.ListMembers(rr, memberRequest(t, http.MethodGet, orgID.String(), nil, nil, claims))

		if rr.Code != http.StatusForbidden {
			t.Fatalf("status: got %d want 403", rr.Code)
		}
	})
}

func TestDeleteMember(t *testing.T) {
	orgID := uuid.New()
	otherOrgID := uuid.New()
	ownerID := uuid.New()
	ownerClaims := &service.TokenClaims{UserID: ownerID, Role: string(entity.UserRoleAdmin), OrganizationID: &orgID}

	newRepo := func(t *testing.T) (*mock.UserRepository, map[string]*entity.User) {
		t.Helper()
		repo := mock.NewUserRepository()
		users := map[string]*entity.User{
			"owner":  {ID: ownerID, Name: "Dona", Email: "dono@exemplo.com", Role: entity.UserRoleAdmin, OrganizationID: &orgID},
			"staff":  {ID: uuid.New(), Name: "Ana", Email: "ana@exemplo.com", Role: entity.UserRoleStaff, OrganizationID: &orgID},
			"fellow": {ID: uuid.New(), Name: "Socio", Email: "socio@exemplo.com", Role: entity.UserRoleAdmin, OrganizationID: &orgID},
			"alien":  {ID: uuid.New(), Name: "Fora", Email: "fora@exemplo.com", Role: entity.UserRoleStaff, OrganizationID: &otherOrgID},
		}
		for _, u := range users {
			if err := repo.Create(context.Background(), u); err != nil {
				t.Fatal(err)
			}
		}
		return repo, users
	}

	t.Run("removing a member demotes without deleting the account", func(t *testing.T) {
		repo, users := newRepo(t)
		h := newTestOrganizationsHandler(mock.NewOrganizationRepository(), repo)
		target := users["staff"]

		rr := httptest.NewRecorder()
		h.DeleteMember(rr, memberRequest(t, http.MethodDelete, orgID.String(),
			map[string]string{"userId": target.ID.String()}, nil, ownerClaims))

		if rr.Code != http.StatusNoContent {
			t.Fatalf("status: got %d want 204 body=%s", rr.Code, rr.Body.String())
		}
		got, err := repo.GetByID(context.Background(), target.ID)
		if err != nil {
			t.Fatalf("the account must survive the removal: %v", err)
		}
		if got.OrganizationID != nil || got.Role != entity.UserRoleUser {
			t.Fatalf("expected an unlinked plain user, got org=%v role=%s", got.OrganizationID, got.Role)
		}
	})

	tests := []struct {
		name       string
		targetKey  string
		wantStatus int
		wantCode   string
	}{
		{"cannot remove yourself", "owner", http.StatusConflict, "CANNOT_CHANGE_YOUR_OWN_MEMBERSHIP"},
		{"cannot remove a fellow admin", "fellow", http.StatusForbidden, "ONLY_PLATFORM_ADMIN_MAY_MANAGE_THIS_ACCOUNT"},
		{"cannot remove someone from another org", "alien", http.StatusNotFound, "USER_IS_NOT_A_MEMBER_OF_THIS_ORGANIZATION"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo, users := newRepo(t)
			h := newTestOrganizationsHandler(mock.NewOrganizationRepository(), repo)

			rr := httptest.NewRecorder()
			h.DeleteMember(rr, memberRequest(t, http.MethodDelete, orgID.String(),
				map[string]string{"userId": users[tt.targetKey].ID.String()}, nil, ownerClaims))

			if rr.Code != tt.wantStatus {
				t.Fatalf("status: got %d want %d body=%s", rr.Code, tt.wantStatus, rr.Body.String())
			}
			if got := responseCode(t, rr); got != tt.wantCode {
				t.Fatalf("code: got %s want %s", got, tt.wantCode)
			}
		})
	}

	t.Run("platform admin may remove an org admin", func(t *testing.T) {
		repo, users := newRepo(t)
		h := newTestOrganizationsHandler(mock.NewOrganizationRepository(), repo)
		claims := &service.TokenClaims{UserID: uuid.New(), Role: string(entity.UserRolePlatformAdmin)}

		rr := httptest.NewRecorder()
		h.DeleteMember(rr, memberRequest(t, http.MethodDelete, orgID.String(),
			map[string]string{"userId": users["fellow"].ID.String()}, nil, claims))

		if rr.Code != http.StatusNoContent {
			t.Fatalf("status: got %d want 204 body=%s", rr.Code, rr.Body.String())
		}
	})
}

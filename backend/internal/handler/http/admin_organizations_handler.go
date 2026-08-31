package http

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	asaasinfra "github.com/marcos-smeets/catraca/backend/internal/infra/asaas"
	orguc "github.com/marcos-smeets/catraca/backend/internal/usecase/organization"
)

type AdminOrganizationsHandler struct {
	orgRepo            repository.OrganizationRepository
	userRepo           repository.UserRepository
	createSubscription *orguc.CreateSubscriptionUseCase
	listMembers        *orguc.ListMembersUseCase
	addMember          *orguc.AddMemberUseCase
	removeMember       *orguc.RemoveMemberUseCase
}

func NewAdminOrganizationsHandler(
	orgRepo repository.OrganizationRepository,
	userRepo repository.UserRepository,
	createSubscription *orguc.CreateSubscriptionUseCase,
	listMembers *orguc.ListMembersUseCase,
	addMember *orguc.AddMemberUseCase,
	removeMember *orguc.RemoveMemberUseCase,
) *AdminOrganizationsHandler {
	return &AdminOrganizationsHandler{
		orgRepo:            orgRepo,
		userRepo:           userRepo,
		createSubscription: createSubscription,
		listMembers:        listMembers,
		addMember:          addMember,
		removeMember:       removeMember,
	}
}

// memberActor lifts the JWT claims into the actor the team use cases reason about.
func memberActor(claims *service.TokenClaims) orguc.Actor {
	return orguc.Actor{
		UserID:         claims.UserID,
		Role:           entity.UserRole(claims.Role),
		OrganizationID: claims.OrganizationID,
	}
}

// memberErrorStatus maps a team-policy failure to its HTTP status. The codes
// themselves travel with the error, so the client can translate them.
func memberErrorStatus(err error) int {
	switch {
	case errors.Is(err, orguc.ErrRoleNotAssignable):
		return http.StatusBadRequest
	case errors.Is(err, orguc.ErrNotLinkedToOrganization),
		errors.Is(err, orguc.ErrWrongOrganization),
		errors.Is(err, orguc.ErrInsufficientPermissions),
		errors.Is(err, orguc.ErrOnlyPlatformAdminAssignsAdmin),
		errors.Is(err, orguc.ErrOrganizerRoleRequiresOwner),
		errors.Is(err, orguc.ErrTargetIsPrivileged):
		return http.StatusForbidden
	case errors.Is(err, orguc.ErrUserNotFound), errors.Is(err, orguc.ErrNotAMember):
		return http.StatusNotFound
	case errors.Is(err, orguc.ErrSelfMembership), errors.Is(err, orguc.ErrBelongsToAnotherOrg):
		return http.StatusConflict
	default:
		return http.StatusInternalServerError
	}
}

type adminOrgItemDTO struct {
	ID                    string  `json:"id"`
	Name                  string  `json:"name"`
	Slug                  string  `json:"slug"`
	SubscriptionStatus    string  `json:"subscriptionStatus"`
	GatewayCustomerID     string  `json:"gatewayCustomerId,omitempty"`
	GatewaySubscriptionID string  `json:"gatewaySubscriptionId,omitempty"`
	CurrentPeriodEnd      *string `json:"currentPeriodEnd,omitempty"`
	CountryCode           string `json:"countryCode"`
	Timezone              string `json:"timeZone"`
	DefaultCurrency       string `json:"defaultCurrency"`
}

type adminOrgListResponse struct {
	Items []adminOrgItemDTO `json:"items"`
	Total int64             `json:"total"`
}

func (h *AdminOrganizationsHandler) requirePlatformAdmin(w http.ResponseWriter, r *http.Request) bool {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil || claims.Role != string(entity.UserRolePlatformAdmin) {
		writeError(w, http.StatusForbidden, "insufficient permissions")
		return false
	}
	return true
}

func (h *AdminOrganizationsHandler) List(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}

	limit, page := parsePagination(r, 50, 200)
	offset := (page - 1) * limit

	items, err := h.orgRepo.List(r.Context(), limit, offset)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list organizations")
		return
	}
	total, err := h.orgRepo.Count(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to count organizations")
		return
	}

	out := adminOrgListResponse{
		Items: make([]adminOrgItemDTO, 0, len(items)),
		Total: total,
	}
	for _, o := range items {
		item := adminOrgItemDTO{
			ID:                    o.ID.String(),
			Name:                  o.Name,
			Slug:                  o.Slug,
			SubscriptionStatus:    o.SubscriptionStatus,
			GatewayCustomerID:     o.GatewayCustomerID,
			GatewaySubscriptionID: o.GatewaySubscriptionID,
			CountryCode: o.CountryCode, Timezone: o.Timezone, DefaultCurrency: o.DefaultCurrency,
		}
		if o.CurrentPeriodEnd != nil {
			s := o.CurrentPeriodEnd.UTC().Format("2006-01-02T15:04:05Z")
			item.CurrentPeriodEnd = &s
		}
		out.Items = append(out.Items, item)
	}

	writeJSON(w, http.StatusOK, out)
}

type createOrganizationRequest struct {
	Name string `json:"name"`
	Slug string `json:"slug"`
	CountryCode string `json:"countryCode"`
	Timezone string `json:"timeZone"`
	DefaultCurrency string `json:"defaultCurrency"`
}

func (h *AdminOrganizationsHandler) Create(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	var body createOrganizationRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	o, err := entity.NewOrganization(body.Name, body.Slug)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if body.CountryCode != "" { o.CountryCode = strings.ToUpper(body.CountryCode) }
	if body.Timezone != "" { o.Timezone = body.Timezone }
	if body.DefaultCurrency != "" { o.DefaultCurrency = strings.ToUpper(body.DefaultCurrency) }
	if err := o.Validate(); err != nil { writeError(w, http.StatusBadRequest, err.Error()); return }
	if err := h.orgRepo.Create(r.Context(), o); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create organization")
		return
	}
	writeJSON(w, http.StatusCreated, adminOrgItemDTO{
		ID:                 o.ID.String(),
		Name:               o.Name,
		Slug:               o.Slug,
		SubscriptionStatus: o.SubscriptionStatus,
		CountryCode: o.CountryCode, Timezone: o.Timezone, DefaultCurrency: o.DefaultCurrency,
	})
}

type patchOrganizationRequest struct {
	Name *string `json:"name"`
	Slug *string `json:"slug"`
	CountryCode *string `json:"countryCode"`
	Timezone *string `json:"timeZone"`
	DefaultCurrency *string `json:"defaultCurrency"`
}

func (h *AdminOrganizationsHandler) Patch(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid organization id")
		return
	}
	var body patchOrganizationRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	o, err := h.orgRepo.GetByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "organization not found")
		} else {
			writeError(w, http.StatusInternalServerError, "failed to load organization")
		}
		return
	}
	if body.Name != nil && strings.TrimSpace(*body.Name) != "" {
		o.Name = strings.TrimSpace(*body.Name)
	}
	if body.Slug != nil && strings.TrimSpace(*body.Slug) != "" {
		slug := entity.NormalizeOrganizationSlug(*body.Slug)
		if slug == "" {
			writeError(w, http.StatusBadRequest, "invalid slug")
			return
		}
		o.Slug = slug
	}
	if body.CountryCode != nil { o.CountryCode = strings.ToUpper(strings.TrimSpace(*body.CountryCode)) }
	if body.Timezone != nil { o.Timezone = strings.TrimSpace(*body.Timezone) }
	if body.DefaultCurrency != nil { o.DefaultCurrency = strings.ToUpper(strings.TrimSpace(*body.DefaultCurrency)) }
	if err := o.Validate(); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := h.orgRepo.Update(r.Context(), o); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update organization")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

type subscriptionCheckoutResponse struct {
	SubscriptionID string `json:"subscriptionId"`
	Status         string `json:"status"`
	NextDueDate    string `json:"nextDueDate"`
}

func (h *AdminOrganizationsHandler) PostSubscriptionCheckout(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	if h.createSubscription == nil {
		writeError(w, http.StatusServiceUnavailable, "subscription is not configured")
		return
	}
	orgID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid organization id")
		return
	}
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	out, err := h.createSubscription.Execute(r.Context(), orguc.CreateSubscriptionInput{
		OrganizationID: orgID,
		OperatorUserID: claims.UserID,
		CustomerEmail:  strings.TrimSpace(claims.Email),
		RemoteIP:       clientIP(r),
	})
	if err != nil {
		if errors.Is(err, orguc.ErrSubscriptionNotConfigured) {
			writeError(w, http.StatusServiceUnavailable, "subscription is not configured")
			return
		}
		var apiErr *asaasinfra.APIError
		if errors.As(err, &apiErr) {
			writeError(w, http.StatusBadRequest, apiErr.Message)
			return
		}
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "organization not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to create subscription")
		return
	}
	resp := subscriptionCheckoutResponse{
		SubscriptionID: out.SubscriptionID,
		Status:         out.Status,
	}
	if !out.NextDueDate.IsZero() {
		resp.NextDueDate = out.NextDueDate.Format("2006-01-02")
	}
	writeJSON(w, http.StatusOK, resp)
}

type addOrgMemberRequest struct {
	Email string `json:"email"`
	Role  string `json:"role"`
}

func (h *AdminOrganizationsHandler) PostMember(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	orgID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid organization id")
		return
	}

	var body addOrgMemberRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	email := strings.TrimSpace(strings.ToLower(body.Email))
	if email == "" {
		writeError(w, http.StatusBadRequest, "email is required")
		return
	}
	err = h.addMember.Execute(r.Context(), orguc.AddMemberInput{
		Actor:          memberActor(claims),
		OrganizationID: orgID,
		Email:          email,
		Role:           entity.UserRole(strings.TrimSpace(body.Role)),
	})
	if err != nil {
		writeErrorFrom(w, memberErrorStatus(err), err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

type orgMemberDTO struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	Role      string `json:"role"`
	IsSelf    bool   `json:"isSelf"`
	CanRemove bool   `json:"canRemove"`
}

type orgMembersResponse struct {
	Items []orgMemberDTO `json:"items"`
	Total int            `json:"total"`
}

// ListMembers answers with the operator accounts of an organization. The
// payload carries identity and role only — no phone, no CPF: a team screen has
// no business shipping personal data around.
func (h *AdminOrganizationsHandler) ListMembers(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	orgID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid organization id")
		return
	}

	members, err := h.listMembers.Execute(r.Context(), memberActor(claims), orgID)
	if err != nil {
		writeErrorFrom(w, memberErrorStatus(err), err)
		return
	}

	out := orgMembersResponse{Items: make([]orgMemberDTO, 0, len(members)), Total: len(members)}
	for _, m := range members {
		out.Items = append(out.Items, orgMemberDTO{
			ID:        m.User.ID.String(),
			Name:      m.User.Name,
			Email:     m.User.Email,
			Role:      string(m.User.Role),
			IsSelf:    m.IsSelf,
			CanRemove: m.CanRemove,
		})
	}
	writeJSON(w, http.StatusOK, out)
}

// DeleteMember detaches a member from the organization: the account survives
// with its orders and tickets, it only loses the operator panel.
func (h *AdminOrganizationsHandler) DeleteMember(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	orgID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid organization id")
		return
	}
	targetID, err := uuid.Parse(chi.URLParam(r, "userId"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid user id")
		return
	}

	err = h.removeMember.Execute(r.Context(), orguc.RemoveMemberInput{
		Actor:          memberActor(claims),
		OrganizationID: orgID,
		TargetUserID:   targetID,
	})
	if err != nil {
		writeErrorFrom(w, memberErrorStatus(err), err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

package http

import (
	"errors"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/handler/dto"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	profileuc "github.com/marcos-smeets/catraca/backend/internal/usecase/profile"
)

// ProfileHandler exposes profile-extension endpoints (payment methods,
// notifications, favorite sports) beyond the basic /me/profile.
type ProfileHandler struct {
	paymentMethodsUC *profileuc.PaymentMethodsUseCase
	notificationsUC  *profileuc.NotificationsUseCase
	favoriteSportsUC *profileuc.FavoriteSportsUseCase
	favoriteTeamsUC  *profileuc.FavoriteTeamsUseCase
}

type ProfileDeps struct {
	PaymentMethodsUC *profileuc.PaymentMethodsUseCase
	NotificationsUC  *profileuc.NotificationsUseCase
	FavoriteSportsUC *profileuc.FavoriteSportsUseCase
	FavoriteTeamsUC  *profileuc.FavoriteTeamsUseCase
}

func NewProfileHandler(deps ProfileDeps) *ProfileHandler {
	return &ProfileHandler{
		paymentMethodsUC: deps.PaymentMethodsUC,
		notificationsUC:  deps.NotificationsUC,
		favoriteSportsUC: deps.FavoriteSportsUC,
		favoriteTeamsUC:  deps.FavoriteTeamsUC,
	}
}

// ----- Payment methods -----

func (h *ProfileHandler) ListPaymentMethods(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	rows, err := h.paymentMethodsUC.List(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list payment methods")
		return
	}
	resp := make([]dto.PaymentMethodResponse, 0, len(rows))
	for _, m := range rows {
		resp = append(resp, paymentMethodToResponse(m))
	}
	writeJSON(w, http.StatusOK, resp)
}

func (h *ProfileHandler) CreatePaymentMethod(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	var req dto.CreatePaymentMethodRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	m, err := h.paymentMethodsUC.Create(r.Context(), profileuc.CreatePaymentMethodInput{
		UserID:    claims.UserID,
		Brand:     req.Brand,
		Last4:     req.Last4,
		ExpMonth:  int16(req.ExpMonth),
		ExpYear:   int16(req.ExpYear),
		IsPrimary: req.IsPrimary,
	})
	if err != nil {
		switch {
		case errors.Is(err, profileuc.ErrPaymentMethodLimit):
			writeError(w, http.StatusConflict, err.Error())
		case errors.Is(err, entity.ErrInvalidCardLast4),
			errors.Is(err, entity.ErrInvalidCardExpMonth),
			errors.Is(err, entity.ErrInvalidCardExpYear),
			errors.Is(err, entity.ErrInvalidCardBrand):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			writeError(w, http.StatusInternalServerError, "failed to create payment method")
		}
		return
	}
	writeJSON(w, http.StatusCreated, paymentMethodToResponse(m))
}

func (h *ProfileHandler) DeletePaymentMethod(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid payment method id")
		return
	}
	if err := h.paymentMethodsUC.Delete(r.Context(), id, claims.UserID); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "payment method not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to delete payment method")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *ProfileHandler) SetPrimaryPaymentMethod(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid payment method id")
		return
	}
	if err := h.paymentMethodsUC.SetPrimary(r.Context(), id, claims.UserID); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "payment method not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to set primary payment method")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// ----- Notification preferences -----

func (h *ProfileHandler) ListNotificationPrefs(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	rows, err := h.notificationsUC.List(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list notification preferences")
		return
	}
	resp := make([]dto.NotificationPrefResponse, 0, len(rows))
	for _, p := range rows {
		resp = append(resp, dto.NotificationPrefResponse{
			Group:        string(p.Group),
			ChannelEmail: p.ChannelEmail,
			ChannelPush:  p.ChannelPush,
			ChannelSMS:   p.ChannelSMS,
		})
	}
	writeJSON(w, http.StatusOK, resp)
}

func (h *ProfileHandler) UpdateNotificationPref(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	group, err := entity.ParseNotificationGroup(chi.URLParam(r, "group"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid notification group")
		return
	}
	var req dto.UpdateNotificationPrefRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	pref, err := h.notificationsUC.Update(r.Context(), profileuc.UpdateNotificationInput{
		UserID:       claims.UserID,
		Group:        group,
		ChannelEmail: req.ChannelEmail,
		ChannelPush:  req.ChannelPush,
		ChannelSMS:   req.ChannelSMS,
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update notification preference")
		return
	}
	writeJSON(w, http.StatusOK, dto.NotificationPrefResponse{
		Group:        string(pref.Group),
		ChannelEmail: pref.ChannelEmail,
		ChannelPush:  pref.ChannelPush,
		ChannelSMS:   pref.ChannelSMS,
	})
}

// ----- Favorite sports -----

func (h *ProfileHandler) ListFavoriteSports(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	rows, err := h.favoriteSportsUC.List(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list favorite sports")
		return
	}
	out := make([]string, 0, len(rows))
	for _, s := range rows {
		out = append(out, string(s))
	}
	writeJSON(w, http.StatusOK, dto.FavoriteSportsResponse{Sports: out})
}

func (h *ProfileHandler) UpdateFavoriteSports(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	var req dto.UpdateFavoriteSportsRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	parsed := make([]entity.FavoriteSport, 0, len(req.Sports))
	for _, s := range req.Sports {
		sp, err := entity.ParseFavoriteSport(s)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid sport: "+s)
			return
		}
		parsed = append(parsed, sp)
	}
	if err := h.favoriteSportsUC.Replace(r.Context(), claims.UserID, parsed); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update favorite sports")
		return
	}
	out := make([]string, 0, len(parsed))
	for _, s := range parsed {
		out = append(out, string(s))
	}
	writeJSON(w, http.StatusOK, dto.FavoriteSportsResponse{Sports: out})
}

// ----- Favorite teams -----

type favoriteTeamDTO struct {
	ID         string `json:"id"`
	SportSlug  string `json:"sportSlug"`
	LeagueSlug string `json:"leagueSlug,omitempty"`
	Slug       string `json:"slug"`
	Name       string `json:"name"`
	ShortName  string `json:"shortName,omitempty"`
	City       string `json:"city,omitempty"`
	LogoURL    string `json:"logoUrl,omitempty"`
}

func toFavoriteTeamDTO(t *entity.Team) favoriteTeamDTO {
	return favoriteTeamDTO{
		ID:         t.ID.String(),
		SportSlug:  t.SportSlug,
		LeagueSlug: t.LeagueSlug,
		Slug:       t.Slug,
		Name:       t.Name,
		ShortName:  t.ShortName,
		City:       t.City,
		LogoURL:    t.LogoURL,
	}
}

func (h *ProfileHandler) ListFavoriteTeams(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	rows, err := h.favoriteTeamsUC.List(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list favorite teams")
		return
	}
	out := make([]favoriteTeamDTO, 0, len(rows))
	for _, t := range rows {
		out = append(out, toFavoriteTeamDTO(t))
	}
	writeJSON(w, http.StatusOK, map[string]any{"teams": out})
}

func (h *ProfileHandler) AddFavoriteTeam(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	teamID, err := uuid.Parse(chi.URLParam(r, "teamId"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid team id")
		return
	}
	if err := h.favoriteTeamsUC.Add(r.Context(), claims.UserID, teamID); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to add favorite team")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *ProfileHandler) RemoveFavoriteTeam(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	teamID, err := uuid.Parse(chi.URLParam(r, "teamId"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid team id")
		return
	}
	if err := h.favoriteTeamsUC.Remove(r.Context(), claims.UserID, teamID); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to remove favorite team")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// ----- helpers -----

func paymentMethodToResponse(m *entity.UserPaymentMethod) dto.PaymentMethodResponse {
	return dto.PaymentMethodResponse{
		ID:        m.ID.String(),
		Brand:     m.Brand,
		Last4:     m.Last4,
		ExpMonth:  int(m.ExpMonth),
		ExpYear:   int(m.ExpYear),
		IsPrimary: m.IsPrimary,
		CreatedAt: m.CreatedAt.Format(time.RFC3339),
	}
}

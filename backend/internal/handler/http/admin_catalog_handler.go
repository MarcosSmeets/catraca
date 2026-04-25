package http

import (
	"encoding/json"
	"errors"
	"net/http"
	"regexp"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
)

type CatalogHandler struct {
	sportRepo  repository.SportRepository
	leagueRepo repository.LeagueRepository
	teamRepo   repository.TeamRepository
}

func NewCatalogHandler(
	sportRepo repository.SportRepository,
	leagueRepo repository.LeagueRepository,
	teamRepo repository.TeamRepository,
) *CatalogHandler {
	return &CatalogHandler{sportRepo: sportRepo, leagueRepo: leagueRepo, teamRepo: teamRepo}
}

type sportDTO struct {
	ID         string `json:"id"`
	Slug       string `json:"slug"`
	Label      string `json:"label"`
	Icon       string `json:"icon"`
	ColorToken string `json:"colorToken,omitempty"`
	Active     bool   `json:"active"`
}

type teamDTO struct {
	ID         string  `json:"id"`
	SportID    string  `json:"sportId"`
	SportSlug  string  `json:"sportSlug"`
	LeagueID   *string `json:"leagueId,omitempty"`
	LeagueSlug string  `json:"leagueSlug,omitempty"`
	Slug       string  `json:"slug"`
	Name       string  `json:"name"`
	ShortName  string  `json:"shortName,omitempty"`
	City       string  `json:"city,omitempty"`
	LogoURL    string  `json:"logoUrl,omitempty"`
	Active     bool    `json:"active"`
}

func toTeamDTO(t *entity.Team) teamDTO {
	d := teamDTO{
		ID:         t.ID.String(),
		SportID:    t.SportID.String(),
		SportSlug:  t.SportSlug,
		LeagueSlug: t.LeagueSlug,
		Slug:       t.Slug,
		Name:       t.Name,
		ShortName:  t.ShortName,
		City:       t.City,
		LogoURL:    t.LogoURL,
		Active:     t.Active,
	}
	if t.LeagueID != nil {
		s := t.LeagueID.String()
		d.LeagueID = &s
	}
	return d
}

type leagueDTO struct {
	ID        string `json:"id"`
	SportID   string `json:"sportId"`
	SportSlug string `json:"sportSlug"`
	Slug      string `json:"slug"`
	Label     string `json:"label"`
	Active    bool   `json:"active"`
}

func toSportDTO(s *entity.Sport) sportDTO {
	return sportDTO{
		ID:         s.ID.String(),
		Slug:       s.Slug,
		Label:      s.Label,
		Icon:       s.Icon,
		ColorToken: s.ColorToken,
		Active:     s.Active,
	}
}

func toLeagueDTO(l *entity.League) leagueDTO {
	return leagueDTO{
		ID:        l.ID.String(),
		SportID:   l.SportID.String(),
		SportSlug: l.SportSlug,
		Slug:      l.Slug,
		Label:     l.Label,
		Active:    l.Active,
	}
}

var slugRegex = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

func normalizeSlug(s string) string {
	return strings.ToLower(strings.TrimSpace(s))
}

// Public — list active sports.
func (h *CatalogHandler) ListSportsPublic(w http.ResponseWriter, r *http.Request) {
	sports, err := h.sportRepo.List(r.Context(), repository.SportFilter{OnlyActive: true})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list sports")
		return
	}
	out := make([]sportDTO, 0, len(sports))
	for _, s := range sports {
		out = append(out, toSportDTO(s))
	}
	writeJSON(w, http.StatusOK, map[string]any{"sports": out})
}

// Public — list active leagues, optionally filtered by sport slug.
func (h *CatalogHandler) ListLeaguesPublic(w http.ResponseWriter, r *http.Request) {
	filter := repository.LeagueFilter{OnlyActive: true}
	if slug := strings.TrimSpace(r.URL.Query().Get("sport")); slug != "" {
		filter.SportSlug = &slug
	}
	leagues, err := h.leagueRepo.List(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list leagues")
		return
	}
	out := make([]leagueDTO, 0, len(leagues))
	for _, l := range leagues {
		out = append(out, toLeagueDTO(l))
	}
	writeJSON(w, http.StatusOK, map[string]any{"leagues": out})
}

func (h *CatalogHandler) requirePlatformAdmin(w http.ResponseWriter, r *http.Request) bool {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil || claims.Role != string(entity.UserRolePlatformAdmin) {
		writeError(w, http.StatusForbidden, "insufficient permissions")
		return false
	}
	return true
}

// Admin — full list (active + inactive).
func (h *CatalogHandler) AdminListSports(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	sports, err := h.sportRepo.List(r.Context(), repository.SportFilter{})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list sports")
		return
	}
	out := make([]sportDTO, 0, len(sports))
	for _, s := range sports {
		out = append(out, toSportDTO(s))
	}
	writeJSON(w, http.StatusOK, map[string]any{"sports": out})
}

type createSportRequest struct {
	Slug       string `json:"slug"`
	Label      string `json:"label"`
	Icon       string `json:"icon"`
	ColorToken string `json:"colorToken"`
}

func (h *CatalogHandler) AdminCreateSport(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	var body createSportRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	body.Slug = normalizeSlug(body.Slug)
	body.Label = strings.TrimSpace(body.Label)
	body.Icon = strings.TrimSpace(body.Icon)
	if !slugRegex.MatchString(body.Slug) {
		writeError(w, http.StatusBadRequest, "invalid slug (use lowercase letters/numbers/dashes)")
		return
	}
	if body.Label == "" {
		writeError(w, http.StatusBadRequest, "label is required")
		return
	}
	if body.Icon == "" {
		body.Icon = "spark"
	}
	s := &entity.Sport{
		Slug:       body.Slug,
		Label:      body.Label,
		Icon:       body.Icon,
		ColorToken: strings.TrimSpace(body.ColorToken),
		Active:     true,
	}
	if err := h.sportRepo.Create(r.Context(), s); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create sport")
		return
	}
	writeJSON(w, http.StatusCreated, toSportDTO(s))
}

type patchSportRequest struct {
	Label      *string `json:"label"`
	Icon       *string `json:"icon"`
	ColorToken *string `json:"colorToken"`
	Active     *bool   `json:"active"`
}

func (h *CatalogHandler) AdminPatchSport(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid sport id")
		return
	}
	s, err := h.sportRepo.GetByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "sport not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to load sport")
		return
	}
	var body patchSportRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	if body.Label != nil {
		l := strings.TrimSpace(*body.Label)
		if l == "" {
			writeError(w, http.StatusBadRequest, "label cannot be empty")
			return
		}
		s.Label = l
	}
	if body.Icon != nil {
		s.Icon = strings.TrimSpace(*body.Icon)
		if s.Icon == "" {
			s.Icon = "spark"
		}
	}
	if body.ColorToken != nil {
		s.ColorToken = strings.TrimSpace(*body.ColorToken)
	}
	if body.Active != nil {
		s.Active = *body.Active
	}
	if err := h.sportRepo.Update(r.Context(), s); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update sport")
		return
	}
	writeJSON(w, http.StatusOK, toSportDTO(s))
}

func (h *CatalogHandler) AdminListLeagues(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	filter := repository.LeagueFilter{}
	if sportIDStr := strings.TrimSpace(r.URL.Query().Get("sportId")); sportIDStr != "" {
		id, err := uuid.Parse(sportIDStr)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid sportId")
			return
		}
		filter.SportID = &id
	}
	if slug := strings.TrimSpace(r.URL.Query().Get("sport")); slug != "" {
		filter.SportSlug = &slug
	}
	leagues, err := h.leagueRepo.List(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list leagues")
		return
	}
	out := make([]leagueDTO, 0, len(leagues))
	for _, l := range leagues {
		out = append(out, toLeagueDTO(l))
	}
	writeJSON(w, http.StatusOK, map[string]any{"leagues": out})
}

type createLeagueRequest struct {
	SportID string `json:"sportId"`
	Slug    string `json:"slug"`
	Label   string `json:"label"`
}

func (h *CatalogHandler) AdminCreateLeague(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	var body createLeagueRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	sportID, err := uuid.Parse(strings.TrimSpace(body.SportID))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid sportId")
		return
	}
	sport, err := h.sportRepo.GetByID(r.Context(), sportID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusBadRequest, "sport not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to load sport")
		return
	}
	body.Slug = normalizeSlug(body.Slug)
	body.Label = strings.TrimSpace(body.Label)
	if !slugRegex.MatchString(body.Slug) {
		writeError(w, http.StatusBadRequest, "invalid slug")
		return
	}
	if body.Label == "" {
		writeError(w, http.StatusBadRequest, "label is required")
		return
	}
	l := &entity.League{
		SportID:   sport.ID,
		SportSlug: sport.Slug,
		Slug:      body.Slug,
		Label:     body.Label,
		Active:    true,
	}
	if err := h.leagueRepo.Create(r.Context(), l); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create league")
		return
	}
	writeJSON(w, http.StatusCreated, toLeagueDTO(l))
}

type patchLeagueRequest struct {
	Label  *string `json:"label"`
	Active *bool   `json:"active"`
}

func (h *CatalogHandler) AdminPatchLeague(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid league id")
		return
	}
	l, err := h.leagueRepo.GetByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "league not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to load league")
		return
	}
	var body patchLeagueRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	if body.Label != nil {
		v := strings.TrimSpace(*body.Label)
		if v == "" {
			writeError(w, http.StatusBadRequest, "label cannot be empty")
			return
		}
		l.Label = v
	}
	if body.Active != nil {
		l.Active = *body.Active
	}
	if err := h.leagueRepo.Update(r.Context(), l); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update league")
		return
	}
	writeJSON(w, http.StatusOK, toLeagueDTO(l))
}

// ─── Teams ──────────────────────────────────────────────────────────────────

func (h *CatalogHandler) buildTeamFilter(r *http.Request) (repository.TeamFilter, error) {
	filter := repository.TeamFilter{}
	if v := strings.TrimSpace(r.URL.Query().Get("sportId")); v != "" {
		id, err := uuid.Parse(v)
		if err != nil {
			return filter, errors.New("invalid sportId")
		}
		filter.SportID = &id
	}
	if v := strings.TrimSpace(r.URL.Query().Get("sport")); v != "" {
		filter.SportSlug = &v
	}
	if v := strings.TrimSpace(r.URL.Query().Get("leagueId")); v != "" {
		id, err := uuid.Parse(v)
		if err != nil {
			return filter, errors.New("invalid leagueId")
		}
		filter.LeagueID = &id
	}
	if v := strings.TrimSpace(r.URL.Query().Get("league")); v != "" {
		filter.LeagueSlug = &v
	}
	return filter, nil
}

// Public — list active teams.
func (h *CatalogHandler) ListTeamsPublic(w http.ResponseWriter, r *http.Request) {
	filter, err := h.buildTeamFilter(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	filter.OnlyActive = true
	teams, err := h.teamRepo.List(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list teams")
		return
	}
	out := make([]teamDTO, 0, len(teams))
	for _, t := range teams {
		out = append(out, toTeamDTO(t))
	}
	writeJSON(w, http.StatusOK, map[string]any{"teams": out})
}

func (h *CatalogHandler) AdminListTeams(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	filter, err := h.buildTeamFilter(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	teams, err := h.teamRepo.List(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list teams")
		return
	}
	out := make([]teamDTO, 0, len(teams))
	for _, t := range teams {
		out = append(out, toTeamDTO(t))
	}
	writeJSON(w, http.StatusOK, map[string]any{"teams": out})
}

type createTeamRequest struct {
	SportID   string  `json:"sportId"`
	LeagueID  *string `json:"leagueId"`
	Slug      string  `json:"slug"`
	Name      string  `json:"name"`
	ShortName string  `json:"shortName"`
	City      string  `json:"city"`
	LogoURL   string  `json:"logoUrl"`
}

func (h *CatalogHandler) AdminCreateTeam(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	var body createTeamRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	sportID, err := uuid.Parse(strings.TrimSpace(body.SportID))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid sportId")
		return
	}
	sport, err := h.sportRepo.GetByID(r.Context(), sportID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusBadRequest, "sport not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to load sport")
		return
	}
	var leagueID *uuid.UUID
	leagueSlug := ""
	if body.LeagueID != nil && strings.TrimSpace(*body.LeagueID) != "" {
		lid, err := uuid.Parse(strings.TrimSpace(*body.LeagueID))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid leagueId")
			return
		}
		l, err := h.leagueRepo.GetByID(r.Context(), lid)
		if err != nil {
			if errors.Is(err, repository.ErrNotFound) {
				writeError(w, http.StatusBadRequest, "league not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "failed to load league")
			return
		}
		if l.SportID != sport.ID {
			writeError(w, http.StatusBadRequest, "league does not belong to sport")
			return
		}
		leagueID = &l.ID
		leagueSlug = l.Slug
	}
	body.Slug = normalizeSlug(body.Slug)
	body.Name = strings.TrimSpace(body.Name)
	if !slugRegex.MatchString(body.Slug) {
		writeError(w, http.StatusBadRequest, "invalid slug")
		return
	}
	if body.Name == "" {
		writeError(w, http.StatusBadRequest, "name is required")
		return
	}
	t := &entity.Team{
		SportID:    sport.ID,
		SportSlug:  sport.Slug,
		LeagueID:   leagueID,
		LeagueSlug: leagueSlug,
		Slug:       body.Slug,
		Name:       body.Name,
		ShortName:  strings.TrimSpace(body.ShortName),
		City:       strings.TrimSpace(body.City),
		LogoURL:    strings.TrimSpace(body.LogoURL),
		Active:     true,
	}
	if err := h.teamRepo.Create(r.Context(), t); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create team")
		return
	}
	writeJSON(w, http.StatusCreated, toTeamDTO(t))
}

type patchTeamRequest struct {
	LeagueID  *string `json:"leagueId"`
	Name      *string `json:"name"`
	ShortName *string `json:"shortName"`
	City      *string `json:"city"`
	LogoURL   *string `json:"logoUrl"`
	Active    *bool   `json:"active"`
}

func (h *CatalogHandler) AdminPatchTeam(w http.ResponseWriter, r *http.Request) {
	if !h.requirePlatformAdmin(w, r) {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid team id")
		return
	}
	t, err := h.teamRepo.GetByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "team not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to load team")
		return
	}
	var body patchTeamRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	if body.LeagueID != nil {
		v := strings.TrimSpace(*body.LeagueID)
		if v == "" {
			t.LeagueID = nil
			t.LeagueSlug = ""
		} else {
			lid, err := uuid.Parse(v)
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid leagueId")
				return
			}
			l, err := h.leagueRepo.GetByID(r.Context(), lid)
			if err != nil {
				if errors.Is(err, repository.ErrNotFound) {
					writeError(w, http.StatusBadRequest, "league not found")
					return
				}
				writeError(w, http.StatusInternalServerError, "failed to load league")
				return
			}
			if l.SportID != t.SportID {
				writeError(w, http.StatusBadRequest, "league does not belong to team's sport")
				return
			}
			t.LeagueID = &l.ID
			t.LeagueSlug = l.Slug
		}
	}
	if body.Name != nil {
		v := strings.TrimSpace(*body.Name)
		if v == "" {
			writeError(w, http.StatusBadRequest, "name cannot be empty")
			return
		}
		t.Name = v
	}
	if body.ShortName != nil {
		t.ShortName = strings.TrimSpace(*body.ShortName)
	}
	if body.City != nil {
		t.City = strings.TrimSpace(*body.City)
	}
	if body.LogoURL != nil {
		t.LogoURL = strings.TrimSpace(*body.LogoURL)
	}
	if body.Active != nil {
		t.Active = *body.Active
	}
	if err := h.teamRepo.Update(r.Context(), t); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update team")
		return
	}
	writeJSON(w, http.StatusOK, toTeamDTO(t))
}

package http

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	"github.com/marcos-smeets/catraca/backend/internal/handler/dto"
	"github.com/marcos-smeets/catraca/backend/internal/handler/http/sse"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	"github.com/marcos-smeets/catraca/backend/internal/usecase/user"
)

const (
	refreshTokenCookieName = "refresh_token"
	adminTokenCookieName   = "admin_token"
	adminTokenDuration     = 8 * 60 * 60 // 8 hours
)

type AuthHandler struct {
	registerUC       *user.RegisterUseCase
	loginUC          *user.LoginUseCase
	refreshUC        *user.RefreshUseCase
	logoutUC         *user.LogoutUseCase
	forgotPasswordUC *user.ForgotPasswordUseCase
	resetPasswordUC  *user.ResetPasswordUseCase
	userRepo         repository.UserRepository
	tokenService     service.TokenService
	sseHub           *sse.Hub
	authCookieSecure bool
}

func NewAuthHandler(
	registerUC *user.RegisterUseCase,
	loginUC *user.LoginUseCase,
	refreshUC *user.RefreshUseCase,
	logoutUC *user.LogoutUseCase,
	forgotPasswordUC *user.ForgotPasswordUseCase,
	resetPasswordUC *user.ResetPasswordUseCase,
	userRepo repository.UserRepository,
	tokenService service.TokenService,
	sseHub *sse.Hub,
	authCookieSecure bool,
) *AuthHandler {
	return &AuthHandler{
		registerUC:       registerUC,
		loginUC:          loginUC,
		refreshUC:        refreshUC,
		logoutUC:         logoutUC,
		forgotPasswordUC: forgotPasswordUC,
		resetPasswordUC:  resetPasswordUC,
		userRepo:         userRepo,
		tokenService:     tokenService,
		sseHub:           sseHub,
		authCookieSecure: authCookieSecure,
	}
}

func deviceLabelFromRequest(r *http.Request) string {
	ua := strings.TrimSpace(r.UserAgent())
	if len(ua) > 200 {
		ua = ua[:200]
	}
	return ua
}

func clientIPFromRequest(r *http.Request) string {
	if ip := strings.TrimSpace(r.Header.Get("X-Forwarded-For")); ip != "" {
		// X-Forwarded-For may contain a list — take the first.
		if comma := strings.IndexByte(ip, ','); comma != -1 {
			ip = ip[:comma]
		}
		return strings.TrimSpace(ip)
	}
	return r.RemoteAddr
}

func (h *AuthHandler) Register(w http.ResponseWriter, r *http.Request) {
	var req dto.RegisterRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	countryCode := strings.ToUpper(strings.TrimSpace(req.CountryCode))
	if countryCode == "" {
		countryCode = "BR"
	}
	if req.Name == "" || req.Email == "" || req.Password == "" || (countryCode == "BR" && req.CPF == "") {
		writeError(w, http.StatusBadRequest, "name, email, password, and country-specific identity are required")
		return
	}

	if len(req.Password) < 8 {
		writeError(w, http.StatusBadRequest, "password must be at least 8 characters")
		return
	}

	output, err := h.registerUC.Execute(r.Context(), user.RegisterInput{
		Name:        req.Name,
		Email:       req.Email,
		Password:    req.Password,
		CPF:         req.CPF,
		CountryCode: countryCode,
		Phone:       req.Phone,
		DeviceLabel: deviceLabelFromRequest(r),
		IP:          clientIPFromRequest(r),
	})
	if err != nil {
		if errors.Is(err, user.ErrEmailAlreadyExists) {
			writeError(w, http.StatusConflict, "email already registered")
			return
		}
		if errors.Is(err, user.ErrCPFAlreadyExists) {
			writeError(w, http.StatusConflict, "CPF already registered")
			return
		}
		if errors.Is(err, entity.ErrInvalidCPF) {
			writeError(w, http.StatusBadRequest, "invalid CPF")
			return
		}
		writeError(w, http.StatusInternalServerError, "internal server error")
		return
	}

	h.kickOldSessions(output.User.ID, output.RevokedSessionIDs)

	h.setRefreshCookie(w, output.TokenPair.RefreshToken)
	writeJSON(w, http.StatusCreated, dto.AuthResponse{
		AccessToken: output.TokenPair.AccessToken,
		User:        toUserResponse(output.User),
	})
}

func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var req dto.LoginRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.Email == "" || req.Password == "" {
		writeError(w, http.StatusBadRequest, "email and password are required")
		return
	}

	output, err := h.loginUC.Execute(r.Context(), user.LoginInput{
		Email:       req.Email,
		Password:    req.Password,
		DeviceLabel: deviceLabelFromRequest(r),
		IP:          clientIPFromRequest(r),
	})
	if err != nil {
		if errors.Is(err, user.ErrInvalidCredentials) {
			writeError(w, http.StatusUnauthorized, "invalid email or password")
			return
		}
		writeError(w, http.StatusInternalServerError, "internal server error")
		return
	}

	h.kickOldSessions(output.User.ID, output.RevokedSessionIDs)

	h.setRefreshCookie(w, output.TokenPair.RefreshToken)
	writeJSON(w, http.StatusOK, dto.AuthResponse{
		AccessToken: output.TokenPair.AccessToken,
		User:        toUserResponse(output.User),
	})
}

// kickOldSessions broadcasts session_revoked over SSE so devices that lost
// the single-active-session race redirect to /login immediately. The next
// refresh attempt also fails (DB row revoked) — this is the fast path.
func (h *AuthHandler) kickOldSessions(userID uuid.UUID, revoked []uuid.UUID) {
	if h.sseHub == nil {
		return
	}
	for _, sid := range revoked {
		h.sseHub.BroadcastUser(userID, sse.UserEvent{
			Type:      "session_revoked",
			SessionID: sid.String(),
			Message:   "logged in on another device",
		})
	}
}

func (h *AuthHandler) Refresh(w http.ResponseWriter, r *http.Request) {
	cookie, err := r.Cookie(refreshTokenCookieName)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "missing refresh token")
		return
	}

	output, err := h.refreshUC.ExecuteWith(r.Context(), user.RefreshInput{
		RefreshToken: cookie.Value,
		DeviceLabel:  deviceLabelFromRequest(r),
		IP:           clientIPFromRequest(r),
	})
	if err != nil {
		h.clearRefreshCookie(w)
		writeError(w, http.StatusUnauthorized, "invalid refresh token")
		return
	}

	h.setRefreshCookie(w, output.TokenPair.RefreshToken)
	// The admin cookie carries an access token, which lives 15 minutes, while the
	// cookie itself lasts 8 hours. Without re-issuing it here an operator is
	// bounced to /admin/login a quarter of an hour into every session. Rewriting
	// it grants nothing: the role travels inside the JWT, so a buyer's token
	// still fails the role check in the Next proxy.
	if _, err := r.Cookie(adminTokenCookieName); err == nil {
		h.setAdminTokenCookie(w, output.TokenPair.AccessToken)
	}
	writeJSON(w, http.StatusOK, map[string]string{
		"accessToken": output.TokenPair.AccessToken,
	})
}

func (h *AuthHandler) Logout(w http.ResponseWriter, r *http.Request) {
	if cookie, err := r.Cookie(refreshTokenCookieName); err == nil && h.logoutUC != nil {
		_ = h.logoutUC.Execute(r.Context(), cookie.Value)
	}
	h.clearRefreshCookie(w)
	w.WriteHeader(http.StatusNoContent)
}

func (h *AuthHandler) ForgotPassword(w http.ResponseWriter, r *http.Request) {
	var req dto.ForgotPasswordRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if req.Email == "" {
		writeError(w, http.StatusBadRequest, "email is required")
		return
	}
	// Always return 200 to avoid email enumeration
	_, _ = h.forgotPasswordUC.Execute(r.Context(), req.Email)
	writeJSON(w, http.StatusOK, map[string]string{
		"message": "if this email is registered, a reset link will be sent",
	})
}

func (h *AuthHandler) ResetPassword(w http.ResponseWriter, r *http.Request) {
	var req dto.ResetPasswordRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if req.Token == "" || req.Password == "" {
		writeError(w, http.StatusBadRequest, "token and password are required")
		return
	}
	if err := h.resetPasswordUC.Execute(r.Context(), req.Token, req.Password); err != nil {
		if errors.Is(err, user.ErrInvalidResetToken) {
			writeError(w, http.StatusBadRequest, "invalid or expired reset token")
			return
		}
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"message": "password updated successfully"})
}

func (h *AuthHandler) AdminLogin(w http.ResponseWriter, r *http.Request) {
	var req dto.LoginRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if req.Email == "" || req.Password == "" {
		writeError(w, http.StatusBadRequest, "email and password are required")
		return
	}

	output, err := h.loginUC.Execute(r.Context(), user.LoginInput{
		Email:       req.Email,
		Password:    req.Password,
		DeviceLabel: deviceLabelFromRequest(r),
		IP:          clientIPFromRequest(r),
	})
	if err != nil {
		if errors.Is(err, user.ErrInvalidCredentials) {
			writeError(w, http.StatusUnauthorized, "invalid email or password")
			return
		}
		writeError(w, http.StatusInternalServerError, "internal server error")
		return
	}

	if output.User.Role != entity.UserRoleAdmin && output.User.Role != entity.UserRoleOrganizer &&
		output.User.Role != entity.UserRoleStaff && output.User.Role != entity.UserRolePlatformAdmin {
		writeError(w, http.StatusForbidden, "access restricted to admin, organizer, staff and platform_admin accounts")
		return
	}

	h.kickOldSessions(output.User.ID, output.RevokedSessionIDs)

	h.setAdminTokenCookie(w, output.TokenPair.AccessToken)
	writeJSON(w, http.StatusOK, dto.AuthResponse{
		AccessToken: output.TokenPair.AccessToken,
		User:        toUserResponse(output.User),
	})
}

// AdminSession opens the operator panel for someone who is already signed in,
// so reaching /admin never means typing the same password a second time.
//
// It widens nothing. The backend never reads admin_token — middleware.Auth only
// accepts a bearer token — so the cookie exists purely for the Next proxy to
// decide whether to render /admin/*. Real authorization stays in RequireRole and
// parseAdminOrganizationScope on every API call. This endpoint only swaps
// "prove it with your password again" for "prove it with the session you hold".
func (h *AuthHandler) AdminSession(w http.ResponseWriter, r *http.Request) {
	claims := authmw.GetUserClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	// Read the role from the database rather than from the token. An access
	// token lives 15 minutes, so one minted before a demotion would still claim
	// the old role, and that token is exactly what someone would present here.
	u, err := h.userRepo.GetByID(r.Context(), claims.UserID)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	switch u.Role {
	case entity.UserRoleAdmin, entity.UserRoleOrganizer, entity.UserRoleStaff, entity.UserRolePlatformAdmin:
	default:
		writeError(w, http.StatusForbidden, "access restricted to admin, organizer, staff and platform_admin accounts")
		return
	}

	// Mint a fresh token instead of echoing the caller's. The presented one may
	// predate a promotion, and a fresh one also restarts the 15-minute clock the
	// panel runs on.
	tokenClaims := service.ClaimsFromUser(u)
	tokenClaims.SessionID = claims.SessionID
	pair, err := h.tokenService.GenerateTokenPair(tokenClaims)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "internal server error")
		return
	}

	h.setAdminTokenCookie(w, pair.AccessToken)
	writeJSON(w, http.StatusOK, dto.AuthResponse{
		AccessToken: pair.AccessToken,
		User:        toUserResponse(u),
	})
}

func (h *AuthHandler) AdminLogout(w http.ResponseWriter, r *http.Request) {
	h.clearAdminTokenCookie(w)
	w.WriteHeader(http.StatusNoContent)
}

func (h *AuthHandler) setAdminTokenCookie(w http.ResponseWriter, token string) {
	setAdminTokenCookie(w, token, h.authCookieSecure)
}

func (h *AuthHandler) clearAdminTokenCookie(w http.ResponseWriter) {
	clearAdminTokenCookie(w, h.authCookieSecure)
}

func (h *AuthHandler) setRefreshCookie(w http.ResponseWriter, token string) {
	setRefreshCookie(w, token, h.authCookieSecure)
}

func (h *AuthHandler) clearRefreshCookie(w http.ResponseWriter) {
	clearRefreshCookie(w, h.authCookieSecure)
}

func toUserResponse(u *entity.User) dto.UserResponse {
	resp := dto.UserResponse{
		ID:          u.ID.String(),
		Name:        u.Name,
		Email:       u.Email,
		CPF:         maskCPF(),
		CountryCode: u.CountryCode,
		Phone:       u.Phone,
		Role:        string(u.Role),
		CreatedAt:   u.CreatedAt.Format(time.RFC3339),
	}
	if u.OrganizationID != nil {
		s := u.OrganizationID.String()
		resp.OrganizationID = &s
	}
	return resp
}

func maskCPF() string {
	return "***.***.***-**"
}

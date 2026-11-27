package handler

import (
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"rutas-optimas/internal/domain"
	"rutas-optimas/internal/service"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type RouteHandler struct {
	finder service.RouteFinder
}

func NewRouteHandler(finder service.RouteFinder) *RouteHandler {
	return &RouteHandler{finder: finder}
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func (h *RouteHandler) Health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok", "service": "rutas-optimas-api"})
}

func (h *RouteHandler) Login(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"message": "Method not allowed"})
		return
	}

	var creds struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&creds); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"message": "JSON inválido"})
		return
	}

	validUser := os.Getenv("DEMO_USER")
	if validUser == "" {
		validUser = "admin"
	}
	validPass := os.Getenv("DEMO_PASSWORD")
	if validPass == "" {
		validPass = "interseguro2026"
	}

	if creds.Username != validUser || creds.Password != validPass {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"message": "Credenciales inválidas"})
		return
	}

	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = "super-secret-dev-key-change-in-prod"
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": creds.Username,
		"iss": "rutas-auth",
		"aud": "rutas-api",
		"exp": time.Now().Add(time.Hour).Unix(),
	})
	signed, err := token.SignedString([]byte(secret))
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"message": "Error generando token"})
		return
	}

	isProd := os.Getenv("ENV") == "production"
	http.SetCookie(w, &http.Cookie{
		Name:     "access_token",
		Value:    signed,
		Path:     "/",
		HttpOnly: true,
		Secure:   isProd,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   3600,
	})

	writeJSON(w, http.StatusOK, map[string]string{"message": "Autenticación exitosa", "user": creds.Username})
}

func (h *RouteHandler) Logout(w http.ResponseWriter, _ *http.Request) {
	http.SetCookie(w, &http.Cookie{
		Name:     "access_token",
		Value:    "",
		Path:     "/",
		HttpOnly: true,
		MaxAge:   -1,
	})
	writeJSON(w, http.StatusOK, map[string]string{"message": "Sesión cerrada"})
}

func (h *RouteHandler) OptimalRoute(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"message": "Method not allowed"})
		return
	}

	var req domain.RouteRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"message": "JSON inválido"})
		return
	}

	resp, err := h.finder.FindOptimalRoute(req)
	if err != nil {
		switch {
		case errors.Is(err, domain.ErrInvalidInput):
			writeJSON(w, http.StatusBadRequest, map[string]string{"message": err.Error()})
		case errors.Is(err, domain.ErrUnreachable):
			writeJSON(w, http.StatusUnprocessableEntity, map[string]string{"message": err.Error()})
		default:
			writeJSON(w, http.StatusInternalServerError, map[string]string{"message": "Error interno"})
		}
		return
	}

	writeJSON(w, http.StatusOK, resp)
}

package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	DatabaseURL      string
	RedisURL         string
	JWTSecret        string
	JWTRefreshSecret string

	// Asaas (Brazilian payment gateway)
	AsaasAPIKey       string
	AsaasBaseURL      string
	AsaasWebhookToken string
	AsaasDueDateDays  int

	// Recurring billing for organizations (Asaas /subscriptions).
	// AsaasSubscriptionAmountCents and AsaasSubscriptionCycle define the platform plan.
	AsaasSubscriptionAmountCents int64
	AsaasSubscriptionCycle       string // MONTHLY, YEARLY...

	AppEnv string
	// AuthCookieSecure sets the HttpOnly session cookies' Secure flag. When unset, derived as (AppEnv != "development"). Set AUTH_COOKIE_SECURE=false only for HTTP staging.
	AuthCookieSecure   bool
	Port               int
	AppSeed            bool
	CORSAllowedOrigins []string
	CPFPepper          string
	// PayoutDocumentPepper hashes organization fiscal documents. Kept separate
	// from CPFPepper so a leak of one rainbow table does not unlock the other.
	PayoutDocumentPepper string
	PhoneEncryptionKey   string
	// QRSecret is the HMAC key for rotating ticket QR codes. When unset, the
	// scanner falls back to legacy static codes; when set, buyer apps stream
	// fresh signed payloads over SSE.
	QRSecret string
}

func Load() (*Config, error) {
	port := 8080
	if p := os.Getenv("PORT"); p != "" {
		var err error
		port, err = strconv.Atoi(p)
		if err != nil {
			return nil, fmt.Errorf("invalid PORT: %w", err)
		}
	}

	appEnv := getEnv("APP_ENV", "development")
	cfg := &Config{
		DatabaseURL:                  getEnv("DATABASE_URL", "postgres://catraca:catraca@localhost:5432/catraca?sslmode=disable"),
		RedisURL:                     getEnv("REDIS_URL", "redis://localhost:6379"),
		JWTSecret:                    getEnv("JWT_SECRET", "dev-secret-change-me"),
		JWTRefreshSecret:             getEnv("JWT_REFRESH_SECRET", "dev-refresh-secret-change-me"),
		AsaasAPIKey:                  os.Getenv("ASAAS_API_KEY"),
		AsaasBaseURL:                 getEnv("ASAAS_BASE_URL", "https://api-sandbox.asaas.com/v3"),
		AsaasWebhookToken:            os.Getenv("ASAAS_WEBHOOK_TOKEN"),
		AsaasDueDateDays:             getEnvInt("ASAAS_DUE_DATE_DAYS", 1),
		AsaasSubscriptionAmountCents: int64(getEnvInt("ASAAS_SUBSCRIPTION_AMOUNT_CENTS", 0)),
		AsaasSubscriptionCycle:       getEnv("ASAAS_SUBSCRIPTION_CYCLE", "MONTHLY"),
		AppEnv:                       appEnv,
		AuthCookieSecure:             getEnvBool("AUTH_COOKIE_SECURE", appEnv != "development"),
		Port:                         port,
		AppSeed:                      getEnvBool("APP_SEED", false),
		CORSAllowedOrigins:           getEnvSlice("CORS_ALLOWED_ORIGINS", "http://localhost:3000"),
		CPFPepper:                    getEnv("CPF_PEPPER", "dev-cpf-pepper-change-in-prod"),
		PayoutDocumentPepper:         getEnv("PAYOUT_DOCUMENT_PEPPER", getEnv("CPF_PEPPER", "dev-cpf-pepper-change-in-prod")),
		PhoneEncryptionKey:           getEnv("PHONE_ENCRYPTION_KEY", "catraca-phone-key-change-in-prod"),
		QRSecret:                     getEnv("QR_SECRET", "dev-qr-secret-change-me-at-least-16chars"),
	}

	return cfg, nil
}

func (c *Config) Addr() string {
	return fmt.Sprintf(":%d", c.Port)
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func getEnvBool(key string, fallback bool) bool {
	v := os.Getenv(key)
	if v == "" {
		return fallback
	}
	b, err := strconv.ParseBool(v)
	if err != nil {
		return fallback
	}
	return b
}

func getEnvInt(key string, fallback int) int {
	v := os.Getenv(key)
	if v == "" {
		return fallback
	}
	n, err := strconv.Atoi(v)
	if err != nil {
		return fallback
	}
	return n
}

func getEnvSlice(key, fallback string) []string {
	v := os.Getenv(key)
	if v == "" {
		v = fallback
	}
	parts := strings.Split(v, ",")
	result := make([]string, 0, len(parts))
	for _, p := range parts {
		if trimmed := strings.TrimSpace(p); trimmed != "" {
			result = append(result, trimmed)
		}
	}
	return result
}

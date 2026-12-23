package middleware

import (
	"io"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/gofiber/fiber/v2"
	"github.com/keif/image-optimizer/db"
)

// setupTestApp creates a test Fiber app with API key middleware
func setupTestApp(t *testing.T) (*fiber.App, string) {
	// Initialize database for testing
	if err := os.Setenv("DB_PATH", ":memory:"); err != nil {
		t.Fatalf("Failed to set DB_PATH: %v", err)
	}
	if err := db.Initialize(); err != nil {
		t.Fatalf("Failed to initialize test database: %v", err)
	}

	// Create a test API key
	apiKey, err := db.CreateAPIKey("Test Key")
	if err != nil {
		t.Fatalf("Failed to create test API key: %v", err)
	}

	// Enable API key authentication for testing
	if err := os.Setenv("API_KEY_AUTH_ENABLED", "true"); err != nil {
		t.Fatalf("Failed to set API_KEY_AUTH_ENABLED: %v", err)
	}

	app := fiber.New()
	app.Use(RequireAPIKey())

	// Test routes
	app.Post("/api/keys", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"message": "POST /api/keys"})
	})

	app.Get("/api/keys", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"message": "GET /api/keys"})
	})

	app.Delete("/api/keys/:id", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"message": "DELETE /api/keys"})
	})

	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok"})
	})

	app.Post("/optimize", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"message": "POST /optimize"})
	})

	return app, apiKey.Key
}

// TestAPIKeyMiddleware_BypassRules tests method-specific bypass rules
func TestAPIKeyMiddleware_BypassRules(t *testing.T) {
	app, validAPIKey := setupTestApp(t)
	defer func() { _ = db.Close() }()

	tests := []struct {
		name           string
		method         string
		path           string
		apiKey         string
		expectedStatus int
		description    string
	}{
		// POST /api/keys needs a key once an active key exists
		{
			name:           "POST /api/keys without auth",
			method:         "POST",
			path:           "/api/keys",
			apiKey:         "",
			expectedStatus: 401,
			description:    "POST /api/keys should require authentication once a key exists",
		},
		{
			name:           "POST /api/keys with valid auth",
			method:         "POST",
			path:           "/api/keys",
			apiKey:         validAPIKey,
			expectedStatus: 200,
			description:    "POST /api/keys should work with valid API key",
		},
		// GET /api/keys should require auth
		{
			name:           "GET /api/keys without auth",
			method:         "GET",
			path:           "/api/keys",
			apiKey:         "",
			expectedStatus: 401,
			description:    "GET /api/keys should require authentication",
		},
		{
			name:           "GET /api/keys with valid auth",
			method:         "GET",
			path:           "/api/keys",
			apiKey:         validAPIKey,
			expectedStatus: 200,
			description:    "GET /api/keys should work with valid API key",
		},
		// DELETE /api/keys/:id should require auth
		{
			name:           "DELETE /api/keys/:id without auth",
			method:         "DELETE",
			path:           "/api/keys/1",
			apiKey:         "",
			expectedStatus: 401,
			description:    "DELETE /api/keys should require authentication",
		},
		{
			name:           "DELETE /api/keys/:id with valid auth",
			method:         "DELETE",
			path:           "/api/keys/1",
			apiKey:         validAPIKey,
			expectedStatus: 200,
			description:    "DELETE /api/keys should work with valid API key",
		},
		// /health should bypass auth for all methods
		{
			name:           "GET /health without auth",
			method:         "GET",
			path:           "/health",
			apiKey:         "",
			expectedStatus: 200,
			description:    "GET /health should allow unauthenticated requests",
		},
		// /optimize should require auth by default (secure by default)
		{
			name:           "POST /optimize without auth",
			method:         "POST",
			path:           "/optimize",
			apiKey:         "",
			expectedStatus: 401,
			description:    "POST /optimize should require authentication (secure by default)",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest(tt.method, tt.path, nil)
			if tt.apiKey != "" {
				req.Header.Set("Authorization", "Bearer "+tt.apiKey)
			}

			resp, err := app.Test(req)
			if err != nil {
				t.Fatalf("Request failed: %v", err)
			}
			defer func() { _ = resp.Body.Close() }()

			if resp.StatusCode != tt.expectedStatus {
				body, _ := io.ReadAll(resp.Body)
				t.Errorf("%s: expected status %d, got %d\nResponse: %s",
					tt.description, tt.expectedStatus, resp.StatusCode, string(body))
			}
		})
	}
}

// TestAPIKeyMiddleware_InvalidKey tests that invalid keys are rejected
func TestAPIKeyMiddleware_InvalidKey(t *testing.T) {
	app, _ := setupTestApp(t)
	defer func() { _ = db.Close() }()

	req := httptest.NewRequest("GET", "/api/keys", nil)
	req.Header.Set("Authorization", "Bearer sk_invalid_key_12345")

	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("Request failed: %v", err)
	}
	defer func() { _ = resp.Body.Close() }()

	if resp.StatusCode != 401 {
		t.Errorf("Expected status 401 for invalid API key, got %d", resp.StatusCode)
	}

	body, _ := io.ReadAll(resp.Body)
	if !strings.Contains(string(body), "Invalid or revoked API key") {
		t.Errorf("Expected error message about invalid key, got: %s", string(body))
	}
}

// TestAPIKeyMiddleware_RevokedKey tests that revoked keys are rejected
func TestAPIKeyMiddleware_RevokedKey(t *testing.T) {
	app, validAPIKey := setupTestApp(t)
	defer func() { _ = db.Close() }()

	// Revoke the key
	if err := db.RevokeAPIKey(1); err != nil {
		t.Fatalf("Failed to revoke API key: %v", err)
	}

	req := httptest.NewRequest("GET", "/api/keys", nil)
	req.Header.Set("Authorization", "Bearer "+validAPIKey)

	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("Request failed: %v", err)
	}
	defer func() { _ = resp.Body.Close() }()

	if resp.StatusCode != 401 {
		t.Errorf("Expected status 401 for revoked API key, got %d", resp.StatusCode)
	}

	body, _ := io.ReadAll(resp.Body)
	if !strings.Contains(string(body), "Invalid or revoked API key") {
		t.Errorf("Expected error message about revoked key, got: %s", string(body))
	}
}

// TestAPIKeyMiddleware_BearerAndDirectFormat tests both auth header formats
func TestAPIKeyMiddleware_BearerAndDirectFormat(t *testing.T) {
	app, validAPIKey := setupTestApp(t)
	defer func() { _ = db.Close() }()

	tests := []struct {
		name      string
		authValue string
	}{
		{"Bearer format", "Bearer " + validAPIKey},
		{"Direct format", validAPIKey},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest("GET", "/api/keys", nil)
			req.Header.Set("Authorization", tt.authValue)

			resp, err := app.Test(req)
			if err != nil {
				t.Fatalf("Request failed: %v", err)
			}
			defer func() { _ = resp.Body.Close() }()

			if resp.StatusCode != 200 {
				body, _ := io.ReadAll(resp.Body)
				t.Errorf("Expected status 200 for %s, got %d\nResponse: %s",
					tt.name, resp.StatusCode, string(body))
			}
		})
	}
}

// TestAPIKeyMiddleware_Disabled tests that middleware can be disabled
func TestAPIKeyMiddleware_Disabled(t *testing.T) {
	// Disable API key authentication
	if err := os.Setenv("API_KEY_AUTH_ENABLED", "false"); err != nil {
		t.Fatalf("Failed to set API_KEY_AUTH_ENABLED: %v", err)
	}
	defer func() { _ = os.Setenv("API_KEY_AUTH_ENABLED", "true") }()

	if err := os.Setenv("DB_PATH", ":memory:"); err != nil {
		t.Fatalf("Failed to set DB_PATH: %v", err)
	}
	if err := db.Initialize(); err != nil {
		t.Fatalf("Failed to initialize test database: %v", err)
	}
	defer func() { _ = db.Close() }()

	app := fiber.New()
	app.Use(RequireAPIKey())

	app.Get("/api/keys", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"message": "GET /api/keys"})
	})

	// Should work without API key when disabled
	req := httptest.NewRequest("GET", "/api/keys", nil)
	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("Request failed: %v", err)
	}
	defer func() { _ = resp.Body.Close() }()

	if resp.StatusCode != 200 {
		t.Errorf("Expected status 200 when auth is disabled, got %d", resp.StatusCode)
	}
}

// TestAPIKeyMiddleware_PublicOptimizationEnabled tests PUBLIC_OPTIMIZATION_ENABLED
func TestAPIKeyMiddleware_PublicOptimizationEnabled(t *testing.T) {
	// Enable public optimization mode
	if err := os.Setenv("PUBLIC_OPTIMIZATION_ENABLED", "true"); err != nil {
		t.Fatalf("Failed to set PUBLIC_OPTIMIZATION_ENABLED: %v", err)
	}
	if err := os.Setenv("API_KEY_AUTH_ENABLED", "true"); err != nil {
		t.Fatalf("Failed to set API_KEY_AUTH_ENABLED: %v", err)
	}
	defer func() { _ = os.Unsetenv("PUBLIC_OPTIMIZATION_ENABLED") }()
	defer func() { _ = os.Unsetenv("API_KEY_AUTH_ENABLED") }()

	if err := os.Setenv("DB_PATH", ":memory:"); err != nil {
		t.Fatalf("Failed to set DB_PATH: %v", err)
	}
	if err := db.Initialize(); err != nil {
		t.Fatalf("Failed to initialize test database: %v", err)
	}
	defer func() { _ = db.Close() }()

	app := fiber.New()
	app.Use(RequireAPIKey())

	app.Post("/optimize", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"message": "POST /optimize"})
	})

	app.Post("/batch-optimize", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"message": "POST /batch-optimize"})
	})

	tests := []struct {
		name           string
		path           string
		expectedStatus int
	}{
		{
			name:           "/optimize without auth",
			path:           "/optimize",
			expectedStatus: 200,
		},
		{
			name:           "/batch-optimize without auth",
			path:           "/batch-optimize",
			expectedStatus: 200,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest("POST", tt.path, nil)
			resp, err := app.Test(req)
			if err != nil {
				t.Fatalf("Request failed: %v", err)
			}
			defer func() { _ = resp.Body.Close() }()

			if resp.StatusCode != tt.expectedStatus {
				body, _ := io.ReadAll(resp.Body)
				t.Errorf("Expected status %d, got %d. Response: %s",
					tt.expectedStatus, resp.StatusCode, string(body))
			}
		})
	}
}

// TestAPIKeyMiddleware_TrustedOrigins tests origin-based bypass
func TestAPIKeyMiddleware_TrustedOrigins(t *testing.T) {
	// Set trusted origins
	if err := os.Setenv("TRUSTED_ORIGINS", "https://sosquishy.io,https://www.sosquishy.io,http://localhost:3000"); err != nil {
		t.Fatalf("Failed to set TRUSTED_ORIGINS: %v", err)
	}
	if err := os.Setenv("API_KEY_AUTH_ENABLED", "true"); err != nil {
		t.Fatalf("Failed to set API_KEY_AUTH_ENABLED: %v", err)
	}
	defer func() { _ = os.Unsetenv("TRUSTED_ORIGINS") }()
	defer func() { _ = os.Unsetenv("API_KEY_AUTH_ENABLED") }()

	if err := os.Setenv("DB_PATH", ":memory:"); err != nil {
		t.Fatalf("Failed to set DB_PATH: %v", err)
	}
	if err := db.Initialize(); err != nil {
		t.Fatalf("Failed to initialize test database: %v", err)
	}
	defer func() { _ = db.Close() }()

	app := fiber.New()
	app.Use(RequireAPIKey())

	app.Post("/optimize", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"message": "POST /optimize"})
	})

	tests := []struct {
		name           string
		origin         string
		referer        string
		expectedStatus int
		description    string
	}{
		{
			name:           "Trusted origin exact match",
			origin:         "https://sosquishy.io",
			referer:        "",
			expectedStatus: 200,
			description:    "Exact match of trusted origin should bypass auth",
		},
		{
			name:           "Trusted origin with www",
			origin:         "https://www.sosquishy.io",
			referer:        "",
			expectedStatus: 200,
			description:    "www subdomain should work if explicitly listed",
		},
		{
			name:           "Localhost trusted origin",
			origin:         "http://localhost:3000",
			referer:        "",
			expectedStatus: 200,
			description:    "Localhost should work for development",
		},
		{
			name:           "Untrusted origin",
			origin:         "https://evil.com",
			referer:        "",
			expectedStatus: 401,
			description:    "Untrusted origin should require API key",
		},
		{
			name:           "No origin header",
			origin:         "",
			referer:        "",
			expectedStatus: 401,
			description:    "Missing origin should require API key",
		},
		{
			name:           "Trusted referer",
			origin:         "",
			referer:        "https://sosquishy.io/page",
			expectedStatus: 200,
			description:    "Referer from trusted origin should bypass auth",
		},
		{
			name:           "Untrusted referer",
			origin:         "",
			referer:        "https://evil.com/page",
			expectedStatus: 401,
			description:    "Referer from untrusted origin should require API key",
		},
		{
			name:           "Both origin and referer trusted",
			origin:         "https://sosquishy.io",
			referer:        "https://sosquishy.io/page",
			expectedStatus: 200,
			description:    "Both trusted should bypass auth",
		},
		{
			name:           "Origin trusted, referer untrusted",
			origin:         "https://sosquishy.io",
			referer:        "https://evil.com/page",
			expectedStatus: 200,
			description:    "Origin takes precedence",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest("POST", "/optimize", nil)
			if tt.origin != "" {
				req.Header.Set("Origin", tt.origin)
			}
			if tt.referer != "" {
				req.Header.Set("Referer", tt.referer)
			}

			resp, err := app.Test(req)
			if err != nil {
				t.Fatalf("Request failed: %v", err)
			}
			defer func() { _ = resp.Body.Close() }()

			if resp.StatusCode != tt.expectedStatus {
				body, _ := io.ReadAll(resp.Body)
				t.Errorf("%s: expected status %d, got %d\nResponse: %s",
					tt.description, tt.expectedStatus, resp.StatusCode, string(body))
			}
		})
	}
}

// TestAPIKeyMiddleware_WildcardOrigins tests wildcard subdomain support
func TestAPIKeyMiddleware_WildcardOrigins(t *testing.T) {
	// Set trusted origins with wildcard
	if err := os.Setenv("TRUSTED_ORIGINS", "https://*.sosquishy.io"); err != nil {
		t.Fatalf("Failed to set TRUSTED_ORIGINS: %v", err)
	}
	if err := os.Setenv("API_KEY_AUTH_ENABLED", "true"); err != nil {
		t.Fatalf("Failed to set API_KEY_AUTH_ENABLED: %v", err)
	}
	defer func() { _ = os.Unsetenv("TRUSTED_ORIGINS") }()
	defer func() { _ = os.Unsetenv("API_KEY_AUTH_ENABLED") }()

	if err := os.Setenv("DB_PATH", ":memory:"); err != nil {
		t.Fatalf("Failed to set DB_PATH: %v", err)
	}
	if err := db.Initialize(); err != nil {
		t.Fatalf("Failed to initialize test database: %v", err)
	}
	defer func() { _ = db.Close() }()

	app := fiber.New()
	app.Use(RequireAPIKey())

	app.Post("/optimize", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"message": "POST /optimize"})
	})

	tests := []struct {
		name           string
		origin         string
		expectedStatus int
		description    string
	}{
		{
			name:           "www subdomain",
			origin:         "https://www.sosquishy.io",
			expectedStatus: 200,
			description:    "www subdomain should match wildcard",
		},
		{
			name:           "api subdomain",
			origin:         "https://api.sosquishy.io",
			expectedStatus: 200,
			description:    "api subdomain should match wildcard",
		},
		{
			name:           "app subdomain",
			origin:         "https://app.sosquishy.io",
			expectedStatus: 200,
			description:    "app subdomain should match wildcard",
		},
		{
			name:           "bare domain",
			origin:         "https://sosquishy.io",
			expectedStatus: 200,
			description:    "bare domain should match wildcard",
		},
		{
			name:           "different domain",
			origin:         "https://www.evil.com",
			expectedStatus: 401,
			description:    "different domain should not match wildcard",
		},
		{
			name:           "different TLD",
			origin:         "https://www.sosquishy.com",
			expectedStatus: 401,
			description:    "different TLD should not match wildcard",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest("POST", "/optimize", nil)
			req.Header.Set("Origin", tt.origin)

			resp, err := app.Test(req)
			if err != nil {
				t.Fatalf("Request failed: %v", err)
			}
			defer func() { _ = resp.Body.Close() }()

			if resp.StatusCode != tt.expectedStatus {
				body, _ := io.ReadAll(resp.Body)
				t.Errorf("%s: expected status %d, got %d\nResponse: %s",
					tt.description, tt.expectedStatus, resp.StatusCode, string(body))
			}
		})
	}
}

// TestHelperFunctions tests the origin and referer matching helpers
func TestHelperFunctions(t *testing.T) {
	t.Run("matchesOrigin", func(t *testing.T) {
		tests := []struct {
			origin   string
			trusted  string
			expected bool
		}{
			{"https://sosquishy.io", "https://sosquishy.io", true},
			{"https://www.sosquishy.io", "https://www.sosquishy.io", true},
			{"https://sosquishy.io", "https://www.sosquishy.io", false},
			{"", "https://sosquishy.io", false},
			{"https://sosquishy.io", "", false},
			{"https://evil.com", "https://sosquishy.io", false},
			// Wildcard tests
			{"https://www.sosquishy.io", "https://*.sosquishy.io", true},
			{"https://api.sosquishy.io", "https://*.sosquishy.io", true},
			{"https://sosquishy.io", "https://*.sosquishy.io", true},
			{"https://evil.com", "https://*.sosquishy.io", false},
		}

		for _, tt := range tests {
			result := matchesOrigin(tt.origin, tt.trusted)
			if result != tt.expected {
				t.Errorf("matchesOrigin(%q, %q) = %v, expected %v",
					tt.origin, tt.trusted, result, tt.expected)
			}
		}
	})

	t.Run("matchesReferer", func(t *testing.T) {
		tests := []struct {
			referer  string
			trusted  string
			expected bool
		}{
			{"https://sosquishy.io/page", "https://sosquishy.io", true},
			{"https://sosquishy.io/path/to/page", "https://sosquishy.io", true},
			{"https://www.sosquishy.io/page", "https://www.sosquishy.io", true},
			{"https://sosquishy.io", "https://sosquishy.io", true},
			{"", "https://sosquishy.io", false},
			{"https://sosquishy.io/page", "", false},
			{"https://evil.com/page", "https://sosquishy.io", false},
			{"not-a-url", "https://sosquishy.io", false},
		}

		for _, tt := range tests {
			result := matchesReferer(tt.referer, tt.trusted)
			if result != tt.expected {
				t.Errorf("matchesReferer(%q, %q) = %v, expected %v",
					tt.referer, tt.trusted, result, tt.expected)
			}
		}
	})
}

// TestAPIKeyMiddleware_BootstrapOnly checks that keys can be created without
// auth only while no active key exists.
func TestAPIKeyMiddleware_BootstrapOnly(t *testing.T) {
	if err := os.Setenv("DB_PATH", ":memory:"); err != nil {
		t.Fatalf("Failed to set DB_PATH: %v", err)
	}
	if err := os.Setenv("API_KEY_AUTH_ENABLED", "true"); err != nil {
		t.Fatalf("Failed to set API_KEY_AUTH_ENABLED: %v", err)
	}
	defer func() { _ = os.Unsetenv("API_KEY_AUTH_ENABLED") }()
	if err := db.Initialize(); err != nil {
		t.Fatalf("Failed to initialize test database: %v", err)
	}
	defer func() { _ = db.Close() }()

	app := fiber.New()
	app.Use(RequireAPIKey())
	app.Post("/api/keys", func(c *fiber.Ctx) error {
		return c.SendStatus(fiber.StatusCreated)
	})

	post := func(path, apiKey, origin string) int {
		t.Helper()
		req := httptest.NewRequest("POST", path, nil)
		if apiKey != "" {
			req.Header.Set("Authorization", "Bearer "+apiKey)
		}
		if origin != "" {
			req.Header.Set("Origin", origin)
		}
		resp, err := app.Test(req)
		if err != nil {
			t.Fatalf("Request failed: %v", err)
		}
		_ = resp.Body.Close()
		return resp.StatusCode
	}

	// Empty table: the first key can be created without auth.
	if got := post("/api/keys", "", ""); got != fiber.StatusCreated {
		t.Fatalf("empty table: expected 201, got %d", got)
	}

	key, err := db.CreateAPIKey("first")
	if err != nil {
		t.Fatalf("Failed to create API key: %v", err)
	}

	// An active key exists: creation now needs a key, whatever the path spelling.
	for _, path := range []string{"/api/keys", "/api/keys/", "/API/KEYS"} {
		if got := post(path, "", ""); got != fiber.StatusUnauthorized {
			t.Errorf("active key, %s without auth: expected 401, got %d", path, got)
		}
	}
	if got := post("/api/keys", "sk_not_a_real_key", ""); got != fiber.StatusUnauthorized {
		t.Errorf("active key, invalid key: expected 401, got %d", got)
	}
	if got := post("/api/keys", key.Key, ""); got != fiber.StatusCreated {
		t.Errorf("active key, valid key: expected 201, got %d", got)
	}

	// Only revoked keys left: bootstrap opens again so the operator isn't locked out.
	if err := db.RevokeAPIKey(key.ID); err != nil {
		t.Fatalf("Failed to revoke API key: %v", err)
	}
	if got := post("/api/keys", "", ""); got != fiber.StatusCreated {
		t.Errorf("only revoked keys: expected 201, got %d", got)
	}
}

// TestAPIKeyMiddleware_ForgedOriginWithoutTrustedOrigins checks that, with
// TRUSTED_ORIGINS unset (as in production), a forged Origin header does not
// skip the key check on protected routes.
func TestAPIKeyMiddleware_ForgedOriginWithoutTrustedOrigins(t *testing.T) {
	_ = os.Unsetenv("TRUSTED_ORIGINS")
	app, _ := setupTestApp(t)
	defer func() { _ = db.Close() }()

	for _, tc := range []struct{ method, path string }{
		{"GET", "/api/keys"},
		{"POST", "/api/keys"},
		{"DELETE", "/api/keys/1"},
	} {
		req := httptest.NewRequest(tc.method, tc.path, nil)
		req.Header.Set("Origin", "https://sosquishy.io")
		req.Header.Set("Referer", "https://sosquishy.io/")
		resp, err := app.Test(req)
		if err != nil {
			t.Fatalf("Request failed: %v", err)
		}
		_ = resp.Body.Close()
		if resp.StatusCode != fiber.StatusUnauthorized {
			t.Errorf("%s %s with forged Origin: expected 401, got %d", tc.method, tc.path, resp.StatusCode)
		}
	}
}

package routes

import (
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/gofiber/fiber/v2"
	"github.com/keif/image-optimizer/db"
	"github.com/keif/image-optimizer/middleware"
)

// TestCreateAPIKey_StaleBootstrap covers a request the middleware let through
// as a bootstrap, where another key was created before the handler ran.
func TestCreateAPIKey_StaleBootstrap(t *testing.T) {
	if err := os.Setenv("DB_PATH", ":memory:"); err != nil {
		t.Fatalf("Failed to set DB_PATH: %v", err)
	}
	if err := db.Initialize(); err != nil {
		t.Fatalf("Failed to initialize test database: %v", err)
	}
	defer func() { _ = db.Close() }()

	app := fiber.New()
	app.Use(func(c *fiber.Ctx) error {
		c.Locals(middleware.BootstrapLocalKey, true)
		return c.Next()
	})
	RegisterAPIKeyRoutes(app)

	post := func() int {
		req := httptest.NewRequest("POST", "/api/keys", strings.NewReader(`{"name":"k"}`))
		req.Header.Set("Content-Type", "application/json")
		resp, err := app.Test(req)
		if err != nil {
			t.Fatalf("Request failed: %v", err)
		}
		_ = resp.Body.Close()
		return resp.StatusCode
	}

	if got := post(); got != fiber.StatusCreated {
		t.Fatalf("first bootstrap: expected 201, got %d", got)
	}
	if got := post(); got != fiber.StatusUnauthorized {
		t.Errorf("stale bootstrap: expected 401, got %d", got)
	}
}

package middleware

import (
	"io"
	"net/http/httptest"
	"testing"

	"github.com/gofiber/fiber/v2"
)

// testPeer is the TCP peer address fiber's app.Test reports for every request.
const testPeer = "0.0.0.0"

// newProxyTestApp builds an app the way main does, with a limit of one request
// per client and a handler that echoes the resolved client address.
func newProxyTestApp(t *testing.T, trustedProxies string) *fiber.App {
	t.Helper()
	t.Setenv("TRUSTED_PROXIES", trustedProxies)
	t.Setenv("RATE_LIMIT_ENABLED", "true")
	t.Setenv("RATE_LIMIT_MAX", "1")
	t.Setenv("RATE_LIMIT_WINDOW", "1m")

	app := fiber.New(WithTrustedProxies(fiber.Config{}))
	app.Use(NewRateLimiter())
	app.Get("/", func(c *fiber.Ctx) error { return c.SendString(c.IP()) })
	return app
}

// get sends a request, with X-Forwarded-For when forwardedFor is non-empty.
func get(t *testing.T, app *fiber.App, forwardedFor string) (int, string) {
	t.Helper()
	req := httptest.NewRequest(fiber.MethodGet, "/", nil)
	if forwardedFor != "" {
		req.Header.Set(fiber.HeaderXForwardedFor, forwardedFor)
	}
	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("request failed: %v", err)
	}
	defer func() { _ = resp.Body.Close() }()
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		t.Fatalf("reading body: %v", err)
	}
	return resp.StatusCode, string(body)
}

func TestRateLimitSeparatesClientsBehindTrustedProxy(t *testing.T) {
	app := newProxyTestApp(t, testPeer)

	for _, client := range []string{"203.0.113.1", "203.0.113.2"} {
		if status, _ := get(t, app, client); status != fiber.StatusOK {
			t.Errorf("first request from %s: got %d, want 200", client, status)
		}
	}
	if status, _ := get(t, app, "203.0.113.1"); status != fiber.StatusTooManyRequests {
		t.Errorf("second request from same client: got %d, want 429", status)
	}
}

func TestRateLimitIgnoresForwardedHeaderFromUntrustedPeer(t *testing.T) {
	for name, trusted := range map[string]string{
		"no proxy configured": "",
		"other proxy trusted": "10.203.80.1",
		"other range trusted": "10.203.80.0/24",
		"invalid entries":     "not-an-ip, 10.0.0.0/99,,",
	} {
		t.Run(name, func(t *testing.T) {
			app := newProxyTestApp(t, trusted)

			if status, ip := get(t, app, "203.0.113.1"); status != fiber.StatusOK || ip != testPeer {
				t.Errorf("got %d %q, want 200 with peer address %q", status, ip, testPeer)
			}
			if status, _ := get(t, app, "203.0.113.2"); status != fiber.StatusTooManyRequests {
				t.Errorf("rotating the header: got %d, want 429", status)
			}
		})
	}
}

func TestClientIPResolution(t *testing.T) {
	tests := []struct {
		name, trusted, forwardedFor, want string
	}{
		{"no proxy, no header", "", "", testPeer},
		{"trusted proxy, IPv4", testPeer, "203.0.113.1", "203.0.113.1"},
		{"trusted proxy, IPv6", testPeer, "2001:db8::1", "2001:db8::1"},
		{"trusted CIDR in a spaced list", "10.0.0.1, 0.0.0.0/8", "203.0.113.1", "203.0.113.1"},
		{"missing header falls back to peer", testPeer, "", testPeer},
		{"garbage falls back to peer", testPeer, "<script>", testPeer},
		// Caddy's {remote} placeholder has this form; {remote_host} is required.
		{"host:port falls back to peer", testPeer, "203.0.113.1:54321", testPeer},
		{"bracketed IPv6 with port falls back to peer", testPeer, "[2001:db8::1]:54321", testPeer},
		// Fiber takes the leftmost valid entry, so the proxy must overwrite the
		// header instead of appending to what the client sent.
		{"multiple values use the leftmost", testPeer, "203.0.113.1, 198.51.100.7", "203.0.113.1"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			app := newProxyTestApp(t, tt.trusted)
			if status, ip := get(t, app, tt.forwardedFor); status != fiber.StatusOK || ip != tt.want {
				t.Errorf("got %d %q, want 200 %q", status, ip, tt.want)
			}
		})
	}
}

// The standalone binary has no proxy in front and uses a plain fiber.Config.
func TestRateLimitWithPlainConfigUsesPeerAddress(t *testing.T) {
	t.Setenv("RATE_LIMIT_ENABLED", "true")
	t.Setenv("RATE_LIMIT_MAX", "1")

	app := fiber.New()
	app.Use(NewRateLimiter())
	app.Get("/", func(c *fiber.Ctx) error { return c.SendString(c.IP()) })

	if status, ip := get(t, app, "203.0.113.1"); status != fiber.StatusOK || ip != testPeer {
		t.Errorf("got %d %q, want 200 with peer address %q", status, ip, testPeer)
	}
	if status, _ := get(t, app, "203.0.113.2"); status != fiber.StatusTooManyRequests {
		t.Errorf("spoofed header got a new bucket: got %d, want 429", status)
	}
}

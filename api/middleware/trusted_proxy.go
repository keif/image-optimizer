package middleware

import (
	"os"
	"strings"

	"github.com/gofiber/fiber/v2"
)

// WithTrustedProxies returns cfg set up so that c.IP() is the real client
// address behind a reverse proxy.
//
// TRUSTED_PROXIES is a comma-separated list of proxy IPs or CIDR ranges. Only
// requests whose TCP peer is in that list have their X-Forwarded-* headers
// honored; everyone else is identified by their connection address. When it is
// empty, no forwarded header is trusted.
//
// Fiber uses the leftmost valid address in X-Forwarded-For, so the proxy must
// overwrite that header with a bare IP (no port) rather than append to it. A
// value without a valid IP falls back to the peer address.
func WithTrustedProxies(cfg fiber.Config) fiber.Config {
	cfg.EnableTrustedProxyCheck = true
	cfg.EnableIPValidation = true
	cfg.ProxyHeader = fiber.HeaderXForwardedFor

	for _, proxy := range strings.Split(os.Getenv("TRUSTED_PROXIES"), ",") {
		if proxy = strings.TrimSpace(proxy); proxy != "" {
			cfg.TrustedProxies = append(cfg.TrustedProxies, proxy)
		}
	}
	return cfg
}

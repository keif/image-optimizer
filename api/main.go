// Package main is the entry point for the Image Optimizer API server.
package main

import (
	"log"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/compress"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/keif/image-optimizer/db"
	"github.com/keif/image-optimizer/middleware"
	"github.com/keif/image-optimizer/routes"

	_ "github.com/keif/image-optimizer/docs" // Import generated swagger docs
	fiberswagger "github.com/swaggo/fiber-swagger"
)

// Build-time variables (set via ldflags during build)
var (
	version   = "dev"
	commit    = "none"
	buildTime = "unknown"
)

// @title Image Optimizer API
// @version 1.0
// @description High-performance image optimization service with format conversion, resizing, and quality adjustment
// @termsOfService http://swagger.io/terms/

// @contact.name API Support
// @contact.url http://github.com/keif/image-optimizer/issues
// @contact.email support@example.com

// @license.name MIT
// @license.url https://opensource.org/licenses/MIT

// @host localhost:8080
// @BasePath /
// @schemes http https

func main() {
	// Log version information on startup
	log.Printf("Image Optimizer API")
	log.Printf("Version: %s", version)
	log.Printf("Commit: %s", commit)
	log.Printf("Build Time: %s", buildTime)

	// Initialize database
	if err := db.Initialize(); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer func() {
		if err := db.Close(); err != nil {
			log.Printf("warning: failed to close database: %v", err)
		}
	}()

	app := fiber.New(middleware.WithTrustedProxies(fiber.Config{
		AppName:      "Image Optimizer API v1.0",
		BodyLimit:    20 * 1024 * 1024, // 20MB limit for large spritesheet uploads (matches Caddy)
		ReadTimeout:  7 * time.Minute,  // 7 minute read timeout for large file uploads
		WriteTimeout: 7 * time.Minute,  // 7 minute write timeout for processing large sprites (100MP+)
		IdleTimeout:  10 * time.Minute, // 10 minute idle timeout
	}))

	// Middleware
	app.Use(logger.New())

	// Response compression (gzip, deflate, brotli)
	// Compresses JSON responses and reduces bandwidth by 60-80%
	app.Use(compress.New(compress.Config{
		Level: compress.LevelBestSpeed, // Balance between speed and compression
	}))

	// Security headers middleware
	app.Use(func(c *fiber.Ctx) error {
		c.Set("X-Content-Type-Options", "nosniff")
		c.Set("X-Frame-Options", "DENY")
		c.Set("X-XSS-Protection", "1; mode=block")
		c.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		// Only set HSTS if running over HTTPS
		if c.Protocol() == "https" {
			c.Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
		}
		return c.Next()
	})

	// Configure CORS with environment variable support
	allowedOrigins := os.Getenv("CORS_ORIGINS")
	if allowedOrigins == "" {
		allowedOrigins = "http://localhost:3000,http://localhost:8080"
	}
	log.Printf("CORS Origins: %s", strconv.Quote(allowedOrigins))

	// Custom CORS middleware that ALWAYS adds headers (even on errors)
	app.Use(func(c *fiber.Ctx) error {
		origin := c.Get("Origin")

		// Check if origin is allowed
		if origin != "" && strings.Contains(allowedOrigins, origin) {
			c.Set("Access-Control-Allow-Origin", origin)
			c.Set("Access-Control-Allow-Credentials", "true")
			c.Set("Access-Control-Allow-Headers", "Origin,Content-Type,Accept,Authorization")
			c.Set("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
		}

		// Handle preflight
		if c.Method() == "OPTIONS" {
			return c.SendStatus(fiber.StatusNoContent)
		}

		return c.Next()
	})
	app.Use(middleware.NewRateLimiter())
	app.Use(middleware.RequireAPIKey())
	app.Use(middleware.NewMetricsCollector())

	// Health check endpoint with version information
	app.Get("/health", routes.HealthHandler(version, commit))

	// Swagger documentation endpoint
	app.Get("/swagger/*", fiberswagger.WrapHandler)

	// Register routes
	routes.RegisterOptimizeRoutes(app)
	routes.RegisterAPIKeyRoutes(app)
	routes.SetupSpritesheetRoutes(app)
	routes.SetupMetricsRoutes(app)
	routes.SetupAdminRoutes(app)

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Starting server on port %s", strconv.Quote(port))
	if err := app.Listen(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}

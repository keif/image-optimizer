package db

import (
	"os"
	"testing"
)

// TestHasActiveAPIKey_FailsClosed checks that a database error reports an
// active key, so the bootstrap path stays shut.
func TestHasActiveAPIKey_FailsClosed(t *testing.T) {
	if err := os.Setenv("DB_PATH", ":memory:"); err != nil {
		t.Fatalf("Failed to set DB_PATH: %v", err)
	}
	if err := Initialize(); err != nil {
		t.Fatalf("Failed to initialize test database: %v", err)
	}
	if HasActiveAPIKey() {
		t.Fatal("empty table: expected no active key")
	}
	_ = Close()
	if !HasActiveAPIKey() {
		t.Error("closed database: expected HasActiveAPIKey to fail closed")
	}
}

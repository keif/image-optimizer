package db

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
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

// TestCreateFirstAPIKey_Concurrent checks that overlapping bootstrap requests
// create exactly one key.
func TestCreateFirstAPIKey_Concurrent(t *testing.T) {
	if err := os.Setenv("DB_PATH", filepath.Join(t.TempDir(), "keys.db")); err != nil {
		t.Fatalf("Failed to set DB_PATH: %v", err)
	}
	if err := Initialize(); err != nil {
		t.Fatalf("Failed to initialize test database: %v", err)
	}
	defer func() { _ = Close() }()

	const n = 20
	var wg sync.WaitGroup
	var created, closed atomic.Int32
	errs := make(chan error, n)
	start := make(chan struct{})
	for i := 0; i < n; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			<-start
			_, err := CreateFirstAPIKey("bootstrap")
			switch {
			case err == nil:
				created.Add(1)
			case errors.Is(err, ErrBootstrapClosed):
				closed.Add(1)
			default:
				errs <- err
			}
		}()
	}
	close(start)
	wg.Wait()
	close(errs)
	for err := range errs {
		// SQLite may report a busy database under contention; that is a
		// refusal, not a second key.
		if !strings.Contains(err.Error(), "locked") && !strings.Contains(err.Error(), "busy") {
			t.Errorf("unexpected error: %v", err)
		}
	}

	if got := created.Load(); got != 1 {
		t.Errorf("expected exactly 1 key created, got %d", got)
	}
	var count int
	if err := DB.QueryRow("SELECT COUNT(*) FROM api_keys").Scan(&count); err != nil {
		t.Fatalf("count: %v", err)
	}
	if count != 1 {
		t.Errorf("expected 1 row in api_keys, got %d", count)
	}

	// Once revoked, bootstrap works again.
	var id int
	_ = DB.QueryRow("SELECT id FROM api_keys").Scan(&id)
	if err := RevokeAPIKey(id); err != nil {
		t.Fatalf("revoke: %v", err)
	}
	if _, err := CreateFirstAPIKey("again"); err != nil {
		t.Errorf("after revoke: expected bootstrap to work, got %v", err)
	}
	if _, err := CreateFirstAPIKey("third"); !errors.Is(err, ErrBootstrapClosed) {
		t.Errorf("with an active key: expected ErrBootstrapClosed, got %v", err)
	}
}

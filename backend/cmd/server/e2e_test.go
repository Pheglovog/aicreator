package main

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/hsh/aicreator/backend/api"
	"github.com/hsh/aicreator/backend/internal/ai"
	"github.com/hsh/aicreator/backend/internal/config"
	"github.com/hsh/aicreator/backend/internal/db"
	"github.com/hsh/aicreator/backend/internal/service"
	_ "github.com/mattn/go-sqlite3"
)

// TestE2EWorkflow tests the full workflow:
// Create project → Define modules → Connect → Run module → Check results
func TestE2EWorkflow(t *testing.T) {
	// Set up test database
	tmpDir, err := os.MkdirTemp("", "aicreator-e2e-*")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	dbPath := filepath.Join(tmpDir, "test.db")
	conn, err := initTestDB(dbPath)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()

	queries := db.New(conn)

	// Start test server
	port := "18080"
	cfg := &config.Config{DBPath: dbPath, Port: port}
	server := &Server{queries: queries, cfg: cfg, validator: NewTestValidator(queries), generator: NewTestGenerator(queries)}

	mux := http.NewServeMux()
	api.RegisterHandlers(mux, server)

	go http.ListenAndServe(":"+port, corsMiddleware(mux))
	time.Sleep(100 * time.Millisecond)

	baseURL := "http://localhost:" + port
	client := &http.Client{}

	// Step 1: Create a project
	t.Log("Step 1: Creating project...")
	project := doPost(t, client, baseURL+"/projects", map[string]any{
		"name":        "E2E Test Project",
		"description": "Test project for e2e",
	})
	assertEquals(t, project["name"], "E2E Test Project")
	projectID := project["id"].(string)
	t.Logf("  Created project: %s", projectID)

	// Step 2: Set up constitution
	t.Log("Step 2: Setting up constitution...")
	doPut(t, client, baseURL+"/projects/"+projectID+"/constitution", map[string]any{
		"goals":                 "Test e2e workflow",
		"constraints":           "Must be testable",
		"technicalRequirements": "Go + TypeScript",
		"architectureDecisions": "Microservices",
	})

	// Step 3: Set layer constraints
	t.Log("Step 3: Setting layer constraints...")
	for _, layer := range []string{"controller", "usecase", "domain", "infra"} {
		lcResult := doPut(t, client, baseURL+"/projects/"+projectID+"/layers/"+layer+"/constraints", map[string]any{
			"requirements": layer + " layer constraint: must be testable",
		})
		assertEquals(t, lcResult["layer"], layer)
		assertEquals(t, lcResult["version"], float64(1))
		t.Logf("  Set constraints for %s layer", layer)
	}

	// Step 4: Create modules in different layers
	t.Log("Step 4: Creating modules in different layers...")
	controllerModule := doPost(t, client, baseURL+"/projects/"+projectID+"/modules", map[string]any{
		"name":         "UserController",
		"description":  "Handles HTTP requests",
		"language":     "go",
		"layer":        "controller",
		"inputSchema":  map[string]any{"request": map[string]any{"type": "string"}},
		"outputSchema": map[string]any{"response": map[string]any{"type": "string"}},
		"positionX":    0,
		"positionY":    0,
	})
	controllerID := controllerModule["id"].(string)
	assertEquals(t, controllerModule["layer"], "controller")
	t.Logf("  Created controller module: %s", controllerID)

	usecaseModule := doPost(t, client, baseURL+"/projects/"+projectID+"/modules", map[string]any{
		"name":         "CreateUser",
		"description":  "Creates a new user",
		"language":     "go",
		"layer":        "usecase",
		"inputSchema":  map[string]any{"userData": map[string]any{"type": "string"}},
		"outputSchema": map[string]any{"result": map[string]any{"type": "string"}},
		"positionX":    0,
		"positionY":    200,
	})
	usecaseID := usecaseModule["id"].(string)
	assertEquals(t, usecaseModule["layer"], "usecase")
	t.Logf("  Created usecase module: %s", usecaseID)

	domainModule := doPost(t, client, baseURL+"/projects/"+projectID+"/modules", map[string]any{
		"name":         "UserEntity",
		"description":  "User domain entity",
		"language":     "go",
		"layer":        "domain",
		"inputSchema":  map[string]any{"id": map[string]any{"type": "string"}},
		"outputSchema": map[string]any{"user": map[string]any{"type": "string"}},
		"positionX":    0,
		"positionY":    400,
	})
	domainID := domainModule["id"].(string)
	assertEquals(t, domainModule["layer"], "domain")
	t.Logf("  Created domain module: %s", domainID)

	infraModule := doPost(t, client, baseURL+"/projects/"+projectID+"/modules", map[string]any{
		"name":         "UserRepo",
		"description":  "User repository",
		"language":     "go",
		"layer":        "infra",
		"inputSchema":  map[string]any{"query": map[string]any{"type": "string"}},
		"outputSchema": map[string]any{"data": map[string]any{"type": "string"}},
		"positionX":    0,
		"positionY":    600,
	})
	infraID := infraModule["id"].(string)
	assertEquals(t, infraModule["layer"], "infra")
	t.Logf("  Created infra module: %s", infraID)

	// Step 5: Create forward-direction connections
	t.Log("Step 5: Creating forward-direction connections...")
	conn1 := doPost(t, client, baseURL+"/projects/"+projectID+"/connections", map[string]any{
		"sourceModuleId":  controllerID,
		"targetModuleId":  usecaseID,
		"sourceOutputKey": "response",
		"targetInputKey":  "userData",
	})
	conn1ID := conn1["id"].(string)
	t.Logf("  Controller→Usecase connected: %s", conn1ID)

	// Step 6: Verify reverse direction is rejected
	t.Log("Step 6: Verifying reverse direction rejection...")
	resp, _ := http.Post(baseURL+"/projects/"+projectID+"/connections", "application/json", bytes.NewReader(mustJSON(map[string]any{
		"sourceModuleId": infraID,
		"targetModuleId": usecaseID,
	})))
	if resp.StatusCode != 400 {
		t.Errorf("Expected 400 for reverse direction (infra→usecase), got %d", resp.StatusCode)
	} else {
		t.Log("  Correctly rejected reverse direction connection")
	}

	// Step 7: Verify same-layer connection is rejected
	t.Log("Step 7: Verifying same-layer rejection...")
	resp, _ = http.Post(baseURL+"/projects/"+projectID+"/connections", "application/json", bytes.NewReader(mustJSON(map[string]any{
		"sourceModuleId":  controllerID,
		"targetModuleId":  controllerID,
	})))
	if resp.StatusCode != 400 {
		t.Errorf("Expected 400 for same-layer/self-loop, got %d", resp.StatusCode)
	} else {
		t.Log("  Correctly rejected same-layer/self-loop connection")
	}

	// Step 8: Get layer constraints and verify
	t.Log("Step 8: Getting layer constraints...")
	gotConstraints := doGet(t, client, baseURL+"/projects/"+projectID+"/layers/usecase/constraints").(map[string]any)
	assertEquals(t, gotConstraints["layer"], "usecase")
	if gotConstraints["requirements"] == nil || gotConstraints["requirements"] == "" {
		t.Error("Expected non-empty requirements for usecase layer")
	}

	// Step 9: Update layer constraints
	t.Log("Step 9: Updating layer constraints...")
	updatedLC := doPut(t, client, baseURL+"/projects/"+projectID+"/layers/usecase/constraints", map[string]any{
		"requirements": "Usecase modules must not access database directly",
	})
	assertEquals(t, updatedLC["version"], float64(2))

	// Step 10: List modules
	t.Log("Step 10: Listing modules...")
	modules := doGet(t, client, baseURL+"/projects/"+projectID+"/modules").([]any)
	assertEquals(t, len(modules), 4)

	// Step 11: Delete connection
	t.Log("Step 11: Deleting connection...")
	req, _ := http.NewRequest("DELETE", baseURL+"/connections/"+conn1ID, nil)
	resp, _ = client.Do(req)
	if resp.StatusCode != 204 {
		t.Errorf("Expected 204 for delete connection, got %d", resp.StatusCode)
	}

	// Step 12: Delete project (cascade)
	t.Log("Step 12: Deleting project (cascade)...")
	req, _ = http.NewRequest("DELETE", baseURL+"/projects/"+projectID, nil)
	resp, _ = client.Do(req)
	if resp.StatusCode != 204 {
		t.Errorf("Expected 204 for delete project, got %d", resp.StatusCode)
	}

	t.Log("E2E workflow with clean architecture layers completed successfully!")
}

// Helper functions

func initTestDB(dbPath string) (*sql.DB, error) {
	conn, err := sql.Open("sqlite3", dbPath+"?_foreign_keys=on")
	if err != nil {
		return nil, err
	}

	// Try multiple paths for the migration file
	migrationPath := filepath.Join("internal", "db", "migrations", "001_init.sql")
	if _, err := os.Stat(migrationPath); os.IsNotExist(err) {
		migrationPath = filepath.Join("..", "..", "internal", "db", "migrations", "001_init.sql")
	}

	migration, err := os.ReadFile(migrationPath)
	if err != nil {
		return nil, fmt.Errorf("read migration from %s: %w", migrationPath, err)
	}
	if _, err := conn.Exec(string(migration)); err != nil {
		return nil, err
	}
	return conn, nil
}

func doGet(t *testing.T, client *http.Client, url string) any {
	t.Helper()
	resp, err := client.Get(url)
	if err != nil {
		t.Fatalf("GET %s failed: %v", url, err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		body, _ := io.ReadAll(resp.Body)
		t.Fatalf("GET %s returned %d: %s", url, resp.StatusCode, string(body))
	}
	return parseAnyJSONBody(t, resp.Body)
}

func doPost(t *testing.T, client *http.Client, url string, body map[string]any) map[string]any {
	t.Helper()
	resp, err := client.Post(url, "application/json", bytes.NewReader(mustJSON(body)))
	if err != nil {
		t.Fatalf("POST %s failed: %v", url, err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 && resp.StatusCode != 201 {
		respBody, _ := io.ReadAll(resp.Body)
		t.Fatalf("POST %s returned %d: %s", url, resp.StatusCode, string(respBody))
	}
	return parseJSONBody(t, resp.Body)
}

func doPut(t *testing.T, client *http.Client, url string, body map[string]any) map[string]any {
	t.Helper()
	req, err := http.NewRequest("PUT", url, bytes.NewReader(mustJSON(body)))
	if err != nil {
		t.Fatal(err)
	}
	req.Header.Set("Content-Type", "application/json")
	resp, err := client.Do(req)
	if err != nil {
		t.Fatalf("PUT %s failed: %v", url, err)
	}
	defer resp.Body.Close()
	return parseJSONBody(t, resp.Body)
}

func doPatch(t *testing.T, client *http.Client, url string, body map[string]any) map[string]any {
	t.Helper()
	req, err := http.NewRequest("PATCH", url, bytes.NewReader(mustJSON(body)))
	if err != nil {
		t.Fatal(err)
	}
	req.Header.Set("Content-Type", "application/json")
	resp, err := client.Do(req)
	if err != nil {
		t.Fatalf("PATCH %s failed: %v", url, err)
	}
	defer resp.Body.Close()
	return parseJSONBody(t, resp.Body)
}

func mustJSON(v any) []byte {
	b, err := json.Marshal(v)
	if err != nil {
		panic(err)
	}
	return b
}

func parseJSONBody(t *testing.T, body io.Reader) map[string]any {
	t.Helper()
	var result map[string]any
	if err := json.NewDecoder(body).Decode(&result); err != nil {
		t.Fatalf("Failed to parse JSON: %v", err)
	}
	return result
}

func parseAnyJSONBody(t *testing.T, body io.Reader) any {
	t.Helper()
	var result any
	if err := json.NewDecoder(body).Decode(&result); err != nil {
		t.Fatalf("Failed to parse JSON: %v", err)
	}
	return result
}

func assertEquals(t *testing.T, got, want any) {
	t.Helper()
	if got != want {
		t.Errorf("Expected %v, got %v", want, got)
	}
}

// NewTestValidator creates a validator for testing
func NewTestValidator(queries *db.Queries) *service.ConnectionValidator {
	return service.NewConnectionValidator(queries)
}

// NewTestGenerator creates a generator for testing
func NewTestGenerator(queries *db.Queries) *ai.Generator {
	return ai.NewGenerator(queries)
}

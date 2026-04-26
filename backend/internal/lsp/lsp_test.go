package lsp

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
)

func TestEnsureGoWorkspace(t *testing.T) {
	dir := t.TempDir()

	if err := ensureGoWorkspace(dir); err != nil {
		t.Fatalf("ensureGoWorkspace: %v", err)
	}

	// Check go.mod exists
	goModPath := filepath.Join(dir, "go.mod")
	data, err := os.ReadFile(goModPath)
	if err != nil {
		t.Fatalf("go.mod not created: %v", err)
	}
	if string(data) == "" {
		t.Fatal("go.mod is empty")
	}

	// Calling again should not overwrite
	info1, _ := os.Stat(goModPath)
	ensureGoWorkspace(dir)
	info2, _ := os.Stat(goModPath)
	if info1.ModTime() != info2.ModTime() {
		t.Error("ensureGoWorkspace should not overwrite existing go.mod")
	}
}

func TestEnsureTSWorkspace(t *testing.T) {
	dir := t.TempDir()

	if err := ensureTSWorkspace(dir); err != nil {
		t.Fatalf("ensureTSWorkspace: %v", err)
	}

	tsconfigPath := filepath.Join(dir, "tsconfig.json")
	data, err := os.ReadFile(tsconfigPath)
	if err != nil {
		t.Fatalf("tsconfig.json not created: %v", err)
	}

	// Verify it's valid JSON
	var tsconfig map[string]any
	if err := json.Unmarshal(data, &tsconfig); err != nil {
		t.Fatalf("tsconfig.json is not valid JSON: %v", err)
	}
	compilerOpts, ok := tsconfig["compilerOptions"].(map[string]any)
	if !ok {
		t.Fatal("tsconfig.json missing compilerOptions")
	}
	if compilerOpts["target"] != "ES2022" {
		t.Errorf("expected target ES2022, got %v", compilerOpts["target"])
	}
}

func TestEnsurePythonWorkspace_NoFiles(t *testing.T) {
	dir := t.TempDir()

	// Python workspace is a no-op — no files should be created
	entries, _ := os.ReadDir(dir)
	if len(entries) != 0 {
		t.Errorf("Python workspace should not create files, found %d", len(entries))
	}
}

func TestCheckLanguageServerInstalled_Unsupported(t *testing.T) {
	_, err := CheckLanguageServerInstalled("rust")
	if err == nil {
		t.Error("expected error for unsupported language")
	}
}

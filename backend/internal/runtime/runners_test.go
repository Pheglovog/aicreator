package runtime

import (
	"context"
	"testing"
)

func TestGetRunner(t *testing.T) {
	tests := []struct {
		name      string
		language  string
		wantError bool
	}{
		{"go", "go", false},
		{"typescript", "typescript", false},
		{"python", "python", false},
		{"unsupported", "rust", true},
		{"empty", "", true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := GetRunner(tt.language)
			if (err != nil) != tt.wantError {
				t.Errorf("GetRunner(%q) error = %v, wantError %v", tt.language, err, tt.wantError)
			}
		})
	}
}

func TestPythonRunner(t *testing.T) {
	runner := NewPythonRunner()

	// Simple echo module: returns input as output
	code := `def process(input_data):
    return input_data`

	input := map[string]any{"x": float64(42)}

	result, err := runner.Run(context.Background(), code, input)
	if err != nil {
		t.Fatalf("Python run failed: %v", err)
	}
	if !result.Success {
		t.Errorf("Expected success, got error: %s", result.Error)
	}
	if result.Output["x"] != float64(42) {
		t.Errorf("Expected x=42, got %v", result.Output["x"])
	}
}

func TestGoRunner(t *testing.T) {
	runner := NewGoRunner()

	code := `func Process(input map[string]any) (map[string]any, error) {
	return map[string]any{"result": input["value"]}, nil
}`

	input := map[string]any{"value": float64(10)}

	result, err := runner.Run(context.Background(), code, input)
	if err != nil {
		t.Fatalf("Go run failed: %v", err)
	}
	if !result.Success {
		t.Errorf("Expected success, got error: %s", result.Error)
	}
	if result.Output["result"] != float64(10) {
		t.Errorf("Expected result=10, got %v", result.Output["result"])
	}
}

func TestRunnerErrorHandling(t *testing.T) {
	runner := NewPythonRunner()

	code := `def process(input_data):
    raise ValueError("test error")`

	input := map[string]any{}

	result, err := runner.Run(context.Background(), code, input)
	if err != nil {
		t.Fatalf("Run failed: %v", err)
	}
	if result.Success {
		t.Error("Expected failure for module that raises error")
	}
}

func TestRunnerTimeout(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping timeout test in short mode")
	}
	runner := NewPythonRunner()

	// This module sleeps for 60s, but the default runner timeout is 30s
	// so the process should be killed
	code := `import time
def process(input_data):
    time.sleep(60)
    return input_data`

	input := map[string]any{}

	result, err := runner.Run(context.Background(), code, input)
	if err != nil {
		t.Fatalf("Run failed: %v", err)
	}
	if result.Success {
		t.Error("Expected timeout failure")
	}
}

func TestExtensionForLanguage(t *testing.T) {
	tests := []struct {
		lang string
		ext  string
	}{
		{"go", ".go"},
		{"typescript", ".ts"},
		{"python", ".py"},
		{"unknown", ".txt"},
	}
	for _, tt := range tests {
		got := extensionForLanguage(tt.lang)
		if got != tt.ext {
			t.Errorf("extensionForLanguage(%q) = %q, want %q", tt.lang, got, tt.ext)
		}
	}
}

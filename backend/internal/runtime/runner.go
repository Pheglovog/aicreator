package runtime

import (
	"context"
)

// InvokeMessage is the JSON message sent to a module process via stdin.
type InvokeMessage struct {
	Type  string         `json:"type"`
	ID    string         `json:"id"`
	Input map[string]any `json:"input"`
}

// ResultMessage is the JSON message returned by a module process via stdout.
type ResultMessage struct {
	Type        string         `json:"type"`
	ID          string         `json:"id"`
	Output      map[string]any `json:"output,omitempty"`
	Success     bool           `json:"success"`
	ErrorOutput string         `json:"errorOutput,omitempty"`
}

// ExecutionResult is the Go-level result of running a module.
type ExecutionResult struct {
	Output      map[string]any
	Success     bool
	Error       string
	ExecTimeMs  int64
	MemoryKB    int64
}

// ModuleRunner executes a module's code.
type ModuleRunner interface {
	// Run executes the module with the given input and returns the result.
	Run(ctx context.Context, code string, input map[string]any) (*ExecutionResult, error)
}

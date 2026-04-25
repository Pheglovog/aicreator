package runtime

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"time"

	"github.com/google/uuid"
)

const defaultTimeout = 30 * time.Second

// BaseRunner provides common logic for all language runners.
type BaseRunner struct {
	Language    string
	GetCmd      func(sourceFile string) *exec.Cmd
	GetTemplate func(userCode string) string
}

// Run executes the module code using JSON-over-stdio protocol.
func (r *BaseRunner) Run(ctx context.Context, code string, input map[string]any) (*ExecutionResult, error) {
	execID := uuid.New().String()
	start := time.Now()

	// Create temp directory for the module source
	tmpDir, err := os.MkdirTemp("", "aicreator-module-*")
	if err != nil {
		return nil, fmt.Errorf("create temp dir: %w", err)
	}
	defer os.RemoveAll(tmpDir)

	// Write harness-wrapped code to temp file
	ext := extensionForLanguage(r.Language)
	sourceFile := filepath.Join(tmpDir, "module"+ext)
	harnessCode := r.GetTemplate(code)
	if err := os.WriteFile(sourceFile, []byte(harnessCode), 0644); err != nil {
		return nil, fmt.Errorf("write source file: %w", err)
	}

	// Build invoke message
	invoke := InvokeMessage{
		Type:  "invoke",
		ID:    execID,
		Input: input,
	}
	invokeJSON, err := json.Marshal(invoke)
	if err != nil {
		return nil, fmt.Errorf("marshal invoke: %w", err)
	}

	// Set up command with timeout
	runCtx, cancel := context.WithTimeout(ctx, defaultTimeout)
	defer cancel()

	baseCmd := r.GetCmd(sourceFile)
	cmd := exec.CommandContext(runCtx, baseCmd.Args[0], baseCmd.Args[1:]...)
	cmd.Dir = tmpDir
	cmd.Stdin = bytes.NewReader(append(invokeJSON, '\n'))

	var stdout, stderr bytes.Buffer
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr

	err = cmd.Run()
	elapsed := time.Since(start)

	result := &ExecutionResult{
		ExecTimeMs: elapsed.Milliseconds(),
	}

	if err != nil {
		if runCtx.Err() == context.DeadlineExceeded {
			result.Success = false
			result.Error = "execution timed out"
			return result, nil
		}
		// Try to parse partial stdout
		result.Success = false
		result.Error = fmt.Sprintf("execution error: %s\nstderr: %s", err, stderr.String())
		return result, nil
	}

	// Parse result message from stdout
	scanner := bufio.NewScanner(&stdout)
	for scanner.Scan() {
		line := scanner.Text()
		var msg ResultMessage
		if err := json.Unmarshal([]byte(line), &msg); err != nil {
			continue // skip non-JSON lines
		}
		if msg.Type == "result" && msg.ID == execID {
			result.Output = msg.Output
			result.Success = msg.Success
			if !msg.Success {
				result.Error = msg.ErrorOutput
			}
			return result, nil
		}
	}

	// No valid result message found
	result.Success = false
	result.Error = fmt.Sprintf("no result message received\nstderr: %s", stderr.String())
	return result, nil
}

func extensionForLanguage(lang string) string {
	switch lang {
	case "go":
		return ".go"
	case "typescript":
		return ".ts"
	case "python":
		return ".py"
	default:
		return ".txt"
	}
}

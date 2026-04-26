package lsp

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"os/exec"
	"sync"
	"time"
)

// LSStatus represents the status of a language server process.
type LSStatus string

const (
	StatusStarting LSStatus = "starting"
	StatusRunning  LSStatus = "running"
	StatusStopped  LSStatus = "stopped"
	StatusError    LSStatus = "error"
)

// LSProcess manages a single language server process.
type LSProcess struct {
	Language    string
	Cmd         *exec.Cmd
	Stdin       io.WriteCloser
	Stdout      io.ReadCloser
	Status      LSStatus
	Connections int
	LastActive  time.Time
	Restarts    int
	cancel      context.CancelFunc
	mu          sync.Mutex
}

// LanguageServerManager manages language server process lifecycles.
type LanguageServerManager struct {
	processes map[string]*LSProcess
	mu        sync.RWMutex
}

// NewLanguageServerManager creates a new manager.
func NewLanguageServerManager() *LanguageServerManager {
	m := &LanguageServerManager{
		processes: make(map[string]*LSProcess),
	}
	// Start health check loop
	go m.healthCheck()
	return m
}

// GetOrCreate returns an existing LS process or starts a new one.
func (m *LanguageServerManager) GetOrCreate(language string) (*LSProcess, error) {
	m.mu.RLock()
	p, ok := m.processes[language]
	m.mu.RUnlock()

	if ok && p.Status == StatusRunning {
		return p, nil
	}

	m.mu.Lock()
	defer m.mu.Unlock()

	// Double-check after acquiring write lock
	if p, ok := m.processes[language]; ok && p.Status == StatusRunning {
		return p, nil
	}

	return m.startProcess(language)
}

// GetStatus returns the status of all managed language servers.
func (m *LanguageServerManager) GetStatus() map[string]LSStatus {
	m.mu.RLock()
	defer m.mu.RUnlock()

	status := make(map[string]LSStatus)
	for lang, p := range m.processes {
		status[lang] = p.Status
	}
	return status
}

// Restart stops and restarts a language server.
func (m *LanguageServerManager) Restart(language string) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if p, ok := m.processes[language]; ok {
		p.stop()
	}
	_, err := m.startProcess(language)
	return err
}

// Stop stops a specific language server.
func (m *LanguageServerManager) Stop(language string) {
	m.mu.Lock()
	defer m.mu.Unlock()

	if p, ok := m.processes[language]; ok {
		p.stop()
		delete(m.processes, language)
	}
}

// StopAll stops all language servers.
func (m *LanguageServerManager) StopAll() {
	m.mu.Lock()
	defer m.mu.Unlock()

	for lang, p := range m.processes {
		p.stop()
		delete(m.processes, lang)
	}
}

func (m *LanguageServerManager) startProcess(language string) (*LSProcess, error) {
	// Ensure workspace has language-specific config files (go.mod, tsconfig.json, etc.)
	if err := EnsureWorkspace(language); err != nil {
		log.Printf("Warning: workspace init failed for %s: %v", language, err)
		// Non-fatal: LS can still start, just may have limited features
	}

	cmd, stdin, stdout, err := buildCommand(language)
	if err != nil {
		return nil, fmt.Errorf("build command for %s: %w", language, err)
	}

	ctx, cancel := context.WithCancel(context.Background())
	cmd.Cancel = func() error { return cmd.Process.Kill() }

	if err := cmd.Start(); err != nil {
		cancel()
		return nil, fmt.Errorf("start %s language server: %w", language, err)
	}

	p := &LSProcess{
		Language:   language,
		Cmd:        cmd,
		Stdin:      stdin,
		Stdout:     stdout,
		Status:     StatusStarting,
		LastActive: time.Now(),
		cancel:     cancel,
	}

	m.processes[language] = p

	// Monitor process exit
	go func() {
		err := cmd.Wait()
		p.mu.Lock()
		if p.Status != StatusStopped {
			p.Status = StatusError
			log.Printf("Language server %s exited unexpectedly: %v", language, err)
		}
		p.mu.Unlock()
	}()

	// Mark as running after a brief delay
	go func() {
		select {
		case <-ctx.Done():
			return
		case <-time.After(2 * time.Second):
			p.mu.Lock()
			if p.Cmd.ProcessState == nil {
				p.Status = StatusRunning
			}
			p.mu.Unlock()
		}
	}()

	return p, nil
}

func (p *LSProcess) stop() {
	p.mu.Lock()
	defer p.mu.Unlock()

	p.Status = StatusStopped
	if p.cancel != nil {
		p.cancel()
	}
	if p.Stdin != nil {
		p.Stdin.Close()
	}
	if p.Cmd != nil && p.Cmd.Process != nil {
		p.Cmd.Process.Kill()
	}
}

// healthCheck periodically checks LS health and cleans up idle processes.
func (m *LanguageServerManager) healthCheck() {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for range ticker.C {
		m.mu.Lock()
		for lang, p := range m.processes {
			p.mu.Lock()
			// Stop idle processes (no connections for 5 minutes)
			if p.Connections == 0 && time.Since(p.LastActive) > 5*time.Minute {
				log.Printf("Stopping idle language server: %s", lang)
				p.stop()
				delete(m.processes, lang)
			}
			p.mu.Unlock()
		}
		m.mu.Unlock()
	}
}

// JSONRPCMessage represents a JSON-RPC 2.0 message.
type JSONRPCMessage struct {
	JSONRPC string          `json:"jsonrpc"`
	ID      *json.RawMessage `json:"id,omitempty"`
	Method  string          `json:"method,omitempty"`
	Params  json.RawMessage `json:"params,omitempty"`
	Result  json.RawMessage `json:"result,omitempty"`
	Error   *json.RawMessage `json:"error,omitempty"`
}

// ReadMessage reads a single JSON-RPC message from the LS stdout (using Content-Length header).
func ReadMessage(reader *bufio.Reader) ([]byte, error) {
	// Read headers
	var contentLength int
	for {
		line, err := reader.ReadString('\n')
		if err != nil {
			return nil, err
		}
		line = trimCR(line)
		if line == "" {
			break
		}
		if len(line) > 16 && line[:16] == "Content-Length: " {
			fmt.Sscanf(line[16:], "%d", &contentLength)
		}
	}

	if contentLength == 0 {
		return nil, fmt.Errorf("missing Content-Length header")
	}

	buf := make([]byte, contentLength)
	if _, err := io.ReadFull(reader, buf); err != nil {
		return nil, err
	}
	return buf, nil
}

// WriteMessage writes a JSON-RPC message to the LS stdin (with Content-Length header).
func WriteMessage(writer io.Writer, data []byte) error {
	header := fmt.Sprintf("Content-Length: %d\r\n\r\n", len(data))
	if _, err := writer.Write([]byte(header)); err != nil {
		return err
	}
	_, err := writer.Write(data)
	return err
}

func trimCR(s string) string {
	if len(s) > 0 && s[len(s)-1] == '\r' {
		return s[:len(s)-1]
	}
	return s
}

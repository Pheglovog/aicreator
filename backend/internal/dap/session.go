package dap

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"os/exec"
	"strconv"
	"sync"
	"time"
)

// DebugSession represents a single debug session for a module.
type DebugSession struct {
	ID           string
	ModuleID     string
	Language     string
	Cmd          *exec.Cmd
	Conn         net.Conn
	Status       DebugStatus
	Breakpoints  map[string][]Breakpoint // file → breakpoints
	LineOffset   int                     // harness header line count
	Port         int
	CreatedAt    time.Time
	LastActive   time.Time
	cancel       context.CancelFunc
	mu           sync.Mutex
}

type DebugStatus string

const (
	DebugStarting DebugStatus = "starting"
	DebugRunning  DebugStatus = "running"
	DebugPaused   DebugStatus = "paused"
	DebugStopped  DebugStatus = "stopped"
	DebugError    DebugStatus = "error"
)

// Breakpoint represents a user-set breakpoint.
type Breakpoint struct {
	ID       string
	Line     int    // user code line (1-based)
	Column   int    // optional column
	Condition string // optional condition expression
	HitCount int    // optional hit count
	Enabled  bool
}

// DAPMessage represents a DAP protocol message (simplified).
type DAPMessage struct {
	Seq  int              `json:"seq"`
	Type string           `json:"type"` // request, response, event
	Command string        `json:"command,omitempty"`
	RequestSeq int        `json:"request_seq,omitempty"`
	Success bool          `json:"success,omitempty"`
	Body json.RawMessage  `json:"body,omitempty"`
	Message string        `json:"message,omitempty"`
}

// DebugSessionManager manages debug sessions.
type DebugSessionManager struct {
	sessions   map[string]*DebugSession // sessionID → session
	portAlloc  int
	mu         sync.RWMutex
	cleanupCtx    context.Context
	cleanupCancel context.CancelFunc
}

const (
	maxDebugSessions    = 20
	debugIdleTimeout    = 30 * time.Minute
	debugCleanupInterval = 5 * time.Minute
)

// NewDebugSessionManager creates a new session manager.
func NewDebugSessionManager() *DebugSessionManager {
	ctx, cancel := context.WithCancel(context.Background())
	m := &DebugSessionManager{
		sessions:      make(map[string]*DebugSession),
		portAlloc:     51000,
		cleanupCtx:    ctx,
		cleanupCancel: cancel,
	}
	go m.startCleanupLoop()
	return m
}

// Shutdown stops all sessions and the cleanup goroutine.
func (m *DebugSessionManager) Shutdown() {
	m.cleanupCancel()
	m.StopAll()
}

// startCleanupLoop periodically removes stale debug sessions.
func (m *DebugSessionManager) startCleanupLoop() {
	ticker := time.NewTicker(debugCleanupInterval)
	defer ticker.Stop()

	for {
		select {
		case <-m.cleanupCtx.Done():
			return
		case <-ticker.C:
			m.cleanupStaleSessions()
		}
	}
}

// cleanupStaleSessions removes sessions idle beyond the timeout and enforces the max session limit.
func (m *DebugSessionManager) cleanupStaleSessions() {
	m.mu.Lock()
	defer m.mu.Unlock()

	now := time.Now().UTC()
	for id, s := range m.sessions {
		if now.Sub(s.LastActive) > debugIdleTimeout {
			s.stop()
			delete(m.sessions, id)
		}
	}
}

// CreateSession creates a new debug session for a module.
func (m *DebugSessionManager) CreateSession(moduleID, language string) (*DebugSession, error) {
	m.mu.Lock()
	// Check if session already exists for this module
	for _, s := range m.sessions {
		if s.ModuleID == moduleID && s.Status != DebugStopped {
			m.mu.Unlock()
			return s, nil
		}
	}

	// Enforce max session limit by evicting the oldest
	if len(m.sessions) >= maxDebugSessions {
		var oldestID string
		var oldestTime time.Time
		for id, s := range m.sessions {
			if oldestID == "" || s.CreatedAt.Before(oldestTime) {
				oldestID = id
				oldestTime = s.CreatedAt
			}
		}
		if oldestID != "" {
			m.sessions[oldestID].stop()
			delete(m.sessions, oldestID)
		}
	}

	port := m.portAlloc
	m.portAlloc++
	sessionID := fmt.Sprintf("dbg-%s-%d", moduleID[:8], time.Now().UnixNano())
	m.mu.Unlock()
	offset := getLineOffset(language)

	session := &DebugSession{
		ID:          sessionID,
		ModuleID:    moduleID,
		Language:    language,
		Status:      DebugStarting,
		Breakpoints: make(map[string][]Breakpoint),
		LineOffset:  offset,
		Port:        port,
		CreatedAt:   time.Now().UTC(),
		LastActive:  time.Now().UTC(),
	}

	m.mu.Lock()
	m.sessions[sessionID] = session
	m.mu.Unlock()
	return session, nil
}

// GetSession returns a session by ID.
func (m *DebugSessionManager) GetSession(sessionID string) (*DebugSession, bool) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	s, ok := m.sessions[sessionID]
	return s, ok
}

// GetSessionByModule returns an active session for a module.
func (m *DebugSessionManager) GetSessionByModule(moduleID string) (*DebugSession, bool) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	for _, s := range m.sessions {
		if s.ModuleID == moduleID && s.Status != DebugStopped {
			return s, true
		}
	}
	return nil, false
}

// ListSessions returns all sessions.
func (m *DebugSessionManager) ListSessions() []*DebugSession {
	m.mu.RLock()
	defer m.mu.RUnlock()
	result := make([]*DebugSession, 0, len(m.sessions))
	for _, s := range m.sessions {
		result = append(result, s)
	}
	return result
}

// StopSession stops and removes a debug session.
func (m *DebugSessionManager) StopSession(sessionID string) {
	m.mu.Lock()
	defer m.mu.Unlock()

	if s, ok := m.sessions[sessionID]; ok {
		s.stop()
		delete(m.sessions, sessionID)
	}
}

// StopAll stops all debug sessions.
func (m *DebugSessionManager) StopAll() {
	m.mu.Lock()
	defer m.mu.Unlock()

	for id, s := range m.sessions {
		s.stop()
		delete(m.sessions, id)
	}
}

func (s *DebugSession) stop() {
	s.mu.Lock()
	defer s.mu.Unlock()

	s.Status = DebugStopped
	if s.cancel != nil {
		s.cancel()
	}
	if s.Conn != nil {
		s.Conn.Close()
	}
	if s.Cmd != nil && s.Cmd.Process != nil {
		s.Cmd.Process.Kill()
	}
}

// ConnectToDebugger dials the debug adapter and returns a connection.
func (s *DebugSession) ConnectToDebugger() error {
	s.mu.Lock()
	defer s.mu.Unlock()

	// Retry connecting to the debug adapter (it may take a moment to start)
	var conn net.Conn
	var err error
	for i := 0; i < 10; i++ {
		conn, err = net.DialTimeout("tcp", fmt.Sprintf("127.0.0.1:%d", s.Port), 2*time.Second)
		if err == nil {
			break
		}
		time.Sleep(500 * time.Millisecond)
	}
	if err != nil {
		return fmt.Errorf("connect to debug adapter on port %d: %w", s.Port, err)
	}

	s.Conn = conn
	s.Status = DebugRunning
	s.LastActive = time.Now().UTC()
	return nil
}

// SendDAPRequest sends a DAP request and reads the response.
func (s *DebugSession) SendDAPRequest(msg DAPMessage) (*DAPMessage, error) {
	s.mu.Lock()
	conn := s.Conn
	s.mu.Unlock()

	if conn == nil {
		return nil, fmt.Errorf("not connected to debug adapter")
	}

	data, err := json.Marshal(msg)
	if err != nil {
		return nil, err
	}

	// DAP uses Content-Length header (same as LSP)
	header := fmt.Sprintf("Content-Length: %d\r\n\r\n", len(data))
	if _, err := conn.Write([]byte(header)); err != nil {
		return nil, err
	}
	if _, err := conn.Write(data); err != nil {
		return nil, err
	}

	// Read response
	reader := bufio.NewReader(conn)
	return readDAPMessage(reader)
}

// ReadDAPEvent reads a single DAP event/message from the debug adapter.
func (s *DebugSession) ReadDAPEvent() (*DAPMessage, error) {
	s.mu.Lock()
	conn := s.Conn
	s.mu.Unlock()

	if conn == nil {
		return nil, fmt.Errorf("not connected")
	}

	reader := bufio.NewReader(conn)
	return readDAPMessage(reader)
}

func readDAPMessage(reader *bufio.Reader) (*DAPMessage, error) {
	var contentLength int
	for {
		line, err := reader.ReadString('\n')
		if err != nil {
			return nil, err
		}
		line = trimCRLF(line)
		if line == "" {
			break
		}
		if len(line) > 16 && line[:16] == "Content-Length: " {
			contentLength, _ = strconv.Atoi(line[16:])
		}
	}

	if contentLength == 0 {
		return nil, fmt.Errorf("missing Content-Length header")
	}

	buf := make([]byte, contentLength)
	if _, err := io.ReadFull(reader, buf); err != nil {
		return nil, err
	}

	var msg DAPMessage
	if err := json.Unmarshal(buf, &msg); err != nil {
		return nil, err
	}
	return &msg, nil
}

func trimCRLF(s string) string {
	if len(s) > 0 && s[len(s)-1] == '\n' {
		s = s[:len(s)-1]
	}
	if len(s) > 0 && s[len(s)-1] == '\r' {
		s = s[:len(s)-1]
	}
	return s
}

// getLineOffset returns the number of header lines the harness template adds before user code.
// Count lines in the template before the %s placeholder:
//   Go:         package main(1) + blank(2) + import((3) + 4 imports(4-7) + )(8) + blank(9) = 9
//   TypeScript: import readline(1) + blank(2) = 2
//   Python:     import sys(1) + import json(2) + blank(3) = 3
func getLineOffset(language string) int {
	switch language {
	case "go":
		return 9
	case "typescript":
		return 2
	case "python":
		return 3
	default:
		return 0
	}
}

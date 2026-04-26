package dap

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

var dapUpgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

// Proxy handles WebSocket ↔ DAP debug adapter translation.
type Proxy struct {
	manager *DebugSessionManager
}

// NewProxy creates a new DAP proxy.
func NewProxy(manager *DebugSessionManager) *Proxy {
	return &Proxy{manager: manager}
}

// HandleWebSocket upgrades HTTP to WebSocket and proxies DAP messages.
func (p *Proxy) HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	sessionID := r.URL.Query().Get("session")
	if sessionID == "" {
		http.Error(w, "missing session parameter", http.StatusBadRequest)
		return
	}

	session, ok := p.manager.GetSession(sessionID)
	if !ok {
		http.Error(w, "session not found", http.StatusNotFound)
		return
	}

	conn, err := dapUpgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("DAP WebSocket upgrade failed: %v", err)
		return
	}
	defer conn.Close()

	// Connect to debug adapter if not already connected
	if session.Conn == nil {
		if err := session.ConnectToDebugger(); err != nil {
			log.Printf("Failed to connect to debug adapter: %v", err)
			conn.WriteMessage(websocket.TextMessage, []byte(fmt.Sprintf(`{"type":"event","event":"error","body":{"message":"%s"}}`, err.Error())))
			return
		}
	}

	mapper := NewLineMapper(session.Language)

	var wg sync.WaitGroup
	wg.Add(2)

	// WebSocket → Debug Adapter
	go func() {
		defer wg.Done()
		p.wsToDA(conn, session, mapper)
	}()

	// Debug Adapter → WebSocket
	go func() {
		defer wg.Done()
		p.daToWS(conn, session, mapper)
	}()

	wg.Wait()
	log.Printf("DAP WebSocket disconnected for session %s", sessionID)
}

// HandleCreateSession creates a new debug session.
func (p *Proxy) HandleCreateSession(w http.ResponseWriter, r *http.Request) {
	var req struct {
		ModuleID string `json:"moduleId"`
		Language string `json:"language"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	session, err := p.manager.CreateSession(req.ModuleID, req.Language)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	// Start the debug adapter process
	if err := startDebugAdapter(session); err != nil {
		http.Error(w, fmt.Sprintf("start debug adapter: %v", err), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{
		"sessionId": session.ID,
		"port":      session.Port,
		"status":    session.Status,
	})
}

// HandleListSessions lists all debug sessions.
func (p *Proxy) HandleListSessions(w http.ResponseWriter, r *http.Request) {
	sessions := p.manager.ListSessions()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(sessions)
}

// HandleStopSession stops a debug session.
func (p *Proxy) HandleStopSession(w http.ResponseWriter, r *http.Request) {
	sessionID := r.PathValue("sessionId")
	if sessionID == "" {
		sessionID = r.URL.Query().Get("session")
	}
	if sessionID == "" {
		http.Error(w, "missing session parameter", http.StatusBadRequest)
		return
	}
	p.manager.StopSession(sessionID)
	w.WriteHeader(http.StatusNoContent)
}

// wsToDA reads DAP messages from WebSocket and forwards to debug adapter.
func (p *Proxy) wsToDA(conn *websocket.Conn, session *DebugSession, mapper *LineMapper) {
	for {
		_, message, err := conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseNormalClosure) {
				log.Printf("DAP WebSocket read error: %v", err)
			}
			return
		}

		// Intercept and map certain requests
		var msg DAPMessage
		if err := json.Unmarshal(message, &msg); err == nil {
			if msg.Type == "request" {
				switch msg.Command {
				case "setBreakpoints":
					msg.Body = MapSetBreakpointsRequest(msg.Body, mapper)
					message, _ = json.Marshal(msg)
				}
			}
		}

		session.mu.Lock()
		if session.Conn == nil {
			session.mu.Unlock()
			return
		}

		// Write with Content-Length header
		header := fmt.Sprintf("Content-Length: %d\r\n\r\n", len(message))
		if _, err := session.Conn.Write([]byte(header)); err != nil {
			session.mu.Unlock()
			log.Printf("DAP write to adapter failed: %v", err)
			return
		}
		if _, err := session.Conn.Write(message); err != nil {
			session.mu.Unlock()
			log.Printf("DAP write to adapter failed: %v", err)
			return
		}
		session.LastActive = time.Now().UTC()
		session.mu.Unlock()
	}
}

// daToWS reads DAP messages from debug adapter and forwards to WebSocket.
func (p *Proxy) daToWS(conn *websocket.Conn, session *DebugSession, mapper *LineMapper) {
	session.mu.Lock()
	daConn := session.Conn
	session.mu.Unlock()

	if daConn == nil {
		return
	}

	bufReader := bufio.NewReader(daConn)
	for {
		msg, err := readDAPMessage(bufReader)
		if err != nil {
			if err != io.EOF {
				log.Printf("DAP adapter read error: %v", err)
			}
			return
		}

		// Intercept and map certain responses
		if msg.Type == "response" && msg.Command == "stackTrace" {
			msg.Body = MapStackTraceResponse(msg.Body, mapper)
		}

		// Update session status based on events
		if msg.Type == "event" {
			var eventBody struct {
				Reason string `json:"reason"`
			}
			json.Unmarshal(msg.Body, &eventBody)
			_ = eventBody // Status tracking can be extended later
		}

		data, err := json.Marshal(msg)
		if err != nil {
			continue
		}

		if err := conn.WriteMessage(websocket.TextMessage, data); err != nil {
			log.Printf("DAP WebSocket write error: %v", err)
			return
		}
		session.LastActive = time.Now().UTC()
	}
}

// startDebugAdapter starts the appropriate debug adapter process for the session's language.
func startDebugAdapter(session *DebugSession) error {
	var cmd *exec.Cmd
	workspace := getDAPWorkspaceDir()
	_ = os.MkdirAll(workspace, 0755)

	ctx, cancel := context.WithCancel(context.Background())

	switch session.Language {
	case "go":
		cmd = exec.CommandContext(ctx, "dlv", "dap", "--listen", fmt.Sprintf("127.0.0.1:%d", session.Port), "--accept-multiclient")
		cmd.Dir = workspace
	case "typescript":
		// Node.js inspector protocol - we'll use a simple TCP adapter approach
		cmd = exec.CommandContext(ctx, "node", "--inspect=127.0.0.1:"+fmt.Sprintf("%d", session.Port), "-e", "process.stdin.resume()")
		cmd.Dir = workspace
	case "python":
		cmd = exec.CommandContext(ctx, "python3", "-m", "debugpy", "--listen", fmt.Sprintf("127.0.0.1:%d", session.Port), "--wait-for-client", "/dev/null")
		cmd.Dir = workspace
	default:
		cancel()
		return fmt.Errorf("unsupported language for debugging: %s", session.Language)
	}

	if err := cmd.Start(); err != nil {
		cancel()
		return fmt.Errorf("start debug adapter: %w", err)
	}

	session.mu.Lock()
	session.Cmd = cmd
	session.cancel = cancel
	session.mu.Unlock()

	// Monitor process exit
	go func() {
		err := cmd.Wait()
		session.mu.Lock()
		if session.Status != DebugStopped {
			session.Status = DebugError
			log.Printf("Debug adapter for session %s exited: %v", session.ID, err)
		}
		session.mu.Unlock()
	}()

	return nil
}

func getDAPWorkspaceDir() string {
	home, _ := os.UserHomeDir()
	return filepath.Join(home, ".aicreator-workspace")
}

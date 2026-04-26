package lsp

import (
	"bufio"
	"encoding/json"
	"log"
	"net/http"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

// Proxy handles WebSocket ↔ stdio translation for a language server.
type Proxy struct {
	manager *LanguageServerManager
}

// NewProxy creates a new LSP proxy.
func NewProxy(manager *LanguageServerManager) *Proxy {
	return &Proxy{manager: manager}
}

// HandleWebSocket upgrades an HTTP connection to WebSocket and proxies LSP messages.
func (p *Proxy) HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	language := r.PathValue("language")
	if language == "" {
		http.Error(w, "missing language parameter", http.StatusBadRequest)
		return
	}

	// Check if LS is installed
	if _, err := CheckLanguageServerInstalled(language); err != nil {
		http.Error(w, err.Error(), http.StatusServiceUnavailable)
		return
	}

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("WebSocket upgrade failed: %v", err)
		return
	}
	defer conn.Close()

	// Get or create LS process
	ls, err := p.manager.GetOrCreate(language)
	if err != nil {
		log.Printf("Failed to start language server %s: %v", language, err)
		conn.WriteMessage(websocket.TextMessage, []byte(`{"error":"failed to start language server"}`))
		return
	}

	ls.mu.Lock()
	ls.Connections++
	ls.LastActive = time.Now().UTC()
	ls.mu.Unlock()

	defer func() {
		ls.mu.Lock()
		ls.Connections--
		ls.mu.Unlock()
	}()

	log.Printf("LSP WebSocket connected for %s (connections: %d)", language, ls.Connections)

	var wg sync.WaitGroup
	wg.Add(2)

	// WebSocket → LS stdin
	go func() {
		defer wg.Done()
		p.wsToLS(conn, ls)
	}()

	// LS stdout → WebSocket
	go func() {
		defer wg.Done()
		p.lsToWS(conn, ls)
	}()

	wg.Wait()
	log.Printf("LSP WebSocket disconnected for %s", language)
}

// HandleStatus returns the status of all language servers.
func (p *Proxy) HandleStatus(w http.ResponseWriter, r *http.Request) {
	status := p.manager.GetStatus()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(status)
}

// HandleRestart restarts a specific language server.
func (p *Proxy) HandleRestart(w http.ResponseWriter, r *http.Request) {
	language := r.PathValue("language")
	if language == "" {
		http.Error(w, "missing language parameter", http.StatusBadRequest)
		return
	}

	if err := p.manager.Restart(language); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// HandleStop stops a specific language server.
func (p *Proxy) HandleStop(w http.ResponseWriter, r *http.Request) {
	language := r.PathValue("language")
	if language == "" {
		http.Error(w, "missing language parameter", http.StatusBadRequest)
		return
	}
	p.manager.Stop(language)
	w.WriteHeader(http.StatusNoContent)
}

// wsToLS reads messages from WebSocket and writes to LS stdin.
func (p *Proxy) wsToLS(conn *websocket.Conn, ls *LSProcess) {
	for {
		_, message, err := conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseNormalClosure) {
				log.Printf("WebSocket read error: %v", err)
			}
			return
		}

		ls.mu.Lock()
		if ls.Stdin == nil {
			ls.mu.Unlock()
			return
		}
		err = WriteMessage(ls.Stdin, message)
		ls.mu.Unlock()

		if err != nil {
			log.Printf("Failed to write to LS stdin: %v", err)
			return
		}
	}
}

// lsToWS reads messages from LS stdout and writes to WebSocket.
func (p *Proxy) lsToWS(conn *websocket.Conn, ls *LSProcess) {
	ls.mu.Lock()
	reader := ls.Stdout
	ls.mu.Unlock()

	if reader == nil {
		return
	}

	bufReader := bufio.NewReader(reader)
	for {
		data, err := ReadMessage(bufReader)
		if err != nil {
			log.Printf("LS stdout read error: %v", err)
			return
		}

		if err := conn.WriteMessage(websocket.TextMessage, data); err != nil {
			log.Printf("WebSocket write error: %v", err)
			return
		}
	}
}

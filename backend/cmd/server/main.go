package main

import (
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/hsh/aicreator/backend/api"
	"github.com/hsh/aicreator/backend/internal/ai"
	"github.com/hsh/aicreator/backend/internal/config"
	"github.com/hsh/aicreator/backend/internal/db"
	"github.com/hsh/aicreator/backend/internal/dap"
	"github.com/hsh/aicreator/backend/internal/lsp"
	"github.com/hsh/aicreator/backend/internal/service"

	_ "github.com/mattn/go-sqlite3"
)

func main() {
	cfg := config.Load()

	conn, err := initDB(cfg.DBPath)
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer conn.Close()

	queries := db.New(conn)

	mux := http.NewServeMux()
	server := &Server{queries: queries, cfg: cfg, validator: service.NewConnectionValidator(queries), generator: ai.NewGenerator(queries)}

	// All API routes under /api/v1/ prefix
	apiMux := http.NewServeMux()
	api.RegisterHandlers(apiMux, server)

	// SSE streaming endpoints for AI generation
	apiMux.HandleFunc("/ai/generate-code", server.handleGenerateCode)
	apiMux.HandleFunc("/ai/generate-tests", server.handleGenerateTests)
	apiMux.HandleFunc("/ai/generate-schema", server.handleGenerateSchema)

	// Module file sync for external editor integration
	apiMux.HandleFunc("GET /modules/{moduleId}/file-path", server.handleModuleFilePath)

	// Settings endpoints
	apiMux.HandleFunc("GET /settings", server.handleGetSettings)
	apiMux.HandleFunc("PUT /settings", server.handlePutSettings)
	apiMux.HandleFunc("POST /settings/test-connection", server.handleTestConnection)

	// LSP Proxy endpoints
	lspManager := lsp.NewLanguageServerManager()
	lspProxy := lsp.NewProxy(lspManager)
	apiMux.HandleFunc("GET /lsp/status", lspProxy.HandleStatus)
	apiMux.HandleFunc("POST /lsp/{language}/restart", lspProxy.HandleRestart)
	apiMux.HandleFunc("POST /lsp/{language}/stop", lspProxy.HandleStop)
	// WebSocket endpoint handled separately via pattern match
	apiMux.HandleFunc("GET /lsp/{language}", lspProxy.HandleWebSocket)

	// DAP Debug Proxy endpoints
	dapSessionMgr := dap.NewDebugSessionManager()
	dapProxy := dap.NewProxy(dapSessionMgr)
	apiMux.HandleFunc("POST /dap/session", dapProxy.HandleCreateSession)
	apiMux.HandleFunc("GET /dap/sessions", dapProxy.HandleListSessions)
	apiMux.HandleFunc("DELETE /dap/session/{sessionId}", dapProxy.HandleStopSession)
	apiMux.HandleFunc("GET /dap/session/ws", dapProxy.HandleWebSocket)

	mux.Handle("/api/v1/", http.StripPrefix("/api/v1", apiMux))

	handler := corsMiddleware(mux)

	addr := fmt.Sprintf(":%s", cfg.Port)
	log.Printf("AICreator server starting on %s", addr)
	log.Fatal(http.ListenAndServe(addr, handler))
}

func initDB(dbPath string) (*sql.DB, error) {
	conn, err := sql.Open("sqlite3", dbPath+"?_foreign_keys=on")
	if err != nil {
		return nil, fmt.Errorf("open database: %w", err)
	}

	migrationDir := filepath.Join("internal", "db", "migrations")
	entries, err := os.ReadDir(migrationDir)
	if err != nil {
		return nil, fmt.Errorf("read migration dir: %w", err)
	}
	for _, entry := range entries {
		if !strings.HasSuffix(entry.Name(), ".sql") {
			continue
		}
		path := filepath.Join(migrationDir, entry.Name())
		migration, err := os.ReadFile(path)
		if err != nil {
			return nil, fmt.Errorf("read migration %s: %w", entry.Name(), err)
		}
		if _, err := conn.Exec(string(migration)); err != nil {
			return nil, fmt.Errorf("run migration %s: %w", entry.Name(), err)
		}
	}

	return conn, nil
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}

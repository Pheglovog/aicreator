package main

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/hsh/aicreator/backend/internal/db"
)

// SettingsRequest represents the request body for updating settings.
type SettingsRequest struct {
	ApiUrl        string `json:"apiUrl"`
	ModelName     string `json:"modelName"`
	ApiKey        string `json:"apiKey,omitempty"`
	ApiKeySource  string `json:"apiKeySource"`
}

// SettingsResponse represents the settings response (API key masked).
type SettingsResponse struct {
	ApiUrl        string `json:"apiUrl"`
	ModelName     string `json:"modelName"`
	ApiKeySet     bool   `json:"apiKeySet"`
	ApiKeySource  string `json:"apiKeySource"`
}

// TestConnectionResponse represents the test connection response.
type TestConnectionResponse struct {
	Success bool   `json:"success"`
	Error   string `json:"error,omitempty"`
}

func (s *Server) handleGetSettings(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	apiUrl := getSetting(ctx, s.queries.DB(), "api_url")
	modelName := getSetting(ctx, s.queries.DB(), "model_name")
	apiKeySource := getSetting(ctx, s.queries.DB(), "api_key_source")
	if apiKeySource == "" {
		apiKeySource = "manual"
	}
	apiKey := getSetting(ctx, s.queries.DB(), "api_key")

	resp := SettingsResponse{
		ApiUrl:       apiUrl,
		ModelName:    modelName,
		ApiKeySet:    apiKey != "",
		ApiKeySource: apiKeySource,
	}
	writeJSON(w, http.StatusOK, resp)
}

func (s *Server) handlePutSettings(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	var req SettingsRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid JSON"}`, http.StatusBadRequest)
		return
	}

	setSetting(ctx, s.queries.DB(), "api_url", req.ApiUrl)
	setSetting(ctx, s.queries.DB(), "model_name", req.ModelName)
	setSetting(ctx, s.queries.DB(), "api_key_source", req.ApiKeySource)

	if req.ApiKey != "" && req.ApiKeySource == "manual" {
		setSetting(ctx, s.queries.DB(), "api_key", req.ApiKey)
	}

	resp := SettingsResponse{
		ApiUrl:       req.ApiUrl,
		ModelName:    req.ModelName,
		ApiKeySet:    req.ApiKey != "",
		ApiKeySource: req.ApiKeySource,
	}
	writeJSON(w, http.StatusOK, resp)
}

func (s *Server) handleTestConnection(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	apiUrl := getSetting(ctx, s.queries.DB(), "api_url")
	if apiUrl == "" {
		apiUrl = os.Getenv("OPENAI_BASE_URL")
	}
	if apiUrl == "" {
		writeJSON(w, http.StatusOK, TestConnectionResponse{Success: false, Error: "API URL not configured"})
		return
	}

	apiKey := getSetting(ctx, s.queries.DB(), "api_key")
	if apiKey == "" {
		apiKey = os.Getenv("OPENAI_API_KEY")
	}
	if apiKey == "" {
		writeJSON(w, http.StatusOK, TestConnectionResponse{Success: false, Error: "API key not configured"})
		return
	}

	modelName := getSetting(ctx, s.queries.DB(), "model_name")
	if modelName == "" {
		modelName = os.Getenv("OPENAI_MODEL")
	}
	if modelName == "" {
		modelName = "gpt-4o-mini"
	}

	// Send minimal test request
	reqBody, _ := json.Marshal(map[string]any{
		"model": modelName,
		"messages": []map[string]string{
			{"role": "user", "content": "hi"},
		},
		"max_tokens": 1,
	})

	url := strings.TrimRight(apiUrl, "/") + "/chat/completions"
	httpReq, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewReader(reqBody))
	if err != nil {
		writeJSON(w, http.StatusOK, TestConnectionResponse{Success: false, Error: err.Error()})
		return
	}
	httpReq.Header.Set("Content-Type", "application/json")
	httpReq.Header.Set("Authorization", "Bearer "+apiKey)

	client := &http.Client{Timeout: 15 * time.Second}
	resp, err := client.Do(httpReq)
	if err != nil {
		writeJSON(w, http.StatusOK, TestConnectionResponse{Success: false, Error: "Connection failed: " + err.Error()})
		return
	}
	defer resp.Body.Close()

	body, _ := io.ReadAll(resp.Body)
	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		writeJSON(w, http.StatusOK, TestConnectionResponse{Success: true})
	} else {
		writeJSON(w, http.StatusOK, TestConnectionResponse{
			Success: false,
			Error:   string(body),
		})
	}
}

func getSetting(ctx context.Context, db db.DBTX, key string) string {
	var value string
	err := db.QueryRowContext(ctx, "SELECT value FROM settings WHERE key = ?", key).Scan(&value)
	if err != nil {
		return ""
	}
	return value
}

func setSetting(ctx context.Context, db db.DBTX, key, value string) {
	_, err := db.ExecContext(ctx, `
		INSERT INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
		ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
	`, key, value)
	if err != nil {
		// Log but don't fail - settings are best-effort
	}
}


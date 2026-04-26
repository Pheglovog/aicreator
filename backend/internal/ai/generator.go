package ai

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/hsh/aicreator/backend/internal/db"
	"bufio"
)

// SSEEvent represents a Server-Sent Event.
type SSEEvent struct {
	Type    string `json:"type"`
	Message string `json:"message,omitempty"`
	Data    string `json:"data,omitempty"`
}

// Generator handles AI code generation.
type Generator struct {
	queries       *db.Queries
	promptBuilder *PromptBuilder
}

func NewGenerator(queries *db.Queries) *Generator {
	return &Generator{
		queries:       queries,
		promptBuilder: NewPromptBuilder(queries),
	}
}

// GenerateCodeRequest is the input for code generation.
type GenerateCodeRequest struct {
	ModuleID            string   `json:"moduleId"`
	Prompt              string   `json:"prompt"`
	Language            string   `json:"language"`
	ReferenceModuleIDs  []string `json:"referenceModuleIds"`
}

// GenerateCodeResult is the output of code generation.
type GenerateCodeResult struct {
	Code            string `json:"code"`
	DesignDecisions string `json:"designDecisions"`
	AIModel         string `json:"aiModel"`
}

// GenerateCode performs AI code generation and streams results via SSE.
func (g *Generator) GenerateCode(w http.ResponseWriter, r *http.Request, req GenerateCodeRequest) {
	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "streaming not supported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")

	sendEvent := func(evt SSEEvent) {
		data, _ := json.Marshal(evt)
		fmt.Fprintf(w, "event: %s\ndata: %s\n\n", evt.Type, data)
		flusher.Flush()
	}

	// Validate module exists
	module, err := g.queries.GetModule(r.Context(), req.ModuleID)
	if err != nil {
		sendEvent(SSEEvent{Type: "status", Message: "error: module not found"})
		sendEvent(SSEEvent{Type: "complete", Message: "module not found"})
		return
	}

	// Get project ID
	projectID := module.ProjectID

	sendEvent(SSEEvent{Type: "status", Message: "assembling_prompt"})

	// Assemble prompt
	prompt, err := g.promptBuilder.AssemblePrompt(r.Context(), projectID, req.ModuleID, req.ReferenceModuleIDs, req.Prompt)
	if err != nil {
		sendEvent(SSEEvent{Type: "status", Message: "error: " + err.Error()})
		sendEvent(SSEEvent{Type: "complete", Message: "failed to assemble prompt"})
		return
	}

	sendEvent(SSEEvent{Type: "status", Message: "generating"})

	// Call AI provider
	result, err := g.callAI(r.Context(), prompt, req.Language)
	if err != nil {
		sendEvent(SSEEvent{Type: "status", Message: "error: " + err.Error()})
		sendEvent(SSEEvent{Type: "complete", Message: "AI generation failed"})
		return
	}

	// Stream code chunks
	if result.Code != "" {
		sendEvent(SSEEvent{Type: "code_chunk", Data: result.Code})
	}

	// Save generation context
	if err := g.saveGenerationContext(r.Context(), req.ModuleID, projectID, req.Prompt, result, req.ReferenceModuleIDs); err != nil {
		sendEvent(SSEEvent{Type: "status", Message: "warning: failed to save context: " + err.Error()})
	}

	// Update module implementation code
	if result.Code != "" {
		_, err = g.queries.UpdateModule(r.Context(), db.UpdateModuleParams{
			ID:                 req.ModuleID,
			ImplementationCode: result.Code,
		})
		if err != nil {
			sendEvent(SSEEvent{Type: "status", Message: "warning: failed to update module code"})
		}
	}

	sendEvent(SSEEvent{Type: "complete", Message: "generation complete", Data: fmt.Sprintf(`{"designDecisions":%q}`, result.DesignDecisions)})
}

// GenerateTests generates test cases for a module.
func (g *Generator) GenerateTests(w http.ResponseWriter, r *http.Request, moduleID string) {
	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "streaming not supported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")

	sendEvent := func(evt SSEEvent) {
		data, _ := json.Marshal(evt)
		fmt.Fprintf(w, "event: %s\ndata: %s\n\n", evt.Type, data)
		flusher.Flush()
	}

	module, err := g.queries.GetModule(r.Context(), moduleID)
	if err != nil {
		sendEvent(SSEEvent{Type: "status", Message: "error: module not found"})
		sendEvent(SSEEvent{Type: "complete", Message: "module not found"})
		return
	}

	if module.InputSchema == "{}" || module.InputSchema == "" || module.OutputSchema == "{}" || module.OutputSchema == "" {
		sendEvent(SSEEvent{Type: "status", Message: "error: module must have both input and output schemas defined"})
		sendEvent(SSEEvent{Type: "complete", Message: "schemas not defined"})
		return
	}

	sendEvent(SSEEvent{Type: "status", Message: "assembling_prompt"})

	// Build test generation prompt
	prompt := fmt.Sprintf(`Generate test cases for a %s module named "%s".

Input Schema:
%s

Output Schema:
%s

Current Implementation:
`+"```"+`%s
%s
`+"```"+`

Generate 3-5 test cases covering: valid inputs, edge cases, and boundary values.
Each test case should have: name, description, input (JSON), expectedOutput (JSON).
Return as a JSON array.`, module.Language, module.Name, module.InputSchema, module.OutputSchema, module.Language, module.ImplementationCode)

	sendEvent(SSEEvent{Type: "status", Message: "generating"})

	result, err := g.callAI(r.Context(), prompt, module.Language)
	if err != nil {
		sendEvent(SSEEvent{Type: "status", Message: "error: " + err.Error()})
		sendEvent(SSEEvent{Type: "complete", Message: "test generation failed"})
		return
	}

	sendEvent(SSEEvent{Type: "test_case", Data: result.Code})
	sendEvent(SSEEvent{Type: "complete", Message: "test generation complete"})
}

// GenerateSchema generates input/output schemas from a description.
func (g *Generator) GenerateSchema(w http.ResponseWriter, r *http.Request, description string, language string) {
	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "streaming not supported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")

	sendEvent := func(evt SSEEvent) {
		data, _ := json.Marshal(evt)
		fmt.Fprintf(w, "event: %s\ndata: %s\n\n", evt.Type, data)
		flusher.Flush()
	}

	sendEvent(SSEEvent{Type: "status", Message: "generating"})

	prompt := fmt.Sprintf(`Based on the following description, suggest an input JSON Schema and output JSON Schema for a %s module.
Each schema should define properties as a map of field name to {type, description} objects.
Valid types: string, integer, number, boolean, array, object.

Description: %s

Return a JSON object with "inputSchema" and "outputSchema" fields.`, language, description)

	result, err := g.callAI(r.Context(), prompt, language)
	if err != nil {
		sendEvent(SSEEvent{Type: "status", Message: "error: " + err.Error()})
		sendEvent(SSEEvent{Type: "complete", Message: "schema generation failed"})
		return
	}

	sendEvent(SSEEvent{Type: "code_chunk", Data: result.Code})
	sendEvent(SSEEvent{Type: "complete", Message: "schema generation complete"})
}

// callAI calls the AI provider to generate content.
// Prefers OpenAI-compatible API if configured in settings, otherwise falls back to Gemini or stub.
func (g *Generator) callAI(ctx context.Context, prompt, language string) (*GenerateCodeResult, error) {
	// Check if OpenAI-compatible API is configured
	apiUrl := getSettingFromDB(ctx, g.queries.DB(), "api_url")
	if apiUrl == "" {
		apiUrl = os.Getenv("OPENAI_BASE_URL")
	}

	if apiUrl != "" {
		apiKey := getSettingFromDB(ctx, g.queries.DB(), "api_key")
		if apiKey == "" {
			apiKey = os.Getenv("OPENAI_API_KEY")
		}
		if apiKey != "" {
			modelName := getSettingFromDB(ctx, g.queries.DB(), "model_name")
			if modelName == "" {
				modelName = os.Getenv("OPENAI_MODEL")
			}
			if modelName == "" {
				modelName = "gpt-4o-mini"
			}
			return g.callOpenAI(ctx, apiUrl, apiKey, modelName, prompt)
		}
	}

	// Fallback to Gemini
	apiKey := os.Getenv("GEMINI_API_KEY")
	if apiKey == "" {
		return g.stubResponse(prompt, language)
	}
	return g.callGemini(ctx, apiKey, prompt)
}

func (g *Generator) callGemini(ctx context.Context, apiKey, prompt string) (*GenerateCodeResult, error) {
	// Use Gemini REST API directly
	url := fmt.Sprintf("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=%s", apiKey)

	payload := map[string]any{
		"contents": []map[string]any{
			{"parts": []map[string]any{{"text": prompt}}},
		},
		"generationConfig": map[string]any{
			"temperature":     0.7,
			"maxOutputTokens": 4096,
		},
	}
	body, _ := json.Marshal(payload)

	req, err := http.NewRequestWithContext(ctx, "POST", url, strings.NewReader(string(body)))
	if err != nil {
		return nil, fmt.Errorf("create request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("call gemini: %w", err)
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("read response: %w", err)
	}

	if resp.StatusCode != 200 {
		return nil, fmt.Errorf("gemini API error (%d): %s", resp.StatusCode, string(respBody))
	}

	var result map[string]any
	if err := json.Unmarshal(respBody, &result); err != nil {
		return nil, fmt.Errorf("parse response: %w", err)
	}

	// Extract text from response
	candidates, ok := result["candidates"].([]any)
	if !ok || len(candidates) == 0 {
		return nil, fmt.Errorf("no candidates in response")
	}
	candidate := candidates[0].(map[string]any)
	content := candidate["content"].(map[string]any)
	parts := content["parts"].([]any)
	text := parts[0].(map[string]any)["text"].(string)

	return &GenerateCodeResult{
		Code:            text,
		DesignDecisions: "Generated by Gemini 2.0 Flash",
		AIModel:         "gemini-2.0-flash",
	}, nil
}

// callOpenAI calls an OpenAI-compatible Chat Completions API with streaming support.
func (g *Generator) callOpenAI(ctx context.Context, baseURL, apiKey, modelName, prompt string) (*GenerateCodeResult, error) {
	url := strings.TrimRight(baseURL, "/") + "/chat/completions"

	payload := map[string]any{
		"model":    modelName,
		"messages": []map[string]string{{"role": "user", "content": prompt}},
		"stream":   true,
	}
	body, _ := json.Marshal(payload)

	req, err := http.NewRequestWithContext(ctx, "POST", url, strings.NewReader(string(body)))
	if err != nil {
		return nil, fmt.Errorf("create openai request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+apiKey)
	req.Header.Set("Accept", "text/event-stream")

	client := &http.Client{Timeout: 5 * time.Minute}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("call openai: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != 200 {
		respBody, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("openai API error (%d): %s", resp.StatusCode, string(respBody))
	}

	// Parse SSE stream and collect content
	var fullContent strings.Builder
	scanner := NewSSEScanner(resp.Body)
	for scanner.Scan() {
		event := scanner.Event()
		if event == nil {
			continue
		}

		var chunk struct {
		 Choices []struct {
			Delta struct {
				Content string `json:"content"`
			} `json:"delta"`
		 } `json:"choices"`
		}
		if err := json.Unmarshal([]byte(event.Data), &chunk); err != nil {
			continue
		}
		if len(chunk.Choices) > 0 && chunk.Choices[0].Delta.Content != "" {
			fullContent.WriteString(chunk.Choices[0].Delta.Content)
		}
	}

	content := fullContent.String()
	if content == "" {
		return nil, fmt.Errorf("empty response from OpenAI API")
	}

	return &GenerateCodeResult{
		Code:            content,
		DesignDecisions: fmt.Sprintf("Generated by %s via OpenAI-compatible API", modelName),
		AIModel:         modelName,
	}, nil
}

// getSettingFromDB reads a setting value from the settings table.
func getSettingFromDB(ctx context.Context, db db.DBTX, key string) string {
	var value string
	err := db.QueryRowContext(ctx, "SELECT value FROM settings WHERE key = ?", key).Scan(&value)
	if err != nil {
		return ""
	}
	return value
}

func (g *Generator) stubResponse(prompt, language string) (*GenerateCodeResult, error) {
	// Stub response for development when no API key is set
	stubCode := fmt.Sprintf(`// Generated stub for %s module
// Configure GEMINI_API_KEY environment variable for real AI generation

package main

import "encoding/json"

func Process(input json.RawMessage) (json.RawMessage, error) {
    // TODO: Implement with AI
    return input, nil
}`, language)

	return &GenerateCodeResult{
		Code:            stubCode,
		DesignDecisions: "Stub response - set GEMINI_API_KEY for real generation",
		AIModel:         "stub",
	}, nil
}

func (g *Generator) saveGenerationContext(ctx context.Context, moduleID, projectID, prompt string, result *GenerateCodeResult, refIDs []string) error {
	// Get constitution version
	var constitutionVersion int
	constitution, err := g.queries.GetConstitution(ctx, projectID)
	if err == nil {
		constitutionVersion = int(constitution.Version)
	}

	// Get module for layer info
	module, err := g.queries.GetModule(ctx, moduleID)
	if err != nil {
		return err
	}

	// Get layer constraints version
	var layerConstraintsVersion int
	lc, err := g.queries.GetLayerConstraints(ctx, db.GetLayerConstraintsParams{
		ProjectID: projectID,
		Layer:     module.Layer,
	})
	if err == nil {
		layerConstraintsVersion = int(lc.Version)
	}

	// Build generation context
	gc := map[string]any{
		"prompt":                   prompt,
		"aiModel":                  result.AIModel,
		"referencedModuleIds":      refIDs,
		"designDecisions":          result.DesignDecisions,
		"constitutionVersion":      constitutionVersion,
		"layerName":                module.Layer,
		"layerConstraintsVersion":  layerConstraintsVersion,
		"timestamp":                time.Now().UTC().Format(time.RFC3339),
	}

	// Update module with new generation context (append to existing)
	var contexts []map[string]any
	if module.GenerationContext.Valid && module.GenerationContext.String != "" {
		var existing map[string]any
		if err := json.Unmarshal([]byte(module.GenerationContext.String), &existing); err == nil {
			contexts = append(contexts, existing)
		}
	}
	contexts = append(contexts, gc)

	allContexts, _ := json.Marshal(contexts)
	_, err = g.queries.UpdateModule(ctx, db.UpdateModuleParams{
		ID:                moduleID,
		GenerationContext: sql.NullString{String: string(allContexts), Valid: true},
	})
	return err
}

// SSEEvent represents a parsed SSE event.
type SSEParsedEvent struct {
	Event string
	Data  string
}

// SSEScanner scans an SSE stream.
type SSEScanner struct {
	scanner *bufio.Scanner
	event   string
	data    string
	done    bool
}

func NewSSEScanner(r io.Reader) *SSEScanner {
	return &SSEScanner{scanner: bufio.NewScanner(r)}
}

func (s *SSEScanner) Scan() bool {
	if s.done {
		return false
	}
	s.event = ""
	s.data = ""

	for s.scanner.Scan() {
		line := s.scanner.Text()
		if line == "" {
			// Empty line = end of event
			if s.data != "" {
				return true
			}
			continue
		}
		if strings.HasPrefix(line, "event: ") {
			s.event = strings.TrimPrefix(line, "event: ")
		} else if strings.HasPrefix(line, "data: ") {
			if s.data != "" {
				s.data += "\n"
			}
			s.data += strings.TrimPrefix(line, "data: ")
		}
	}

	s.done = true
	return s.data != ""
}

func (s *SSEScanner) Event() *SSEParsedEvent {
	if s.data == "" {
		return nil
	}
	return &SSEParsedEvent{Event: s.event, Data: s.data}
}

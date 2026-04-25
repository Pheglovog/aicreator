package main

import (
	"encoding/json"
	"net/http"

	"github.com/hsh/aicreator/backend/internal/ai"
)

func (s *Server) handleGenerateCode(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req struct {
		ModuleID           string   `json:"moduleId"`
		Prompt             string   `json:"prompt"`
		Language           string   `json:"language"`
		ReferenceModuleIDs []string `json:"referenceModuleIds"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	if req.ModuleID == "" || req.Prompt == "" {
		http.Error(w, "moduleId and prompt are required", http.StatusBadRequest)
		return
	}

	s.generator.GenerateCode(w, r, ai.GenerateCodeRequest{
		ModuleID:           req.ModuleID,
		Prompt:             req.Prompt,
		Language:           req.Language,
		ReferenceModuleIDs: req.ReferenceModuleIDs,
	})
}

func (s *Server) handleGenerateTests(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req struct {
		ModuleID string `json:"moduleId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	if req.ModuleID == "" {
		http.Error(w, "moduleId is required", http.StatusBadRequest)
		return
	}

	s.generator.GenerateTests(w, r, req.ModuleID)
}

func (s *Server) handleGenerateSchema(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req struct {
		Description string `json:"description"`
		Language    string `json:"language"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	if req.Description == "" {
		http.Error(w, "description is required", http.StatusBadRequest)
		return
	}

	s.generator.GenerateSchema(w, r, req.Description, req.Language)
}

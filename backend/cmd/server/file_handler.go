package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
)

const workspaceDir = ".aicreator-workspace"

var langExt = map[string]string{
	"go":         ".go",
	"typescript": ".ts",
	"python":     ".py",
}

// handleModuleFilePath writes the module's implementation code to a workspace
// file and returns the absolute path for external editor integration.
func (s *Server) handleModuleFilePath(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	moduleID := r.PathValue("moduleId")
	if moduleID == "" {
		http.Error(w, "missing moduleId", http.StatusBadRequest)
		return
	}

	module, err := s.queries.GetModule(r.Context(), moduleID)
	if err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "module not found"})
		return
	}

	if module.ImplementationCode == "" {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "Module code not generated yet"})
		return
	}

	projectDir := filepath.Join(workspaceDir, module.ProjectID)
	layerDir := filepath.Join(projectDir, module.Layer)
	if err := os.MkdirAll(layerDir, 0755); err != nil {
		http.Error(w, fmt.Sprintf("create directory: %v", err), http.StatusInternalServerError)
		return
	}

	ext, ok := langExt[module.Language]
	if !ok {
		ext = ".txt"
	}
	filePath := filepath.Join(layerDir, module.Name+ext)

	if err := os.WriteFile(filePath, []byte(module.ImplementationCode), 0644); err != nil {
		http.Error(w, fmt.Sprintf("write file: %v", err), http.StatusInternalServerError)
		return
	}

	absPath, _ := filepath.Abs(filePath)
	writeJSON(w, http.StatusOK, map[string]string{"filePath": absPath})
}

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

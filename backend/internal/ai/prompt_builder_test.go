package ai

import (
	"strings"
	"testing"

	"github.com/hsh/aicreator/backend/internal/db"
)

func TestSystemLayer(t *testing.T) {
	pb := &PromptBuilder{}
	result := pb.systemLayer()
	if !strings.Contains(result, "System Instructions") {
		t.Error("system layer should contain system instructions header")
	}
	if !strings.Contains(result, "architecture layer constraints") {
		t.Error("system layer should mention architecture layer constraints")
	}
}

func TestProjectContextLayer(t *testing.T) {
	pb := &PromptBuilder{}
	c := db.Constitution{
		Goals:                 "Build a REST API",
		Constraints:           "Must use Go",
		TechnicalRequirements: "Go 1.22, SQLite",
		ArchitectureDecisions: "Clean Architecture",
		Version:               3,
	}

	result := pb.projectContextLayer(c)
	if !strings.Contains(result, "Project-Level Context") {
		t.Error("should contain project-level context header")
	}
	if !strings.Contains(result, "Build a REST API") {
		t.Error("should contain goals")
	}
	if !strings.Contains(result, "Must use Go") {
		t.Error("should contain constraints")
	}
	if !strings.Contains(result, "Infrastructure Configuration") {
		t.Error("should contain infrastructure configuration section")
	}
	if !strings.Contains(result, "Logging") {
		t.Error("should contain logging config")
	}
	if !strings.Contains(result, "Version: 3") {
		t.Error("should contain constitution version")
	}
}

func TestModuleContextLayer(t *testing.T) {
	pb := &PromptBuilder{}
	module := db.Module{
		Name:        "UserController",
		Language:    "go",
		Layer:       "controller",
		Description: "Handles HTTP requests",
		InputSchema: `{"request": {"type": "string"}}`,
		OutputSchema: `{"response": {"type": "string"}}`,
	}

	t.Run("includes module info and layer description", func(t *testing.T) {
		result := pb.moduleContextLayer(module, nil, nil)
		if !strings.Contains(result, "UserController") {
			t.Error("should contain module name")
		}
		if !strings.Contains(result, "controller") {
			t.Error("should contain layer name")
		}
		if !strings.Contains(result, "inbound adapter") {
			t.Error("controller layer should be described as inbound adapter")
		}
		if !strings.Contains(result, "Handles HTTP requests") {
			t.Error("should contain module description")
		}
	})

	t.Run("includes layer constraints when present", func(t *testing.T) {
		lc := db.LayerConstraint{
			Requirements: "Must validate all inputs",
			Version:      2,
		}
		result := pb.moduleContextLayer(module, nil, &lc)
		if !strings.Contains(result, "Layer Constraints (v2)") {
			t.Error("should contain layer constraints with version")
		}
		if !strings.Contains(result, "Must validate all inputs") {
			t.Error("should contain constraint requirements")
		}
	})

	t.Run("omits layer constraints when nil", func(t *testing.T) {
		result := pb.moduleContextLayer(module, nil, nil)
		if strings.Contains(result, "Layer Constraints") {
			t.Error("should not contain layer constraints when nil")
		}
	})
}

func TestModuleContextLayerLayerDescriptions(t *testing.T) {
	pb := &PromptBuilder{}
	layers := map[string]string{
		"controller": "inbound adapter",
		"usecase":    "application business rules",
		"domain":     "core business entities",
		"infra":      "outbound adapter",
	}

	for layer, expected := range layers {
		t.Run(layer+" layer", func(t *testing.T) {
			m := db.Module{Name: "Mod", Layer: layer}
			result := pb.moduleContextLayer(m, nil, nil)
			if !strings.Contains(result, expected) {
				t.Errorf("expected %q layer to contain %q, got: %s", layer, expected, result)
			}
		})
	}
}

func TestModuleContextLayerIsolation(t *testing.T) {
	pb := &PromptBuilder{}
	target := db.Module{
		Name:  "OrderService",
		Layer: "usecase",
	}

	t.Run("does not include other modules in same layer", func(t *testing.T) {
		result := pb.moduleContextLayer(target, nil, nil)
		// Should not mention any other module names
		if strings.Contains(result, "PaymentService") {
			t.Error("should not contain other module names")
		}
	})

	t.Run("does not include other layers constraints", func(t *testing.T) {
		// When nil constraints passed, nothing should leak
		result := pb.moduleContextLayer(target, nil, nil)
		if strings.Contains(result, "connection pooling") {
			t.Error("should not contain constraints from other layers")
		}
	})

	t.Run("includes only referenced modules (not same-layer peers)", func(t *testing.T) {
		ref := db.Module{
			Name:        "OrderRepo",
			Layer:       "infra",
			Language:    "go",
			Description: "Order repository",
		}
		result := pb.moduleContextLayer(target, []db.Module{ref}, nil)
		if !strings.Contains(result, "Referenced Module: OrderRepo") {
			t.Error("should contain explicitly referenced module")
		}
		// Should not list any other modules that weren't explicitly referenced
		if strings.Contains(result, "PaymentService") {
			t.Error("should not contain non-referenced modules")
		}
	})
}

func TestFormatSchema(t *testing.T) {
	tests := []struct {
		name  string
		input string
		want  string
	}{
		{"empty string", "", "(not defined)"},
		{"empty object", "{}", "(not defined)"},
		{"null", "null", "(not defined)"},
		{"valid schema", `{"name": {"type": "string"}}`, `"name"`},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := formatSchema(tt.input)
			if !strings.Contains(result, tt.want) {
				t.Errorf("formatSchema(%q) = %q, want to contain %q", tt.input, result, tt.want)
			}
		})
	}
}

package service

import (
	"testing"

	"github.com/hsh/aicreator/backend/internal/db"
)

func makeModule(layer string) db.Module {
	return db.Module{
		ID:      "mod-1",
		Name:    "TestModule",
		Layer:   layer,
		ProjectID: "proj-1",
	}
}

func TestValidateLayerDirection(t *testing.T) {
	tests := []struct {
		name      string
		source    db.Module
		target    db.Module
		wantError bool
	}{
		{
			name:      "controller to usecase allowed",
			source:    makeModule("controller"),
			target:    makeModule("usecase"),
			wantError: false,
		},
		{
			name:      "controller to domain allowed",
			source:    makeModule("controller"),
			target:    makeModule("domain"),
			wantError: false,
		},
		{
			name:      "controller to infra allowed",
			source:    makeModule("controller"),
			target:    makeModule("infra"),
			wantError: false,
		},
		{
			name:      "usecase to domain allowed",
			source:    makeModule("usecase"),
			target:    makeModule("domain"),
			wantError: false,
		},
		{
			name:      "usecase to infra allowed",
			source:    makeModule("usecase"),
			target:    makeModule("infra"),
			wantError: false,
		},
		{
			name:      "domain to infra allowed",
			source:    makeModule("domain"),
			target:    makeModule("infra"),
			wantError: false,
		},
		{
			name:      "same layer controller rejected",
			source:    makeModule("controller"),
			target:    db.Module{ID: "mod-2", Name: "Other", Layer: "controller"},
			wantError: true,
		},
		{
			name:      "same layer usecase rejected",
			source:    makeModule("usecase"),
			target:    db.Module{ID: "mod-2", Name: "Other", Layer: "usecase"},
			wantError: true,
		},
		{
			name:      "same layer domain rejected",
			source:    makeModule("domain"),
			target:    db.Module{ID: "mod-2", Name: "Other", Layer: "domain"},
			wantError: true,
		},
		{
			name:      "same layer infra rejected",
			source:    makeModule("infra"),
			target:    db.Module{ID: "mod-2", Name: "Other", Layer: "infra"},
			wantError: true,
		},
		{
			name:      "reverse usecase to controller rejected",
			source:    makeModule("usecase"),
			target:    makeModule("controller"),
			wantError: true,
		},
		{
			name:      "reverse domain to controller rejected",
			source:    makeModule("domain"),
			target:    makeModule("controller"),
			wantError: true,
		},
		{
			name:      "reverse infra to domain rejected",
			source:    makeModule("infra"),
			target:    makeModule("domain"),
			wantError: true,
		},
		{
			name:      "reverse infra to usecase rejected",
			source:    makeModule("infra"),
			target:    makeModule("usecase"),
			wantError: true,
		},
		{
			name:      "reverse infra to controller rejected",
			source:    makeModule("infra"),
			target:    makeModule("controller"),
			wantError: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validateLayerDirection(tt.source, tt.target)
			if (err != nil) != tt.wantError {
				t.Errorf("validateLayerDirection() error = %v, wantError %v", err, tt.wantError)
			}
		})
	}
}

func TestValidateLayerDirectionErrorMessages(t *testing.T) {
	t.Run("same-layer error mentions layer name", func(t *testing.T) {
		err := validateLayerDirection(makeModule("domain"), db.Module{ID: "m2", Name: "Other", Layer: "domain"})
		if err == nil {
			t.Fatal("expected error")
		}
		if !contains(err.Error(), "domain") {
			t.Errorf("expected error to mention 'domain', got: %s", err.Error())
		}
		if !contains(err.Error(), "same-layer") {
			t.Errorf("expected error to mention 'same-layer', got: %s", err.Error())
		}
	})

	t.Run("reverse direction error mentions both layers", func(t *testing.T) {
		err := validateLayerDirection(makeModule("infra"), makeModule("controller"))
		if err == nil {
			t.Fatal("expected error")
		}
		if !contains(err.Error(), "infra") || !contains(err.Error(), "controller") {
			t.Errorf("expected error to mention both layers, got: %s", err.Error())
		}
		if !contains(err.Error(), "violation") {
			t.Errorf("expected error to mention 'violation', got: %s", err.Error())
		}
	})
}

func contains(s, sub string) bool {
	return len(s) >= len(sub) && (s == sub || len(s) > 0 && containsStr(s, sub))
}

func containsStr(s, sub string) bool {
	for i := 0; i <= len(s)-len(sub); i++ {
		if s[i:i+len(sub)] == sub {
			return true
		}
	}
	return false
}

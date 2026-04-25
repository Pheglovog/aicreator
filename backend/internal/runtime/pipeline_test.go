package runtime

import (
	"testing"

	"github.com/hsh/aicreator/backend/internal/db"
)

func TestTopologicalSort(t *testing.T) {
	modules := []db.Module{
		{ID: "A"},
		{ID: "B"},
		{ID: "C"},
	}

	tests := []struct {
		name        string
		connections []db.Connection
		wantOrder   []string // valid order must respect dependencies
		wantError   bool
	}{
		{
			name:        "no connections - any order",
			connections: nil,
			wantOrder:   []string{"A", "B", "C"},
			wantError:   false,
		},
		{
			name: "linear chain A→B→C",
			connections: []db.Connection{
				{SourceModuleID: "A", TargetModuleID: "B"},
				{SourceModuleID: "B", TargetModuleID: "C"},
			},
			wantOrder: []string{"A", "B", "C"},
			wantError: false,
		},
		{
			name: "fan-out A→B, A→C",
			connections: []db.Connection{
				{SourceModuleID: "A", TargetModuleID: "B"},
				{SourceModuleID: "A", TargetModuleID: "C"},
			},
			wantOrder: []string{"A", "B", "C"},
			wantError: false,
		},
		{
			name: "cycle detected A→B→A",
			connections: []db.Connection{
				{SourceModuleID: "A", TargetModuleID: "B"},
				{SourceModuleID: "B", TargetModuleID: "A"},
			},
			wantOrder: nil,
			wantError: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			order, err := topologicalSort(modules, tt.connections)
			if (err != nil) != tt.wantError {
				t.Errorf("topologicalSort() error = %v, wantError %v", err, tt.wantError)
				return
			}
			if !tt.wantError {
				if len(order) != len(modules) {
					t.Errorf("expected %d modules in order, got %d", len(modules), len(order))
				}
				// Verify that dependencies come before dependents
				pos := make(map[string]int)
				for i, id := range order {
					pos[id] = i
				}
				for _, conn := range tt.connections {
					if pos[conn.SourceModuleID] >= pos[conn.TargetModuleID] {
						t.Errorf("dependency violated: %s (pos %d) should come before %s (pos %d)",
							conn.SourceModuleID, pos[conn.SourceModuleID],
							conn.TargetModuleID, pos[conn.TargetModuleID])
					}
				}
			}
		})
	}
}

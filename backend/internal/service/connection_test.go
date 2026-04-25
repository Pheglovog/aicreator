package service

import (
	"testing"

	"github.com/hsh/aicreator/backend/api"
)

func strPtr(s string) *string { return &s }

func TestCheckTypeCompatibility(t *testing.T) {
	tests := []struct {
		name      string
		source    api.JsonSchemaProperty
		target    api.JsonSchemaProperty
		wantError bool
	}{
		{
			name:      "identical string types",
			source:    api.JsonSchemaProperty{Type: strPtr("string")},
			target:    api.JsonSchemaProperty{Type: strPtr("string")},
			wantError: false,
		},
		{
			name:      "identical integer types",
			source:    api.JsonSchemaProperty{Type: strPtr("integer")},
			target:    api.JsonSchemaProperty{Type: strPtr("integer")},
			wantError: false,
		},
		{
			name:      "integer to number allowed",
			source:    api.JsonSchemaProperty{Type: strPtr("integer")},
			target:    api.JsonSchemaProperty{Type: strPtr("number")},
			wantError: false,
		},
		{
			name:      "number to integer rejected",
			source:    api.JsonSchemaProperty{Type: strPtr("number")},
			target:    api.JsonSchemaProperty{Type: strPtr("integer")},
			wantError: true,
		},
		{
			name:      "string to integer rejected",
			source:    api.JsonSchemaProperty{Type: strPtr("string")},
			target:    api.JsonSchemaProperty{Type: strPtr("integer")},
			wantError: true,
		},
		{
			name:      "boolean to string rejected",
			source:    api.JsonSchemaProperty{Type: strPtr("boolean")},
			target:    api.JsonSchemaProperty{Type: strPtr("string")},
			wantError: true,
		},
		{
			name:      "array to object rejected",
			source:    api.JsonSchemaProperty{Type: strPtr("array")},
			target:    api.JsonSchemaProperty{Type: strPtr("object")},
			wantError: true,
		},
		{
			name:      "target with no type allows any source",
			source:    api.JsonSchemaProperty{Type: strPtr("string")},
			target:    api.JsonSchemaProperty{Type: nil},
			wantError: false,
		},
		{
			name:      "source with no type rejected",
			source:    api.JsonSchemaProperty{Type: nil},
			target:    api.JsonSchemaProperty{Type: strPtr("string")},
			wantError: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := checkTypeCompatibility("testField", tt.source, tt.target)
			if (err != nil) != tt.wantError {
				t.Errorf("checkTypeCompatibility() error = %v, wantError %v", err, tt.wantError)
			}
		})
	}
}

func TestCheckObjectCompatibility(t *testing.T) {
	tests := []struct {
		name      string
		source    api.JsonSchemaProperty
		target    api.JsonSchemaProperty
		wantError bool
	}{
		{
			name: "matching object properties",
			source: api.JsonSchemaProperty{
				Type: strPtr("object"),
				Properties: &map[string]api.JsonSchemaProperty{
					"name": {Type: strPtr("string")},
					"age":  {Type: strPtr("integer")},
				},
			},
			target: api.JsonSchemaProperty{
				Type: strPtr("object"),
				Properties: &map[string]api.JsonSchemaProperty{
					"name": {Type: strPtr("string")},
					"age":  {Type: strPtr("integer")},
				},
			},
			wantError: false,
		},
		{
			name: "source superset of target",
			source: api.JsonSchemaProperty{
				Type: strPtr("object"),
				Properties: &map[string]api.JsonSchemaProperty{
					"name": {Type: strPtr("string")},
					"age":  {Type: strPtr("integer")},
					"email": {Type: strPtr("string")},
				},
			},
			target: api.JsonSchemaProperty{
				Type: strPtr("object"),
				Properties: &map[string]api.JsonSchemaProperty{
					"name": {Type: strPtr("string")},
				},
			},
			wantError: false,
		},
		{
			name: "missing field in source",
			source: api.JsonSchemaProperty{
				Type: strPtr("object"),
				Properties: &map[string]api.JsonSchemaProperty{
					"name": {Type: strPtr("string")},
				},
			},
			target: api.JsonSchemaProperty{
				Type: strPtr("object"),
				Properties: &map[string]api.JsonSchemaProperty{
					"name":  {Type: strPtr("string")},
					"email": {Type: strPtr("string")},
				},
			},
			wantError: true,
		},
		{
			name: "source has no properties",
			source: api.JsonSchemaProperty{
				Type:       strPtr("object"),
				Properties: nil,
			},
			target: api.JsonSchemaProperty{
				Type: strPtr("object"),
				Properties: &map[string]api.JsonSchemaProperty{
					"name": {Type: strPtr("string")},
				},
			},
			wantError: true,
		},
		{
			name: "target with no properties always ok",
			source: api.JsonSchemaProperty{
				Type: strPtr("object"),
				Properties: &map[string]api.JsonSchemaProperty{
					"name": {Type: strPtr("string")},
				},
			},
			target: api.JsonSchemaProperty{
				Type:       strPtr("object"),
				Properties: nil,
			},
			wantError: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := checkObjectCompatibility("testObj", tt.source, tt.target)
			if (err != nil) != tt.wantError {
				t.Errorf("checkObjectCompatibility() error = %v, wantError %v", err, tt.wantError)
			}
		})
	}
}

func TestHasPath(t *testing.T) {
	adj := map[string][]string{
		"A": {"B"},
		"B": {"C"},
		"C": {"D"},
	}

	tests := []struct {
		name   string
		start  string
		target string
		want   bool
	}{
		{"direct path", "A", "B", true},
		{"multi-hop path", "A", "D", true},
		{"no path", "D", "A", false},
		{"self loop", "A", "A", true},
		{"disconnected node", "A", "X", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			visited := make(map[string]bool)
			got := hasPath(adj, tt.start, tt.target, visited)
			if got != tt.want {
				t.Errorf("hasPath(%q, %q) = %v, want %v", tt.start, tt.target, got, tt.want)
			}
		})
	}
}

func TestGetSchemaProperty(t *testing.T) {
	schema := `{"userId": {"type": "string"}, "count": {"type": "integer"}}`

	tests := []struct {
		name      string
		key       string
		wantError bool
		wantType  string
	}{
		{"existing field", "userId", false, "string"},
		{"another existing field", "count", false, "integer"},
		{"missing field", "email", true, ""},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			prop, err := getSchemaProperty(schema, tt.key)
			if (err != nil) != tt.wantError {
				t.Errorf("getSchemaProperty() error = %v, wantError %v", err, tt.wantError)
				return
			}
			if err == nil && getType(prop) != tt.wantType {
				t.Errorf("getSchemaProperty() type = %v, want %v", getType(prop), tt.wantType)
			}
		})
	}
}

func TestGetSchemaPropertyInvalidJSON(t *testing.T) {
	_, err := getSchemaProperty("not json", "field")
	if err == nil {
		t.Error("expected error for invalid JSON")
	}
}

package service

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/hsh/aicreator/backend/api"
	"github.com/hsh/aicreator/backend/internal/db"
)

var layerPriority = map[string]int{
	"controller": 1,
	"usecase":    2,
	"domain":     3,
	"infra":      4,
}

// ConnectionValidator validates connections for schema compatibility, layer dependency direction, and cycle detection.
type ConnectionValidator struct {
	queries *db.Queries
}

func NewConnectionValidator(queries *db.Queries) *ConnectionValidator {
	return &ConnectionValidator{queries: queries}
}

// ValidateConnection performs all validation checks before creating a connection.
func (v *ConnectionValidator) ValidateConnection(ctx context.Context, projectID, sourceModuleID, targetModuleID, sourceOutputKey, targetInputKey string) error {
	// Self-loop check
	if sourceModuleID == targetModuleID {
		return fmt.Errorf("self-referential connections are not allowed")
	}

	// Verify source module exists and get its output schema
	sourceModule, err := v.queries.GetModule(ctx, sourceModuleID)
	if err != nil {
		return fmt.Errorf("source module not found: %s", sourceModuleID)
	}

	// Verify target module exists and get its input schema
	targetModule, err := v.queries.GetModule(ctx, targetModuleID)
	if err != nil {
		return fmt.Errorf("target module not found: %s", targetModuleID)
	}

	// Schema compatibility check (only when both keys are specified)
	if sourceOutputKey != "" && targetInputKey != "" {
		if err := validateSchemaCompatibility(sourceModule, targetModule, sourceOutputKey, targetInputKey); err != nil {
			return err
		}
	}

	// Layer dependency direction check
	if err := validateLayerDirection(sourceModule, targetModule); err != nil {
		return err
	}

	// Cycle detection
	if err := v.checkCycle(ctx, projectID, sourceModuleID, targetModuleID); err != nil {
		return err
	}

	return nil
}

// validateSchemaCompatibility checks that the source output field is compatible with the target input field.
func validateSchemaCompatibility(sourceModule, targetModule db.Module, sourceOutputKey, targetInputKey string) error {
	sourceOutput, err := getSchemaProperty(sourceModule.OutputSchema, sourceOutputKey)
	if err != nil {
		return fmt.Errorf("source output field: %w", err)
	}

	targetInput, err := getSchemaProperty(targetModule.InputSchema, targetInputKey)
	if err != nil {
		return fmt.Errorf("target input field: %w", err)
	}

	return checkTypeCompatibility(sourceOutputKey, sourceOutput, targetInput)
}

// getSchemaProperty extracts a named property from a JSON schema string.
func getSchemaProperty(schemaJSON, key string) (api.JsonSchemaProperty, error) {
	var schema map[string]api.JsonSchemaProperty
	if err := parseJSON(schemaJSON, &schema); err != nil {
		return api.JsonSchemaProperty{}, fmt.Errorf("invalid schema JSON: %w", err)
	}

	prop, ok := schema[key]
	if !ok {
		return api.JsonSchemaProperty{}, fmt.Errorf("field %q not found in schema", key)
	}
	return prop, nil
}

// checkTypeCompatibility recursively checks type compatibility between source and target.
func checkTypeCompatibility(fieldName string, source, target api.JsonSchemaProperty) error {
	sourceType := getType(source)
	targetType := getType(target)

	// If target has no type specified (any), allow any source type
	if targetType == "" {
		return nil
	}

	// If source has no type, reject (can't validate)
	if sourceType == "" {
		return fmt.Errorf("field %q: source type is unspecified, cannot validate compatibility", fieldName)
	}

	// Identical types are always compatible
	if sourceType == targetType {
		// For object types, recursively check properties
		if sourceType == "object" {
			return checkObjectCompatibility(fieldName, source, target)
		}
		// For array types, check items compatibility
		if sourceType == "array" {
			if source.Items != nil && target.Items != nil {
				return checkTypeCompatibility(fieldName+"[]", *source.Items, *target.Items)
			}
		}
		return nil
	}

	// integer -> number is allowed (integer is a subset of number)
	if sourceType == "integer" && targetType == "number" {
		return nil
	}

	return fmt.Errorf("field %q: incompatible types - source is %q, target is %q", fieldName, sourceType, targetType)
}

// checkObjectCompatibility checks that all target object properties exist in source with compatible types.
func checkObjectCompatibility(fieldName string, source, target api.JsonSchemaProperty) error {
	if target.Properties == nil {
		return nil
	}
	if source.Properties == nil {
		return fmt.Errorf("field %q: source has no object properties but target requires properties", fieldName)
	}

	var errs []error
	for key, targetProp := range *target.Properties {
		sourceProp, ok := (*source.Properties)[key]
		if !ok {
			errs = append(errs, fmt.Errorf("field %q.%s: missing in source object", fieldName, key))
			continue
		}
		if err := checkTypeCompatibility(fieldName+"."+key, sourceProp, targetProp); err != nil {
			errs = append(errs, err)
		}
	}
	if len(errs) > 0 {
		return fmt.Errorf("object field %q compatibility check failed: %v", fieldName, errors.Join(errs...))
	}
	return nil
}

func getType(prop api.JsonSchemaProperty) string {
	if prop.Type == nil {
		return ""
	}
	return *prop.Type
}

func parseJSON(data string, v any) error {
	return json.Unmarshal([]byte(data), v)
}

// validateLayerDirection ensures connections only go from upper to lower layers.
func validateLayerDirection(source, target db.Module) error {
	sourcePrio, ok := layerPriority[source.Layer]
	if !ok {
		return fmt.Errorf("source module has invalid layer: %q", source.Layer)
	}
	targetPrio, ok := layerPriority[target.Layer]
	if !ok {
		return fmt.Errorf("target module has invalid layer: %q", target.Layer)
	}
	if sourcePrio == targetPrio {
		return fmt.Errorf("same-layer connections are not allowed: both modules are in %q layer", source.Layer)
	}
	if sourcePrio > targetPrio {
		return fmt.Errorf("dependency direction violation: %q layer (%s) cannot call %q layer (%s). Dependencies must flow from upper to lower layers", source.Layer, source.Name, target.Layer, target.Name)
	}
	return nil
}

// checkCycle uses DFS to detect if adding source->target would create a cycle.
// A cycle exists if there is already a path from target back to source.
func (v *ConnectionValidator) checkCycle(ctx context.Context, projectID, targetModuleID, sourceModuleID string) error {
	connections, err := v.queries.ListConnections(ctx, projectID)
	if err != nil {
		return fmt.Errorf("list connections for cycle check: %w", err)
	}

	// Build adjacency list (from target to its targets, i.e., outgoing edges)
	// We need to check if targetModuleID can reach sourceModuleID via existing connections
	adj := make(map[string][]string)
	for _, c := range connections {
		adj[c.SourceModuleID] = append(adj[c.SourceModuleID], c.TargetModuleID)
	}

	// DFS from targetModuleID to see if we can reach sourceModuleID
	visited := make(map[string]bool)
	if hasPath(adj, targetModuleID, sourceModuleID, visited) {
		return fmt.Errorf("connection would create a circular dependency")
	}

	return nil
}

// hasPath checks if there is a path from start to target using DFS.
func hasPath(adj map[string][]string, start, target string, visited map[string]bool) bool {
	if start == target {
		return true
	}
	visited[start] = true
	for _, next := range adj[start] {
		if !visited[next] {
			if hasPath(adj, next, target, visited) {
				return true
			}
		}
	}
	return false
}

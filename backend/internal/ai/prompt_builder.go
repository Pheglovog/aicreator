package ai

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"

	"github.com/hsh/aicreator/backend/internal/db"
)

// PromptBuilder assembles the four-layer prompt for AI generation using the three-level context hierarchy.
type PromptBuilder struct {
	queries *db.Queries
}

func NewPromptBuilder(queries *db.Queries) *PromptBuilder {
	return &PromptBuilder{queries: queries}
}

// AssemblePrompt builds the prompt for code generation.
// Layer 1: System - base instructions and AI role definition
// Layer 2: Project-level context (Constitution + infrastructure config)
// Layer 3: Module context (layer-level constraints + module-specific context)
// Layer 4: User prompt
func (pb *PromptBuilder) AssemblePrompt(ctx context.Context, projectID string, moduleID string, referenceModuleIDs []string, userPrompt string) (string, error) {
	var layers []string

	// Layer 1: System
	layers = append(layers, pb.systemLayer())

	// Layer 2: Project-level context
	constitution, err := pb.queries.GetConstitution(ctx, projectID)
	if err == nil {
		layers = append(layers, pb.projectContextLayer(constitution))
	}

	// Layer 3: Module context (layer-level + module-specific, isolated from other modules)
	module, err := pb.queries.GetModule(ctx, moduleID)
	if err != nil {
		return "", fmt.Errorf("get target module: %w", err)
	}
	var refModules []db.Module
	for _, refID := range referenceModuleIDs {
		ref, err := pb.queries.GetModule(ctx, refID)
		if err != nil {
			return "", fmt.Errorf("get reference module %s: %w", refID, err)
		}
		refModules = append(refModules, ref)
	}

	// Get layer constraints (layer-level context)
	var layerConstraints *db.LayerConstraint
	lc, err := pb.queries.GetLayerConstraints(ctx, db.GetLayerConstraintsParams{
		ProjectID: projectID,
		Layer:     module.Layer,
	})
	if err == nil {
		layerConstraints = &lc
	}

	layers = append(layers, pb.moduleContextLayer(module, refModules, layerConstraints))

	// Layer 4: User prompt
	layers = append(layers, pb.userPromptLayer(userPrompt))

	return strings.Join(layers, "\n\n---\n\n"), nil
}

func (pb *PromptBuilder) systemLayer() string {
	return `# System Instructions

You are an expert software developer AI assistant. Your role is to generate high-quality, production-ready code for modular applications.

Rules:
- Generate code that strictly conforms to the provided input and output JSON schemas
- Use idiomatic patterns for the target programming language
- Include error handling for edge cases
- Write clean, readable, well-structured code
- Do not include unnecessary imports or dependencies
- The module receives input as a JSON object and must return output as a JSON object
- Follow the architecture layer constraints strictly`
}

// projectContextLayer composes project-level context: Constitution + infrastructure config
func (pb *PromptBuilder) projectContextLayer(c db.Constitution) string {
	var sb strings.Builder
	sb.WriteString("# Project-Level Context\n\n")
	if c.Goals != "" {
		sb.WriteString(fmt.Sprintf("## Goals\n%s\n\n", c.Goals))
	}
	if c.Constraints != "" {
		sb.WriteString(fmt.Sprintf("## Constraints\n%s\n\n", c.Constraints))
	}
	if c.TechnicalRequirements != "" {
		sb.WriteString(fmt.Sprintf("## Technical Requirements\n%s\n\n", c.TechnicalRequirements))
	}
	if c.ArchitectureDecisions != "" {
		sb.WriteString(fmt.Sprintf("## Architecture Decisions\n%s\n\n", c.ArchitectureDecisions))
	}
	sb.WriteString(fmt.Sprintf("Constitution Version: %d\n", c.Version))
	sb.WriteString("\n## Infrastructure Configuration\n")
	sb.WriteString("- Logging: structured JSON logging with level and timestamp\n")
	sb.WriteString("- Tracing: request-scoped trace IDs propagated through module boundaries\n")
	sb.WriteString("- Monitoring: execution time and memory usage metrics collection")
	return sb.String()
}

// moduleContextLayer composes module-level context: layer constraints + module details + referenced modules
// Does NOT include information about other modules in the same layer or other layers' constraints.
func (pb *PromptBuilder) moduleContextLayer(target db.Module, refs []db.Module, layerConstraints *db.LayerConstraint) string {
	var sb strings.Builder
	sb.WriteString("# Module Context\n\n")

	// Layer-level context
	sb.WriteString(fmt.Sprintf("## Architecture Layer: %s\n", target.Layer))
	switch target.Layer {
	case "controller":
		sb.WriteString("This module is an inbound adapter (Controller layer). It handles external input and delegates to usecase modules.\n")
	case "usecase":
		sb.WriteString("This module contains application business rules (Usecase layer). It orchestrates domain logic and should not depend on infrastructure details.\n")
	case "domain":
		sb.WriteString("This module contains core business entities (Domain layer). It should be free of external dependencies and define pure business logic.\n")
	case "infra":
		sb.WriteString("This module is an outbound adapter (Infra layer). It handles external system interactions like databases, APIs, and file systems.\n")
	}

	if layerConstraints != nil && layerConstraints.Requirements != "" {
		sb.WriteString(fmt.Sprintf("\n### Layer Constraints (v%d)\n%s\n", layerConstraints.Version, layerConstraints.Requirements))
	}

	// Module-specific context
	sb.WriteString(fmt.Sprintf("\n## Target Module: %s\n", target.Name))
	sb.WriteString(fmt.Sprintf("- Language: %s\n", target.Language))
	sb.WriteString(fmt.Sprintf("- Layer: %s\n", target.Layer))
	if target.Description != "" {
		sb.WriteString(fmt.Sprintf("- Description: %s\n", target.Description))
	}
	sb.WriteString(fmt.Sprintf("- Input Schema: %s\n", formatSchema(target.InputSchema)))
	sb.WriteString(fmt.Sprintf("- Output Schema: %s\n", formatSchema(target.OutputSchema)))
	if target.ImplementationCode != "" {
		sb.WriteString(fmt.Sprintf("\n### Current Implementation\n```%s\n%s\n```\n", target.Language, target.ImplementationCode))
	}

	// Referenced modules (explicitly chosen by user)
	for _, ref := range refs {
		sb.WriteString(fmt.Sprintf("\n## Referenced Module: %s\n", ref.Name))
		sb.WriteString(fmt.Sprintf("- Language: %s\n", ref.Language))
		sb.WriteString(fmt.Sprintf("- Layer: %s\n", ref.Layer))
		if ref.Description != "" {
			sb.WriteString(fmt.Sprintf("- Description: %s\n", ref.Description))
		}
		sb.WriteString(fmt.Sprintf("- Input Schema: %s\n", formatSchema(ref.InputSchema)))
		sb.WriteString(fmt.Sprintf("- Output Schema: %s\n", formatSchema(ref.OutputSchema)))
		if ref.ImplementationCode != "" {
			sb.WriteString(fmt.Sprintf("\n### Implementation\n```%s\n%s\n```\n", ref.Language, ref.ImplementationCode))
		}
	}

	return sb.String()
}

func (pb *PromptBuilder) userPromptLayer(prompt string) string {
	return fmt.Sprintf("# User Request\n\n%s", prompt)
}

func formatSchema(schemaJSON string) string {
	if schemaJSON == "" || schemaJSON == "{}" || schemaJSON == "null" {
		return "(not defined)"
	}
	var pretty []byte
	var err error
	pretty, err = json.MarshalIndent(json.RawMessage(schemaJSON), "", "  ")
	if err != nil {
		return schemaJSON
	}
	return string(pretty)
}

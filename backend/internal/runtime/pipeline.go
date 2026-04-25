package runtime

import (
	"context"
	"fmt"

	"github.com/hsh/aicreator/backend/internal/db"
)

// PipelineExecutor executes a pipeline of modules in topological order.
type PipelineExecutor struct {
	queries *db.Queries
}

func NewPipelineExecutor(queries *db.Queries) *PipelineExecutor {
	return &PipelineExecutor{queries: queries}
}

// PipelineResult is the result of a full pipeline execution.
type PipelineResult struct {
	ModuleResults map[string]*ExecutionResult
	FinalOutput   map[string]any
	Success       bool
	Error         string
}

// Execute runs the pipeline for a project with the given initial input.
func (pe *PipelineExecutor) Execute(ctx context.Context, projectID string, initialInput map[string]any) (*PipelineResult, error) {
	// Get all modules and connections for the project
	modules, err := pe.queries.ListModules(ctx, projectID)
	if err != nil {
		return nil, fmt.Errorf("list modules: %w", err)
	}
	connections, err := pe.queries.ListConnections(ctx, projectID)
	if err != nil {
		return nil, fmt.Errorf("list connections: %w", err)
	}

	if len(modules) == 0 {
		return nil, fmt.Errorf("no modules in project")
	}

	// Build module map
	moduleMap := make(map[string]db.Module)
	for _, m := range modules {
		moduleMap[m.ID] = m
	}

	// Topological sort using Kahn's algorithm
	order, err := topologicalSort(modules, connections)
	if err != nil {
		return nil, err
	}

	// Execute modules in order
	results := &PipelineResult{
		ModuleResults: make(map[string]*ExecutionResult),
	}
	outputs := make(map[string]map[string]any)

	for _, modID := range order {
		mod := moduleMap[modID]
		runner, err := GetRunner(mod.Language)
		if err != nil {
			results.Error = fmt.Sprintf("module %s: %v", mod.Name, err)
			return results, nil
		}

		// Build input for this module from upstream outputs
		input := make(map[string]any)
		for _, conn := range connections {
			if conn.TargetModuleID == modID {
				upstreamOutput, ok := outputs[conn.SourceModuleID]
				if !ok {
					continue
				}
				// Map source output key to target input key
				if conn.SourceOutputKey != "" && conn.TargetInputKey != "" {
					if val, exists := upstreamOutput[conn.SourceOutputKey]; exists {
						input[conn.TargetInputKey] = val
					}
				} else {
					// No specific key mapping - merge all
					for k, v := range upstreamOutput {
						input[k] = v
					}
				}
			}
		}

		// For the first module(s) with no upstream, use initial input
		if len(input) == 0 && initialInput != nil {
			input = initialInput
		}

		execResult, err := runner.Run(ctx, mod.ImplementationCode, input)
		if err != nil {
			results.Error = fmt.Sprintf("module %s execution failed: %v", mod.Name, err)
			return results, nil
		}

		results.ModuleResults[modID] = execResult
		if !execResult.Success {
			results.Error = fmt.Sprintf("module %s: %s", mod.Name, execResult.Error)
			return results, nil
		}
		outputs[modID] = execResult.Output

		// Record metrics
		pe.recordMetrics(ctx, modID, execResult)
	}

	// The final output is from the last module in the pipeline
	lastModID := order[len(order)-1]
	results.FinalOutput = outputs[lastModID]
	results.Success = true

	return results, nil
}

// topologicalSort returns modules in execution order using Kahn's algorithm.
func topologicalSort(modules []db.Module, connections []db.Connection) ([]string, error) {
	inDegree := make(map[string]int)
	adj := make(map[string][]string)

	for _, m := range modules {
		inDegree[m.ID] = 0
	}
	for _, c := range connections {
		adj[c.SourceModuleID] = append(adj[c.SourceModuleID], c.TargetModuleID)
		inDegree[c.TargetModuleID]++
	}

	var queue []string
	for id, deg := range inDegree {
		if deg == 0 {
			queue = append(queue, id)
		}
	}

	var order []string
	for len(queue) > 0 {
		curr := queue[0]
		queue = queue[1:]
		order = append(order, curr)

		for _, next := range adj[curr] {
			inDegree[next]--
			if inDegree[next] == 0 {
				queue = append(queue, next)
			}
		}
	}

	if len(order) != len(modules) {
		return nil, fmt.Errorf("circular dependency detected in pipeline")
	}

	return order, nil
}

func (pe *PipelineExecutor) recordMetrics(ctx context.Context, moduleID string, result *ExecutionResult) {
	// Metrics recording will be implemented in the metrics service
	// For now, we store it as a no-op placeholder
}

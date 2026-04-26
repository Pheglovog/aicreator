package runtime

import (
	"context"
	"fmt"
	"sync"
	"time"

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

// PipelineDebugStep represents the result of executing one module in debug mode.
type PipelineDebugStep struct {
	ModuleID    string
	ModuleName  string
	StepIndex   int
	TotalSteps  int
	Input       map[string]any
	Result      *ExecutionResult
	State       string // "completed", "error", "waiting"
	NextModules []string // IDs of modules to be executed next
}

// ActiveDebugSession tracks an in-progress pipeline debug session.
type ActiveDebugSession struct {
	ProjectID   string
	Order       []string
	ModuleMap   map[string]db.Module
	Connections []db.Connection
	Outputs     map[string]map[string]any
	CurrentStep int
	InitialInput map[string]any
	Cancel      context.CancelFunc
}

var (
	debugSessions   = make(map[string]*ActiveDebugSession)
	debugSessionMu  sync.Mutex
)

// DebugExecute starts a pipeline debug session, executing the first module
// and returning a step result. Call ContinueDebug to advance.
func (pe *PipelineExecutor) DebugExecute(ctx context.Context, projectID string, initialInput map[string]any) (*PipelineDebugStep, string, error) {
	modules, err := pe.queries.ListModules(ctx, projectID)
	if err != nil {
		return nil, "", fmt.Errorf("list modules: %w", err)
	}
	connections, err := pe.queries.ListConnections(ctx, projectID)
	if err != nil {
		return nil, "", fmt.Errorf("list connections: %w", err)
	}
	if len(modules) == 0 {
		return nil, "", fmt.Errorf("no modules in project")
	}

	moduleMap := make(map[string]db.Module)
	for _, m := range modules {
		moduleMap[m.ID] = m
	}

	order, err := topologicalSort(modules, connections)
	if err != nil {
		return nil, "", err
	}

	debugCtx, cancel := context.WithCancel(ctx)
	sessionID := fmt.Sprintf("pipe-debug-%d", time.Now().UnixNano())

	session := &ActiveDebugSession{
		ProjectID:    projectID,
		Order:        order,
		ModuleMap:    moduleMap,
		Connections:  connections,
		Outputs:      make(map[string]map[string]any),
		CurrentStep:  0,
		InitialInput: initialInput,
		Cancel:       cancel,
	}

	debugSessionMu.Lock()
	debugSessions[sessionID] = session
	debugSessionMu.Unlock()

	// Execute first step
	step, err := pe.executeDebugStep(debugCtx, session, 0)
	if err != nil {
		return nil, sessionID, err
	}
	return step, sessionID, nil
}

// ContinueDebug advances the debug session to the next module.
func (pe *PipelineExecutor) ContinueDebug(ctx context.Context, sessionID string) (*PipelineDebugStep, error) {
	debugSessionMu.Lock()
	session, ok := debugSessions[sessionID]
	debugSessionMu.Unlock()
	if !ok {
		return nil, fmt.Errorf("debug session not found: %s", sessionID)
	}

	session.CurrentStep++
	if session.CurrentStep >= len(session.Order) {
		return &PipelineDebugStep{State: "finished"}, nil
	}

	return pe.executeDebugStep(ctx, session, session.CurrentStep)
}

// AbortDebug cancels and removes a debug session.
func (pe *PipelineExecutor) AbortDebug(sessionID string) {
	debugSessionMu.Lock()
	defer debugSessionMu.Unlock()
	if s, ok := debugSessions[sessionID]; ok {
		s.Cancel()
		delete(debugSessions, sessionID)
	}
}

func (pe *PipelineExecutor) executeDebugStep(ctx context.Context, session *ActiveDebugSession, stepIdx int) (*PipelineDebugStep, error) {
	modID := session.Order[stepIdx]
	mod := session.ModuleMap[modID]

	runner, err := GetRunner(mod.Language)
	if err != nil {
		return nil, err
	}

	// Build input
	input := make(map[string]any)
	for _, conn := range session.Connections {
		if conn.TargetModuleID == modID {
			upstreamOutput, ok := session.Outputs[conn.SourceModuleID]
			if !ok {
				continue
			}
			if conn.SourceOutputKey != "" && conn.TargetInputKey != "" {
				if val, exists := upstreamOutput[conn.SourceOutputKey]; exists {
					input[conn.TargetInputKey] = val
				}
			} else {
				for k, v := range upstreamOutput {
					input[k] = v
				}
			}
		}
	}
	if len(input) == 0 && session.InitialInput != nil {
		input = session.InitialInput
	}

	result, err := runner.Run(ctx, mod.ImplementationCode, input)
	if err != nil {
		return &PipelineDebugStep{
			ModuleID:   modID,
			ModuleName: mod.Name,
			StepIndex:  stepIdx,
			TotalSteps: len(session.Order),
			Input:      input,
			Result:     &ExecutionResult{Success: false, Error: err.Error()},
			State:      "error",
		}, nil
	}

	if result.Success {
		session.Outputs[modID] = result.Output
	}

	// Determine next modules
	var nextModules []string
	if stepIdx+1 < len(session.Order) {
		nextModules = session.Order[stepIdx+1:]
	}

	pe.recordMetrics(ctx, modID, result)

	return &PipelineDebugStep{
		ModuleID:    modID,
		ModuleName:  mod.Name,
		StepIndex:   stepIdx,
		TotalSteps:  len(session.Order),
		Input:       input,
		Result:      result,
		State:       "completed",
		NextModules: nextModules,
	}, nil
}

func (pe *PipelineExecutor) recordMetrics(ctx context.Context, moduleID string, result *ExecutionResult) {
	// Metrics recording will be implemented in the metrics service
	// For now, we store it as a no-op placeholder
}

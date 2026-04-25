package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/hsh/aicreator/backend/api"
	"github.com/hsh/aicreator/backend/internal/db"
	"github.com/hsh/aicreator/backend/internal/runtime"
)

// GenerateCode handles AI code generation (SSE streaming).
// (POST /ai/generate-code)
func (s *Server) GenerateCode(ctx context.Context, request api.GenerateCodeRequestObject) (api.GenerateCodeResponseObject, error) {
	return nil, fmt.Errorf("not implemented: GenerateCode")
}

// GenerateSchema handles AI JSON Schema suggestion.
// (POST /ai/generate-schema)
func (s *Server) GenerateSchema(ctx context.Context, request api.GenerateSchemaRequestObject) (api.GenerateSchemaResponseObject, error) {
	return nil, fmt.Errorf("not implemented: GenerateSchema")
}

// GenerateTests handles AI test case generation (SSE streaming).
// (POST /ai/generate-tests)
func (s *Server) GenerateTests(ctx context.Context, request api.GenerateTestsRequestObject) (api.GenerateTestsResponseObject, error) {
	return nil, fmt.Errorf("not implemented: GenerateTests")
}

// GetLayerConstraints returns the constraints for a specific layer.
// (GET /projects/{projectId}/layers/{layer}/constraints)
func (s *Server) GetLayerConstraints(ctx context.Context, request api.GetLayerConstraintsRequestObject) (api.GetLayerConstraintsResponseObject, error) {
	lc, err := s.queries.GetLayerConstraints(ctx, db.GetLayerConstraintsParams{
		ProjectID: request.ProjectId.String(),
		Layer:     string(request.Layer),
	})
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return api.GetLayerConstraints404Response{}, nil
		}
		return nil, fmt.Errorf("get layer constraints: %w", err)
	}
	projectID, _ := uuid.Parse(lc.ProjectID)
	return api.GetLayerConstraints200JSONResponse{
		Layer:        api.Layer(lc.Layer),
		ProjectId:    projectID,
		Requirements: lc.Requirements,
		Version:      int(lc.Version),
		UpdatedAt:    lc.UpdatedAt,
	}, nil
}

// UpsertLayerConstraints creates or updates constraints for a layer.
// (PUT /projects/{projectId}/layers/{layer}/constraints)
func (s *Server) UpsertLayerConstraints(ctx context.Context, request api.UpsertLayerConstraintsRequestObject) (api.UpsertLayerConstraintsResponseObject, error) {
	id := uuid.New()
	lc, err := s.queries.UpsertLayerConstraints(ctx, db.UpsertLayerConstraintsParams{
		ID:           id.String(),
		ProjectID:    request.ProjectId.String(),
		Layer:        string(request.Layer),
		Requirements: request.Body.Requirements,
	})
	if err != nil {
		return nil, fmt.Errorf("upsert layer constraints: %w", err)
	}
	projectID, _ := uuid.Parse(lc.ProjectID)
	return api.UpsertLayerConstraints200JSONResponse{
		Layer:        api.Layer(lc.Layer),
		ProjectId:    projectID,
		Requirements: lc.Requirements,
		Version:      int(lc.Version),
		UpdatedAt:    lc.UpdatedAt,
	}, nil
}

// DeleteConnection deletes a connection.
// (DELETE /connections/{connectionId})
func (s *Server) DeleteConnection(ctx context.Context, request api.DeleteConnectionRequestObject) (api.DeleteConnectionResponseObject, error) {
	err := s.queries.DeleteConnection(ctx, request.ConnectionId.String())
	if err != nil {
		return nil, fmt.Errorf("delete connection: %w", err)
	}
	return api.DeleteConnection204Response{}, nil
}

// GetModuleMetricsHistory returns module metrics time series.
// (GET /metrics/module/{moduleId}/history)
func (s *Server) GetModuleMetricsHistory(ctx context.Context, request api.GetModuleMetricsHistoryRequestObject) (api.GetModuleMetricsHistoryResponseObject, error) {
	metrics, err := s.queries.GetModuleMetricsHistory(ctx, db.GetModuleMetricsHistoryParams{
		ModuleID: request.ModuleId.String(),
		Limit:    100,
	})
	if err != nil {
		return nil, fmt.Errorf("get metrics history: %w", err)
	}

	var execTimes []int
	var memUsages []int
	var timestamps []time.Time
	for _, m := range metrics {
		execTimes = append(execTimes, int(m.ExecutionTimeMs))
		memUsages = append(memUsages, int(m.MemoryUsageKb))
		timestamps = append(timestamps, m.Timestamp)
	}

	return api.GetModuleMetricsHistory200JSONResponse(api.ModuleMetricsTimeSeries{
		ModuleId:       request.ModuleId.String(),
		ExecutionTimes: execTimes,
		MemoryUsages:   memUsages,
		Timestamps:     timestamps,
	}), nil
}

// GetModuleMetricsSummary returns module metrics summary.
// (GET /metrics/module/{moduleId}/summary)
func (s *Server) GetModuleMetricsSummary(ctx context.Context, request api.GetModuleMetricsSummaryRequestObject) (api.GetModuleMetricsSummaryResponseObject, error) {
	summary, err := s.queries.GetModuleMetricsSummary(ctx, request.ModuleId.String())
	if err != nil {
		return nil, fmt.Errorf("get metrics summary: %w", err)
	}

	avgExec := float32(0)
	if summary.AvgExecutionTimeMs.Valid {
		avgExec = float32(summary.AvgExecutionTimeMs.Float64)
	}
	maxExec := toInt(summary.MaxExecutionTimeMs)
	p95Exec := toFloat32(summary.P95ExecutionTimeMs)
	avgMem := float32(0)
	if summary.AvgMemoryUsageKb.Valid {
		avgMem = float32(summary.AvgMemoryUsageKb.Float64)
	}
	maxMem := toInt(summary.MaxMemoryUsageKb)

	return api.GetModuleMetricsSummary200JSONResponse(api.ModuleMetricsSummary{
		ModuleId:           request.ModuleId.String(),
		AvgExecutionTimeMs: avgExec,
		MaxExecutionTimeMs: maxExec,
		P95ExecutionTimeMs: p95Exec,
		AvgMemoryUsageKb:   avgMem,
		MaxMemoryUsageKb:   maxMem,
		TotalInvocations:   int(summary.TotalInvocations),
		ErrorCount:         int(summary.ErrorCount),
	}), nil
}

// GetProjectHeatmap returns project heatmap data.
// (GET /metrics/project/{projectId}/heatmap)
func (s *Server) GetProjectHeatmap(ctx context.Context, request api.GetProjectHeatmapRequestObject) (api.GetProjectHeatmapResponseObject, error) {
	heatmap, err := s.queries.GetProjectHeatmap(ctx, request.ProjectId.String())
	if err != nil {
		return nil, fmt.Errorf("get project heatmap: %w", err)
	}

	result := make(api.GetProjectHeatmap200JSONResponse, len(heatmap))
	for i, h := range heatmap {
		result[i] = api.ModuleHeatmapEntry{
			ModuleId:           h.ModuleID,
			ModuleName:         h.ModuleName,
			AvgExecutionTimeMs: toFloat32(h.AvgExecutionTimeMs),
			AvgMemoryUsageKb:   toFloat32(h.AvgMemoryUsageKb),
			TotalInvocations:   toInt(h.TotalInvocations),
		}
	}
	return result, nil
}

// DeleteModule deletes a module.
// (DELETE /modules/{moduleId})
func (s *Server) DeleteModule(ctx context.Context, request api.DeleteModuleRequestObject) (api.DeleteModuleResponseObject, error) {
	err := s.queries.DeleteModule(ctx, request.ModuleId.String())
	if err != nil {
		return nil, fmt.Errorf("delete module: %w", err)
	}
	return api.DeleteModule204Response{}, nil
}

// GetModule returns module details.
// (GET /modules/{moduleId})
func (s *Server) GetModule(ctx context.Context, request api.GetModuleRequestObject) (api.GetModuleResponseObject, error) {
	module, err := s.queries.GetModule(ctx, request.ModuleId.String())
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return api.GetModule404Response{}, nil
		}
		return nil, fmt.Errorf("get module: %w", err)
	}
	resp := api.GetModule200JSONResponse(dbModuleToAPI(module))
	return resp, nil
}

// UpdateModule updates a module.
// (PATCH /modules/{moduleId})
func (s *Server) UpdateModule(ctx context.Context, request api.UpdateModuleRequestObject) (api.UpdateModuleResponseObject, error) {
	params := db.UpdateModuleParams{
		ID: request.ModuleId.String(),
	}
	if request.Body.Name != nil {
		params.Name = *request.Body.Name
	}
	if request.Body.Description != nil {
		params.Description = *request.Body.Description
	}
	if request.Body.Language != nil {
		params.Language = string(*request.Body.Language)
	}
	if request.Body.Layer != nil {
		params.Layer = string(*request.Body.Layer)
	}
	if request.Body.InputSchema != nil {
		b, err := json.Marshal(*request.Body.InputSchema)
		if err != nil {
			return nil, fmt.Errorf("marshal input schema: %w", err)
		}
		params.InputSchema = string(b)
	}
	if request.Body.OutputSchema != nil {
		b, err := json.Marshal(*request.Body.OutputSchema)
		if err != nil {
			return nil, fmt.Errorf("marshal output schema: %w", err)
		}
		params.OutputSchema = string(b)
	}
	if request.Body.ImplementationCode != nil {
		params.ImplementationCode = *request.Body.ImplementationCode
	}
	if request.Body.PositionX != nil {
		params.PositionX = float64(*request.Body.PositionX)
	}
	if request.Body.PositionY != nil {
		params.PositionY = float64(*request.Body.PositionY)
	}
	module, err := s.queries.UpdateModule(ctx, params)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("module not found: %s", request.ModuleId)
		}
		return nil, fmt.Errorf("update module: %w", err)
	}
	resp := api.UpdateModule200JSONResponse(dbModuleToAPI(module))
	return resp, nil
}

// ListTestCases lists all test cases for a module.
// (GET /modules/{moduleId}/test-cases)
func (s *Server) ListTestCases(ctx context.Context, request api.ListTestCasesRequestObject) (api.ListTestCasesResponseObject, error) {
	cases, err := s.queries.ListTestCases(ctx, request.ModuleId.String())
	if err != nil {
		return nil, fmt.Errorf("list test cases: %w", err)
	}
	result := make(api.ListTestCases200JSONResponse, len(cases))
	for i, tc := range cases {
		result[i] = dbTestCaseToAPI(tc)
	}
	return result, nil
}

// CreateTestCase creates a test case.
// (POST /modules/{moduleId}/test-cases)
func (s *Server) CreateTestCase(ctx context.Context, request api.CreateTestCaseRequestObject) (api.CreateTestCaseResponseObject, error) {
	id := uuid.New()
	inputJSON, _ := json.Marshal(request.Body.Input)
	outputJSON, _ := json.Marshal(request.Body.ExpectedOutput)
	desc := ""
	if request.Body.Description != nil {
		desc = *request.Body.Description
	}
	isAI := false
	if request.Body.IsAiGenerated != nil {
		isAI = *request.Body.IsAiGenerated
	}

	tc, err := s.queries.CreateTestCase(ctx, db.CreateTestCaseParams{
		ID:             id.String(),
		ModuleID:       request.ModuleId.String(),
		Name:           request.Body.Name,
		Description:    desc,
		InputData:      string(inputJSON),
		ExpectedOutput: string(outputJSON),
		IsAiGenerated:  boolToInt(isAI),
	})
	if err != nil {
		return nil, fmt.Errorf("create test case: %w", err)
	}
	resp := api.CreateTestCase201JSONResponse(dbTestCaseToAPI(tc))
	return resp, nil
}

// ListProjects lists all projects.
// (GET /projects)
func (s *Server) ListProjects(ctx context.Context, request api.ListProjectsRequestObject) (api.ListProjectsResponseObject, error) {
	projects, err := s.queries.ListProjects(ctx)
	if err != nil {
		return nil, fmt.Errorf("list projects: %w", err)
	}
	result := make(api.ListProjects200JSONResponse, len(projects))
	for i, p := range projects {
		result[i] = dbProjectToAPI(p)
	}
	return result, nil
}

// CreateProject creates a project.
// (POST /projects)
func (s *Server) CreateProject(ctx context.Context, request api.CreateProjectRequestObject) (api.CreateProjectResponseObject, error) {
	id := uuid.New()
	defaultLang := ""
	if request.Body.DefaultLanguage != nil {
		defaultLang = string(*request.Body.DefaultLanguage)
	}
	description := ""
	if request.Body.Description != nil {
		description = *request.Body.Description
	}
	project, err := s.queries.CreateProject(ctx, db.CreateProjectParams{
		ID:              id.String(),
		Name:            request.Body.Name,
		Description:     description,
		DefaultLanguage: defaultLang,
	})
	if err != nil {
		return nil, fmt.Errorf("create project: %w", err)
	}
	resp := api.CreateProject201JSONResponse(dbProjectToAPI(project))
	return resp, nil
}

// DeleteProject deletes a project and all sub-resources.
// (DELETE /projects/{projectId})
func (s *Server) DeleteProject(ctx context.Context, request api.DeleteProjectRequestObject) (api.DeleteProjectResponseObject, error) {
	err := s.queries.DeleteProject(ctx, request.ProjectId.String())
	if err != nil {
		return nil, fmt.Errorf("delete project: %w", err)
	}
	return api.DeleteProject204Response{}, nil
}

// GetProject returns project details.
// (GET /projects/{projectId})
func (s *Server) GetProject(ctx context.Context, request api.GetProjectRequestObject) (api.GetProjectResponseObject, error) {
	project, err := s.queries.GetProject(ctx, request.ProjectId.String())
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return api.GetProject404Response{}, nil
		}
		return nil, fmt.Errorf("get project: %w", err)
	}
	resp := api.GetProject200JSONResponse(dbProjectToAPI(project))
	return resp, nil
}

// UpdateProject updates a project.
// (PATCH /projects/{projectId})
func (s *Server) UpdateProject(ctx context.Context, request api.UpdateProjectRequestObject) (api.UpdateProjectResponseObject, error) {
	params := db.UpdateProjectParams{
		ID: request.ProjectId.String(),
	}
	if request.Body.Name != nil {
		params.Name = *request.Body.Name
	}
	if request.Body.Description != nil {
		params.Description = *request.Body.Description
	}
	if request.Body.DefaultLanguage != nil {
		params.DefaultLanguage = string(*request.Body.DefaultLanguage)
	}
	project, err := s.queries.UpdateProject(ctx, params)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("project not found: %s", request.ProjectId)
		}
		return nil, fmt.Errorf("update project: %w", err)
	}
	resp := api.UpdateProject200JSONResponse(dbProjectToAPI(project))
	return resp, nil
}

// ListConnections lists all connections for a project.
// (GET /projects/{projectId}/connections)
func (s *Server) ListConnections(ctx context.Context, request api.ListConnectionsRequestObject) (api.ListConnectionsResponseObject, error) {
	connections, err := s.queries.ListConnections(ctx, request.ProjectId.String())
	if err != nil {
		return nil, fmt.Errorf("list connections: %w", err)
	}
	result := make(api.ListConnections200JSONResponse, len(connections))
	for i, c := range connections {
		result[i] = dbConnectionToAPI(c)
	}
	return result, nil
}

// CreateConnection creates a connection (validates schema compatibility and cycles).
// (POST /projects/{projectId}/connections)
func (s *Server) CreateConnection(ctx context.Context, request api.CreateConnectionRequestObject) (api.CreateConnectionResponseObject, error) {
	sourceOutputKey := ""
	if request.Body.SourceOutputKey != nil {
		sourceOutputKey = *request.Body.SourceOutputKey
	}
	targetInputKey := ""
	if request.Body.TargetInputKey != nil {
		targetInputKey = *request.Body.TargetInputKey
	}

	// Validate: schema compatibility + cycle detection
	if err := s.validator.ValidateConnection(
		ctx,
		request.ProjectId.String(),
		request.Body.SourceModuleId.String(),
		request.Body.TargetModuleId.String(),
		sourceOutputKey,
		targetInputKey,
	); err != nil {
		return api.CreateConnection400JSONResponse{Error: err.Error()}, nil
	}

	id := uuid.New()
	connection, err := s.queries.CreateConnection(ctx, db.CreateConnectionParams{
		ID:              id.String(),
		ProjectID:       request.ProjectId.String(),
		SourceModuleID:  request.Body.SourceModuleId.String(),
		SourceOutputKey: sourceOutputKey,
		TargetModuleID:  request.Body.TargetModuleId.String(),
		TargetInputKey:  targetInputKey,
	})
	if err != nil {
		return nil, fmt.Errorf("create connection: %w", err)
	}
	resp := api.CreateConnection201JSONResponse(dbConnectionToAPI(connection))
	return resp, nil
}

// GetConstitution returns the project constitution.
// (GET /projects/{projectId}/constitution)
func (s *Server) GetConstitution(ctx context.Context, request api.GetConstitutionRequestObject) (api.GetConstitutionResponseObject, error) {
	constitution, err := s.queries.GetConstitution(ctx, request.ProjectId.String())
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return api.GetConstitution404Response{}, nil
		}
		return nil, fmt.Errorf("get constitution: %w", err)
	}
	resp := api.GetConstitution200JSONResponse(dbConstitutionToAPI(constitution))
	return resp, nil
}

// UpsertConstitution creates or updates the constitution (auto-increments version).
// (PUT /projects/{projectId}/constitution)
func (s *Server) UpsertConstitution(ctx context.Context, request api.UpsertConstitutionRequestObject) (api.UpsertConstitutionResponseObject, error) {
	id := uuid.New()
	params := db.UpsertConstitutionParams{
		ID:        id.String(),
		ProjectID: request.ProjectId.String(),
	}
	if request.Body.Goals != nil {
		params.Goals = *request.Body.Goals
	}
	if request.Body.Constraints != nil {
		params.Constraints = *request.Body.Constraints
	}
	if request.Body.TechnicalRequirements != nil {
		params.TechnicalRequirements = *request.Body.TechnicalRequirements
	}
	if request.Body.ArchitectureDecisions != nil {
		params.ArchitectureDecisions = *request.Body.ArchitectureDecisions
	}
	constitution, err := s.queries.UpsertConstitution(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("upsert constitution: %w", err)
	}
	resp := api.UpsertConstitution200JSONResponse(dbConstitutionToAPI(constitution))
	return resp, nil
}

// ListModules lists all modules for a project.
// (GET /projects/{projectId}/modules)
func (s *Server) ListModules(ctx context.Context, request api.ListModulesRequestObject) (api.ListModulesResponseObject, error) {
	modules, err := s.queries.ListModules(ctx, request.ProjectId.String())
	if err != nil {
		return nil, fmt.Errorf("list modules: %w", err)
	}
	result := make(api.ListModules200JSONResponse, len(modules))
	for i, m := range modules {
		result[i] = dbModuleToAPI(m)
	}
	return result, nil
}

// CreateModule creates a module.
// (POST /projects/{projectId}/modules)
func (s *Server) CreateModule(ctx context.Context, request api.CreateModuleRequestObject) (api.CreateModuleResponseObject, error) {
	id := uuid.New()
	description := ""
	if request.Body.Description != nil {
		description = *request.Body.Description
	}
	inputSchema := "{}"
	if request.Body.InputSchema != nil {
		b, err := json.Marshal(*request.Body.InputSchema)
		if err != nil {
			return nil, fmt.Errorf("marshal input schema: %w", err)
		}
		inputSchema = string(b)
	}
	outputSchema := "{}"
	if request.Body.OutputSchema != nil {
		b, err := json.Marshal(*request.Body.OutputSchema)
		if err != nil {
			return nil, fmt.Errorf("marshal output schema: %w", err)
		}
		outputSchema = string(b)
	}
	var posX, posY float64
	if request.Body.PositionX != nil {
		posX = float64(*request.Body.PositionX)
	}
	if request.Body.PositionY != nil {
		posY = float64(*request.Body.PositionY)
	}
	layer := "domain"
	if request.Body.Layer != nil {
		layer = string(*request.Body.Layer)
	}
	module, err := s.queries.CreateModule(ctx, db.CreateModuleParams{
		ID:           id.String(),
		ProjectID:    request.ProjectId.String(),
		Name:         request.Body.Name,
		Description:  description,
		Language:     string(request.Body.Language),
		Layer:        layer,
		InputSchema:  inputSchema,
		OutputSchema: outputSchema,
		PositionX:    posX,
		PositionY:    posY,
	})
	if err != nil {
		return nil, fmt.Errorf("create module: %w", err)
	}
	resp := api.CreateModule201JSONResponse(dbModuleToAPI(module))
	return resp, nil
}

// RunModule executes a single module.
// (POST /runtime/run-module/{moduleId})
func (s *Server) RunModule(ctx context.Context, request api.RunModuleRequestObject) (api.RunModuleResponseObject, error) {
	module, err := s.queries.GetModule(ctx, request.ModuleId.String())
	if err != nil {
		return nil, fmt.Errorf("module not found: %s", request.ModuleId)
	}

	runner, err := runtime.GetRunner(module.Language)
	if err != nil {
		return nil, fmt.Errorf("unsupported language: %w", err)
	}

	var input map[string]any
	if request.Body != nil {
		input = request.Body.Input
	} else {
		input = map[string]any{}
	}

	result, err := runner.Run(ctx, module.ImplementationCode, input)
	if err != nil {
		return nil, fmt.Errorf("execution failed: %w", err)
	}

	var execError *string
	if !result.Success {
		execError = &result.Error
	}

	// Record metrics
	s.queries.CreateMetric(ctx, db.CreateMetricParams{
		ID:              uuid.New().String(),
		ModuleID:        module.ID,
		ExecutionTimeMs: result.ExecTimeMs,
		MemoryUsageKb:   result.MemoryKB,
	})

	return api.RunModule200JSONResponse{
		Output:          result.Output,
		ExecutionTimeMs: int(result.ExecTimeMs),
		MemoryUsageKb:   int(result.MemoryKB),
		Error:           execError,
	}, nil
}

// RunPipeline executes the full pipeline.
// (POST /runtime/run-pipeline/{projectId})
func (s *Server) RunPipeline(ctx context.Context, request api.RunPipelineRequestObject) (api.RunPipelineResponseObject, error) {
	executor := runtime.NewPipelineExecutor(s.queries)

	var initialInput map[string]any
	if request.Body != nil && request.Body.InitialInput != nil {
		initialInput = *request.Body.InitialInput
	}

	result, err := executor.Execute(ctx, request.ProjectId.String(), initialInput)
	if err != nil {
		return nil, fmt.Errorf("pipeline execution failed: %w", err)
	}

	var pipelineResults []api.PipelineModuleResult
	var totalTimeMs int
	for modID, execResult := range result.ModuleResults {
		totalTimeMs += int(execResult.ExecTimeMs)
		var modError *string
		if !execResult.Success {
			modError = &execResult.Error
		}
		pipelineResults = append(pipelineResults, api.PipelineModuleResult{
			ModuleId:        modID,
			Output:          execResult.Output,
			ExecutionTimeMs: int(execResult.ExecTimeMs),
			MemoryUsageKb:   int(execResult.MemoryKB),
			Error:           modError,
		})
	}

	return api.RunPipeline200JSONResponse{
		Results:              pipelineResults,
		TotalExecutionTimeMs: totalTimeMs,
	}, nil
}

// RunTests runs all tests for a module.
// (POST /runtime/run-tests/{moduleId})
func (s *Server) RunTests(ctx context.Context, request api.RunTestsRequestObject) (api.RunTestsResponseObject, error) {
	module, err := s.queries.GetModule(ctx, request.ModuleId.String())
	if err != nil {
		return nil, fmt.Errorf("module not found: %s", request.ModuleId)
	}

	testCases, err := s.queries.ListTestCases(ctx, request.ModuleId.String())
	if err != nil {
		return nil, fmt.Errorf("list test cases: %w", err)
	}

	runner, err := runtime.GetRunner(module.Language)
	if err != nil {
		return nil, fmt.Errorf("unsupported language: %w", err)
	}

	var results []api.TestRunResult
	allPassed := true

	for _, tc := range testCases {
		var input map[string]any
		if err := json.Unmarshal([]byte(tc.InputData), &input); err != nil {
			input = map[string]any{}
		}

		execResult, err := runner.Run(ctx, module.ImplementationCode, input)
		if err != nil {
			execResult = &runtime.ExecutionResult{Success: false, Error: err.Error()}
		}

		// Compare actual vs expected
		var expected map[string]any
		json.Unmarshal([]byte(tc.ExpectedOutput), &expected)
		passed := execResult.Success && compareOutputs(execResult.Output, expected)

		if !passed {
			allPassed = false
		}

		// Record test run result
		status := api.TestRunResultStatusPass
		if !passed {
			status = api.TestRunResultStatusFail
		}
		if !execResult.Success {
			status = api.TestRunResultStatusError
		}

		actualJSON, _ := json.Marshal(execResult.Output)
		resultID := uuid.New()
		s.queries.CreateTestRunResult(ctx, db.CreateTestRunResultParams{
			ID:              resultID.String(),
			TestCaseID:      tc.ID,
			ModuleID:        module.ID,
			Status:          string(status),
			ActualOutput:    sql.NullString{String: string(actualJSON), Valid: true},
			ExecutionTimeMs: execResult.ExecTimeMs,
			MemoryUsageKb:   execResult.MemoryKB,
			ErrorOutput:     sql.NullString{String: execResult.Error, Valid: execResult.Error != ""},
		})

		var actualOutput *map[string]any
		if execResult.Success && execResult.Output != nil {
			actualOutput = &execResult.Output
		}
		var errorOutput *string
		if execResult.Error != "" {
			errorOutput = &execResult.Error
		}
		tcID, _ := uuid.Parse(tc.ID)
		results = append(results, api.TestRunResult{
			Id:              resultID,
			TestCaseId:      tcID,
			Status:          status,
			ActualOutput:    actualOutput,
			ExecutionTimeMs: int(execResult.ExecTimeMs),
			MemoryUsageKb:   int(execResult.MemoryKB),
			ErrorOutput:     errorOutput,
			Timestamp:       time.Now(),
		})
	}

	// Update module test status
	testStatus := "passing"
	if !allPassed {
		if len(testCases) == 0 {
			testStatus = "untested"
		} else {
			testStatus = "failing"
		}
	}
	s.queries.UpdateModule(ctx, db.UpdateModuleParams{
		ID:         request.ModuleId.String(),
		TestStatus: testStatus,
	})

	return api.RunTests200JSONResponse(results), nil
}

// DeleteTestCase deletes a test case.
// (DELETE /test-cases/{testCaseId})
func (s *Server) DeleteTestCase(ctx context.Context, request api.DeleteTestCaseRequestObject) (api.DeleteTestCaseResponseObject, error) {
	err := s.queries.DeleteTestCase(ctx, request.TestCaseId.String())
	if err != nil {
		return nil, fmt.Errorf("delete test case: %w", err)
	}
	return api.DeleteTestCase204Response{}, nil
}

// GetTestCase returns a test case.
// (GET /test-cases/{testCaseId})
func (s *Server) GetTestCase(ctx context.Context, request api.GetTestCaseRequestObject) (api.GetTestCaseResponseObject, error) {
	tc, err := s.queries.GetTestCase(ctx, request.TestCaseId.String())
	if err != nil {
		return nil, fmt.Errorf("test case not found: %s", request.TestCaseId)
	}
	resp := api.GetTestCase200JSONResponse(dbTestCaseToAPI(tc))
	return resp, nil
}

// dbProjectToAPI converts a database Project to an API Project.
func dbProjectToAPI(p db.Project) api.Project {
	id, _ := uuid.Parse(p.ID)
	return api.Project{
		Id:              id,
		Name:            p.Name,
		Description:     p.Description,
		DefaultLanguage: api.ProjectDefaultLanguage(p.DefaultLanguage),
		CreatedAt:       p.CreatedAt,
		UpdatedAt:       p.UpdatedAt,
	}
}

// dbConstitutionToAPI converts a database Constitution to an API Constitution.
func dbConstitutionToAPI(c db.Constitution) api.Constitution {
	id, _ := uuid.Parse(c.ID)
	projectID, _ := uuid.Parse(c.ProjectID)
	return api.Constitution{
		Id:                    id,
		ProjectId:             projectID,
		Goals:                 c.Goals,
		Constraints:           c.Constraints,
		TechnicalRequirements: c.TechnicalRequirements,
		ArchitectureDecisions: c.ArchitectureDecisions,
		Version:               int(c.Version),
		UpdatedAt:             c.UpdatedAt,
	}
}

// dbModuleToAPI converts a database Module to an API Module.
func dbModuleToAPI(m db.Module) api.Module {
	id, _ := uuid.Parse(m.ID)
	projectID, _ := uuid.Parse(m.ProjectID)

	var inputSchema map[string]api.JsonSchemaProperty
	if err := json.Unmarshal([]byte(m.InputSchema), &inputSchema); err != nil {
		inputSchema = map[string]api.JsonSchemaProperty{}
	}

	var outputSchema map[string]api.JsonSchemaProperty
	if err := json.Unmarshal([]byte(m.OutputSchema), &outputSchema); err != nil {
		outputSchema = map[string]api.JsonSchemaProperty{}
	}

	var generationContext *api.GenerationContext
	if m.GenerationContext.Valid {
		var gc api.GenerationContext
		if err := json.Unmarshal([]byte(m.GenerationContext.String), &gc); err == nil {
			generationContext = &gc
		}
	}

	var description *string
	if m.Description != "" {
		description = &m.Description
	}

	return api.Module{
		Id:                 id,
		ProjectId:          projectID,
		Name:               m.Name,
		Description:        description,
		Language:           api.ModuleLanguage(m.Language),
		Layer:              api.Layer(m.Layer),
		InputSchema:        inputSchema,
		OutputSchema:       outputSchema,
		ImplementationCode: m.ImplementationCode,
		CodeVersion:        int(m.CodeVersion),
		GenerationContext:  generationContext,
		TestStatus:         api.ModuleTestStatus(m.TestStatus),
		PositionX:          float32(m.PositionX),
		PositionY:          float32(m.PositionY),
		CreatedAt:          m.CreatedAt,
		UpdatedAt:          m.UpdatedAt,
	}
}

// dbConnectionToAPI converts a database Connection to an API Connection.
func dbConnectionToAPI(c db.Connection) api.Connection {
	id, _ := uuid.Parse(c.ID)
	projectID, _ := uuid.Parse(c.ProjectID)
	sourceModuleID, _ := uuid.Parse(c.SourceModuleID)
	targetModuleID, _ := uuid.Parse(c.TargetModuleID)

	var sourceOutputKey *string
	if c.SourceOutputKey != "" {
		sourceOutputKey = &c.SourceOutputKey
	}
	var targetInputKey *string
	if c.TargetInputKey != "" {
		targetInputKey = &c.TargetInputKey
	}

	return api.Connection{
		Id:              id,
		ProjectId:       projectID,
		SourceModuleId:  sourceModuleID,
		SourceOutputKey: sourceOutputKey,
		TargetModuleId:  targetModuleID,
		TargetInputKey:  targetInputKey,
		CreatedAt:       c.CreatedAt,
	}
}

// dbTestCaseToAPI converts a database TestCase to an API TestCase.
func dbTestCaseToAPI(tc db.TestCase) api.TestCase {
	id, _ := uuid.Parse(tc.ID)
	moduleID, _ := uuid.Parse(tc.ModuleID)

	var input map[string]any
	json.Unmarshal([]byte(tc.InputData), &input)

	var expectedOutput map[string]any
	json.Unmarshal([]byte(tc.ExpectedOutput), &expectedOutput)

	var description *string
	if tc.Description != "" {
		description = &tc.Description
	}

	return api.TestCase{
		Id:             id,
		ModuleId:       moduleID,
		Name:           tc.Name,
		Description:    description,
		Input:          input,
		ExpectedOutput: expectedOutput,
		IsAiGenerated:  tc.IsAiGenerated > 0,
		CreatedAt:      tc.CreatedAt,
	}
}

func boolToInt(b bool) int64 {
	if b {
		return 1
	}
	return 0
}

// compareOutputs does a loose comparison of actual vs expected output.
func compareOutputs(actual, expected map[string]any) bool {
	if expected == nil {
		return true
	}
	if actual == nil {
		return false
	}
	for key, expectedVal := range expected {
		actualVal, ok := actual[key]
		if !ok {
			return false
		}
		if fmt.Sprintf("%v", actualVal) != fmt.Sprintf("%v", expectedVal) {
			return false
		}
	}
	return true
}

func toFloat32(v any) float32 {
	switch val := v.(type) {
	case float64:
		return float32(val)
	case int64:
		return float32(val)
	case int:
		return float32(val)
	default:
		return 0
	}
}

func toInt(v any) int {
	switch val := v.(type) {
	case int64:
		return int(val)
	case int:
		return val
	case float64:
		return int(val)
	default:
		return 0
	}
}

package api

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/oapi-codegen/runtime/strictmiddleware/nethttp"
	openapi_types "github.com/oapi-codegen/runtime/types"
)

// StrictServerInterface defines the strict handler interface for the API.
type StrictServerInterface interface {
	// (GET /projects)
	ListProjects(ctx context.Context, request ListProjectsRequestObject) (ListProjectsResponseObject, error)
	// (POST /projects)
	CreateProject(ctx context.Context, request CreateProjectRequestObject) (CreateProjectResponseObject, error)
	// (GET /projects/{projectId})
	GetProject(ctx context.Context, request GetProjectRequestObject) (GetProjectResponseObject, error)
	// (PATCH /projects/{projectId})
	UpdateProject(ctx context.Context, request UpdateProjectRequestObject) (UpdateProjectResponseObject, error)
	// (DELETE /projects/{projectId})
	DeleteProject(ctx context.Context, request DeleteProjectRequestObject) (DeleteProjectResponseObject, error)
	// (GET /projects/{projectId}/constitution)
	GetConstitution(ctx context.Context, request GetConstitutionRequestObject) (GetConstitutionResponseObject, error)
	// (PUT /projects/{projectId}/constitution)
	UpsertConstitution(ctx context.Context, request UpsertConstitutionRequestObject) (UpsertConstitutionResponseObject, error)
	// (GET /projects/{projectId}/layers/{layer}/constraints)
	GetLayerConstraints(ctx context.Context, request GetLayerConstraintsRequestObject) (GetLayerConstraintsResponseObject, error)
	// (PUT /projects/{projectId}/layers/{layer}/constraints)
	UpsertLayerConstraints(ctx context.Context, request UpsertLayerConstraintsRequestObject) (UpsertLayerConstraintsResponseObject, error)
	// (GET /projects/{projectId}/modules)
	ListModules(ctx context.Context, request ListModulesRequestObject) (ListModulesResponseObject, error)
	// (POST /projects/{projectId}/modules)
	CreateModule(ctx context.Context, request CreateModuleRequestObject) (CreateModuleResponseObject, error)
	// (GET /modules/{moduleId})
	GetModule(ctx context.Context, request GetModuleRequestObject) (GetModuleResponseObject, error)
	// (PATCH /modules/{moduleId})
	UpdateModule(ctx context.Context, request UpdateModuleRequestObject) (UpdateModuleResponseObject, error)
	// (DELETE /modules/{moduleId})
	DeleteModule(ctx context.Context, request DeleteModuleRequestObject) (DeleteModuleResponseObject, error)
	// (GET /projects/{projectId}/connections)
	ListConnections(ctx context.Context, request ListConnectionsRequestObject) (ListConnectionsResponseObject, error)
	// (POST /projects/{projectId}/connections)
	CreateConnection(ctx context.Context, request CreateConnectionRequestObject) (CreateConnectionResponseObject, error)
	// (DELETE /connections/{connectionId})
	DeleteConnection(ctx context.Context, request DeleteConnectionRequestObject) (DeleteConnectionResponseObject, error)
	// (GET /modules/{moduleId}/test-cases)
	ListTestCases(ctx context.Context, request ListTestCasesRequestObject) (ListTestCasesResponseObject, error)
	// (POST /modules/{moduleId}/test-cases)
	CreateTestCase(ctx context.Context, request CreateTestCaseRequestObject) (CreateTestCaseResponseObject, error)
	// (GET /test-cases/{testCaseId})
	GetTestCase(ctx context.Context, request GetTestCaseRequestObject) (GetTestCaseResponseObject, error)
	// (DELETE /test-cases/{testCaseId})
	DeleteTestCase(ctx context.Context, request DeleteTestCaseRequestObject) (DeleteTestCaseResponseObject, error)
	// (POST /ai/generate-code)
	GenerateCode(ctx context.Context, request GenerateCodeRequestObject) (GenerateCodeResponseObject, error)
	// (POST /ai/generate-tests)
	GenerateTests(ctx context.Context, request GenerateTestsRequestObject) (GenerateTestsResponseObject, error)
	// (POST /ai/generate-schema)
	GenerateSchema(ctx context.Context, request GenerateSchemaRequestObject) (GenerateSchemaResponseObject, error)
	// (POST /runtime/run-module/{moduleId})
	RunModule(ctx context.Context, request RunModuleRequestObject) (RunModuleResponseObject, error)
	// (POST /runtime/run-tests/{moduleId})
	RunTests(ctx context.Context, request RunTestsRequestObject) (RunTestsResponseObject, error)
	// (POST /runtime/run-pipeline/{projectId})
	RunPipeline(ctx context.Context, request RunPipelineRequestObject) (RunPipelineResponseObject, error)
	// (GET /metrics/module/{moduleId}/summary)
	GetModuleMetricsSummary(ctx context.Context, request GetModuleMetricsSummaryRequestObject) (GetModuleMetricsSummaryResponseObject, error)
	// (GET /metrics/module/{moduleId}/history)
	GetModuleMetricsHistory(ctx context.Context, request GetModuleMetricsHistoryRequestObject) (GetModuleMetricsHistoryResponseObject, error)
	// (GET /metrics/project/{projectId}/heatmap)
	GetProjectHeatmap(ctx context.Context, request GetProjectHeatmapRequestObject) (GetProjectHeatmapResponseObject, error)
}

// --- Request Objects ---

type ListProjectsRequestObject struct{}

type CreateProjectRequestObject struct {
	Body *CreateProjectRequest
}

type GetProjectRequestObject struct {
	ProjectId openapi_types.UUID
}

type UpdateProjectRequestObject struct {
	ProjectId openapi_types.UUID
	Body      *UpdateProjectRequest
}

type DeleteProjectRequestObject struct {
	ProjectId openapi_types.UUID
}

type GetConstitutionRequestObject struct {
	ProjectId openapi_types.UUID
}

type UpsertConstitutionRequestObject struct {
	ProjectId openapi_types.UUID
	Body      *UpsertConstitutionRequest
}

type GetLayerConstraintsRequestObject struct {
	ProjectId openapi_types.UUID
	Layer     Layer
}

type UpsertLayerConstraintsRequestObject struct {
	ProjectId openapi_types.UUID
	Layer     Layer
	Body      *UpsertLayerConstraintsRequest
}

type ListModulesRequestObject struct {
	ProjectId openapi_types.UUID
}

type CreateModuleRequestObject struct {
	ProjectId openapi_types.UUID
	Body      *CreateModuleRequest
}

type GetModuleRequestObject struct {
	ModuleId openapi_types.UUID
}

type UpdateModuleRequestObject struct {
	ModuleId openapi_types.UUID
	Body     *UpdateModuleRequest
}

type DeleteModuleRequestObject struct {
	ModuleId openapi_types.UUID
}

type ListConnectionsRequestObject struct {
	ProjectId openapi_types.UUID
}

type CreateConnectionRequestObject struct {
	ProjectId openapi_types.UUID
	Body      *CreateConnectionRequest
}

type DeleteConnectionRequestObject struct {
	ConnectionId openapi_types.UUID
}

type ListTestCasesRequestObject struct {
	ModuleId openapi_types.UUID
}

type CreateTestCaseRequestObject struct {
	ModuleId openapi_types.UUID
	Body     *CreateTestCaseRequest
}

type GetTestCaseRequestObject struct {
	TestCaseId openapi_types.UUID
}

type DeleteTestCaseRequestObject struct {
	TestCaseId openapi_types.UUID
}

type GenerateCodeRequestObject struct {
	Body *GenerateCodeRequest
}

type GenerateTestsRequestObject struct {
	Body *GenerateTestsRequest
}

type GenerateSchemaRequestObject struct {
	Body *GenerateSchemaRequest
}

type RunModuleRequestObject struct {
	ModuleId openapi_types.UUID
	Body     *RunModuleRequest
}

type RunTestsRequestObject struct {
	ModuleId openapi_types.UUID
}

type RunPipelineRequestObject struct {
	ProjectId openapi_types.UUID
	Body      *RunPipelineRequest
}

type GetModuleMetricsSummaryRequestObject struct {
	ModuleId openapi_types.UUID
}

type GetModuleMetricsHistoryRequestObject struct {
	ModuleId openapi_types.UUID
}

type GetProjectHeatmapRequestObject struct {
	ProjectId openapi_types.UUID
}

// --- Response Types ---

type ListProjects200JSONResponse []Project

func (r ListProjects200JSONResponse) VisitListProjectsResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type ListProjectsResponseObject interface {
	VisitListProjectsResponse(w http.ResponseWriter) error
}

type CreateProject201JSONResponse Project

func (r CreateProject201JSONResponse) VisitCreateProjectResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	return json.NewEncoder(w).Encode(r)
}

type CreateProjectResponseObject interface {
	VisitCreateProjectResponse(w http.ResponseWriter) error
}

type GetProject200JSONResponse Project

func (r GetProject200JSONResponse) VisitGetProjectResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type GetProject404Response struct{}

func (r GetProject404Response) VisitGetProjectResponse(w http.ResponseWriter) error {
	w.WriteHeader(http.StatusNotFound)
	return nil
}

type GetProjectResponseObject interface {
	VisitGetProjectResponse(w http.ResponseWriter) error
}

type UpdateProject200JSONResponse Project

func (r UpdateProject200JSONResponse) VisitUpdateProjectResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type UpdateProjectResponseObject interface {
	VisitUpdateProjectResponse(w http.ResponseWriter) error
}

type DeleteProject204Response struct{}

func (r DeleteProject204Response) VisitDeleteProjectResponse(w http.ResponseWriter) error {
	w.WriteHeader(http.StatusNoContent)
	return nil
}

type DeleteProjectResponseObject interface {
	VisitDeleteProjectResponse(w http.ResponseWriter) error
}

type GetConstitution200JSONResponse Constitution

func (r GetConstitution200JSONResponse) VisitGetConstitutionResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type GetConstitution404Response struct{}

func (r GetConstitution404Response) VisitGetConstitutionResponse(w http.ResponseWriter) error {
	w.WriteHeader(http.StatusNotFound)
	return nil
}

type GetConstitutionResponseObject interface {
	VisitGetConstitutionResponse(w http.ResponseWriter) error
}

type UpsertConstitution200JSONResponse Constitution

func (r UpsertConstitution200JSONResponse) VisitUpsertConstitutionResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type UpsertConstitutionResponseObject interface {
	VisitUpsertConstitutionResponse(w http.ResponseWriter) error
}

type GetLayerConstraints200JSONResponse LayerConstraints

func (r GetLayerConstraints200JSONResponse) VisitGetLayerConstraintsResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type GetLayerConstraints404Response struct{}

func (r GetLayerConstraints404Response) VisitGetLayerConstraintsResponse(w http.ResponseWriter) error {
	w.WriteHeader(http.StatusNotFound)
	return nil
}

type GetLayerConstraintsResponseObject interface {
	VisitGetLayerConstraintsResponse(w http.ResponseWriter) error
}

type UpsertLayerConstraints200JSONResponse LayerConstraints

func (r UpsertLayerConstraints200JSONResponse) VisitUpsertLayerConstraintsResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type UpsertLayerConstraintsResponseObject interface {
	VisitUpsertLayerConstraintsResponse(w http.ResponseWriter) error
}

type ListModules200JSONResponse []Module

func (r ListModules200JSONResponse) VisitListModulesResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type ListModulesResponseObject interface {
	VisitListModulesResponse(w http.ResponseWriter) error
}

type CreateModule201JSONResponse Module

func (r CreateModule201JSONResponse) VisitCreateModuleResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	return json.NewEncoder(w).Encode(r)
}

type CreateModuleResponseObject interface {
	VisitCreateModuleResponse(w http.ResponseWriter) error
}

type GetModule200JSONResponse Module

func (r GetModule200JSONResponse) VisitGetModuleResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type GetModule404Response struct{}

func (r GetModule404Response) VisitGetModuleResponse(w http.ResponseWriter) error {
	w.WriteHeader(http.StatusNotFound)
	return nil
}

type GetModuleResponseObject interface {
	VisitGetModuleResponse(w http.ResponseWriter) error
}

type UpdateModule200JSONResponse Module

func (r UpdateModule200JSONResponse) VisitUpdateModuleResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type UpdateModuleResponseObject interface {
	VisitUpdateModuleResponse(w http.ResponseWriter) error
}

type DeleteModule204Response struct{}

func (r DeleteModule204Response) VisitDeleteModuleResponse(w http.ResponseWriter) error {
	w.WriteHeader(http.StatusNoContent)
	return nil
}

type DeleteModuleResponseObject interface {
	VisitDeleteModuleResponse(w http.ResponseWriter) error
}

type ListConnections200JSONResponse []Connection

func (r ListConnections200JSONResponse) VisitListConnectionsResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type ListConnectionsResponseObject interface {
	VisitListConnectionsResponse(w http.ResponseWriter) error
}

type CreateConnection201JSONResponse Connection

func (r CreateConnection201JSONResponse) VisitCreateConnectionResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	return json.NewEncoder(w).Encode(r)
}

type CreateConnection400JSONResponse struct {
	Error string `json:"error"`
	Code  string `json:"code,omitempty"`
}

func (r CreateConnection400JSONResponse) VisitCreateConnectionResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusBadRequest)
	return json.NewEncoder(w).Encode(r)
}

type CreateConnectionResponseObject interface {
	VisitCreateConnectionResponse(w http.ResponseWriter) error
}

type DeleteConnection204Response struct{}

func (r DeleteConnection204Response) VisitDeleteConnectionResponse(w http.ResponseWriter) error {
	w.WriteHeader(http.StatusNoContent)
	return nil
}

type DeleteConnectionResponseObject interface {
	VisitDeleteConnectionResponse(w http.ResponseWriter) error
}

type ListTestCases200JSONResponse []TestCase

func (r ListTestCases200JSONResponse) VisitListTestCasesResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type ListTestCasesResponseObject interface {
	VisitListTestCasesResponse(w http.ResponseWriter) error
}

type CreateTestCase201JSONResponse TestCase

func (r CreateTestCase201JSONResponse) VisitCreateTestCaseResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	return json.NewEncoder(w).Encode(r)
}

type CreateTestCaseResponseObject interface {
	VisitCreateTestCaseResponse(w http.ResponseWriter) error
}

type GetTestCase200JSONResponse TestCase

func (r GetTestCase200JSONResponse) VisitGetTestCaseResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type GetTestCaseResponseObject interface {
	VisitGetTestCaseResponse(w http.ResponseWriter) error
}

type DeleteTestCase204Response struct{}

func (r DeleteTestCase204Response) VisitDeleteTestCaseResponse(w http.ResponseWriter) error {
	w.WriteHeader(http.StatusNoContent)
	return nil
}

type DeleteTestCaseResponseObject interface {
	VisitDeleteTestCaseResponse(w http.ResponseWriter) error
}

type GenerateCodeResponseObject interface {
	VisitGenerateCodeResponse(w http.ResponseWriter) error
}

type GenerateTestsResponseObject interface {
	VisitGenerateTestsResponse(w http.ResponseWriter) error
}

type GenerateSchema200JSONResponse GenerateSchemaResponse

func (r GenerateSchema200JSONResponse) VisitGenerateSchemaResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type GenerateSchemaResponseObject interface {
	VisitGenerateSchemaResponse(w http.ResponseWriter) error
}

type RunModule200JSONResponse RunModuleResponse

func (r RunModule200JSONResponse) VisitRunModuleResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type RunModuleResponseObject interface {
	VisitRunModuleResponse(w http.ResponseWriter) error
}

type RunTests200JSONResponse []TestRunResult

func (r RunTests200JSONResponse) VisitRunTestsResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type RunTestsResponseObject interface {
	VisitRunTestsResponse(w http.ResponseWriter) error
}

type RunPipeline200JSONResponse PipelineRunResult

func (r RunPipeline200JSONResponse) VisitRunPipelineResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type RunPipelineResponseObject interface {
	VisitRunPipelineResponse(w http.ResponseWriter) error
}

type GetModuleMetricsSummary200JSONResponse ModuleMetricsSummary

func (r GetModuleMetricsSummary200JSONResponse) VisitGetModuleMetricsSummaryResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type GetModuleMetricsSummaryResponseObject interface {
	VisitGetModuleMetricsSummaryResponse(w http.ResponseWriter) error
}

type GetModuleMetricsHistory200JSONResponse ModuleMetricsTimeSeries

func (r GetModuleMetricsHistory200JSONResponse) VisitGetModuleMetricsHistoryResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type GetModuleMetricsHistoryResponseObject interface {
	VisitGetModuleMetricsHistoryResponse(w http.ResponseWriter) error
}

type GetProjectHeatmap200JSONResponse []ModuleHeatmapEntry

func (r GetProjectHeatmap200JSONResponse) VisitGetProjectHeatmapResponse(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	return json.NewEncoder(w).Encode(r)
}

type GetProjectHeatmapResponseObject interface {
	VisitGetProjectHeatmapResponse(w http.ResponseWriter) error
}

// --- Strict Handler and Router ---

type StrictHandlerFunc func(w http.ResponseWriter, r *http.Request)

type StrictHTTPServerOptions struct {
	BaseRouter *http.ServeMux
	BaseURL    string
	Middlewares []func(f nethttp.StrictHTTPHandlerFunc, operationId string) nethttp.StrictHTTPHandlerFunc
}

func NewStrictHandler(si StrictServerInterface, middlewares []func(f nethttp.StrictHTTPHandlerFunc, operationId string) nethttp.StrictHTTPHandlerFunc) http.Handler {
	return &strictHandler{si: si, middlewares: middlewares}
}

type strictHandler struct {
	si          StrictServerInterface
	middlewares []func(f nethttp.StrictHTTPHandlerFunc, operationId string) nethttp.StrictHTTPHandlerFunc
}

func (h *strictHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	http.DefaultServeMux.ServeHTTP(w, r)
}

func HandlerWithOptions(h http.Handler, opts StdHTTPServerOptions) http.Handler {
	mux := opts.BaseRouter
	if mux == nil {
		mux = http.NewServeMux()
	}
	return mux
}

type StdHTTPServerOptions struct {
	BaseRouter *http.ServeMux
	BaseURL    string
}

func RegisterHandlers(mux *http.ServeMux, si StrictServerInterface) http.Handler {
	h := &strictHandler{si: si}

	mux.HandleFunc("GET /projects", h.ListProjects)
	mux.HandleFunc("POST /projects", h.CreateProject)
	mux.HandleFunc("GET /projects/{projectId}", h.GetProject)
	mux.HandleFunc("PATCH /projects/{projectId}", h.UpdateProject)
	mux.HandleFunc("DELETE /projects/{projectId}", h.DeleteProject)
	mux.HandleFunc("GET /projects/{projectId}/constitution", h.GetConstitution)
	mux.HandleFunc("PUT /projects/{projectId}/constitution", h.UpsertConstitution)
	mux.HandleFunc("GET /projects/{projectId}/layers/{layer}/constraints", h.GetLayerConstraints)
	mux.HandleFunc("PUT /projects/{projectId}/layers/{layer}/constraints", h.UpsertLayerConstraints)
	mux.HandleFunc("GET /projects/{projectId}/modules", h.ListModules)
	mux.HandleFunc("POST /projects/{projectId}/modules", h.CreateModule)
	mux.HandleFunc("GET /modules/{moduleId}", h.GetModule)
	mux.HandleFunc("PATCH /modules/{moduleId}", h.UpdateModule)
	mux.HandleFunc("DELETE /modules/{moduleId}", h.DeleteModule)
	mux.HandleFunc("GET /projects/{projectId}/connections", h.ListConnections)
	mux.HandleFunc("POST /projects/{projectId}/connections", h.CreateConnection)
	mux.HandleFunc("DELETE /connections/{connectionId}", h.DeleteConnection)
	mux.HandleFunc("GET /modules/{moduleId}/test-cases", h.ListTestCases)
	mux.HandleFunc("POST /modules/{moduleId}/test-cases", h.CreateTestCase)
	mux.HandleFunc("GET /test-cases/{testCaseId}", h.GetTestCase)
	mux.HandleFunc("DELETE /test-cases/{testCaseId}", h.DeleteTestCase)
	mux.HandleFunc("POST /ai/generate-code", h.GenerateCode)
	mux.HandleFunc("POST /ai/generate-tests", h.GenerateTests)
	mux.HandleFunc("POST /ai/generate-schema", h.GenerateSchema)
	mux.HandleFunc("POST /runtime/run-module/{moduleId}", h.RunModule)
	mux.HandleFunc("POST /runtime/run-tests/{moduleId}", h.RunTests)
	mux.HandleFunc("POST /runtime/run-pipeline/{projectId}", h.RunPipeline)
	mux.HandleFunc("GET /metrics/module/{moduleId}/summary", h.GetModuleMetricsSummary)
	mux.HandleFunc("GET /metrics/module/{moduleId}/history", h.GetModuleMetricsHistory)
	mux.HandleFunc("GET /metrics/project/{projectId}/heatmap", h.GetProjectHeatmap)

	return mux
}

func writeJSONError(w http.ResponseWriter, code int, msg string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(map[string]string{"error": msg})
}

func (h *strictHandler) ListProjects(w http.ResponseWriter, r *http.Request) {
	resp, err := h.si.ListProjects(r.Context(), ListProjectsRequestObject{})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitListProjectsResponse(w)
}

func (h *strictHandler) CreateProject(w http.ResponseWriter, r *http.Request) {
	var body CreateProjectRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.CreateProject(r.Context(), CreateProjectRequestObject{Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitCreateProjectResponse(w)
}

func (h *strictHandler) GetProject(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	resp, err := h.si.GetProject(r.Context(), GetProjectRequestObject{ProjectId: projectId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGetProjectResponse(w)
}

func (h *strictHandler) UpdateProject(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	var body UpdateProjectRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.UpdateProject(r.Context(), UpdateProjectRequestObject{ProjectId: projectId, Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitUpdateProjectResponse(w)
}

func (h *strictHandler) DeleteProject(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	resp, err := h.si.DeleteProject(r.Context(), DeleteProjectRequestObject{ProjectId: projectId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitDeleteProjectResponse(w)
}

func (h *strictHandler) GetConstitution(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	resp, err := h.si.GetConstitution(r.Context(), GetConstitutionRequestObject{ProjectId: projectId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGetConstitutionResponse(w)
}

func (h *strictHandler) UpsertConstitution(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	var body UpsertConstitutionRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.UpsertConstitution(r.Context(), UpsertConstitutionRequestObject{ProjectId: projectId, Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitUpsertConstitutionResponse(w)
}

func (h *strictHandler) GetLayerConstraints(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	layer := Layer(r.PathValue("layer"))
	resp, err := h.si.GetLayerConstraints(r.Context(), GetLayerConstraintsRequestObject{ProjectId: projectId, Layer: layer})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGetLayerConstraintsResponse(w)
}

func (h *strictHandler) UpsertLayerConstraints(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	layer := Layer(r.PathValue("layer"))
	var body UpsertLayerConstraintsRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.UpsertLayerConstraints(r.Context(), UpsertLayerConstraintsRequestObject{ProjectId: projectId, Layer: layer, Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitUpsertLayerConstraintsResponse(w)
}

func (h *strictHandler) ListModules(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	resp, err := h.si.ListModules(r.Context(), ListModulesRequestObject{ProjectId: projectId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitListModulesResponse(w)
}

func (h *strictHandler) CreateModule(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	var body CreateModuleRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.CreateModule(r.Context(), CreateModuleRequestObject{ProjectId: projectId, Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitCreateModuleResponse(w)
}

func (h *strictHandler) GetModule(w http.ResponseWriter, r *http.Request) {
	moduleId, err := parseUUID(r.PathValue("moduleId"))
	if err != nil {
		writeJSONError(w, 400, "invalid moduleId")
		return
	}
	resp, err := h.si.GetModule(r.Context(), GetModuleRequestObject{ModuleId: moduleId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGetModuleResponse(w)
}

func (h *strictHandler) UpdateModule(w http.ResponseWriter, r *http.Request) {
	moduleId, err := parseUUID(r.PathValue("moduleId"))
	if err != nil {
		writeJSONError(w, 400, "invalid moduleId")
		return
	}
	var body UpdateModuleRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.UpdateModule(r.Context(), UpdateModuleRequestObject{ModuleId: moduleId, Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitUpdateModuleResponse(w)
}

func (h *strictHandler) DeleteModule(w http.ResponseWriter, r *http.Request) {
	moduleId, err := parseUUID(r.PathValue("moduleId"))
	if err != nil {
		writeJSONError(w, 400, "invalid moduleId")
		return
	}
	resp, err := h.si.DeleteModule(r.Context(), DeleteModuleRequestObject{ModuleId: moduleId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitDeleteModuleResponse(w)
}

func (h *strictHandler) ListConnections(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	resp, err := h.si.ListConnections(r.Context(), ListConnectionsRequestObject{ProjectId: projectId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitListConnectionsResponse(w)
}

func (h *strictHandler) CreateConnection(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	var body CreateConnectionRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.CreateConnection(r.Context(), CreateConnectionRequestObject{ProjectId: projectId, Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitCreateConnectionResponse(w)
}

func (h *strictHandler) DeleteConnection(w http.ResponseWriter, r *http.Request) {
	connectionId, err := parseUUID(r.PathValue("connectionId"))
	if err != nil {
		writeJSONError(w, 400, "invalid connectionId")
		return
	}
	resp, err := h.si.DeleteConnection(r.Context(), DeleteConnectionRequestObject{ConnectionId: connectionId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitDeleteConnectionResponse(w)
}

func (h *strictHandler) ListTestCases(w http.ResponseWriter, r *http.Request) {
	moduleId, err := parseUUID(r.PathValue("moduleId"))
	if err != nil {
		writeJSONError(w, 400, "invalid moduleId")
		return
	}
	resp, err := h.si.ListTestCases(r.Context(), ListTestCasesRequestObject{ModuleId: moduleId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitListTestCasesResponse(w)
}

func (h *strictHandler) CreateTestCase(w http.ResponseWriter, r *http.Request) {
	moduleId, err := parseUUID(r.PathValue("moduleId"))
	if err != nil {
		writeJSONError(w, 400, "invalid moduleId")
		return
	}
	var body CreateTestCaseRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.CreateTestCase(r.Context(), CreateTestCaseRequestObject{ModuleId: moduleId, Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitCreateTestCaseResponse(w)
}

func (h *strictHandler) GetTestCase(w http.ResponseWriter, r *http.Request) {
	testCaseId, err := parseUUID(r.PathValue("testCaseId"))
	if err != nil {
		writeJSONError(w, 400, "invalid testCaseId")
		return
	}
	resp, err := h.si.GetTestCase(r.Context(), GetTestCaseRequestObject{TestCaseId: testCaseId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGetTestCaseResponse(w)
}

func (h *strictHandler) DeleteTestCase(w http.ResponseWriter, r *http.Request) {
	testCaseId, err := parseUUID(r.PathValue("testCaseId"))
	if err != nil {
		writeJSONError(w, 400, "invalid testCaseId")
		return
	}
	resp, err := h.si.DeleteTestCase(r.Context(), DeleteTestCaseRequestObject{TestCaseId: testCaseId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitDeleteTestCaseResponse(w)
}

func (h *strictHandler) GenerateCode(w http.ResponseWriter, r *http.Request) {
	var body GenerateCodeRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.GenerateCode(r.Context(), GenerateCodeRequestObject{Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGenerateCodeResponse(w)
}

func (h *strictHandler) GenerateTests(w http.ResponseWriter, r *http.Request) {
	var body GenerateTestsRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.GenerateTests(r.Context(), GenerateTestsRequestObject{Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGenerateTestsResponse(w)
}

func (h *strictHandler) GenerateSchema(w http.ResponseWriter, r *http.Request) {
	var body GenerateSchemaRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.GenerateSchema(r.Context(), GenerateSchemaRequestObject{Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGenerateSchemaResponse(w)
}

func (h *strictHandler) RunModule(w http.ResponseWriter, r *http.Request) {
	moduleId, err := parseUUID(r.PathValue("moduleId"))
	if err != nil {
		writeJSONError(w, 400, "invalid moduleId")
		return
	}
	var body RunModuleRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.RunModule(r.Context(), RunModuleRequestObject{ModuleId: moduleId, Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitRunModuleResponse(w)
}

func (h *strictHandler) RunTests(w http.ResponseWriter, r *http.Request) {
	moduleId, err := parseUUID(r.PathValue("moduleId"))
	if err != nil {
		writeJSONError(w, 400, "invalid moduleId")
		return
	}
	resp, err := h.si.RunTests(r.Context(), RunTestsRequestObject{ModuleId: moduleId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitRunTestsResponse(w)
}

func (h *strictHandler) RunPipeline(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	var body RunPipelineRequest
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSONError(w, 400, fmt.Sprintf("decode request: %v", err))
		return
	}
	resp, err := h.si.RunPipeline(r.Context(), RunPipelineRequestObject{ProjectId: projectId, Body: &body})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitRunPipelineResponse(w)
}

func (h *strictHandler) GetModuleMetricsSummary(w http.ResponseWriter, r *http.Request) {
	moduleId, err := parseUUID(r.PathValue("moduleId"))
	if err != nil {
		writeJSONError(w, 400, "invalid moduleId")
		return
	}
	resp, err := h.si.GetModuleMetricsSummary(r.Context(), GetModuleMetricsSummaryRequestObject{ModuleId: moduleId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGetModuleMetricsSummaryResponse(w)
}

func (h *strictHandler) GetModuleMetricsHistory(w http.ResponseWriter, r *http.Request) {
	moduleId, err := parseUUID(r.PathValue("moduleId"))
	if err != nil {
		writeJSONError(w, 400, "invalid moduleId")
		return
	}
	resp, err := h.si.GetModuleMetricsHistory(r.Context(), GetModuleMetricsHistoryRequestObject{ModuleId: moduleId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGetModuleMetricsHistoryResponse(w)
}

func (h *strictHandler) GetProjectHeatmap(w http.ResponseWriter, r *http.Request) {
	projectId, err := parseUUID(r.PathValue("projectId"))
	if err != nil {
		writeJSONError(w, 400, "invalid projectId")
		return
	}
	resp, err := h.si.GetProjectHeatmap(r.Context(), GetProjectHeatmapRequestObject{ProjectId: projectId})
	if err != nil {
		writeJSONError(w, 500, err.Error())
		return
	}
	resp.VisitGetProjectHeatmapResponse(w)
}

func parseUUID(s string) (openapi_types.UUID, error) {
	var u openapi_types.UUID
	err := u.Scan(s)
	return u, err
}

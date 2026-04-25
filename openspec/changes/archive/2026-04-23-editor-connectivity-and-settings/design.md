## Context

AICreator uses a 4-panel layout where each architecture layer has its own ReactFlow canvas. This means the native ReactFlow drag-to-connect only works within a single layer. Users need to connect modules across layers, and the current ModuleNode only renders handles when `inputSchema`/`outputSchema` have fields — new modules with empty schemas have no handles at all.

The AI backend currently only supports Gemini via a hardcoded REST call. Users need to configure their own OpenAI-compatible endpoint.

## Goals / Non-Goals

**Goals:**
- Every module node shows visible input/output connection dots (handles) regardless of schema content
- Cross-layer connections via a connection dialog triggered by handle click/drag
- "+ Module" button in LayerDetailView header
- Settings UI for AI provider configuration
- OpenAI Chat Completions streaming client in backend

**Non-Goals:**
- Visual drag-across-panels for connections (technically infeasible with separate ReactFlow instances)
- Multiple AI provider configurations (one active config at a time)
- Settings sync across devices

## Decisions

### 1. Connection handles always visible on ModuleNode

**Decision**: Render a single generic input handle (left) and output handle (right) on every node, plus schema-specific handles when schemas are populated. Generic handles use IDs `__input` and `__output`.

**Rationale**: Empty-schema modules need visible handles for cross-layer connections. Schema handles remain for field-specific connections.

### 2. Connection dialog for cross-layer connections

**Decision**: When a user clicks an output handle, open a modal dialog showing all valid target modules (filtered by layer direction: only lower layers). User picks a target, and the connection is created.

**Rationale**: Since we can't drag across ReactFlow instances, a dialog is the simplest reliable UX.

**Alternatives considered**:
- A dedicated "connection mode" overlay: too complex, requires a unified canvas
- Drag to layer panel edge: fragile, hard to target specific modules

### 3. Settings stored in backend database

**Decision**: Add a `settings` table with key-value pairs. Frontend fetches/writes via `/api/v1/settings` endpoints. API key stored encrypted or masked in responses.

**Rationale**: Simple, persistent across sessions. No config files to manage.

**Alternatives considered**:
- Config file: harder to manage from UI
- Environment variables only: can't be changed from the UI at runtime

### 4. OpenAI client uses streaming Chat Completions

**Decision**: Add a `callOpenAI` method to `generator.go` that calls `POST /chat/completions` with `stream: true`, reads SSE, and forwards chunks. The base URL, API key, and model come from the settings table (with env var fallback for the key).

**Rationale**: Streaming gives real-time feedback. OpenAI-compatible format works with many providers (OpenAI, Azure, Ollama, etc.).

### 5. API key env var fallback

**Decision**: Settings UI has an "API Key" field. If left empty, the backend reads from `OPENAI_API_KEY` env var. The settings store field `apiKeySource` can be `"manual"` or `"env"`.

**Rationale**: Users may prefer env vars for security. Both options supported.

## Risks / Trade-offs

- **[Connection dialog is less intuitive than drag]** → Mitigate by making the dialog fast: single-click to select, auto-close. Consider adding keyboard navigation later.
- **[API key in database]** → Mitigate by masking in API responses, never logging the raw key. For production, add encryption.
- **[Multiple AI providers]** → Current design supports one active config. If users need multiple, the settings table can be extended with provider-level entries.

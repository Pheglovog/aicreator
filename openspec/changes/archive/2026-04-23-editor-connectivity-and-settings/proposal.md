## Why

Three critical UX gaps need addressing: (1) the layer detail view has no way to add modules once you're inside it, (2) there's no visible way to connect modules across layers since the four-panel layout removed the single-canvas edge-drawing capability, and (3) AI code generation is hardcoded to Gemini with no user-configurable provider/key support. These issues make the tool impractical for real workflows.

## What Changes

- **Add-module button in layer detail view**: Add a "+ Module" button in the `LayerDetailView` header bar that creates a new module in the focused layer at the viewport center, same behavior as the overview panel's quick-add.
- **Cross-layer connection handles**: Add generic connection handles (colored dots) to the left (input) and right (output) edges of every `ModuleNode`. Users can drag from an output dot to an input dot to create a connection. The system opens a connection dialog to pick the target module from a different layer when dragging across layer boundaries.
- **Connection dialog for cross-layer linking**: When a user drags from a module's output handle, show a popup listing valid target modules (filtered by layer direction rules). On selection, create the connection with schema validation.
- **Settings UI**: Add a settings panel accessible from the sidebar with fields for OpenAI-compatible API base URL, API key, and model name. API key supports reading from an environment variable. Store settings in the backend config table.
- **OpenAI-compatible provider backend**: Add an OpenAI Chat Completions client to the AI generator that supports streaming (SSE) responses. Configurable base URL allows using any OpenAI-compatible API (OpenAI, Azure, local models).

## Capabilities

### New Capabilities
- `settings-ui`: Frontend settings panel for AI provider configuration (URL, key, model) with env-var support
- `openai-provider`: Backend OpenAI-compatible API client with streaming support
- `cross-layer-connections`: Drag-to-connect handles on module nodes with connection dialog for cross-layer targets

### Modified Capabilities
- `visual-editor`: ModuleNode now always renders connection handles (dots) regardless of schema fields
- `layer-drill-down`: LayerDetailView gains "+ Module" quick-add button

## Impact

- Frontend: `ModuleNode.tsx` (connection handles), `LayerDetailView.tsx` (add button), new `ConnectionDialog.tsx`, new `SettingsPanel.tsx`
- Backend: `generator.go` (add OpenAI provider), `config.go` (add settings fields), new settings endpoints
- Store: new `settings-store.ts` for settings state
- API client: new settings endpoints

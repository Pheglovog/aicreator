## Why

The four-layer architecture view is now split into separate panels, but the interaction model is incomplete: there is no way to drill into a single layer for focused work, no full-screen module editing experience, connections between modules lack parameter validation feedback, and there is no integration with external code editors. These gaps make the tool impractical for real development workflows.

## What Changes

- **Layer fullscreen drill-down**: Clicking a layer header enters a full-screen view of that layer's modules with auto-layout. Exiting returns to the 4-panel overview with layout preserved.
- **Module fullscreen edit view**: Clicking a module opens a full-screen split view — left side shows code (Monaco editor), right side shows the AI chat/inspector panel (current ModuleInspector contents).
- **Connection parameter validation**: After drawing a connection between modules, validate that the source's output schema matches the target's input schema. Mismatched connections remain visible but render in red, with a solution panel offering fix options (e.g., add adapter, edit schema).
- **External editor integration**: In the module full-screen view, add a button to open the module's code in VS Code (or the user's configured editor) via `vscode://` protocol URI.

## Capabilities

### New Capabilities
- `layer-drill-down`: Full-screen layer view with auto-layout, enter/exit navigation, and layout persistence back to the overview.
- `module-fullscreen`: Full-screen module editing with split code editor + chat panel.
- `connection-validation`: Post-connection parameter matching, red-edge rendering for mismatches, and solution suggestions.
- `external-editor`: Open module code in VS Code or other editors via protocol URI.

### Modified Capabilities
- `visual-editor`: Navigation model changes from single-page to multi-view (overview → layer → module).
- `connection-management`: Connections now include validation state and visual feedback for schema mismatches.

## Impact

- Frontend routing/state: new navigation states (overview, layer-view, module-view) managed in editor store
- `LayerPanel.tsx`: add click-to-enter on layer header, auto-layout on enter
- `NodeEditor.tsx`: conditionally render layer drill-down or module fullscreen based on navigation state
- New components: `LayerDetailView`, `ModuleFullscreenView`, `ConnectionValidationPanel`
- `editor-store.ts`: new state fields for view mode, validation status per edge
- `DataFlowEdge.tsx`: conditional red styling for invalid connections
- Monaco editor integration (already a dependency) for module code display
- `package.json`: no new dependencies expected (Monaco already installed)

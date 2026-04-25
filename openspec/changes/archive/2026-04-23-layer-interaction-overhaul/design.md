## Context

AICreator currently displays four architecture layers (controller, usecase, domain, infra) as separate ReactFlow panels in a vertical split layout. Each panel has its own pan/zoom. The user wants a deeper navigation model: clicking a layer drills into a full-screen view of that layer's modules; clicking a module opens a full-screen editor. Connections need real-time schema validation with visual feedback, and the code editing experience should integrate with VS Code.

Current state:
- `NodeEditor.tsx` renders 4 `LayerPanel` components in a flex column
- `ModuleInspector` is a side panel that shows module details, tabs for code/context/tests
- Connections are created via API with basic layer-direction validation only
- Monaco editor is already a project dependency (used in ModuleInspector code tab)

## Goals / Non-Goals

**Goals:**
- Implement a 3-level navigation: Overview (4 panels) → Layer Detail → Module Fullscreen
- Auto-layout modules when entering a layer detail view, and persist layout back to overview
- Full-screen module view with split layout: code editor (left) + AI chat panel (right)
- Validate connection schemas after creation; show mismatches as red edges with fix suggestions
- Provide "Open in VS Code" button using `vscode://file/` protocol URI

**Non-Goals:**
- Real-time collaborative editing
- Custom VS Code extension or language server
- Drag-and-drop connections between layers (currently not supported due to separate canvases)
- Connection validation on the backend (will remain frontend-only for now)

## Decisions

### 1. View navigation managed in Zustand store (not URL routing)

**Decision**: Add `viewMode: 'overview' | 'layer' | 'module'` and `focusedLayer` / `focusedModuleId` to `editor-store.ts`. No URL routing.

**Rationale**: The app is a single-page tool, not a multi-page site. Zustand state gives faster transitions and avoids route sync issues with ReactFlow viewport state.

**Alternatives considered**:
- URL routing (React Router): adds complexity for no user-facing benefit
- Local component state: would require prop drilling through multiple levels

### 2. Layer detail view is a single large ReactFlow

**Decision**: When entering a layer, replace the 4-panel layout with a single ReactFlow containing only that layer's nodes. Run dagre auto-layout on entry. When exiting, the node positions are preserved.

**Rationale**: Reusing ReactFlow keeps drag/zoom/selection behavior consistent. Dagre is already a dependency.

### 3. Module fullscreen is a new component, not the existing ModuleInspector

**Decision**: Create `ModuleFullscreenView` with a split layout. Left: Monaco editor (read-write, changes saved to backend). Right: a chat/inspector panel that reuses ModuleInspector tab content.

**Rationale**: The existing ModuleInspector is designed as a sidebar panel. A full-screen view needs different layout, but can reuse the same tab components.

### 4. Connection validation runs client-side after edge creation

**Decision**: After a connection is created (via dialog or panel interaction), compare source output schema with target input schema. Store validation result on the edge as `_validationStatus: 'valid' | 'invalid'` and `_validationErrors: string[]`. Render invalid edges in red.

**Rationale**: Validation is schema comparison logic that doesn't need a server round-trip. The backend already has schema validation; the frontend adds visual feedback.

### 5. VS Code integration via protocol URI

**Decision**: Construct `vscode://file/<abs-path>:<line>` URIs. The backend needs an endpoint to return the file path for a module's generated code. If code isn't saved to disk yet, fall back to the Monaco editor.

**Rationale**: Protocol URIs are zero-setup. No extension needed. The user just needs VS Code installed.

## Risks / Trade-offs

- **[ReactFlow viewport loss on view switch]** → Cache viewport state per layer in the store before navigating away, restore on return.
- **[Schema validation false positives]** → Allow users to dismiss/override validation warnings. Red edges are advisory, not blocking.
- **[VS Code not installed]** → The "Open in VS Code" button will silently fail. Mitigate by showing a tooltip explaining the requirement. Fall back to Monaco.
- **[Large module count per layer]** → Dagre layout may be slow with >50 nodes. Mitigate by running layout in a Web Worker or capping at 100 nodes for auto-layout.
- **[State complexity]** → Adding view mode, focus state, and validation state increases store complexity. Mitigate by keeping the store flat and using selectors.

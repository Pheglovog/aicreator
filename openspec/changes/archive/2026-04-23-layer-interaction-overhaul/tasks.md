## 1. Store: View Navigation State

- [x] 1.1 Add `viewMode: 'overview' | 'layer' | 'module'` and `focusedLayer: LayerName | null` and `focusedModuleId: string | null` to editor-store state
- [x] 1.2 Add `enterLayerView(layer)`, `enterModuleView(moduleId)`, `exitView()` actions to editor-store
- [x] 1.3 Add `layerViewports: Record<LayerName, { x: number; y: number; zoom: number }>` to cache ReactFlow viewport per layer
- [x] 1.4 Add `saveLayerViewport(layer, viewport)` and `getLayerViewport(layer)` helpers to store

## 2. Layer Detail View

- [x] 2.1 Create `LayerDetailView.tsx` component: a full-screen ReactFlow canvas for a single layer's nodes
- [x] 2.2 Render back button (top-left) that calls `exitView()` to return to overview
- [x] 2.3 Render layer header bar with layer name, color accent, module count, and back button
- [x] 2.4 On mount, run dagre auto-layout for the layer's nodes and persist positions to backend
- [x] 2.5 Restore cached viewport (pan/zoom) on mount; save viewport on unmount
- [x] 2.6 Support double-click on module node to call `enterModuleView(nodeId)`

## 3. NodeEditor: Conditional View Rendering

- [x] 3.1 Update `NodeEditor.tsx` to read `viewMode` from store
- [x] 3.2 When `viewMode === 'overview'`, render the existing 4-panel layout (LayerPanel components)
- [x] 3.3 When `viewMode === 'layer'`, render `LayerDetailView` instead
- [x] 3.4 When `viewMode === 'module'`, render `ModuleFullscreenView` instead
- [x] 3.5 Add click handler on LayerPanel headers to call `enterLayerView(layer)`

## 4. Module Fullscreen View

- [x] 4.1 Create `ModuleFullscreenView.tsx` component with a horizontal split layout
- [x] 4.2 Left panel: Monaco editor displaying `implementationCode` with language-appropriate syntax highlighting
- [x] 4.3 Left panel: Auto-save code changes on 1-second debounce via `updateModule` API
- [x] 4.4 Right panel: Reuse ModuleInspector tab components (Schema, Context, Tests, Metrics) in a vertical tab layout
- [x] 4.5 Render back button to return to previous view (`exitView()`)
- [x] 4.6 Add "Open in VS Code" button in the left panel header

## 5. Connection Validation

- [x] 5.1 Create `validateConnection(sourceSchema, targetSchema)` utility function that returns `{ valid: boolean, errors: string[] }`
- [x] 5.2 Type compatibility rules: identical types OK, integer→number OK, all others are mismatches
- [x] 5.3 Field superset check: every target input field must exist in source output with compatible type
- [x] 5.4 Add `_validationStatus` and `_validationErrors` fields to edge data in store when connection is created
- [x] 5.5 Run validation after every `addConnection` call and store result on the edge
- [x] 5.6 Update `DataFlowEdge.tsx` to render red stroke (`#EF4444`) when `_validationStatus === 'invalid'`
- [x] 5.7 Add warning icon at edge midpoint for invalid connections
- [x] 5.8 Create `ConnectionErrorPanel.tsx` component showing validation errors when user clicks a red edge
- [x] 5.9 Add solution suggestions in the error panel: "Add adapter", "Edit source schema", "Edit target schema"

## 6. External Editor Integration

- [x] 6.1 Add `GET /modules/:id/file-path` backend endpoint returning `{ filePath: string }` or 404
- [x] 6.2 Add `getModuleFilePath(id)` method to frontend API client
- [x] 6.3 Implement "Open in VS Code" button: fetch file path, construct `vscode://file/<path>` URI, open in browser
- [x] 6.4 Disable button with tooltip when backend returns 404 (code not on disk)

## 7. Polish and Testing

- [x] 7.1 Verify all three view modes transition smoothly without state leaks
- [x] 7.2 Test auto-layout with varying module counts per layer
- [x] 7.3 Test connection validation with various schema combinations (valid, mismatch, missing fields, extra fields)
- [x] 7.4 Verify viewport caching works correctly when switching between views
- [x] 7.5 Test VS Code integration on macOS (verify protocol URI works)

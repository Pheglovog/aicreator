## MODIFIED Requirements

### Requirement: Module fullscreen split view
The system SHALL provide a full-screen view when a module is double-clicked or a dedicated "expand" action is triggered. The view SHALL be split into two panels: a code editor on the left and an AI chat/inspector panel on the right. A back button SHALL return to the previous view (overview or layer detail). When used as a page-level view within ProjectShell, the component SHALL fill the entire main content area and manage its own lifecycle (LSP WebSocket, Monaco instance, DAP session) on mount/unmount.

#### Scenario: Enter module fullscreen view from page routing
- **WHEN** `editor-store.viewMode` changes to 'module' via page routing
- **THEN** ProjectShell SHALL mount ModuleFullscreenView in its main content area
- **AND** ModuleFullscreenView SHALL load `editor-store.focusedModuleId`'s code
- **AND** LSP WebSocket SHALL connect for the module's language
- **AND** the back button SHALL call `editor-store.exitView()` to return to previous viewMode

#### Scenario: Exit module fullscreen view via page routing
- **WHEN** the user clicks the back button in ModuleFullscreenView
- **THEN** `editor-store.exitView()` SHALL be called
- **AND** viewMode SHALL revert to 'overview' or 'layer'
- **AND** ProjectShell SHALL unmount ModuleFullscreenView
- **AND** LSP WebSocket SHALL disconnect and Monaco instance SHALL be destroyed

#### Scenario: Enter module fullscreen view from canvas
- **WHEN** the user double-clicks a module node in any view (overview or layer detail)
- **THEN** `editor-store.enterModuleView(moduleId)` SHALL be called
- **AND** viewMode SHALL change to 'module'
- **AND** ProjectShell SHALL mount ModuleFullscreenView
- **AND** the left panel SHALL display the module's implementation code in a Monaco editor
- **AND** the right panel SHALL display the module inspector content (schema, context, tests tabs)

#### Scenario: Exit module fullscreen view
- **WHEN** the user clicks the back button in the module fullscreen view
- **THEN** the system SHALL return to the previous view (4-panel overview or layer detail)
- **AND** the previously focused layer or module selection SHALL be preserved

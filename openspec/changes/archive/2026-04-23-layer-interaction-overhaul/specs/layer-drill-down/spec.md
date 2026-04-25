## ADDED Requirements

### Requirement: Layer drill-down navigation
The system SHALL allow the user to enter a full-screen view of a single architecture layer by clicking the layer header area. The system SHALL display a back button to return to the 4-panel overview. The view mode SHALL be managed in the editor store as `viewMode` with value `'overview'` or `'layer'`, along with `focusedLayer` indicating which layer is in focus.

#### Scenario: Enter layer detail view
- **WHEN** the user clicks on a layer panel header (e.g. "controller层")
- **THEN** the system SHALL transition from the 4-panel overview to a full-screen single ReactFlow canvas
- **AND** the canvas SHALL display only modules belonging to that layer
- **AND** a back button SHALL be visible in the top-left corner

#### Scenario: Exit layer detail view
- **WHEN** the user clicks the back button in layer detail view
- **THEN** the system SHALL return to the 4-panel overview
- **AND** each layer panel SHALL display its modules at their last-known positions

### Requirement: Auto-layout on layer drill-down
The system SHALL automatically arrange modules using dagre layout when entering a layer detail view. The computed positions SHALL be persisted to the backend and used when returning to the overview.

#### Scenario: Auto-layout executes on layer entry
- **WHEN** the user enters a layer detail view containing 5 modules
- **THEN** the system SHALL run dagre auto-layout on those modules
- **AND** the modules SHALL be displayed in a left-to-right arrangement with 60px node separation and 120px rank separation
- **AND** the computed positions SHALL be saved to the backend via `updateModule` API

#### Scenario: Layout preserved on overview return
- **WHEN** the user exits the layer detail view back to the overview
- **THEN** the layer panel in the overview SHALL render its modules at the positions computed during the layer detail view

### Requirement: Viewport state caching per layer
The system SHALL cache the ReactFlow viewport (pan offset and zoom level) for each layer when navigating away. When returning to a layer view, the cached viewport SHALL be restored.

#### Scenario: Viewport restored on re-entry
- **WHEN** the user enters a layer detail view, zooms to 150%, pans right, then exits and re-enters the same layer
- **THEN** the viewport SHALL be restored to the 150% zoom and panned-right position

## MODIFIED Requirements

### Requirement: Layer drill-down navigation
The system SHALL allow the user to enter a full-screen view of a single architecture layer by clicking the layer header area. The system SHALL display a back button to return to the 4-panel overview. The layer detail view header SHALL include a "+ Module" button that creates a new module in the focused layer at the viewport center. When used as a page-level view within ProjectShell, LayerDetailView SHALL fill the entire main content area and integrate with the page-level sidebar (layer list) and AI panel placeholder.

#### Scenario: Enter layer detail view from page routing
- **WHEN** `editor-store.viewMode` changes to 'layer' via page routing
- **THEN** ProjectShell SHALL mount LayerDetailView in its main content area
- **AND** LayerDetailView SHALL display only modules belonging to `editor-store.focusedLayer`
- **AND** the page-level left sidebar SHALL highlight the focused layer in the layer list
- **AND** a back button SHALL be visible in the top-left corner

#### Scenario: Exit layer detail view via page routing
- **WHEN** the user clicks the back button in layer detail view
- **THEN** `editor-store.exitView()` SHALL be called
- **AND** viewMode SHALL revert to 'overview'
- **AND** ProjectShell SHALL unmount LayerDetailView and mount NodeEditor

#### Scenario: Enter layer detail view
- **WHEN** the user clicks on a layer panel header (e.g. "controller层")
- **THEN** the system SHALL transition from the 4-panel overview to a full-screen single ReactFlow canvas
- **AND** the canvas SHALL display only modules belonging to that layer
- **AND** a back button SHALL be visible in the top-left corner

#### Scenario: Add module from layer detail view
- **WHEN** the user clicks the "+ Module" button in the layer detail view header
- **THEN** the system SHALL create a new module in the focused layer at the viewport center
- **AND** the new module SHALL appear on the canvas
- **AND** the module SHALL be auto-selected

#### Scenario: Exit layer detail view
- **WHEN** the user clicks the back button in layer detail view
- **THEN** the system SHALL return to the 4-panel overview
- **AND** each layer panel SHALL display its modules at their last-known positions

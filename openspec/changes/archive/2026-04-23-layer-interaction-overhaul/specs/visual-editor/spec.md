## MODIFIED Requirements

### Requirement: ReactFlow Canvas with ModuleNode Components

The visual editor SHALL render a ReactFlow-based canvas organized into four horizontal panels representing the architecture layers (Controller, Usecase, Domain, Infra from top to bottom). Each panel SHALL be an independent ReactFlow instance with its own pan/zoom controls. The editor SHALL support three view modes managed in the Zustand store: `'overview'` (4-panel split), `'layer'` (single layer fullscreen), and `'module'` (single module fullscreen with split code/chat layout). Navigation between views SHALL be triggered by user interaction and managed without URL routing.

#### Scenario: Render canvas with independent layer panels

- **WHEN** the user opens the visual editor for a project containing modules
- **THEN** the editor SHALL render four independent ReactFlow panels stacked vertically
- **AND** each panel SHALL have its own zoom and pan controls
- **AND** each module SHALL be displayed within its corresponding layer panel

#### Scenario: Navigate to layer detail view

- **WHEN** the user clicks on a layer panel header
- **THEN** the editor SHALL transition to a full-screen view showing only that layer's modules
- **AND** a back button SHALL be visible to return to the overview

#### Scenario: Navigate to module fullscreen view

- **WHEN** the user double-clicks a module node in any view
- **THEN** the editor SHALL transition to a full-screen split view for that module
- **AND** the left panel SHALL show a Monaco code editor
- **AND** the right panel SHALL show the module inspector content

#### Scenario: Empty project canvas

- **WHEN** the user opens the visual editor for a project with no modules
- **THEN** the editor SHALL render the four empty layer panels
- **AND** each panel SHALL display a prompt indicating no modules exist in that layer

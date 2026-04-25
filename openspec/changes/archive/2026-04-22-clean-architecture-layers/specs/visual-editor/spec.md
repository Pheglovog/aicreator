## MODIFIED Requirements

### Requirement: ReactFlow Canvas with ModuleNode Components

The visual editor SHALL render a ReactFlow-based canvas organized into four horizontal swimlanes representing the architecture layers (Controller, Usecase, Domain, Infra from top to bottom). Each module SHALL be rendered using a custom ModuleNode component positioned within its layer's swimlane. The canvas SHALL support panning, zooming, and multi-selection of nodes. The canvas background SHALL use a dark theme (#0A0A0A) with the orange accent color (#C5890F) for layer labels and active elements.

#### Scenario: Render canvas with swimlanes and modules

- **WHEN** the user opens the visual editor for a project containing modules
- **THEN** the editor SHALL render a ReactFlow canvas with four horizontal swimlanes
- **AND** each swimlane SHALL be labeled with its layer name in orange (#C5890F)
- **AND** each module SHALL be displayed within its corresponding layer's swimlane
- **AND** the canvas SHALL support pan and zoom interactions

#### Scenario: Empty project canvas

- **WHEN** the user opens the visual editor for a project with no modules
- **THEN** the editor SHALL render the four empty swimlanes
- **AND** the editor SHALL display a prompt indicating the project has no modules

### Requirement: ModuleNode Rendering

Each ModuleNode component SHALL display the module's name, description, a language badge indicating the module's programming language, and a layer indicator. The node SHALL render input handles on the left side and output handles on the right side. Node styling SHALL use the dark theme: dark card background (#1A1A1A), orange (#C5890F) accent for active/selected state, light text (#E5E5E5).

#### Scenario: Render a module node with full details

- **WHEN** the canvas renders a ModuleNode for module "Data Transformer" with description "Transforms input data", language "typescript", layer "usecase"
- **THEN** the node SHALL display the module name "Data Transformer" in light text
- **AND** the node SHALL display the description "Transforms input data"
- **AND** the node SHALL display a language badge labeled "TypeScript"
- **AND** the node SHALL display a layer indicator showing "usecase"
- **AND** the node SHALL render input handles on the left edge and output handles on the right edge
- **AND** the node background SHALL be dark (#1A1A1A)

#### Scenario: Selected node uses orange accent

- **WHEN** a ModuleNode is selected by the user
- **THEN** the node border SHALL change to orange (#C5890F)
- **AND** the node SHALL display a subtle orange glow effect

#### Scenario: Render language badge for each supported language

- **WHEN** a ModuleNode is rendered for a module with language "go"
- **THEN** the language badge SHALL display "Go"
- **WHEN** a ModuleNode is rendered for a module with language "typescript"
- **THEN** the language badge SHALL display "TypeScript"
- **WHEN** a ModuleNode is rendered for a module with language "python"
- **THEN** the language badge SHALL display "Python"

### Requirement: Connection Creation via Drag

The visual editor SHALL allow users to create connections between modules by dragging from an output handle to an input handle. The editor SHALL enforce layer dependency direction rules: connections SHALL only be allowed from upper layers to lower layers (Controller→Usecase→Domain→Infra). Connections within the same layer or from lower to upper layers SHALL be rejected. When a valid connection is completed, the editor SHALL record the connection in the project's module graph.

#### Scenario: Create a valid cross-layer connection

- **WHEN** the user drags from the output handle of a Controller module to the input handle of a Usecase module
- **THEN** the editor SHALL create the connection and render it as an edge
- **AND** the connection SHALL be persisted in the project data

#### Scenario: Reject same-layer connection

- **WHEN** the user drags from an output handle of a Usecase module to an input handle of another Usecase module
- **THEN** the editor SHALL reject the connection with a visual error
- **AND** the error SHALL indicate that same-layer connections are not allowed

#### Scenario: Reject reverse-direction connection

- **WHEN** the user drags from an output handle of an Infra module to an input handle of a Controller module
- **THEN** the editor SHALL reject the connection with a visual error
- **AND** the error SHALL indicate that dependency direction must flow from upper to lower layers

#### Scenario: Cancel connection by releasing in empty space

- **WHEN** the user starts dragging from an output handle but releases the mouse over empty canvas space
- **THEN** the editor SHALL NOT create any connection

### Requirement: Inspector Panel with Tabs

WHEN the user selects a node on the canvas, the editor SHALL open an inspector panel on the right side of the screen. The inspector panel MUST contain the following tabs: Code, Schema, Tests, IO, Metrics, Context. Only one tab SHALL be visible at a time. The inspector panel SHALL use the dark theme with orange accents.

#### Scenario: Open inspector panel on node selection

- **WHEN** the user clicks on a ModuleNode on the canvas
- **THEN** the editor SHALL open an inspector panel on the right side with dark background (#141414)
- **AND** the panel SHALL display tabs for Code, Schema, Tests, IO, Metrics, and Context
- **AND** the active tab label SHALL use orange (#C5890F) color
- **AND** the Code tab SHALL be active by default

#### Scenario: Switch between inspector tabs

- **WHEN** the user clicks the "Tests" tab in the inspector panel
- **THEN** the editor SHALL display the Tests tab content
- **AND** all other tab content SHALL be hidden
- **AND** the "Tests" tab label SHALL use orange (#C5890F) color

#### Scenario: Close inspector panel on deselect

- **WHEN** the user clicks on empty canvas space after having a node selected
- **THEN** the editor SHALL close the inspector panel

## ADDED Requirements

### Requirement: Dark Orange Theme Application

The entire visual editor SHALL apply a consistent dark theme with orange (#C5890F) accents. The main background SHALL be #0A0A0A, sidebar and panels SHALL be #141414, cards and inputs SHALL be #1A1A1A, borders SHALL be #2A2A2A, primary text SHALL be #E5E5E5, secondary text SHALL be #888888, and the accent color for buttons, active states, and highlights SHALL be #C5890F.

#### Scenario: Theme applied to all editor components

- **WHEN** the visual editor is rendered
- **THEN** the canvas background SHALL be #0A0A0A
- **AND** the sidebar background SHALL be #141414 with #2A2A2A borders
- **AND** the inspector panel background SHALL be #141414
- **AND** buttons SHALL use #C5890F as background or border color
- **AND** active/selected elements SHALL use #C5890F as accent
- **AND** primary text SHALL be #E5E5E5
- **AND** secondary/helper text SHALL be #888888

#### Scenario: Layer constraint editor styling

- **WHEN** the user opens a layer constraint editor
- **THEN** the editor background SHALL be #1A1A1A
- **AND** the save button SHALL use #C5890F as background color
- **AND** text SHALL be #E5E5E5

### Requirement: Layer Constraint Panel

The visual editor SHALL include a layer constraint panel accessible from the editor toolbar or swimlane labels. The panel SHALL allow users to view and edit the constraints for each architecture layer. Changes SHALL be persisted to the backend.

#### Scenario: Open layer constraint editor

- **WHEN** the user clicks on the "Usecase" swimlane label or selects "Layer Constraints" from the toolbar
- **THEN** the editor SHALL display a constraint editor for the Usecase layer
- **AND** the editor SHALL show the current constraints text
- **AND** the editor SHALL provide a textarea for editing the constraints

#### Scenario: Save layer constraints from the editor

- **WHEN** the user modifies constraints text and clicks "Save"
- **THEN** the editor SHALL persist the updated constraints to the backend
- **AND** a confirmation indicator SHALL be displayed using the orange accent color

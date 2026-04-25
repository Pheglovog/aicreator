## ADDED Requirements

### Requirement: Module fullscreen split view
The system SHALL provide a full-screen view when a module is double-clicked or a dedicated "expand" action is triggered. The view SHALL be split into two panels: a code editor on the left and an AI chat/inspector panel on the right. A back button SHALL return to the previous view (overview or layer detail).

#### Scenario: Enter module fullscreen view
- **WHEN** the user double-clicks a module node in any view (overview or layer detail)
- **THEN** the system SHALL open a full-screen view for that module
- **AND** the left panel SHALL display the module's implementation code in a Monaco editor
- **AND** the right panel SHALL display the module inspector content (schema, context, tests tabs)

#### Scenario: Exit module fullscreen view
- **WHEN** the user clicks the back button in the module fullscreen view
- **THEN** the system SHALL return to the previous view (4-panel overview or layer detail)
- **AND** the previously focused layer or module selection SHALL be preserved

### Requirement: Code editor panel
The left panel of the module fullscreen view SHALL contain a Monaco editor displaying the module's `implementationCode`. The editor SHALL support syntax highlighting based on the module's language (Go, TypeScript, Python). Changes SHALL be auto-saved to the backend after a 1-second debounce.

#### Scenario: Edit code with syntax highlighting
- **WHEN** the user opens the module fullscreen view for a TypeScript module
- **THEN** the Monaco editor SHALL display the code with TypeScript syntax highlighting
- **AND** the editor SHALL be editable

#### Scenario: Auto-save code changes
- **WHEN** the user modifies code in the editor and stops typing for 1 second
- **THEN** the system SHALL save the updated code to the backend via `updateModule` API

### Requirement: Chat/inspector panel
The right panel of the module fullscreen view SHALL display the module's inspector content, including tabs for Schema, Context, Tests, and Metrics. It SHALL reuse the existing `ModuleInspector` tab components.

#### Scenario: Display inspector tabs
- **WHEN** the user opens the module fullscreen view
- **THEN** the right panel SHALL display tabs for Schema, Code Generation Context, Tests, and Metrics
- **AND** the active tab content SHALL match the existing ModuleInspector behavior

## ADDED Requirements

### Requirement: Open module code in external editor
The system SHALL provide a button in the module fullscreen view that opens the module's implementation code in an external editor (VS Code). The button SHALL use the `vscode://file/` protocol URI to open the file at the correct path.

#### Scenario: Open in VS Code
- **WHEN** the user clicks the "Open in VS Code" button in the module fullscreen view
- **THEN** the system SHALL construct a URI `vscode://file/<absolute-path>` where `<absolute-path>` points to the module's generated code file
- **AND** the system SHALL open the URI in the browser

#### Scenario: VS Code not available
- **WHEN** the user clicks "Open in VS Code" and VS Code is not installed
- **THEN** the browser SHALL show its standard "cannot open" error
- **AND** the system SHALL display a tooltip explaining that VS Code must be installed for this feature

### Requirement: Module file path resolution
The backend SHALL expose the file path where a module's generated code is stored. If the code has not been generated or saved to disk, the endpoint SHALL return a 404 with an appropriate message.

#### Scenario: Retrieve module file path
- **WHEN** the frontend requests the file path for a module that has generated code on disk
- **THEN** the backend SHALL return `{ filePath: "/abs/path/to/module.go" }`

#### Scenario: Module code not on disk
- **WHEN** the frontend requests the file path for a module whose code exists only in the database
- **THEN** the backend SHALL return a 404 with message `"Module code not saved to disk"`
- **AND** the frontend SHALL disable the "Open in VS Code" button with a tooltip explaining why

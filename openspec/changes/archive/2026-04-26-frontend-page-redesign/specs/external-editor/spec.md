## MODIFIED Requirements

### Requirement: Open module code in external editor
The system SHALL provide a button in the module fullscreen view that opens the module's implementation code in an external editor (VS Code). The button SHALL use the `vscode://file/` protocol URI to open the file at the correct path. When ModuleFullscreenView is used as a page-level view, the "Open in VS Code" button SHALL remain accessible in the view's header area.

#### Scenario: Open in VS Code from page-level view
- **WHEN** the user clicks the "Open in VS Code" button in ModuleFullscreenView rendered as a page
- **THEN** the system SHALL construct a URI `vscode://file/<absolute-path>` where `<absolute-path>` points to the module's generated code file
- **AND** the system SHALL open the URI in the browser
- **AND** the behavior SHALL be identical to when the component was used standalone

#### Scenario: Open in VS Code
- **WHEN** the user clicks the "Open in VS Code" button in the module fullscreen view
- **THEN** the system SHALL construct a URI `vscode://file/<absolute-path>` where `<absolute-path>` points to the module's generated code file
- **AND** the system SHALL open the URI in the browser

#### Scenario: VS Code not available
- **WHEN** the user clicks "Open in VS Code" and VS Code is not installed
- **THEN** the browser SHALL show its standard "cannot open" error
- **AND** the system SHALL display a tooltip explaining that VS Code must be installed for this feature

## ADDED Requirements

### Requirement: Connection dialog for cross-layer module linking
The system SHALL provide a connection dialog that appears when a user clicks an output handle (right-side dot) on a module node. The dialog SHALL list all valid target modules filtered by layer direction rules (only modules in lower-priority layers). The user SHALL select a target module to create the connection. The dialog SHALL show the target module's name, layer, and input schema summary.

#### Scenario: Open connection dialog from output handle
- **WHEN** the user clicks the output handle (right dot) on a Controller module
- **THEN** the system SHALL open a connection dialog listing all modules in the Usecase, Domain, and Infra layers
- **AND** each target module SHALL show its name and layer badge

#### Scenario: Create connection via dialog
- **WHEN** the user selects a target module in the connection dialog and confirms
- **THEN** the system SHALL create a connection from the source module to the selected target module
- **AND** the connection SHALL be validated for schema compatibility
- **AND** the dialog SHALL close

#### Scenario: No valid targets available
- **WHEN** the user clicks the output handle on an Infra (lowest priority) module
- **THEN** the dialog SHALL display a message "No valid target modules" since no lower layers exist
- **AND** the dialog SHALL show a disabled confirm button

#### Scenario: Cancel connection dialog
- **WHEN** the user clicks "Cancel" or presses Escape in the connection dialog
- **THEN** the dialog SHALL close without creating any connection

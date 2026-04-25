## ADDED Requirements

### Requirement: Post-connection schema validation
The system SHALL validate schema compatibility after a connection is created between two modules. The validation SHALL compare the source module's output schema fields against the target module's input schema fields. The validation result SHALL be stored on the edge as `_validationStatus` (`'valid'` or `'invalid'`) and `_validationErrors` (array of mismatch descriptions).

#### Scenario: Valid connection — matching schemas
- **WHEN** a connection is created where source output `{ userId: "string" }` connects to target input `{ userId: "string" }`
- **THEN** the system SHALL mark the connection as valid
- **AND** the edge SHALL render in its default style

#### Scenario: Invalid connection — type mismatch
- **WHEN** a connection is created where source output `{ count: "integer" }` connects to target input `{ count: "string" }`
- **THEN** the system SHALL mark the connection as invalid
- **AND** the edge SHALL render in red
- **AND** `_validationErrors` SHALL contain `["count: integer → string (type mismatch)"]`

#### Scenario: Invalid connection — missing field
- **WHEN** a connection is created where source output `{ name: "string" }` connects to target input `{ name: "string", age: "integer" }`
- **THEN** the system SHALL mark the connection as invalid
- **AND** `_validationErrors` SHALL contain `["age: missing in source output"]`

#### Scenario: Extra fields in source are allowed
- **WHEN** a connection is created where source output `{ name: "string", email: "string" }` connects to target input `{ name: "string" }`
- **THEN** the system SHALL mark the connection as valid (extra source fields are ignored)

### Requirement: Visual feedback for invalid connections
Invalid connections SHALL be rendered as red edges with a visible error indicator. A tooltip or panel SHALL display the validation errors when the user hovers over or clicks the red edge.

#### Scenario: Red edge for invalid connection
- **WHEN** a connection has `_validationStatus` equal to `'invalid'`
- **THEN** the edge SHALL be rendered with a red stroke color (`#EF4444`)
- **AND** a small warning icon SHALL appear at the midpoint of the edge

#### Scenario: View validation errors
- **WHEN** the user clicks on a red (invalid) edge
- **THEN** the system SHALL display a panel listing each validation error
- **AND** the panel SHALL include suggested solutions

### Requirement: Solution suggestions for schema mismatches
When a connection is invalid, the system SHALL offer solutions for each error. Solutions SHALL include: "Add adapter module" (inserts a transformation module between source and target), "Edit source output schema", "Edit target input schema".

#### Scenario: Display solution options
- **WHEN** the user clicks on an invalid connection
- **THEN** the solution panel SHALL display options:
  - "Add adapter module between [source] and [target]"
  - "Edit [source] output schema"
  - "Edit [target] input schema"

#### Scenario: Dismiss validation warning
- **WHEN** the user clicks "Dismiss" on the validation error panel
- **THEN** the panel SHALL close
- **AND** the edge SHALL remain red until the schemas are fixed or the connection is deleted

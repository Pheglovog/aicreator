## MODIFIED Requirements

### Requirement: Schema Compatibility Validation

When a connection is created, the system SHALL validate that the source output type is compatible with the target input type. Type matching SHALL follow these rules: identical types are always compatible (string to string, integer to integer, number to number, boolean to boolean, array to array, object to object). Additionally, integer output MAY be connected to a number input because integer is a subset of number. All other type mismatches SHALL NOT prevent the connection from being created. Instead, the connection SHALL be created and marked as invalid. The system SHALL also perform a field superset check: every field present in the target input schema MUST exist in the source output schema with a compatible type. The source output MAY contain extra fields not present in the target input. Invalid connections SHALL be rendered visually distinct (red edge) with a validation error panel showing the mismatches and suggested solutions.

#### Scenario: Identical type connection is accepted

- **WHEN** a connection is created where the source output field "userId" has type "string" and the target input field "userId" has type "string"
- **THEN** the system SHALL accept the connection, create it, and mark it as valid
- **AND** the edge SHALL render in its default style

#### Scenario: Integer to number connection is accepted

- **WHEN** a connection is created where the source output field "count" has type "integer" and the target input field "count" has type "number"
- **THEN** the system SHALL accept the connection, create it, and mark it as valid

#### Scenario: String to integer connection is marked invalid but created

- **WHEN** a connection is created where the source output field "name" has type "string" and the target input field "age" has type "integer"
- **THEN** the system SHALL create the connection
- **AND** the edge SHALL be rendered in red (`#EF4444`)
- **AND** the connection SHALL have `_validationStatus: 'invalid'` and `_validationErrors` listing the type mismatch

#### Scenario: Missing field in source is marked invalid

- **WHEN** a connection is created where the source output has fields `{ name: "string" }` and the target input has fields `{ name: "string", age: "integer" }`
- **THEN** the system SHALL create the connection
- **AND** the connection SHALL be marked as invalid with error "age: missing in source output"

#### Scenario: View validation errors and solutions

- **WHEN** the user clicks on a red (invalid) edge
- **THEN** the system SHALL display a panel listing each validation error
- **AND** the panel SHALL offer solutions: "Add adapter module", "Edit source schema", "Edit target schema"

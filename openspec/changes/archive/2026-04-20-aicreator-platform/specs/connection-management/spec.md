## ADDED Requirements

### Requirement: Connection CRUD Operations

The system SHALL provide endpoints to create, list, and delete connections. Each connection MUST reference a source module (sourceModuleId) and a target module (targetModuleId). Each connection SHALL specify a sourceOutputKey identifying which output field from the source module is connected and a targetInputKey identifying which input field on the target module receives the data. The list endpoint MUST support filtering by sourceModuleId or targetModuleId. Connections SHALL NOT have an update endpoint; to modify a connection, it MUST be deleted and recreated.

#### Scenario: Create a connection

WHEN a client sends a POST request to the connections endpoint with a valid sourceModuleId, targetModuleId, sourceOutputKey, and targetInputKey
THEN the system SHALL create a new connection with a unique identifier and return the created connection with a 201 status code.

#### Scenario: List all connections

WHEN a client sends a GET request to the connections endpoint
THEN the system SHALL return a list of all connections, each including id, sourceModuleId, targetModuleId, sourceOutputKey, and targetInputKey.

#### Scenario: List connections by source module

WHEN a client sends a GET request to the connections endpoint with a sourceModuleId filter
THEN the system SHALL return only connections where the sourceModuleId matches the provided filter value.

#### Scenario: List connections by target module

WHEN a client sends a GET request to the connections endpoint with a targetModuleId filter
THEN the system SHALL return only connections where the targetModuleId matches the provided filter value.

#### Scenario: Delete a connection

WHEN a client sends a DELETE request to the connections endpoint with a valid connection identifier
THEN the system SHALL remove the connection and return a 204 status code.

#### Scenario: Create connection with nonexistent module

WHEN a client attempts to create a connection referencing a sourceModuleId that does not exist
THEN the system SHALL reject the request with a 400 status code and an error message indicating the source module was not found.

### Requirement: Schema Compatibility Validation

When a connection is created, the system SHALL validate that the source output type is compatible with the target input type. Type matching SHALL follow these rules: identical types are always compatible (string to string, integer to integer, number to number, boolean to boolean, array to array, object to object). Additionally, integer output MAY be connected to a number input because integer is a subset of number. All other type mismatches SHALL be rejected. The system SHALL also perform a field superset check: every field present in the target input schema MUST exist in the source output schema with a compatible type. The source output MAY contain extra fields not present in the target input.

#### Scenario: Identical type connection is accepted

WHEN a connection is created where the source output field "userId" has type "string" and the target input field "userId" has type "string"
THEN the system SHALL accept the connection and create it successfully.

#### Scenario: Integer to number connection is accepted

WHEN a connection is created where the source output field "count" has type "integer" and the target input field "count" has type "number"
THEN the system SHALL accept the connection because integer is a compatible subtype of number.

#### Scenario: String to integer connection is rejected

WHEN a connection is created where the source output field "name" has type "string" and the target input field "age" has type "integer"
THEN the system SHALL reject the connection with a 400 status code and an error message indicating type incompatibility between string and integer.

#### Scenario: Number to integer connection is rejected

WHEN a connection is created where the source output field "value" has type "number" and the target input field "index" has type "integer"
THEN the system SHALL reject the connection because number is not guaranteed to be an integer and may lose precision.

#### Scenario: Field superset check passes

WHEN a connection is created where the source output has fields "name" (string) and "age" (integer), and the target input requires only field "name" (string)
THEN the system SHALL accept the connection because the source output is a superset of the target input requirements.

#### Scenario: Field superset check fails on missing field

WHEN a connection is created where the source output has only field "name" (string), but the target input requires fields "name" (string) and "email" (string)
THEN the system SHALL reject the connection with a 400 status code indicating that the required target input field "email" is missing from the source output.

#### Scenario: Nested object type compatibility

WHEN a connection is created where the source output field "config" is an object type and the target input field "config" is an object type
THEN the system SHALL recursively validate that all properties of the target object are present and compatible in the source object.

### Requirement: Cycle Detection

When a connection is created, the system SHALL detect whether the new connection would create a circular dependency in the module graph. A cycle exists when following the chain of connections from the target module back to the source module through any path. If a cycle would be created, the connection SHALL be rejected. The cycle detection algorithm MUST consider all existing connections in the project when evaluating a new connection.

#### Scenario: Simple cycle is rejected

WHEN module A connects to module B and module B connects to module C, and a new connection from module C to module A is attempted
THEN the system SHALL reject the connection with a 400 status code and an error message indicating the connection would create a circular dependency.

#### Scenario: Direct self-loop is rejected

WHEN a connection is created where sourceModuleId and targetModuleId are the same module
THEN the system SHALL reject the connection with a 400 status code indicating that self-referential connections are not allowed.

#### Scenario: Non-cyclic connection is accepted

WHEN module A connects to module B and a new connection from module A to module C is attempted
THEN the system SHALL accept the connection because no cycle is formed.

#### Scenario: Two-node cycle is rejected

WHEN module A connects to module B and a new connection from module B to module A is attempted
THEN the system SHALL reject the connection because it would create a cycle between module A and module B.

#### Scenario: Long cycle is rejected

WHEN a chain of connections exists from module A to B to C to D, and a new connection from module D back to module A is attempted
THEN the system SHALL reject the connection because following the path A -> B -> C -> D -> A forms a circular dependency.

#### Scenario: Cycle detection is scoped to project

WHEN module A in project 1 connects to module B in project 1, and module X in project 2 connects to module Y in project 2, and a connection from module B to module A in project 1 is attempted
THEN the system SHALL evaluate cycle detection only within project 1 and SHALL reject the connection because it forms a cycle within that project, regardless of connections in project 2.

### Requirement: Incompatible Type Rejection

The system SHALL reject any connection where the source output type is fundamentally incompatible with the target input type. Incompatible type pairs include but are not limited to: string to integer, string to number, integer to string, number to string, boolean to string, string to boolean, array to object, object to array, and any primitive type to array or object. The rejection response MUST include the specific field name, the source type, and the target type in the error message.

#### Scenario: Boolean to string rejected with details

WHEN a connection is created where source output field "active" has type "boolean" and target input field "active" has type "string"
THEN the system SHALL reject the connection with a 400 status code and an error message containing the field name "active", source type "boolean", and target type "string".

#### Scenario: Array to object rejected

WHEN a connection is created where source output field "items" has type "array" and target input field "items" has type "object"
THEN the system SHALL reject the connection with a 400 status code indicating type incompatibility between array and object.

#### Scenario: Multiple incompatible fields reported

WHEN a connection is created with multiple type mismatches across different fields
THEN the system SHALL reject the connection and report all incompatible fields in the error response, not just the first one encountered.

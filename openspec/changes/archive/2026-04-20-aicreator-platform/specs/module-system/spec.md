## ADDED Requirements

### Requirement: Module CRUD Operations

The system SHALL provide endpoints to create, list, get, update, and delete modules. Each module MUST belong to a project identified by a projectId. Each module SHALL have a name, a description, and a language field that MUST be one of: go, typescript, python. The list endpoint MUST support filtering by projectId and return modules ordered by creation date. The get endpoint SHALL return the full module details. The update endpoint MUST accept partial updates. The delete endpoint SHALL remove the module and all associated data.

#### Scenario: Create a module

WHEN a client sends a POST request to the modules endpoint with a valid projectId, name, description, and language set to "go"
THEN the system SHALL create a new module with a unique identifier, set the test status to "untested", initialize the codeVersion to 0, and return the created module with a 201 status code.

#### Scenario: Create a module with invalid language

WHEN a client sends a POST request to create a module with language set to "rust"
THEN the system SHALL reject the request with a 400 status code and an error message indicating the language must be one of go, typescript, or python.

#### Scenario: List modules by project

WHEN a client sends a GET request to the modules endpoint with a projectId filter
THEN the system SHALL return a paginated list of all modules belonging to that project, each including id, projectId, name, description, language, test status, and timestamps.

#### Scenario: Get a single module

WHEN a client sends a GET request to the modules endpoint with a valid module identifier
THEN the system SHALL return the full module details including all fields.

#### Scenario: Update a module

WHEN a client sends a PATCH request to the modules endpoint with a valid module identifier and updated name and description
THEN the system SHALL persist the changes, update the modification timestamp, and return the updated module.

#### Scenario: Delete a module

WHEN a client sends a DELETE request to the modules endpoint with a valid module identifier
THEN the system SHALL remove the module and all associated implementation code, generation contexts, tests, and metrics, and return a 204 status code.

### Requirement: Module Schema Definition

Each module SHALL have an inputSchema and an outputSchema, both of which MUST be valid JSON Schema objects. The inputSchema defines the expected shape of data consumed by the module. The outputSchema defines the shape of data produced by the module. Both schemas MUST be stored as structured JSON objects, not strings. Schemas SHALL be optional at creation time and updatable independently of other module fields.

#### Scenario: Create module with schemas

WHEN a client creates a module with inputSchema defining a string "username" field and outputSchema defining an integer "userId" field
THEN the system SHALL store both schemas as JSON Schema objects and return them in the module representation.

#### Scenario: Create module without schemas

WHEN a client creates a module without specifying inputSchema or outputSchema
THEN the system SHALL store the module with both schemas set to null, and the module SHALL be valid.

#### Scenario: Update module schema independently

WHEN a client sends a PATCH request updating only the outputSchema of a module
THEN the system SHALL update only the outputSchema, leave the inputSchema and all other fields unchanged, and return the updated module.

#### Scenario: Reject invalid JSON Schema

WHEN a client submits an inputSchema that is not a valid JSON Schema object
THEN the system SHALL reject the request with a 400 status code and an error message describing the schema validation failure.

### Requirement: Implementation Code Storage and Versioning

Each module SHALL store implementation code. The implementation code version SHALL be tracked by a codeVersion integer that auto-increments each time the code is updated. The initial codeVersion MUST be 0, indicating no code has been generated yet. Each code update MUST increment the codeVersion by exactly 1. The codeVersion SHALL be read-only and managed exclusively by the system.

#### Scenario: Initial module has no code

WHEN a module is first created
THEN the module SHALL have a codeVersion of 0 and empty implementation code.

#### Scenario: Code update increments version

WHEN implementation code is saved for a module that currently has codeVersion 2
THEN the system SHALL persist the new code and set the codeVersion to 3.

#### Scenario: Multiple code updates

WHEN implementation code is saved 5 consecutive times for the same module
THEN the codeVersion SHALL be 5, incrementing from the initial value of 0.

### Requirement: Generation Context Tracking

Each module SHALL store a generation context each time AI generation is performed. The generation context MUST include: prompt (the user-supplied prompt text), aiModel (the identifier of the AI model used), referencedModuleIds (a list of module identifiers consulted during generation), designDecisions (markdown text capturing AI-generated design rationale), constitutionVersion (the version of the project Constitution at generation time), and timestamp (the UTC time of generation). Multiple generation contexts MAY exist for a single module, forming a history.

#### Scenario: Generation context is recorded

WHEN AI code generation is performed for a module using prompt "Parse CSV files", aiModel "gemini-2.0-flash", referencedModuleIds ["mod-1", "mod-2"], constitutionVersion 3
THEN the system SHALL create a generation context containing all provided fields plus a UTC timestamp, and associate it with the module.

#### Scenario: Generation context history

WHEN AI code generation is performed 3 times for the same module
THEN the module SHALL have 3 generation contexts stored in chronological order, each with its own timestamp.

#### Scenario: Generation context captures constitution version

WHEN AI code generation is performed while the project Constitution is at version 7
THEN the generation context SHALL record constitutionVersion as 7, preserving a snapshot of which Constitution version was active during generation.

### Requirement: Canvas Position

Each module SHALL have positionX and positionY fields representing its coordinates on the visual canvas. Both fields MUST be numeric (integer or float). Positions SHALL default to (0, 0) if not specified at creation. Positions SHALL be updatable independently of other module fields.

#### Scenario: Default canvas position

WHEN a module is created without specifying positionX or positionY
THEN the system SHALL set positionX to 0 and positionY to 0.

#### Scenario: Custom canvas position at creation

WHEN a module is created with positionX 150 and positionY 300
THEN the system SHALL store those coordinates and return them in the module representation.

#### Scenario: Update canvas position

WHEN a client sends a PATCH request updating positionX to 400 and positionY to 250
THEN the system SHALL update the stored coordinates and return the module with the new position values.

### Requirement: Test Status Tracking

Each module SHALL have a testStatus field that MUST be one of: untested, passing, failing, error. The initial testStatus SHALL be "untested". The testStatus SHALL be updated automatically when tests are executed or when code is regenerated. A module with no implementation code SHALL have testStatus "untested".

#### Scenario: Initial test status

WHEN a module is first created
THEN the testStatus SHALL be "untested".

#### Scenario: Test status updated to passing

WHEN tests are executed for a module and all tests pass
THEN the system SHALL update the module testStatus to "passing".

#### Scenario: Test status updated to failing

WHEN tests are executed for a module and one or more tests fail
THEN the system SHALL update the module testStatus to "failing".

#### Scenario: Test status updated to error

WHEN tests are executed for a module and an unexpected error occurs during test execution
THEN the system SHALL update the module testStatus to "error".

#### Scenario: Code regeneration resets test status

WHEN implementation code is regenerated for a module that previously had testStatus "passing"
THEN the system SHALL reset the testStatus to "untested".

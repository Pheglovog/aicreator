## MODIFIED Requirements

### Requirement: Module CRUD Operations

The system SHALL provide endpoints to create, list, get, update, and delete modules. Each module MUST belong to a project identified by a projectId. Each module SHALL have a name, a description, a language field that MUST be one of: go, typescript, python, and a layer field that MUST be one of: controller, usecase, domain, infra. The layer field defaults to "domain" if not specified at creation. The list endpoint MUST support filtering by projectId and by layer, and return modules ordered by creation date. The get endpoint SHALL return the full module details. The update endpoint MUST accept partial updates including the layer field. The delete endpoint SHALL remove the module and all associated data.

#### Scenario: Create a module with layer specified

- **WHEN** a client sends a POST request to the modules endpoint with a valid projectId, name, description, language "go", and layer "usecase"
- **THEN** the system SHALL create a new module with layer set to "usecase", a unique identifier, test status "untested", codeVersion 0, and return 201 status

#### Scenario: Create a module without layer specified

- **WHEN** a client sends a POST request to create a module without specifying a layer
- **THEN** the system SHALL default the layer to "domain"

#### Scenario: Create a module with invalid layer

- **WHEN** a client sends a POST request to create a module with layer set to "service"
- **THEN** the system SHALL reject the request with a 400 status code and an error message indicating the layer must be one of controller, usecase, domain, or infra

#### Scenario: List modules filtered by layer

- **WHEN** a client sends a GET request to the modules endpoint with projectId and layer="controller" filters
- **THEN** the system SHALL return only modules belonging to the controller layer of that project

#### Scenario: Update module layer

- **WHEN** a client sends a PATCH request updating the layer of a module from "domain" to "usecase"
- **THEN** the system SHALL validate existing connections for dependency direction compliance
- **AND** if all connections are valid, the system SHALL update the layer and return the updated module
- **AND** if any connection violates the new layer's dependency rules, the system SHALL reject the update with a 409 status code

#### Scenario: List modules by project

- **WHEN** a client sends a GET request to the modules endpoint with a projectId filter
- **THEN** the system SHALL return a paginated list of all modules belonging to that project, each including id, projectId, name, description, language, layer, test status, and timestamps

#### Scenario: Get a single module

- **WHEN** a client sends a GET request to the modules endpoint with a valid module identifier
- **THEN** the system SHALL return the full module details including the layer field

#### Scenario: Delete a module

- **WHEN** a client sends a DELETE request to the modules endpoint with a valid module identifier
- **THEN** the system SHALL remove the module and all associated implementation code, generation contexts, tests, and metrics, and return a 204 status code

### Requirement: Module Schema Definition

Each module SHALL have an inputSchema and an outputSchema, both of which MUST be valid JSON Schema objects. The inputSchema defines the expected shape of data consumed by the module. The outputSchema defines the shape of data produced by the module. Both schemas MUST be stored as structured JSON objects, not strings. Schemas SHALL be optional at creation time and updatable independently of other module fields. When schemas are updated, the system SHALL validate that the updated schemas comply with the module's layer constraints if any layer constraints define schema rules.

#### Scenario: Create module with schemas

- **WHEN** a client creates a module with inputSchema defining a string "username" field and outputSchema defining an integer "userId" field
- **THEN** the system SHALL store both schemas as JSON Schema objects and return them in the module representation

#### Scenario: Create module without schemas

- **WHEN** a client creates a module without specifying inputSchema or outputSchema
- **THEN** the system SHALL store the module with both schemas set to null, and the module SHALL be valid

#### Scenario: Update module schema independently

- **WHEN** a client sends a PATCH request updating only the outputSchema of a module
- **THEN** the system SHALL update only the outputSchema, leave the inputSchema and all other fields unchanged, and return the updated module

#### Scenario: Reject invalid JSON Schema

- **WHEN** a client submits an inputSchema that is not a valid JSON Schema object
- **THEN** the system SHALL reject the request with a 400 status code and an error message describing the schema validation failure

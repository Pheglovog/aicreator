## ADDED Requirements

### Requirement: Project CRUD Operations

The system SHALL provide endpoints to create, list, get, update, and delete projects. Each project MUST have a unique identifier, a name, a description, and creation/update timestamps. The list endpoint MUST support pagination and return projects ordered by creation date. The update endpoint MUST accept partial updates and only modify supplied fields. The delete endpoint MUST perform a hard delete of the project record.

#### Scenario: Create a new project

WHEN a client sends a POST request to the projects endpoint with a valid project name and description
THEN the system SHALL create a new project with a unique identifier, store it, and return the created project with a 201 status code.

#### Scenario: List all projects

WHEN a client sends a GET request to the projects endpoint
THEN the system SHALL return a paginated list of all projects ordered by creation date, each including id, name, description, and timestamps.

#### Scenario: Get a single project

WHEN a client sends a GET request to the projects endpoint with a valid project identifier
THEN the system SHALL return the full project details including id, name, description, and timestamps.

#### Scenario: Update a project

WHEN a client sends a PATCH request to the projects endpoint with a valid project identifier and a partial update payload
THEN the system SHALL update only the supplied fields, persist the changes, update the modification timestamp, and return the updated project.

#### Scenario: Delete a project

WHEN a client sends a DELETE request to the projects endpoint with a valid project identifier
THEN the system SHALL remove the project and all associated data, and return a 204 status code.

#### Scenario: Get a nonexistent project

WHEN a client sends a GET request to the projects endpoint with an identifier that does not exist
THEN the system SHALL return a 404 status code with an error message indicating the project was not found.

### Requirement: Constitution Document Management

Each project MUST have exactly one Constitution document. The Constitution SHALL contain four fields: goals (markdown), constraints (markdown), technicalRequirements (markdown), and architectureDecisions (markdown). The Constitution SHALL be created automatically when a project is created, initialized with empty markdown strings. The Constitution MUST be retrievable and updatable through dedicated endpoints scoped to the project.

#### Scenario: Constitution auto-created with project

WHEN a new project is created
THEN the system SHALL automatically create a Constitution document for that project with all four fields (goals, constraints, technicalRequirements, architectureDecisions) initialized as empty markdown strings.

#### Scenario: Retrieve constitution

WHEN a client sends a GET request to the constitution endpoint for a valid project
THEN the system SHALL return the full Constitution document including goals, constraints, technicalRequirements, architectureDecisions, and the current version number.

#### Scenario: Update constitution

WHEN a client sends a PATCH request to the constitution endpoint with updated content for one or more fields
THEN the system SHALL persist the changes to the specified fields, auto-increment the Constitution version, and return the updated Constitution with the new version number.

### Requirement: Constitution Versioning

The Constitution document SHALL maintain a version counter that auto-increments on every update. The initial version number MUST be 1. Each subsequent update to any Constitution field SHALL increment the version by exactly 1. The version number MUST be a positive integer and SHALL be included in every Constitution response.

#### Scenario: Initial constitution version

WHEN a project is created and its Constitution is retrieved
THEN the Constitution version SHALL be 1.

#### Scenario: Version increments on update

WHEN a Constitution with version 3 is updated by changing the goals field
THEN the returned Constitution SHALL have version 4, and all subsequent retrievals SHALL return version 4 until the next update.

#### Scenario: Version increments on partial update

WHEN a Constitution is updated with a change to only the constraints field
THEN the version SHALL increment by 1 regardless of how many or how few fields are changed in the update.

### Requirement: Cascade Delete on Project Removal

When a project is deleted, the system SHALL cascade the deletion to all associated entities. This MUST include all modules belonging to the project, all connections referencing those modules, all tests associated with those modules, and all metrics recorded for those modules. The deletion SHALL be atomic: either all associated entities are removed or none are.

#### Scenario: Cascade delete removes modules

WHEN a project with 5 existing modules is deleted
THEN the system SHALL delete all 5 modules associated with that project.

#### Scenario: Cascade delete removes connections

WHEN a project is deleted and its modules have 12 connections among them
THEN the system SHALL delete all 12 connections that reference any module belonging to the deleted project.

#### Scenario: Cascade delete removes tests and metrics

WHEN a project is deleted and its modules have associated tests and metrics
THEN the system SHALL delete all tests and all metrics belonging to every module in the deleted project.

#### Scenario: Cascade delete is atomic

WHEN a project deletion is attempted and a failure occurs during cascading removal of associated entities
THEN the system SHALL roll back the entire operation so that the project and all its associated entities remain intact.

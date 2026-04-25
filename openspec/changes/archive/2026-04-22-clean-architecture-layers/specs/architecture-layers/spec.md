## ADDED Requirements

### Requirement: Four-layer architecture model

The system SHALL support exactly four architectural layers: Controller (入站适配器), Usecase (应用业务规则), Domain (核心业务实体), and Infra (出站适配器). Each layer SHALL have a fixed priority order: Controller (1) > Usecase (2) > Domain (3) > Infra (4). The system SHALL store layer definitions as an enum: controller, usecase, domain, infra.

#### Scenario: List all available layers

- **WHEN** the client requests the list of architecture layers
- **THEN** the system SHALL return four layers in priority order: Controller, Usecase, Domain, Infra
- **AND** each layer SHALL include its name, priority number, and description

### Requirement: Layer constraint management

Each layer SHALL support defining a set of requirements (constraints) that all modules belonging to that layer MUST follow. Layer constraints SHALL be stored as structured text. Each project SHALL maintain its own set of layer constraints.

#### Scenario: Define layer constraints for a layer

- **WHEN** the user sets constraints for the "usecase" layer in project "P1"
- **THEN** the system SHALL store the constraints text for the usecase layer
- **AND** all modules in the usecase layer of project "P1" SHALL reference these constraints

#### Scenario: Update layer constraints

- **WHEN** the user modifies the constraints for the "domain" layer
- **THEN** the system SHALL update the stored constraints
- **AND** the version SHALL increment to track the change

#### Scenario: Retrieve layer constraints

- **WHEN** the user requests constraints for a specific layer in a project
- **THEN** the system SHALL return the current constraints text and version

### Requirement: Layer dependency direction enforcement

The system SHALL enforce that modules can only depend on modules in lower-priority layers (higher priority number). Specifically: Controller can call Usecase/Domain/Infra; Usecase can call Domain/Infra; Domain can call Infra only; Infra cannot call any other layer.

#### Scenario: Allow connection from upper to lower layer

- **WHEN** the user creates a connection from a Controller module to a Usecase module
- **THEN** the system SHALL allow the connection
- **AND** the connection SHALL be persisted

#### Scenario: Reject connection from lower to upper layer

- **WHEN** the user attempts to create a connection from an Infra module to a Controller module
- **THEN** the system SHALL reject the connection
- **AND** the system SHALL return an error indicating dependency direction violation
- **AND** the error message SHALL specify the source and target layer names

#### Scenario: Reject connection between same layer

- **WHEN** the user attempts to create a connection from one Usecase module to another Usecase module
- **THEN** the system SHALL reject the connection
- **AND** the system SHALL return an error indicating same-layer connections are not allowed

### Requirement: Layer constraint CRUD API

The system SHALL provide REST API endpoints for managing layer constraints per project: GET /api/v1/projects/:id/layers/:layer/constraints and PUT /api/v1/projects/:id/layers/:layer/constraints.

#### Scenario: GET layer constraints via API

- **WHEN** the client sends GET /api/v1/projects/proj-1/layers/usecase/constraints
- **THEN** the system SHALL return status 200 with the constraints text and version

#### Scenario: PUT layer constraints via API

- **WHEN** the client sends PUT /api/v1/projects/proj-1/layers/domain/constraints with body {"requirements": "所有实体必须定义ID字段"}
- **THEN** the system SHALL store the updated constraints
- **AND** the system SHALL return status 200 with the updated constraints and incremented version

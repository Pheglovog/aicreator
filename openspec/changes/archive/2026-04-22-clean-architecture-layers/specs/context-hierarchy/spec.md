## ADDED Requirements

### Requirement: Three-level context hierarchy

The system SHALL support three levels of context: Project-level, Layer-level, and Module-level. Context at each level SHALL be composed independently. Module-level context SHALL be the intersection of project-level requirements, layer-level constraints, and module-specific functionality context.

#### Scenario: Compose module context

- **WHEN** the system assembles context for a module in the "usecase" layer of project "P1"
- **THEN** the context SHALL include project-level requirements (Constitution)
- **AND** the context SHALL include usecase layer-level constraints
- **AND** the context SHALL include the module's own functionality description and schema
- **AND** the context SHALL NOT include information about other modules in the same layer
- **AND** the context SHALL NOT include the total count of modules in any layer

#### Scenario: Project-level context composition

- **WHEN** the system assembles project-level context
- **THEN** the context SHALL include cross-cutting concerns: logging configuration, tracing setup, monitoring configuration
- **AND** the context SHALL include project Constitution (goals, constraints, technical requirements)
- **AND** the context SHALL NOT include any layer-specific or module-specific details

### Requirement: Module context isolation

A module's context SHALL be strictly bounded: it SHALL know project requirements + its own layer's constraints + its own functionality. It SHALL NOT know about other layers' constraints, other modules' existence, or the overall project architecture layout.

#### Scenario: Module does not see other modules

- **WHEN** module "OrderHandler" in the usecase layer has its context assembled
- **THEN** the context SHALL NOT contain any reference to module "UserController" in the controller layer
- **AND** the context SHALL NOT contain any reference to module "PaymentProcessor" in the same usecase layer

#### Scenario: Module does not see other layer constraints

- **WHEN** a module in the domain layer has its context assembled
- **THEN** the context SHALL NOT contain the constraints of the controller layer
- **AND** the context SHALL NOT contain the constraints of the infra layer

### Requirement: Project-level context management

Project-level context SHALL cover cross-cutting infrastructure concerns: logging, tracing, monitoring, and global conventions. The project Constitution SHALL serve as the primary project-level context document.

#### Scenario: Project-level context includes infrastructure config

- **WHEN** the system composes project-level context for project "P1"
- **THEN** the context SHALL include logging configuration (format, level, output)
- **AND** the context SHALL include tracing configuration (service name, sampling)
- **AND** the context SHALL include monitoring configuration (metrics endpoint, health checks)

### Requirement: Layer-level context management

Layer-level context SHALL allow defining constraints and conventions for all modules within a layer. Layer-level context can also control module visibility (hide/merge modules) within the layer.

#### Scenario: Layer constraints applied to all modules

- **WHEN** the usecase layer defines constraints "所有usecase必须返回Result<T>类型"
- **THEN** every module in the usecase layer SHALL have this constraint included in its context
- **AND** AI code generation for these modules SHALL receive this constraint

#### Scenario: Layer module fusion

- **WHEN** the user configures layer-level context to merge modules "AuthCheck" and "RateLimit" in the controller layer
- **THEN** the system SHALL treat them as a single logical unit for context purposes
- **AND** their combined context SHALL be available when generating either module's code

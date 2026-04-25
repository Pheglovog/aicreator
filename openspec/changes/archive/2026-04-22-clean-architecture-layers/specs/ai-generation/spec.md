## MODIFIED Requirements

### Requirement: Four-Layer Prompt Assembly

When performing any AI generation, the system SHALL assemble the prompt using exactly four layers in the following order: (1) System layer containing base instructions and AI role definition, (2) Constitution layer containing the project's current Constitution, (3) Module context layer assembled using the three-level context hierarchy (project-level + layer-level + module-level), and (4) User prompt layer containing the user-supplied prompt text. The module context layer SHALL include the module's layer constraints but SHALL NOT include information about other modules in the same layer or other layers' constraints. Each layer SHALL be clearly delineated in the assembled prompt. No layer SHALL be omitted.

#### Scenario: All four layers are included in generation with layer constraints

- **WHEN** code generation is performed for a module in the "usecase" layer of project "P1"
- **THEN** the assembled prompt SHALL contain: the system instructions, the Constitution content, the module context including usecase layer constraints and module-specific schema/functional context, and the user prompt
- **AND** the module context SHALL NOT contain constraints from other layers

#### Scenario: Layer constraints included in module context

- **WHEN** the "domain" layer has constraints "所有实体必须定义ID字段，使用值对象模式"
- **AND** code generation is performed for a module in the domain layer
- **THEN** the module context layer SHALL include these domain layer constraints verbatim

#### Scenario: Module context does not leak other modules

- **WHEN** the usecase layer contains 5 modules and code generation is performed for module "OrderService"
- **THEN** the module context SHALL NOT reference the other 4 modules in the usecase layer
- **AND** the module context SHALL NOT indicate how many modules are in the usecase layer

#### Scenario: Constitution layer uses current version

- **WHEN** code generation is performed for a module in a project where the Constitution has been updated 10 times
- **THEN** the Constitution layer SHALL contain the full content of the Constitution at version 10, including all goals, constraints, technical requirements, and architecture decisions

#### Scenario: Generation with no referenced modules

- **WHEN** code generation is performed with an empty referenceModuleIds list
- **THEN** the module context layer SHALL contain only the target module's details and its layer constraints, with no referenced module information
- **AND** the system prompt, Constitution, and user prompt layers SHALL still be present

### Requirement: Generation Context Persistence

Upon successful completion of any AI generation, the system SHALL save a generation context record on the module. The generation context MUST include all fields defined in the generation context requirement: prompt, aiModel, referencedModuleIds, designDecisions, constitutionVersion, layerName, layerConstraintsVersion, and timestamp. The saved generation context SHALL be appended to the module's existing generation history, preserving all previous generation contexts.

#### Scenario: Generation context saved with layer info

- **WHEN** code generation completes for module "mod-1" which is in the "usecase" layer with constraints version 2
- **THEN** the generation context SHALL include layerName "usecase" and layerConstraintsVersion 2

#### Scenario: Generation context history preserved

- **WHEN** code generation completes for a module that already has 4 generation contexts
- **THEN** the system SHALL append the new generation context, resulting in 5 total generation contexts on the module, with the original 4 unchanged

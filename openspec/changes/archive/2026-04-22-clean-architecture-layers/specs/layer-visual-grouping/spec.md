## ADDED Requirements

### Requirement: Horizontal swimlane layout

The visual editor SHALL organize the canvas into four horizontal swimlanes, one per architecture layer. The swimlanes SHALL be ordered top-to-bottom: Controller (top), Usecase, Domain, Infra (bottom). Each swimlane SHALL display the layer name as a label on the left edge.

#### Scenario: Display swimlanes for a project

- **WHEN** the user opens the visual editor for a project with modules
- **THEN** the canvas SHALL display four horizontal swimlanes
- **AND** the top swimlane SHALL be labeled "Controller"
- **AND** the second swimlane SHALL be labeled "Usecase"
- **AND** the third swimlane SHALL be labeled "Domain"
- **AND** the bottom swimlane SHALL be labeled "Infra"
- **AND** each swimlane SHALL have a distinct subtle background shade

#### Scenario: Modules placed in correct swimlanes

- **WHEN** a module belongs to the "usecase" layer
- **THEN** the module node SHALL be rendered within the Usecase swimlane area
- **AND** the node position SHALL be constrained to the swimlane's vertical bounds

### Requirement: Swimlane collapse and expand

The user SHALL be able to collapse and expand individual swimlanes. When collapsed, a swimlane SHALL hide all module nodes within it and display only the layer name and module count. When expanded, all nodes SHALL be visible.

#### Scenario: Collapse a swimlane

- **WHEN** the user clicks the collapse toggle on the Domain swimlane
- **THEN** all module nodes in the Domain layer SHALL be hidden
- **AND** the swimlane SHALL display "Domain (3 modules)" where 3 is the count
- **AND** connections to/from hidden nodes SHALL be visually truncated at the swimlane boundary

#### Scenario: Expand a collapsed swimlane

- **WHEN** the user clicks the expand toggle on the collapsed Controller swimlane
- **THEN** all Controller module nodes SHALL become visible again
- **AND** connections to/from these nodes SHALL be fully rendered

### Requirement: Layer color coding with orange theme

Each swimlane SHALL use a distinct shade based on the orange (#C5890F) accent color to differentiate layers. The background SHALL be dark (black/near-black). Layer labels SHALL use the orange accent color.

#### Scenario: Swimlane color scheme

- **WHEN** the visual editor renders swimlanes
- **THEN** the Controller swimlane SHALL use a warm orange-tinted background (#C5890F at 5% opacity)
- **AND** each subsequent layer SHALL use a slightly different opacity or shade
- **AND** layer labels SHALL use the orange accent color (#C5890F)
- **AND** the overall canvas background SHALL be near-black (#0A0A0A)

### Requirement: Drag module between swimlanes

The user SHALL be able to drag a module node from one swimlane to another to change its layer assignment. When dropped in a new swimlane, the system SHALL update the module's layer field and validate that existing connections still comply with dependency direction rules.

#### Scenario: Move module to a different layer

- **WHEN** the user drags module "UserService" from the Usecase swimlane to the Domain swimlane
- **THEN** the system SHALL update the module's layer to "domain"
- **AND** the system SHALL validate all existing connections for dependency direction compliance
- **AND** the module node SHALL be repositioned within the Domain swimlane

#### Scenario: Move module causes dependency violation

- **WHEN** the user drags a Controller module that has incoming connections to the Infra swimlane
- **THEN** the system SHALL detect dependency direction violations in existing connections
- **AND** the system SHALL display a warning listing the violating connections
- **AND** the user SHALL be prompted to remove violating connections or cancel the move

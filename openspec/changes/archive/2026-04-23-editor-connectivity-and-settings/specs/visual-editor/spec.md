## MODIFIED Requirements

### Requirement: ModuleNode Rendering

Each ModuleNode component SHALL display the module's name, description, a language badge indicating the module's programming language, and a layer indicator. The node SHALL always render at least one generic input handle on the left side and one generic output handle on the right side, regardless of whether the module has schema fields defined. When schemas are populated, additional schema-specific handles SHALL be rendered below/above the generic handles. The generic handles SHALL use IDs `__input` (target) and `__output` (source). Clicking an output handle SHALL open the cross-layer connection dialog.

#### Scenario: Render module node with generic handles only (empty schemas)
- **WHEN** a ModuleNode is rendered for a module with empty inputSchema and outputSchema
- **THEN** the node SHALL display a single input dot on the left and a single output dot on the right
- **AND** the dots SHALL be colored with the layer's accent color

#### Scenario: Render module node with schema handles and generic handles
- **WHEN** a ModuleNode is rendered for a module with inputSchema `{ userId: "string" }` and empty outputSchema
- **THEN** the node SHALL display a schema-specific input handle for "userId" on the left
- **AND** the node SHALL display a generic output handle on the right

#### Scenario: Click output handle opens connection dialog
- **WHEN** the user clicks the generic output handle on a module node
- **THEN** the system SHALL open the cross-layer connection dialog with this module as the source

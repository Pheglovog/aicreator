## ADDED Requirements

### Requirement: ReactFlow Canvas with ModuleNode Components

The visual editor SHALL render a ReactFlow-based canvas that displays project modules as nodes. Each module SHALL be rendered using a custom `ModuleNode` React component. The canvas SHALL support panning, zooming, and multi-selection of nodes.

#### Scenario: Render canvas with modules

WHEN the user opens the visual editor for a project containing modules
THEN the editor SHALL render a ReactFlow canvas
AND each module SHALL be displayed as a ModuleNode component on the canvas
AND the canvas SHALL support pan and zoom interactions

#### Scenario: Empty project canvas

WHEN the user opens the visual editor for a project with no modules
THEN the editor SHALL render an empty canvas
AND the editor SHALL display a prompt indicating the project has no modules

### Requirement: ModuleNode Rendering

Each ModuleNode component SHALL display the module's name, description, and a language badge indicating the module's programming language (Go, TypeScript, or Python). The node SHALL render input handles on the left side and output handles on the right side.

#### Scenario: Render a module node with full details

WHEN the canvas renders a ModuleNode for module "Data Transformer" with description "Transforms input data", language "typescript"
THEN the node SHALL display the module name "Data Transformer"
AND the node SHALL display the description "Transforms input data"
AND the node SHALL display a language badge labeled "TypeScript"
AND the node SHALL render input handles on the left edge
AND the node SHALL render output handles on the right edge

#### Scenario: Render language badge for each supported language

WHEN a ModuleNode is rendered for a module with language "go"
THEN the language badge SHALL display "Go"
WHEN a ModuleNode is rendered for a module with language "typescript"
THEN the language badge SHALL display "TypeScript"
WHEN a ModuleNode is rendered for a module with language "python"
THEN the language badge SHALL display "Python"

### Requirement: Dynamic Handle Generation from Schema

Input and output handles SHALL be dynamically generated from the module's `inputSchema` and `outputSchema` properties. Each property defined in the schema SHALL produce a corresponding handle on the node. Handles SHALL be labeled with the property name.

#### Scenario: Generate handles from inputSchema with three properties

WHEN a module has inputSchema with properties "userId" (string), "action" (string), and "payload" (object)
THEN the ModuleNode SHALL render three input handles on the left side
AND each handle SHALL be labeled with its property name: "userId", "action", "payload"

#### Scenario: Generate handles from outputSchema with two properties

WHEN a module has outputSchema with properties "result" (object) and "status" (string)
THEN the ModuleNode SHALL render two output handles on the right side
AND each handle SHALL be labeled "result" and "status"

#### Scenario: Module with empty schema renders no handles

WHEN a module has an inputSchema with zero properties
THEN the ModuleNode SHALL render no input handles on the left side

### Requirement: Connection Creation via Drag

The visual editor SHALL allow users to create connections between modules by dragging from an output handle to an input handle. When a valid connection is completed, the editor SHALL record the connection in the project's module graph.

#### Scenario: Create a connection between two modules

WHEN the user drags from the output handle "result" of module A to the input handle "data" of module B
THEN the editor SHALL create a connection from module A's "result" output to module B's "data" input
AND the connection SHALL be visually rendered as an edge on the canvas
AND the connection SHALL be persisted in the project data

#### Scenario: Cancel connection by releasing in empty space

WHEN the user starts dragging from an output handle but releases the mouse over empty canvas space
THEN the editor SHALL NOT create any connection
AND the drag indicator SHALL disappear

### Requirement: Schema Compatibility Check on Connection

The visual editor SHALL perform a schema compatibility check when the user attempts to connect an output handle to an input handle. The check MUST compare the data type of the output property with the data type of the input property. Connections between incompatible types SHALL be rejected with a visual error indication.

#### Scenario: Allow connection between compatible types

WHEN the user drags from an output handle of type "object" to an input handle of type "object"
THEN the editor SHALL allow the connection
AND the editor SHALL create the edge between the two handles

#### Scenario: Reject connection between incompatible types

WHEN the user drags from an output handle of type "string" to an input handle of type "integer"
THEN the editor SHALL reject the connection
AND the editor SHALL display a visual error message indicating type incompatibility
AND the editor SHALL NOT create the edge

#### Scenario: Allow connection with any type

WHEN an input handle has type "any" or no type specified
THEN the editor SHALL allow connection from any output handle regardless of the output's type

### Requirement: Inspector Panel with Tabs

WHEN the user selects a node on the canvas, the editor SHALL open an inspector panel on the right side of the screen. The inspector panel MUST contain the following tabs: Code, Schema, Tests, IO, Metrics, Context. Only one tab SHALL be visible at a time.

#### Scenario: Open inspector panel on node selection

WHEN the user clicks on a ModuleNode on the canvas
THEN the editor SHALL open an inspector panel on the right side
AND the panel SHALL display tabs for Code, Schema, Tests, IO, Metrics, and Context
AND the Code tab SHALL be active by default

#### Scenario: Switch between inspector tabs

WHEN the user clicks the "Tests" tab in the inspector panel
THEN the editor SHALL display the Tests tab content
AND all other tab content SHALL be hidden

#### Scenario: Close inspector panel on deselect

WHEN the user clicks on empty canvas space after having a node selected
THEN the editor SHALL close the inspector panel

### Requirement: Code Tab with Monaco Editor and AI Generation

The Code tab SHALL display a Monaco editor containing the module's source code. The tab SHALL include an "AI Generate" button that triggers AI code generation using the module's schema and context. AI generation results SHALL be displayed via Server-Sent Events (SSE) streaming in real time.

#### Scenario: Display module source code in Monaco editor

WHEN the user opens the Code tab for module "mod-1"
THEN the editor SHALL display the module's current source code in a Monaco editor
AND the editor SHALL use syntax highlighting appropriate for the module's language

#### Scenario: AI generates code with SSE streaming

WHEN the user clicks the "AI Generate" button for module "mod-1"
THEN the editor SHALL send the module's schema and context to the AI backend
AND the editor SHALL open an SSE connection to receive streaming results
AND the generated code SHALL appear incrementally in the Monaco editor as tokens arrive
AND the streaming indicator SHALL disappear when generation is complete

#### Scenario: Save edited code

WHEN the user modifies code in the Monaco editor and triggers save (Ctrl+S)
THEN the editor SHALL persist the updated source code to the module
AND the editor SHALL display a save confirmation indicator

### Requirement: Schema Tab with Visual JSON Schema Editor

The Schema tab SHALL provide a visual editor for the module's inputSchema and outputSchema. The editor SHALL allow users to add, edit, and remove schema fields. Each field SHALL have properties for name, type, description, and required flag.

#### Scenario: Add a new schema field

WHEN the user clicks "Add Field" in the Schema tab for the inputSchema
THEN the editor SHALL create a new field entry with editable name, type, description, and required toggle
AND the new field SHALL be appended to the schema field list

#### Scenario: Edit an existing schema field type

WHEN the user changes the type of field "userId" from "string" to "integer"
THEN the editor SHALL update the schema definition for "userId" to type "integer"
AND the change SHALL be reflected in the inputSchema JSON

#### Scenario: Remove a schema field

WHEN the user removes the field "payload" from the schema
THEN the editor SHALL delete the field from the schema definition
AND the field SHALL no longer appear in the schema field list
AND the corresponding handle SHALL be removed from the ModuleNode on the canvas

#### Scenario: Toggle required flag on a field

WHEN the user toggles the "required" checkbox on field "action"
THEN the editor SHALL update the field's required status in the schema
AND the schema JSON SHALL reflect the updated required array

### Requirement: Tests Tab with Test Case Management

The Tests tab SHALL display a list of test cases for the module. Each test case SHALL show its name, pass/fail status indicator, and a "Run" button. The tab SHALL include a button to add new test cases and a button to run all tests.

#### Scenario: Display test case list with status indicators

WHEN the user opens the Tests tab for module "mod-1" which has 4 test cases
THEN the tab SHALL display a list of 4 test cases
AND each test case SHALL show its name
AND each test case SHALL display a pass/fail status badge based on the most recent test result

#### Scenario: Run a single test case

WHEN the user clicks the "Run" button on test case "handles empty input"
THEN the editor SHALL execute that single test case
AND the status indicator SHALL update to show the result (pass or fail)
AND the execution time SHALL be displayed next to the result

#### Scenario: Run all test cases

WHEN the user clicks "Run All" in the Tests tab
THEN the editor SHALL execute all test cases for the module sequentially
AND each test case's status indicator SHALL update as results arrive
AND a summary SHALL be displayed showing total pass and fail counts

#### Scenario: Add a new test case from the Tests tab

WHEN the user clicks "Add Test" in the Tests tab
THEN the editor SHALL display a form with fields for name, description, input JSON, and expected output JSON
AND upon submission the editor SHALL create the new test case and add it to the list

### Requirement: IO Tab for Interactive Module Execution

The IO tab SHALL provide an interactive input form generated from the module's inputSchema. The user SHALL be able to fill in the input fields, run the module, and view the output. The output SHALL be displayed as formatted JSON.

#### Scenario: Render input form from inputSchema

WHEN the user opens the IO tab for a module with inputSchema properties "query" (string) and "limit" (integer)
THEN the tab SHALL render an input form with a text field for "query" and a number field for "limit"
AND the field types SHALL correspond to the schema property types

#### Scenario: Run module with user-provided input

WHEN the user fills in the input form with query "test" and limit 10 and clicks "Run"
THEN the editor SHALL invoke the module runtime with the provided input
AND the editor SHALL display a loading indicator during execution
AND upon completion the editor SHALL display the output as formatted JSON in an output panel

#### Scenario: Display execution error in IO tab

WHEN the user runs the module and the execution results in an error
THEN the editor SHALL display the error output in an error panel
AND the error panel SHALL be visually distinct from the output panel (e.g., red border)

### Requirement: Metrics Tab with Recharts Time-Series

The Metrics tab SHALL display time-series charts of execution time and memory usage using the Recharts library. The charts SHALL plot data from the module metrics time-series API. The tab SHALL include controls for selecting the time range and metric type.

#### Scenario: Display execution time chart

WHEN the user opens the Metrics tab for module "mod-1"
THEN the tab SHALL render a Recharts line chart with execution time on the Y-axis and timestamp on the X-axis
AND the chart SHALL display data points from the module metrics time-series API

#### Scenario: Display memory usage chart

WHEN the user selects the memory usage metric in the Metrics tab
THEN the tab SHALL render a Recharts line chart with memory usage (KB) on the Y-axis and timestamp on the X-axis

#### Scenario: Filter metrics by time range

WHEN the user selects a time range of "Last 7 days" in the Metrics tab
THEN the tab SHALL request metrics data filtered to the last 7 days
AND the charts SHALL update to display only data within that range

### Requirement: Context Tab for Generation Context

The Context tab SHALL provide a read-only view of the module's generation context. The generation context MUST include: the original prompt used for AI generation, design decisions made during generation, and any references or source materials used.

#### Scenario: Display generation context

WHEN the user opens the Context tab for an AI-generated module
THEN the tab SHALL display the original prompt used for code generation
AND the tab SHALL display the design decisions as a list
AND the tab SHALL display any references used during generation

#### Scenario: Display empty context for manually created module

WHEN the user opens the Context tab for a module that was not AI-generated
THEN the tab SHALL display a message indicating no generation context is available
AND the tab SHALL NOT display any prompt, decisions, or references

### Requirement: Constitution Panel

The visual editor SHALL include a Constitution panel accessible from the editor toolbar. The panel SHALL contain a Markdown editor for the project constitution. The constitution defines project-wide rules, conventions, and constraints that apply to all modules.

#### Scenario: Open and edit constitution

WHEN the user opens the Constitution panel from the toolbar
THEN the editor SHALL display a Markdown editor pre-filled with the project's current constitution
AND the user SHALL be able to edit the constitution text
AND the editor SHALL provide a preview of the rendered Markdown alongside the editor

#### Scenario: Save constitution changes

WHEN the user modifies the constitution and clicks "Save"
THEN the editor SHALL persist the updated constitution to the project
AND a confirmation indicator SHALL be displayed

### Requirement: Metrics Heat Map Overlay

The visual editor SHALL provide a heat map overlay mode that colors each ModuleNode on the canvas based on its average execution time. The color gradient SHALL range from green (low execution time) to red (high execution time). The overlay SHALL be toggleable via a toolbar button.

#### Scenario: Enable heat map overlay

WHEN the user toggles the heat map overlay button in the toolbar
THEN each ModuleNode SHALL be colored according to its average execution time
AND modules with low average execution time SHALL be colored green
AND modules with high average execution time SHALL be colored red
AND intermediate values SHALL use a green-to-red gradient

#### Scenario: Heat map legend display

WHEN the heat map overlay is active
THEN the editor SHALL display a legend showing the color scale
AND the legend SHALL indicate the minimum (green) and maximum (red) execution time values

#### Scenario: Disable heat map overlay

WHEN the user toggles the heat map overlay button off
THEN all ModuleNodes SHALL return to their default styling
AND the color legend SHALL be hidden

### Requirement: Auto-Layout Using Dagre Algorithm

The visual editor SHALL provide an auto-layout button that arranges all modules on the canvas using the dagre graph layout algorithm. The layout SHALL position modules such that edges flow primarily left-to-right and edge crossings are minimized.

#### Scenario: Apply auto-layout to project with connected modules

WHEN the user clicks the "Auto Layout" button for a project with 5 connected modules
THEN the editor SHALL compute a dagre layout for all nodes and edges
AND the editor SHALL animate the nodes to their new positions
AND the layout SHALL arrange modules so that data flows primarily from left to right

#### Scenario: Auto-layout with disconnected subgraphs

WHEN the user clicks "Auto Layout" for a project with two disconnected groups of modules
THEN the editor SHALL lay out each subgraph independently
AND the subgraphs SHALL be positioned with spacing between them

### Requirement: Node Status Indicators

Each ModuleNode SHALL display status indicators overlaid on the node. The indicators SHALL include a test pass/fail badge and an average execution time badge. The test badge SHALL show a checkmark for "passing", an X for "failing", and a warning icon for "error". The execution time badge SHALL display the average execution time in milliseconds.

#### Scenario: Display passing test badge

WHEN a ModuleNode's module has test status "passing"
THEN the node SHALL display a green checkmark badge in the top-right corner

#### Scenario: Display failing test badge

WHEN a ModuleNode's module has test status "failing"
THEN the node SHALL display a red X badge in the top-right corner

#### Scenario: Display error test badge

WHEN a ModuleNode's module has test status "error"
THEN the node SHALL display an orange warning badge in the top-right corner

#### Scenario: Display execution time badge

WHEN a ModuleNode's module has recorded executions
THEN the node SHALL display a badge showing the average execution time (e.g., "245ms")
AND the badge SHALL be positioned below the test status badge

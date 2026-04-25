## ADDED Requirements

### Requirement: Code Generation Endpoint

The system SHALL provide an endpoint to generate implementation code for a module. The endpoint MUST accept moduleId, prompt, language, and referenceModuleIds as parameters. The system SHALL validate that the moduleId references an existing module and that all referenceModuleIds reference existing modules within the same project. The language parameter MUST be one of: go, typescript, python. The generated code SHALL conform to the module's inputSchema and outputSchema. The generation SHALL use Genkit Go GenerateData with structured output to produce the code.

#### Scenario: Generate code for a module

WHEN a client sends a POST request to the code generation endpoint with moduleId "mod-1", prompt "Implement a user validator", language "go", and referenceModuleIds ["mod-2"]
THEN the system SHALL validate all parameters, generate Go code implementing the described functionality, and return the generated code.

#### Scenario: Generate code with invalid moduleId

WHEN a client sends a request to the code generation endpoint with a moduleId that does not exist
THEN the system SHALL reject the request with a 404 status code indicating the module was not found.

#### Scenario: Generate code with invalid language

WHEN a client sends a request to the code generation endpoint with language "java"
THEN the system SHALL reject the request with a 400 status code indicating the language must be one of go, typescript, or python.

#### Scenario: Generate code referencing modules from different project

WHEN a client sends a request with referenceModuleIds containing a module that belongs to a different project than the target module
THEN the system SHALL reject the request with a 400 status code indicating that referenced modules must belong to the same project.

### Requirement: Test Generation Endpoint

The system SHALL provide an endpoint to generate test cases for a module. The endpoint MUST accept moduleId as a parameter. The system SHALL validate that the module exists and has a defined inputSchema and outputSchema. The generated tests SHALL include test cases that exercise the module's input/output schema, covering valid inputs, edge cases, and invalid inputs where applicable. Generated tests MUST be compatible with the module's language.

#### Scenario: Generate tests for a module

WHEN a client sends a POST request to the test generation endpoint with moduleId "mod-1" where the module has language "typescript" and defined schemas
THEN the system SHALL generate TypeScript test cases matching the module's input and output schemas and return them.

#### Scenario: Generate tests for module without schemas

WHEN a client sends a request to the test generation endpoint for a module that has no inputSchema defined
THEN the system SHALL reject the request with a 400 status code indicating that both inputSchema and outputSchema must be defined before generating tests.

#### Scenario: Generated tests cover edge cases

WHEN tests are generated for a module with an integer input field "age"
THEN the generated tests SHALL include at minimum: a valid input test, a boundary value test, and a negative value test.

### Requirement: Schema Generation Endpoint

The system SHALL provide an endpoint to suggest input and output JSON Schemas based on a natural language description. The endpoint MUST accept a description parameter as a string. The system SHALL generate both an inputSchema and an outputSchema that are valid JSON Schema objects. The suggested schemas SHALL be returned together and the client MAY accept, modify, or reject them before associating them with a module.

#### Scenario: Generate schemas from description

WHEN a client sends a POST request to the schema generation endpoint with description "A function that receives a user email and returns whether it is valid"
THEN the system SHALL return a suggested inputSchema containing a string "email" field and an outputSchema containing a boolean "isValid" field.

#### Scenario: Generate schemas for complex description

WHEN a client sends a request with description "A module that takes a list of product IDs and returns their prices and availability status"
THEN the system SHALL return an inputSchema with an array of strings for product IDs and an outputSchema with an array of objects containing price (number) and available (boolean).

#### Scenario: Empty description is rejected

WHEN a client sends a request to the schema generation endpoint with an empty description
THEN the system SHALL reject the request with a 400 status code indicating the description must not be empty.

### Requirement: Four-Layer Prompt Assembly

When performing any AI generation, the system SHALL assemble the prompt using exactly four layers in the following order: (1) System layer containing base instructions and AI role definition, (2) Constitution layer containing the project's current Constitution with goals, constraints, technical requirements, and architecture decisions, (3) Module context layer containing the target module's details plus the full details and implementation code of all referenced modules, and (4) User prompt layer containing the user-supplied prompt text. Each layer SHALL be clearly delineated in the assembled prompt. No layer SHALL be omitted.

#### Scenario: All four layers are included in generation

WHEN code generation is performed for a module in a project with Constitution version 5 and 2 referenced modules
THEN the assembled prompt SHALL contain: the system instructions, the Constitution content at version 5, the target module details plus both referenced modules' details and code, and the user prompt.

#### Scenario: Constitution layer uses current version

WHEN code generation is performed for a module in a project where the Constitution has been updated 10 times
THEN the Constitution layer SHALL contain the full content of the Constitution at version 10, including all goals, constraints, technical requirements, and architecture decisions.

#### Scenario: Module context includes referenced module code

WHEN code generation is performed with referenceModuleIds ["mod-2", "mod-3"] and mod-2 has implementation code "func Process()" and mod-3 has implementation code "func Transform()"
THEN the module context layer SHALL include both "func Process()" and "func Transform()" in full.

#### Scenario: Generation with no referenced modules

WHEN code generation is performed with an empty referenceModuleIds list
THEN the module context layer SHALL contain only the target module's details with no referenced module information, and the system prompt, Constitution, and user prompt layers SHALL still be present.

### Requirement: SSE Streaming Response

All AI generation endpoints SHALL return responses using Server-Sent Events (SSE) streaming. The SSE stream SHALL emit events of the following types: "status" (indicating the current phase of generation such as "assembling_prompt", "generating", "validating"), "code_chunk" (containing a fragment of generated code for code generation requests), "test_case" (containing a generated test case for test generation requests), and "complete" (containing the final result summary and signaling the end of the stream). Each event SHALL include a JSON payload with at minimum a "type" field matching the event name.

#### Scenario: SSE stream emits status events

WHEN code generation is initiated
THEN the SSE stream SHALL first emit a "status" event with type "status" and message "assembling_prompt", followed by a "status" event with message "generating".

#### Scenario: SSE stream emits code chunks

WHEN code generation produces output
THEN the SSE stream SHALL emit one or more "code_chunk" events, each containing a fragment of the generated code in the payload, which when concatenated form the complete generated code.

#### Scenario: SSE stream emits test cases

WHEN test generation produces output
THEN the SSE stream SHALL emit one or more "test_case" events, each containing a complete test case in the payload.

#### Scenario: SSE stream terminates with complete event

WHEN generation is finished
THEN the SSE stream SHALL emit a "complete" event containing a summary of the generation result, including the total number of code chunks or test cases generated, and then close the connection.

#### Scenario: SSE stream on generation error

WHEN an error occurs during generation after the stream has started
THEN the SSE stream SHALL emit a "status" event with message "error" followed by a "complete" event containing the error details, and then close the connection.

### Requirement: Generation Context Persistence

Upon successful completion of any AI generation, the system SHALL save a generation context record on the module. The generation context MUST include all fields defined in the generation context requirement: prompt, aiModel, referencedModuleIds, designDecisions, constitutionVersion, and timestamp. The saved generation context SHALL be appended to the module's existing generation history, preserving all previous generation contexts. This persistence SHALL occur regardless of whether the generation result is subsequently accepted or rejected by the client.

#### Scenario: Generation context saved after code generation

WHEN code generation completes successfully for module "mod-1" with prompt "Parse JSON", aiModel "gemini-2.0-flash", referencedModuleIds ["mod-2"], constitutionVersion 3
THEN the system SHALL save a generation context on module "mod-1" with all provided values and a current UTC timestamp.

#### Scenario: Generation context history preserved

WHEN code generation completes for a module that already has 4 generation contexts
THEN the system SHALL append the new generation context, resulting in 5 total generation contexts on the module, with the original 4 unchanged.

#### Scenario: Generation context saved even if schemas unchanged

WHEN code generation is performed but the generated code does not modify the module's schemas
THEN the system SHALL still save the generation context with the prompt, aiModel, referencedModuleIds, designDecisions, constitutionVersion, and timestamp.

### Requirement: Genkit Go GenerateData with Structured Output

Code generation SHALL use the Genkit Go GenerateData function to produce structured output. The system SHALL configure GenerateData with the assembled four-layer prompt and request structured output that conforms to a predefined schema. The structured output schema SHALL include fields for the generated code, a summary of design decisions, and any warnings or notes from the AI. The system SHALL parse the GenerateData response and extract the generated code for storage and streaming.

#### Scenario: GenerateData is called with structured output config

WHEN code generation is initiated
THEN the system SHALL invoke Genkit Go GenerateData with the assembled prompt and a structured output configuration specifying the expected response shape.

#### Scenario: Structured output is parsed correctly

WHEN GenerateData returns a structured response containing code "func main() {}", designDecisions "Used singleton pattern", and no warnings
THEN the system SHALL extract the code, save the design decisions in the generation context, and stream the code as code_chunk events.

#### Scenario: GenerateData handles empty response

WHEN GenerateData returns a structured response with empty code field
THEN the system SHALL emit a "complete" event with an error indication that no code was generated, and SHALL NOT update the module's implementation code.

## ADDED Requirements

### Requirement: Single Module Execution

The module runtime SHALL accept a module ID and a JSON input object, locate the module's source code on disk, select the appropriate language runner based on the module's declared language, and execute the module using a JSON-over-stdio protocol. The runtime MUST return the module's output as a JSON object or an error if execution fails.

#### Scenario: Execute a Python module with valid input

WHEN the runtime receives a request to execute module "mod-123" with language "python" and input `{"value": 42}`
THEN the runtime SHALL spawn a `python3` process with the module's source file
AND the runtime SHALL write the invoke message to the process's stdin
AND the runtime SHALL read the result message from the process's stdout
AND the runtime SHALL return the output JSON to the caller

#### Scenario: Execute a module that does not exist

WHEN the runtime receives a request to execute a module ID that has no corresponding source file on disk
THEN the runtime SHALL return an error indicating the module was not found
AND the runtime SHALL NOT spawn any child process

#### Scenario: Execute a module with malformed JSON input

WHEN the runtime receives a request with input that is not valid JSON
THEN the runtime SHALL reject the execution request with a validation error
AND the runtime SHALL NOT spawn any child process

### Requirement: Pipeline Execution

The runtime SHALL support executing an ordered pipeline of modules within a project. The runtime MUST perform a topological sort of all modules based on their declared input and output connections, then execute each module in dependency order. The output of each upstream module SHALL be passed as input to all connected downstream modules.

#### Scenario: Execute a linear pipeline of three modules

WHEN the runtime receives a pipeline execution request for project "proj-1" containing modules A, B, C where A feeds B and B feeds C
THEN the runtime SHALL topologically sort the modules into order [A, B, C]
AND the runtime SHALL execute module A with the provided initial input
AND the runtime SHALL pass A's output as input to module B
AND the runtime SHALL pass B's output as input to module C
AND the runtime SHALL return the final output of module C

#### Scenario: Execute a pipeline with parallel branches

WHEN the runtime receives a pipeline request where module A feeds both module B and module C (fan-out)
THEN the runtime SHALL execute module A first
AND the runtime SHALL then execute module B and module C in parallel since they have no interdependency
AND the runtime SHALL collect outputs from both branches

#### Scenario: Detect circular dependency in pipeline

WHEN the runtime performs topological sort on modules and detects a cycle (A feeds B, B feeds A)
THEN the runtime SHALL reject the pipeline execution with a circular dependency error
AND the runtime SHALL NOT execute any module

### Requirement: Multi-Language Runners

The runtime SHALL support executing modules written in Go, TypeScript, and Python. For Go modules the runtime MUST use `go run`. For TypeScript modules the runtime MUST use `npx tsx`. For Python modules the runtime MUST use `python3`. The runtime SHALL select the correct runner based on the module's declared `language` property.

#### Scenario: Execute a Go module

WHEN the runtime processes a module with `language: "go"`
THEN the runtime SHALL compile and execute the module using `go run <source_file>`
AND the runtime SHALL pass the invoke JSON message via stdin
AND the runtime SHALL read the result JSON message from stdout

#### Scenario: Execute a TypeScript module

WHEN the runtime processes a module with `language: "typescript"`
THEN the runtime SHALL execute the module using `npx tsx <source_file>`
AND the runtime SHALL pass the invoke JSON message via stdin
AND the runtime SHALL read the result JSON message from stdout

#### Scenario: Execute a module with unsupported language

WHEN the runtime processes a module with `language: "rust"` (unsupported)
THEN the runtime SHALL return an error indicating the language is not supported
AND the runtime SHALL NOT attempt to spawn a process

### Requirement: Harness Template Wrapping

Each language runner SHALL wrap the user's module code in a harness template. The harness template MUST read a JSON invoke message from stdin, extract the input payload, invoke the user's module function with that input, and write a JSON result message to stdout.

#### Scenario: Python harness template reads and writes JSON over stdio

WHEN a Python module is executed
THEN the harness SHALL read a line from stdin and parse it as JSON
AND the harness SHALL extract the `input` field and pass it to the user's `main(input_data)` function
AND the harness SHALL serialize the return value as a JSON result message to stdout

#### Scenario: Harness captures unhandled exception from user code

WHEN the user's module function raises an unhandled exception
THEN the harness SHALL catch the exception
AND the harness SHALL write a result message with `success: false` and include the error message in `errorOutput`

### Requirement: Protocol Messages

The runtime SHALL use a JSON-over-stdio protocol for all module invocations. The invoke message MUST conform to `{"type":"invoke","id":"<execution-id>","input":{...}}`. The result message MUST conform to `{"type":"result","id":"<execution-id>","output":{...},"success":true|false}`. The `id` field in the result MUST match the `id` field in the invoke message.

#### Scenario: Invoke message format

WHEN the runtime sends an invoke message to a module process
THEN the message SHALL be a single-line JSON string
AND the message SHALL contain `type` set to `"invoke"`
AND the message SHALL contain `id` set to a unique execution identifier
AND the message SHALL contain `input` set to the input payload object

#### Scenario: Result message format for successful execution

WHEN a module process completes successfully
THEN the process SHALL write a JSON result message to stdout
AND the result message SHALL contain `type` set to `"result"`
AND the result message SHALL contain `id` matching the invoke message id
AND the result message SHALL contain `output` set to the module's output
AND the result message SHALL contain `success` set to `true`

#### Scenario: Result message format for failed execution

WHEN a module process encounters an error during execution
THEN the process SHALL write a JSON result message to stdout
AND the result message SHALL contain `success` set to `false`
AND the result message SHALL contain `errorOutput` with the error description
AND the result message `id` SHALL match the invoke message id

### Requirement: Execution Timeout

The runtime SHALL enforce an execution timeout for every module invocation. The default timeout MUST be 30 seconds. The timeout value SHALL be configurable per module or per execution request. When a module exceeds its timeout, the runtime MUST terminate the child process and return a timeout error.

#### Scenario: Module completes within default timeout

WHEN a module execution completes in 10 seconds and the timeout is the default 30 seconds
THEN the runtime SHALL return the module's output normally
AND the runtime SHALL NOT terminate the process early

#### Scenario: Module exceeds configured timeout

WHEN a module execution is configured with a 5-second timeout and the module has not responded after 5 seconds
THEN the runtime SHALL kill the child process
AND the runtime SHALL return an error with a timeout indicator
AND the runtime SHALL NOT wait for further output

#### Scenario: Custom timeout override

WHEN an execution request specifies `timeoutMs: 60000`
THEN the runtime SHALL use 60 seconds as the timeout for that execution
AND the runtime SHALL NOT apply the default 30-second timeout

### Requirement: Metrics Collection

The runtime SHALL record execution metrics for every module invocation. The metrics MUST include execution time in milliseconds and memory usage in kilobytes. Metrics SHALL be associated with the module ID and a timestamp.

#### Scenario: Record metrics after successful execution

WHEN a module completes execution successfully in 1200ms using 4096KB of memory
THEN the runtime SHALL record `executionTimeMs: 1200` and `memoryUsageKb: 4096`
AND the runtime SHALL associate these metrics with the module ID and current timestamp

#### Scenario: Record metrics after failed execution

WHEN a module execution fails due to a runtime error after running for 500ms using 2048KB
THEN the runtime SHALL still record `executionTimeMs: 500` and `memoryUsageKb: 2048`
AND the runtime SHALL also record the error status

### Requirement: Output Caching

The runtime SHALL cache the output of module executions. When a module's source code and input have not changed since the last execution, the runtime MUST return the cached output instead of re-executing the module. The cache key SHALL be derived from the module ID, a hash of the source code, and a hash of the input JSON.

#### Scenario: Serve cached output for unchanged module

WHEN module "mod-456" is executed with input `{"x": 1}` and the source code and input are identical to a previous execution
THEN the runtime SHALL compute a cache key from the module ID, source hash, and input hash
AND the runtime SHALL find a matching cache entry
AND the runtime SHALL return the cached output without spawning a new process

#### Scenario: Re-execute when source code changes

WHEN module "mod-456" was previously cached but its source code has been modified
THEN the runtime SHALL detect the source hash mismatch
AND the runtime SHALL execute the module with the new source code
AND the runtime SHALL update the cache with the new output

#### Scenario: Re-execute when input changes

WHEN module "mod-456" was previously cached with input `{"x": 1}` but is now invoked with `{"x": 2}`
THEN the runtime SHALL detect the input hash mismatch
AND the runtime SHALL execute the module with the new input
AND the runtime SHALL store a separate cache entry for the new input

## ADDED Requirements

### Requirement: Test Case CRUD

The testing system SHALL provide full CRUD operations for test cases. Each test case MUST contain the following fields: `moduleId` (string), `name` (string), `description` (string), `input` (JSON object), `expectedOutput` (JSON object), and `isAiGenerated` (boolean). Test case names MUST be unique within the scope of a single module.

#### Scenario: Create a new test case

WHEN a user creates a test case with moduleId "mod-1", name "handles empty input", description "should return default for empty", input `{}`, expectedOutput `{"result": "default"}`, and isAiGenerated set to false
THEN the system SHALL store the test case with a unique test ID
AND the system SHALL associate it with module "mod-1"
AND the system SHALL set isAiGenerated to false

#### Scenario: Create test case with duplicate name for same module

WHEN a user attempts to create a test case with the same name as an existing test case for the same module
THEN the system SHALL reject the creation with a duplicate name error

#### Scenario: Update an existing test case

WHEN a user updates the input and expectedOutput of an existing test case
THEN the system SHALL replace the previous input and expectedOutput values
AND the system SHALL preserve all other fields (moduleId, name, description, isAiGenerated)

#### Scenario: Delete a test case

WHEN a user deletes a test case by its ID
THEN the system SHALL remove the test case from storage
AND subsequent queries for that test case SHALL return not found

#### Scenario: List test cases for a module

WHEN a user requests all test cases for module "mod-1"
THEN the system SHALL return all test cases where moduleId equals "mod-1"
AND each test case SHALL include all fields: id, moduleId, name, description, input, expectedOutput, isAiGenerated

### Requirement: Run Tests for a Module

The testing system SHALL provide the ability to execute all test cases belonging to a module. For each test case, the system SHALL invoke the module with the test case's `input`, collect the actual output, and compare it against the test case's `expectedOutput`. The comparison SHALL use deep equality on the JSON structures.

#### Scenario: All test cases pass

WHEN the user runs tests for module "mod-1" which has 3 test cases
AND all 3 test cases produce actual output matching their expectedOutput
THEN the system SHALL record status "pass" for each test case
AND the system SHALL update the module's test status to "passing"

#### Scenario: Some test cases fail

WHEN the user runs tests for module "mod-1" which has 3 test cases
AND 2 test cases pass but 1 produces output that does not match expectedOutput
THEN the system SHALL record status "fail" for the mismatched test case
AND the system SHALL include the actualOutput in the failed test result
AND the system SHALL update the module's test status to "failing"

#### Scenario: Test case causes runtime error

WHEN a test case's input triggers a runtime error in the module (e.g., division by zero)
THEN the system SHALL record status "error" for that test case
AND the system SHALL include the error output in the test result
AND the system SHALL continue executing remaining test cases
AND the system SHALL update the module's test status to "error"

#### Scenario: Deep equality comparison of JSON outputs

WHEN the expectedOutput is `{"items": [1, 2, 3], "count": 3}` and the actual output is `{"count": 3, "items": [1, 2, 3]}`
THEN the system SHALL consider them equal because the JSON structures match regardless of key order

### Requirement: Language-Specific Test Runners

The testing system SHALL use language-specific test runners to execute test cases. For Go modules the system MUST use `go test -json`. For TypeScript modules the system MUST use `vitest --reporter=json`. For Python modules the system MUST use `pytest --json-report`. The test runner SHALL be selected based on the module's declared language.

#### Scenario: Run tests for a Go module

WHEN the user runs tests for a module with language "go"
THEN the system SHALL compile and execute tests using `go test -json`
AND the system SHALL parse the JSON test output to extract individual test results
AND the system SHALL map each Go test result to the corresponding test case

#### Scenario: Run tests for a TypeScript module

WHEN the user runs tests for a module with language "typescript"
THEN the system SHALL execute tests using `vitest --reporter=json`
AND the system SHALL parse the JSON output to extract individual test results
AND the system SHALL map each vitest result to the corresponding test case

#### Scenario: Run tests for a Python module

WHEN the user runs tests for a module with language "python"
THEN the system SHALL execute tests using `pytest --json-report`
AND the system SHALL parse the JSON report to extract individual test results
AND the system SHALL map each pytest result to the corresponding test case

#### Scenario: Test runner executable not found

WHEN the system attempts to use `go test` but Go is not installed on the host
THEN the system SHALL return an error indicating the test runner is unavailable
AND the system SHALL NOT attempt to run any test cases

### Requirement: Test Result Recording

The testing system SHALL record detailed results for each test case execution. Each test result MUST include: `status` (pass/fail/error), `actualOutput` (JSON object or null), `executionTimeMs` (integer), `memoryUsageKb` (integer), and `errorOutput` (string or null). Test results SHALL be stored and associated with both the test case and the module.

#### Scenario: Record result for a passing test

WHEN test case "tc-1" completes with status "pass", execution time 150ms, and memory usage 2048KB
THEN the system SHALL store a test result with status "pass", actualOutput matching the expected output, executionTimeMs 150, memoryUsageKb 2048, and errorOutput null

#### Scenario: Record result for a failing test

WHEN test case "tc-2" completes with status "fail" and actual output `{"result": "wrong"}`
THEN the system SHALL store a test result with status "fail", actualOutput `{"result": "wrong"}`, and errorOutput null
AND the system SHALL include the executionTimeMs and memoryUsageKb values

#### Scenario: Record result for an error test

WHEN test case "tc-3" triggers a runtime exception with message "stack overflow"
THEN the system SHALL store a test result with status "error", actualOutput null, and errorOutput containing "stack overflow"
AND the system SHALL include the executionTimeMs and memoryUsageKb up to the point of failure

#### Scenario: Retrieve test result history

WHEN a user queries the test results for test case "tc-1"
THEN the system SHALL return all recorded test results for that test case ordered by timestamp descending
AND each result SHALL include all fields: status, actualOutput, executionTimeMs, memoryUsageKb, errorOutput, timestamp

### Requirement: Module Test Status Update

After each test run, the testing system SHALL update the module's aggregate test status. The status MUST be one of: "passing" (all test cases passed), "failing" (one or more test cases failed), or "error" (one or more test cases encountered a runtime error). If any test case has status "error", the module status SHALL be "error" regardless of other results.

#### Scenario: Module status set to passing

WHEN a test run completes for module "mod-1" and all test cases have status "pass"
THEN the system SHALL set the module's test status to "passing"

#### Scenario: Module status set to failing

WHEN a test run completes for module "mod-1" and some test cases have status "pass" and at least one has status "fail"
THEN the system SHALL set the module's test status to "failing"

#### Scenario: Module status set to error with priority over failing

WHEN a test run completes for module "mod-1" and one test case has status "error" and another has status "fail"
THEN the system SHALL set the module's test status to "error"
AND the system SHALL NOT set the status to "failing" because error takes priority

#### Scenario: Module has no test cases

WHEN a test run is requested for module "mod-1" which has zero test cases
THEN the system SHALL NOT update the module's test status
AND the system SHALL return an indication that no tests were executed

### Requirement: AI-Generated Test Case Flagging

Test cases generated by AI assistance SHALL be marked with `isAiGenerated` set to `true`. Manually created test cases SHALL have `isAiGenerated` set to `false`. The system SHALL allow filtering test cases by the `isAiGenerated` flag.

#### Scenario: AI generates a test case

WHEN the AI assistant generates a test case for module "mod-1"
THEN the system SHALL create the test case with isAiGenerated set to true
AND the test case SHALL include all required fields: moduleId, name, description, input, expectedOutput

#### Scenario: User creates a manual test case

WHEN a user manually creates a test case via the UI or API
THEN the system SHALL create the test case with isAiGenerated set to false

#### Scenario: Filter test cases by AI-generated flag

WHEN a user queries test cases for module "mod-1" filtered by isAiGenerated=true
THEN the system SHALL return only test cases where isAiGenerated is true
AND the system SHALL NOT return any manually created test cases

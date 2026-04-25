-- name: CreateTestCase :one
INSERT INTO test_cases (id, module_id, name, description, input_data, expected_output, is_ai_generated)
VALUES (?, ?, ?, ?, ?, ?, ?)
RETURNING *;

-- name: GetTestCase :one
SELECT * FROM test_cases WHERE id = ?;

-- name: ListTestCases :many
SELECT * FROM test_cases WHERE module_id = ? ORDER BY created_at;

-- name: DeleteTestCase :exec
DELETE FROM test_cases WHERE id = ?;

-- name: CreateTestRunResult :one
INSERT INTO test_run_results (id, test_case_id, module_id, status, actual_output, execution_time_ms, memory_usage_kb, error_output)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)
RETURNING *;

-- name: ListTestRunResults :many
SELECT * FROM test_run_results WHERE test_case_id = ? ORDER BY timestamp DESC;

-- name: GetLatestTestRunResult :one
SELECT * FROM test_run_results WHERE test_case_id = ? ORDER BY timestamp DESC LIMIT 1;

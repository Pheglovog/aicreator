-- name: CreateConnection :one
INSERT INTO connections (id, project_id, source_module_id, source_output_key, target_module_id, target_input_key)
VALUES (?, ?, ?, ?, ?, ?)
RETURNING *;

-- name: GetConnection :one
SELECT * FROM connections WHERE id = ?;

-- name: ListConnections :many
SELECT * FROM connections WHERE project_id = ? ORDER BY created_at;

-- name: DeleteConnection :exec
DELETE FROM connections WHERE id = ?;

-- name: ListConnectionsBySource :many
SELECT * FROM connections WHERE source_module_id = ?;

-- name: ListConnectionsByTarget :many
SELECT * FROM connections WHERE target_module_id = ?;

-- name: ListAllConnections :many
SELECT * FROM connections WHERE project_id = ?;

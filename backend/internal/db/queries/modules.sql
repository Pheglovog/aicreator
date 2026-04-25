-- name: CreateModule :one
INSERT INTO modules (id, project_id, name, description, language, layer, input_schema, output_schema, position_x, position_y)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
RETURNING *;

-- name: GetModule :one
SELECT * FROM modules WHERE id = ?;

-- name: ListModules :many
SELECT * FROM modules WHERE project_id = ? ORDER BY created_at;

-- name: ListModulesByLayer :many
SELECT * FROM modules WHERE project_id = ? AND layer = ? ORDER BY created_at;

-- name: UpdateModule :one
UPDATE modules
SET name = COALESCE(@name, name),
    description = COALESCE(@description, description),
    language = COALESCE(@language, language),
    layer = COALESCE(@layer, layer),
    input_schema = COALESCE(@input_schema, input_schema),
    output_schema = COALESCE(@output_schema, output_schema),
    implementation_code = COALESCE(@implementation_code, implementation_code),
    code_version = CASE WHEN @implementation_code IS NOT NULL THEN code_version + 1 ELSE code_version END,
    generation_context = COALESCE(@generation_context, generation_context),
    test_status = COALESCE(@test_status, test_status),
    position_x = COALESCE(@position_x, position_x),
    position_y = COALESCE(@position_y, position_y),
    updated_at = CURRENT_TIMESTAMP
WHERE id = @id
RETURNING *;

-- name: DeleteModule :exec
DELETE FROM modules WHERE id = ?;

-- name: GetModulesByIDs :many
SELECT * FROM modules WHERE id IN (sqlc.slice('ids'));

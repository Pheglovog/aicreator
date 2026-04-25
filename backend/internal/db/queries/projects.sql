-- name: CreateProject :one
INSERT INTO projects (id, name, description, default_language)
VALUES (?, ?, ?, ?)
RETURNING *;

-- name: GetProject :one
SELECT * FROM projects WHERE id = ?;

-- name: ListProjects :many
SELECT * FROM projects ORDER BY updated_at DESC;

-- name: UpdateProject :one
UPDATE projects
SET name = COALESCE(@name, name),
    description = COALESCE(@description, description),
    default_language = COALESCE(@default_language, default_language),
    updated_at = CURRENT_TIMESTAMP
WHERE id = @id
RETURNING *;

-- name: DeleteProject :exec
DELETE FROM projects WHERE id = ?;

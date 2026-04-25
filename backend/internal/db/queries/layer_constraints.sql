-- name: GetLayerConstraints :one
SELECT * FROM layer_constraints WHERE project_id = ? AND layer = ?;

-- name: UpsertLayerConstraints :one
INSERT INTO layer_constraints (id, project_id, layer, requirements, version)
VALUES (?, ?, ?, ?, 1)
ON CONFLICT(project_id, layer) DO UPDATE SET
    requirements = excluded.requirements,
    version = version + 1,
    updated_at = CURRENT_TIMESTAMP
RETURNING *;

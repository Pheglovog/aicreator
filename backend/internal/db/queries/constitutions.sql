-- name: GetConstitution :one
SELECT * FROM constitutions WHERE project_id = ?;

-- name: UpsertConstitution :one
INSERT INTO constitutions (id, project_id, goals, constraints, technical_requirements, architecture_decisions, version, updated_at)
VALUES (?1, ?2, ?3, ?4, ?5, ?6,
    COALESCE((SELECT version + 1 FROM constitutions WHERE project_id = ?2), 1),
    CURRENT_TIMESTAMP)
ON CONFLICT(project_id) DO UPDATE SET
    goals = ?3,
    constraints = ?4,
    technical_requirements = ?5,
    architecture_decisions = ?6,
    version = version + 1,
    updated_at = CURRENT_TIMESTAMP
RETURNING *;

-- name: CreateMetric :one
INSERT INTO module_metrics (id, module_id, execution_time_ms, memory_usage_kb)
VALUES (?, ?, ?, ?)
RETURNING *;

-- name: GetModuleMetricsSummary :one
SELECT
    module_id,
    AVG(execution_time_ms) as avg_execution_time_ms,
    MAX(execution_time_ms) as max_execution_time_ms,
    COALESCE(CAST(execution_time_ms AS REAL), 0) as p95_execution_time_ms,
    AVG(memory_usage_kb) as avg_memory_usage_kb,
    MAX(memory_usage_kb) as max_memory_usage_kb,
    COUNT(*) as total_invocations,
    0 as error_count
FROM module_metrics
WHERE module_id = ?
GROUP BY module_id;

-- name: GetModuleMetricsHistory :many
SELECT execution_time_ms, memory_usage_kb, timestamp
FROM module_metrics
WHERE module_id = ?
ORDER BY timestamp DESC
LIMIT ?;

-- name: GetProjectHeatmap :many
SELECT
    m.id as module_id,
    m.name as module_name,
    COALESCE(AVG(mm.execution_time_ms), 0) as avg_execution_time_ms,
    COALESCE(AVG(mm.memory_usage_kb), 0) as avg_memory_usage_kb,
    COALESCE(COUNT(mm.id), 0) as total_invocations
FROM modules m
LEFT JOIN module_metrics mm ON m.id = mm.module_id
WHERE m.project_id = ?
GROUP BY m.id, m.name;

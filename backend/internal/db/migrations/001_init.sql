-- +migrate Up

CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    default_language TEXT NOT NULL DEFAULT 'go',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS constitutions (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    goals TEXT NOT NULL DEFAULT '',
    constraints TEXT NOT NULL DEFAULT '',
    technical_requirements TEXT NOT NULL DEFAULT '',
    architecture_decisions TEXT NOT NULL DEFAULT '',
    version INTEGER NOT NULL DEFAULT 1,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id)
);

CREATE TABLE IF NOT EXISTS modules (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    language TEXT NOT NULL DEFAULT 'go',
    layer TEXT NOT NULL DEFAULT 'domain',
    input_schema TEXT NOT NULL DEFAULT '{}',
    output_schema TEXT NOT NULL DEFAULT '{}',
    implementation_code TEXT NOT NULL DEFAULT '',
    code_version INTEGER NOT NULL DEFAULT 0,
    generation_context TEXT,
    test_status TEXT NOT NULL DEFAULT 'untested',
    position_x REAL NOT NULL DEFAULT 0,
    position_y REAL NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS layer_constraints (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    layer TEXT NOT NULL,
    requirements TEXT NOT NULL DEFAULT '',
    version INTEGER NOT NULL DEFAULT 1,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id, layer)
);

CREATE TABLE IF NOT EXISTS connections (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    source_module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    source_output_key TEXT NOT NULL DEFAULT '',
    target_module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    target_input_key TEXT NOT NULL DEFAULT '',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS test_cases (
    id TEXT PRIMARY KEY,
    module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    input_data TEXT NOT NULL DEFAULT '{}',
    expected_output TEXT NOT NULL DEFAULT '{}',
    is_ai_generated INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS test_run_results (
    id TEXT PRIMARY KEY,
    test_case_id TEXT NOT NULL REFERENCES test_cases(id) ON DELETE CASCADE,
    module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'error',
    actual_output TEXT,
    execution_time_ms INTEGER NOT NULL DEFAULT 0,
    memory_usage_kb INTEGER NOT NULL DEFAULT 0,
    error_output TEXT,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS module_metrics (
    id TEXT PRIMARY KEY,
    module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    execution_time_ms INTEGER NOT NULL DEFAULT 0,
    memory_usage_kb INTEGER NOT NULL DEFAULT 0,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_modules_project_id ON modules(project_id);
CREATE INDEX IF NOT EXISTS idx_modules_layer ON modules(project_id, layer);
CREATE INDEX IF NOT EXISTS idx_layer_constraints_project ON layer_constraints(project_id);
CREATE INDEX IF NOT EXISTS idx_connections_project_id ON connections(project_id);
CREATE INDEX IF NOT EXISTS idx_connections_source ON connections(source_module_id);
CREATE INDEX IF NOT EXISTS idx_connections_target ON connections(target_module_id);
CREATE INDEX IF NOT EXISTS idx_test_cases_module_id ON test_cases(module_id);
CREATE INDEX IF NOT EXISTS idx_test_results_test_case_id ON test_run_results(test_case_id);
CREATE INDEX IF NOT EXISTS idx_module_metrics_module_id ON module_metrics(module_id);
CREATE INDEX IF NOT EXISTS idx_module_metrics_timestamp ON module_metrics(module_id, timestamp);

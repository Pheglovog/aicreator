## ADDED Requirements

### Requirement: Settings panel for AI provider configuration
The system SHALL provide a settings panel accessible from the sidebar with fields for: API Base URL (e.g., `https://api.openai.com/v1`), API Key (password-masked input), and Model Name (e.g., `gpt-4o`). The panel SHALL have a "Save" button that persists settings to the backend. The API Key field SHALL have a toggle to use an environment variable (`OPENAI_API_KEY`) instead of a manually entered key.

#### Scenario: Open settings panel
- **WHEN** the user clicks the "Settings" button in the sidebar
- **THEN** the system SHALL open the settings panel showing current AI provider configuration
- **AND** the API Key field SHALL show masked dots (••••) if a key is saved

#### Scenario: Save settings
- **WHEN** the user fills in API Base URL, Model Name, and API Key, then clicks "Save"
- **THEN** the system SHALL persist settings to the backend via `PUT /api/v1/settings`
- **AND** a success indicator SHALL be displayed

#### Scenario: Use environment variable for API key
- **WHEN** the user toggles "Use environment variable" for the API Key field
- **THEN** the manual API Key input SHALL be disabled
- **AND** the system SHALL display "Will read from OPENAI_API_KEY env var"
- **AND** saving SHALL store `apiKeySource: "env"` instead of a raw key

#### Scenario: Test connection
- **WHEN** the user clicks "Test Connection" after configuring settings
- **THEN** the system SHALL send a test request to the configured API endpoint
- **AND** display "Connection successful" or an error message

### Requirement: Settings persistence backend
The backend SHALL provide `GET /api/v1/settings` and `PUT /api/v1/settings` endpoints. Settings SHALL be stored in a `settings` database table with key-value pairs. The API key SHALL be masked in GET responses (never return the raw key).

#### Scenario: Get settings
- **WHEN** a client sends `GET /api/v1/settings`
- **THEN** the backend SHALL return `{ apiUrl: "...", modelName: "...", apiKeySet: true/false, apiKeySource: "manual"|"env" }`
- **AND** the response SHALL NOT include the raw API key value

#### Scenario: Update settings
- **WHEN** a client sends `PUT /api/v1/settings` with `{ apiUrl, modelName, apiKey?, apiKeySource }`
- **THEN** the backend SHALL persist each value to the settings table
- **AND** return a 200 status

#### Scenario: Test connection endpoint
- **WHEN** a client sends `POST /api/v1/settings/test-connection`
- **THEN** the backend SHALL attempt a minimal API call to the configured endpoint
- **AND** return `{ success: true }` or `{ success: false, error: "..." }`

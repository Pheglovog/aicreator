## ADDED Requirements

### Requirement: OpenAI Chat Completions streaming client
The backend SHALL implement an OpenAI-compatible Chat Completions client that supports streaming responses. The client SHALL read configuration (base URL, API key, model name) from the settings table, falling back to environment variables (`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`) for any missing values. The client SHALL send requests to `POST <baseURL>/chat/completions` with `stream: true` and forward SSE chunks to the frontend.

#### Scenario: Generate code with OpenAI provider
- **WHEN** the AI generator is invoked and settings specify an OpenAI-compatible API URL
- **THEN** the backend SHALL call the OpenAI Chat Completions endpoint with the constructed prompt
- **AND** stream response chunks as SSE events to the frontend

#### Scenario: Fallback to env vars
- **WHEN** settings have no API URL configured but `OPENAI_BASE_URL` env var is set
- **THEN** the backend SHALL use the env var value as the API base URL

#### Scenario: No API key available
- **WHEN** no API key is found in either settings or `OPENAI_API_KEY` env var
- **THEN** the backend SHALL fall back to the existing Gemini provider or return a stub response

#### Scenario: Streaming response format
- **WHEN** the OpenAI API returns streaming chunks
- **THEN** each chunk SHALL be forwarded as an SSE event with type `code_chunk`
- **AND** the final chunk SHALL trigger an SSE event with type `complete`

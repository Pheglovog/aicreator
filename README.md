# AICreator

AI-powered modular programming platform. Define modules by their input/output schemas, connect them visually, and let AI generate the implementation code.

## Tech Stack

- **Backend**: Go + sqlc + SQLite
- **Frontend**: React + ReactFlow + Zustand + Monaco Editor + Recharts
- **API**: OpenAPI 3.0 spec, auto-generated types for both frontend and backend
- **AI**: Google Gemini API (configurable via `GEMINI_API_KEY`)

## Project Structure

```
AICreator/
├── backend/              # Go backend
│   ├── cmd/server/       # HTTP server entry point
│   ├── internal/
│   │   ├── ai/           # AI code generation (prompt builder, SSE streaming)
│   │   ├── config/       # Configuration
│   │   ├── db/           # Database (sqlc generated code + migrations)
│   │   ├── runtime/      # Module runtime (Go/TypeScript/Python runners)
│   │   └── service/      # Business logic (connection validation)
│   └── api/              # OpenAPI spec + generated Go types
├── frontend/             # React frontend
│   └── src/
│       ├── api/          # API client
│       ├── components/   # React components
│       │   ├── editor/   # ReactFlow node editor
│       │   └── module-inspector/  # Module inspector panel (6 tabs)
│       └── stores/       # Zustand state management
└── openspec/             # Development specs
```

## Getting Started

### Prerequisites

- Go 1.22+
- Node.js 18+
- npm

### Backend

```bash
cd backend
go run cmd/server/main.go
```

The server starts on port 8080 by default. Set `GEMINI_API_KEY` environment variable for AI code generation.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server starts on port 3000 and proxies API requests to the backend.

## Features

- **Project Management**: Create projects with Constitution documents (goals, constraints, architecture decisions)
- **Module System**: Define modules with input/output JSON schemas, supporting Go/TypeScript/Python
- **Visual Node Editor**: Drag-and-drop ReactFlow canvas with dynamic handles from schemas
- **AI Code Generation**: Four-layer prompt architecture with SSE streaming
- **Connection Validation**: Schema compatibility checking and cycle detection
- **Module Runtime**: Execute modules via JSON-over-stdio protocol
- **Pipeline Execution**: Topological sort-based module pipeline
- **Test System**: Create test cases, run against modules, track pass/fail status
- **Metrics**: Execution time and memory usage tracking with heatmap overlay

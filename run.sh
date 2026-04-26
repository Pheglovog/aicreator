#!/bin/bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
DB_DIR="$ROOT_DIR/data"

# Ensure Go bin is in PATH
export PATH="$PATH:$(go env GOPATH)/bin"

# Kill existing processes on target ports
for PORT in 8080 3000; do
  PID=$(lsof -ti:$PORT 2>/dev/null | head -1)
  if [ -n "$PID" ]; then
    kill "$PID" 2>/dev/null
    sleep 0.5
  fi
done

# Regenerate API interfaces from OpenAPI spec (skip if you want to use checked-in generated code)
if [ "${REGEN_API:-}" = "1" ]; then
  echo "Regenerating API interfaces..."
  (cd "$ROOT_DIR/backend/api" && oapi-codegen --config oapi-codegen.yaml openapi.yaml)
  echo "API interfaces regenerated."
fi

mkdir -p "$DB_DIR"

# Backend
export DB_PATH="$DB_DIR/aicreator.db"
export PORT="8080"
echo "Starting backend on :$PORT ..."
(cd "$ROOT_DIR/backend" && go run ./cmd/server/) &
BACKEND_PID=$!

# Wait for backend to be ready
echo "Waiting for backend to be ready..."
for i in $(seq 1 30); do
  if curl -s "http://localhost:$PORT/api/v1/projects" >/dev/null 2>&1; then
    echo "Backend is ready!"
    break
  fi
  if [ $i -eq 30 ]; then
    echo "Warning: backend did not become ready in time, starting frontend anyway..."
  fi
  sleep 1
done

# Frontend
echo "Starting frontend ..."
(cd "$ROOT_DIR/frontend" && npx vite) &
FRONTEND_PID=$!

cleanup() {
  echo "Shutting down..."
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
  wait $BACKEND_PID $FRONTEND_PID 2>/dev/null
}
trap cleanup EXIT INT TERM

echo ""
echo "Backend:  http://localhost:$PORT"
echo "Frontend: http://localhost:3000"
echo "Press Ctrl+C to stop."
wait

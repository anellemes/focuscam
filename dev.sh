#!/usr/bin/env bash
# Convenience script: runs backend (FastAPI) and frontend (Vite) together.
# Requires: backend/venv already created (see backend/README section in root README),
# and frontend/node_modules already installed (npm install inside frontend/).

set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cleanup() {
  echo "Stopping FocusCam dev servers..."
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
}
trap cleanup EXIT

echo "Starting backend on http://localhost:8000 ..."
(
  cd "$ROOT_DIR/backend"
  source venv/bin/activate
  uvicorn app.main:app --reload --port 8000
) &
BACKEND_PID=$!

echo "Starting frontend on http://localhost:5173 ..."
(
  cd "$ROOT_DIR/frontend"
  npm run dev
) &
FRONTEND_PID=$!

wait

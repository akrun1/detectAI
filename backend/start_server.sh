#!/usr/bin/env bash
# ──────────────────────────────────────────────
# Start the detectAI backend (port 3001)
# ──────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Kill any existing instance on port 3001
lsof -ti :3001 | xargs kill -9 2>/dev/null && echo "Stopped previous instance on :3001"

echo "Starting detectAI backend at http://localhost:3001 ..."
node server.js

#!/usr/bin/env bash
# Start both signaling-server and client services

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=== Starting services ==="

# Start signaling-server in background
echo "Starting signaling-server..."
cd "$SCRIPT_DIR/packages/signaling-server"
npm start &
SIGNALING_PID=$!

# Wait a moment for signaling-server to bind
sleep 1

# Start client in background
echo "Starting client..."
cd "$SCRIPT_DIR/packages/client"
npm run dev &
CLIENT_PID=$!

echo ""
echo "Services started:"
echo "  signaling-server  (PID: $SIGNALING_PID)"
echo "  client            (PID: $CLIENT_PID)"
echo ""
echo "Press Ctrl+C to stop all services."

# Trap SIGINT/SIGTERM to kill child processes
trap 'echo "Stopping services..."; kill $SIGNALING_PID $CLIENT_PID 2>/dev/null; wait' SIGINT SIGTERM

wait

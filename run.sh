#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

case "${1:-start}" in
  start)
    echo "🔨 Building Docker image..."
    docker compose build
    echo "🚀 Starting server on http://localhost:8081"
    docker compose up -d
    echo "✅ Course is running at http://localhost:8081"
    echo "   Logs: docker compose logs -f"
    ;;
  stop)
    echo "⏹ Stopping server..."
    docker compose down
    echo "✅ Stopped"
    ;;
  restart)
    echo "🔄 Restarting..."
    docker compose down
    docker compose up -d --build
    echo "✅ Running at http://localhost:8081"
    ;;
  logs)
    docker compose logs -f
    ;;
  status)
    docker compose ps
    ;;
  *)
    echo "Usage: $0 {start|stop|restart|logs|status}"
    exit 1
    ;;
esac

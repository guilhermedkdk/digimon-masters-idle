#!/usr/bin/env bash
# Brings the server to the latest main: pull, rebuild what changed, restart it. The API runs the
# new migrations when it starts.
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --ff-only
docker compose -f deploy/compose.yml up -d --build --remove-orphans
docker image prune -f
docker compose -f deploy/compose.yml ps

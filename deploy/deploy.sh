#!/usr/bin/env bash
# Update-Deploy für hundefuehrerschein — auf dem Server in /opt/apps/hundefuehrerschein/repo ausführen.
# Holt den neuesten Stand, baut das Image neu und prüft den Container-Health.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> git pull"
git pull --ff-only origin main

echo "==> docker compose up (build)"
docker compose -f docker-compose.prod.yml up -d --build

echo "==> Healthcheck (localhost:3007)"
for i in $(seq 1 18); do
  if curl -fsS http://127.0.0.1:3007/ >/dev/null 2>&1; then
    echo "OK: Container läuft und antwortet."
    docker compose -f docker-compose.prod.yml ps
    exit 0
  fi
  sleep 5
done

echo "FEHLER: Healthcheck nach 90s fehlgeschlagen." >&2
docker compose -f docker-compose.prod.yml logs --tail=50 >&2 || true
exit 1

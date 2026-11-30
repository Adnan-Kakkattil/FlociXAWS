#!/usr/bin/env bash
# Start Floci in WSL Docker (in-process services; no docker.sock required).
set -euo pipefail
NAME=floci
IMAGE=floci/floci:latest

if docker ps -a --format '{{.Names}}' | grep -qx "$NAME"; then
  docker start "$NAME" >/dev/null || true
else
  docker run -d --name "$NAME" --restart unless-stopped \
    -p 4566:4566 \
    -e FLOCI_BASE_URL=http://127.0.0.1:4566 \
    -e AWS_DEFAULT_REGION=ap-south-1 \
    "$IMAGE"
fi

echo "Waiting for Floci health…"
for i in $(seq 1 30); do
  if curl -sf http://127.0.0.1:4566/_floci/health >/dev/null; then
    curl -s http://127.0.0.1:4566/_floci/health | head -c 200
    echo
    echo "Floci ready on http://localhost:4566"
    exit 0
  fi
  sleep 1
done
echo "Floci did not become healthy" >&2
docker logs "$NAME" 2>&1 | tail -40
exit 1

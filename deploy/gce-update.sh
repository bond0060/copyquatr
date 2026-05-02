#!/usr/bin/env bash
# Pull latest and rebuild (same VM, same repo clone).
# Usage:  cd copyquatr && bash deploy/gce-update.sh
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

IMAGE="${IMAGE:-copyquartr}"
CONTAINER="${CONTAINER:-copyquartr-web}"
HOST_PORT="${HOST_PORT:-80}"

d() {
  if docker info >/dev/null 2>&1; then
    docker "$@"
  else
    sudo docker "$@"
  fi
}

git pull --ff-only
d build -t "$IMAGE" .
d rm -f "$CONTAINER" 2>/dev/null || true
d run -d \
  --name "$CONTAINER" \
  --restart unless-stopped \
  -p "${HOST_PORT}:8080" \
  "$IMAGE"

IP="$(curl -fsS --connect-timeout 3 ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')"
echo ">>> Updated. http://${IP}:${HOST_PORT}/"

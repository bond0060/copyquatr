#!/usr/bin/env bash
# First-time setup on Ubuntu/Debian (e.g. Google Compute Engine VM).
# Usage (on the server):
#   git clone https://github.com/bond0060/copyquatr.git
#   cd copyquatr
#   bash deploy/gce-first-install.sh
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

if [[ ! -d .git ]]; then
  echo "Run this inside the cloned repo (missing .git in $REPO_ROOT)."
  exit 1
fi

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

if ! command -v docker >/dev/null 2>&1; then
  echo ">>> Installing Docker + git..."
  sudo apt-get update -y
  sudo apt-get install -y ca-certificates curl git docker.io
  sudo systemctl enable --now docker || true
  sudo usermod -aG docker "$USER" 2>/dev/null || true
fi

echo ">>> Building image (runs npm run sync:next-events during build)..."
d build -t "$IMAGE" .

d rm -f "$CONTAINER" 2>/dev/null || true
echo ">>> Starting container (host :$HOST_PORT -> app :8080)..."
d run -d \
  --name "$CONTAINER" \
  --restart unless-stopped \
  -p "${HOST_PORT}:8080" \
  "$IMAGE"

IP="$(curl -fsS --connect-timeout 3 ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')"
echo ">>> Done. Try: http://${IP}:${HOST_PORT}/"
echo ">>> GCP: allow ingress tcp:${HOST_PORT} on this VM's VPC firewall / network tags."

#!/usr/bin/env bash
# Same as gce-first-install.sh but defaults HOST_PORT=8080 so you can share a VM
# where port 80 is already used (e.g. another Nginx / app).
# Usage (on the server, inside clone):
#   cd copyquatr && bash deploy/gce-shared-vm-install.sh
set -euo pipefail
export HOST_PORT="${HOST_PORT:-8080}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec bash "$SCRIPT_DIR/gce-first-install.sh"

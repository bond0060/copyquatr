#!/usr/bin/env bash
# Same as gce-update.sh but defaults HOST_PORT=8080 for shared-VM installs.
# Usage:  cd copyquatr && bash deploy/gce-shared-vm-update.sh
set -euo pipefail
export HOST_PORT="${HOST_PORT:-8080}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec bash "$SCRIPT_DIR/gce-update.sh"

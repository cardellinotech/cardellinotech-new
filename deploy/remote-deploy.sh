#!/usr/bin/env bash
# Registry token arrives on stdin, never in the command line or app directory.
set -euo pipefail
target=${1:?Missing SHA}
registry_user=${2:?Missing registry user}
[[ $target =~ ^[0-9a-f]{40}$ && $registry_user =~ ^[a-zA-Z0-9_-]+$ ]] || exit 1
DOCKER_CONFIG=$(mktemp -d /tmp/cardellinotech-ghcr.XXXXXX)
export DOCKER_CONFIG
trap 'rm -rf "$DOCKER_CONFIG"' EXIT
docker login ghcr.io -u "$registry_user" --password-stdin >/dev/null
bash /opt/cardellinotech/rollout.sh "$target"

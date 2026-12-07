#!/usr/bin/env bash
# Run from /opt/cardellinotech as the deploy user. No root / nginx changes.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
target=${1:?Usage: bash rollout.sh FULL_GIT_SHA}
[[ $target =~ ^[0-9a-f]{40}$ ]] || { echo 'Expected a full Git SHA.' >&2; exit 1; }
exec 9>.rollout.lock
flock -n 9 || { echo 'Another rollout is running.' >&2; exit 1; }
[[ -d /run/cardellinotech/app ]] || { echo 'Install host log configuration first.' >&2; exit 1; }
[[ $(findmnt -n -o FSTYPE --mountpoint /run/cardellinotech) == tmpfs ]] || {
  echo 'Dedicated RAM log mount is missing.' >&2; exit 1;
}
systemctl is-active --quiet cardellinotech-logrotate.timer || {
  echo 'Log deletion timer is inactive.' >&2; exit 1;
}
if systemctl is-failed --quiet cardellinotech-logrotate.service; then
  echo 'Log deletion failed; repair it before deploying.' >&2; exit 1;
fi
[[ -z $(swapon --noheadings --show) ]] || { echo 'Review swap before deploying.' >&2; exit 1; }
previous=''
if [[ -f current-sha ]]; then
  previous=$(cat current-sha)
  [[ $previous =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid current-sha.' >&2; exit 1; }
fi
healthy() {
  local attempt id state
  for ((attempt=0; attempt<30; attempt++)); do
    id=$(docker compose ps -q app)
    state=$(docker inspect --format '{{.State.Health.Status}}' "$id" 2>/dev/null || true)
    if [[ $state == healthy ]] && curl --fail --silent --max-time 5 http://127.0.0.1:3001/api/health >/dev/null; then
      return 0
    fi
    sleep 3
  done
  return 1
}
export APP_TAG=$target
docker compose pull app
if docker compose up -d --no-deps app && healthy; then
  if [[ -n $previous && $previous != "$target" ]]; then printf '%s\n' "$previous" > previous-sha; fi
  printf '%s\n' "$target" > current-sha.tmp
  mv current-sha.tmp current-sha
  echo "Healthy: $target"
else
  echo 'Rollout failed; restoring previous image.' >&2
  if [[ -n $previous ]]; then
    export APP_TAG=$previous
    docker compose up -d --no-deps app
    healthy || { echo 'CRITICAL: rollback failed; inspect host.' >&2; exit 1; }
  else
    docker compose stop app
    echo 'First deployment failed; no previous image exists.' >&2
  fi
  exit 1
fi

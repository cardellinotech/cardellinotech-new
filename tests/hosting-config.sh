#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
# Everything below runs in a disposable Ubuntu container, never on the VPS.
docker run --rm -v "$PWD:/workspace:ro" ubuntu:24.04 bash -euo pipefail -c '
  apt-get update -qq >/dev/null
  apt-get install -y -qq nginx logrotate shellcheck curl systemd >/dev/null
  shellcheck /workspace/deploy/*.sh /workspace/tests/hosting-*.sh
  systemd-analyze verify /workspace/deploy/*.service /workspace/deploy/*.timer /workspace/deploy/*.mount
  bash /workspace/tests/hosting-rollout.sh
  mkdir -p /run/cardellinotech/{nginx,app} /tmp/nginx
  printf "events {}\nhttp { include /workspace/deploy/nginx/cardellinotech.conf; }\n" > /tmp/nginx.conf
  nginx -t -c /tmp/nginx.conf
  nginx -c /tmp/nginx.conf
  # Canonical redirect works even while the application is unavailable.
  test "$(curl -s -o /dev/null -w "%{redirect_url}" -H "Host: www.cardellino.tech" http://127.0.0.1/de)" = https://cardellino.tech/de
  nginx -s stop -c /tmp/nginx.conf
  install -o root -g root -m 0644 /workspace/deploy/logrotate.conf /tmp/cardellinotech-logrotate.conf
  # Simulate nine daily rotations; even idle runtime logs must expire.
  printf sentinel >/tmp/dkf.access.log
  for day in {0..8}; do
    printf "day-%s\n" "$day" >> /run/cardellinotech/app/runtime.log
    logrotate --force --state /tmp/rotation.state /tmp/cardellinotech-logrotate.conf
  done
  if cat /run/cardellinotech/app/runtime.log* | grep -q "day-[0-3]$"; then exit 1; fi
  cat /run/cardellinotech/app/runtime.log* | grep -q "day-8$"
  for idle in {1..6}; do
    logrotate --force --state /tmp/rotation.state /tmp/cardellinotech-logrotate.conf
  done
  if cat /run/cardellinotech/app/runtime.log* | grep -q day-; then exit 1; fi
  test "$(cat /tmp/dkf.access.log)" = sentinel
  echo "Nginx, shell and retention checks passed."
'

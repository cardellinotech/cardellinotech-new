#!/usr/bin/env bash
# Run only after host review; does not install/enable the public nginx vhost.
set -euo pipefail
[[ $EUID -eq 0 ]] || { echo 'Run as root.' >&2; exit 1; }
for tool in docker nginx logrotate systemd-tmpfiles findmnt swapon; do
  command -v "$tool" >/dev/null || { echo "Missing prerequisite: $tool" >&2; exit 1; }
done
docker compose version >/dev/null
[[ $(findmnt -n -o FSTYPE --target /run) == tmpfs ]] || {
  echo '/run must be tmpfs so logs stay outside disk backups.' >&2; exit 1;
}
[[ -z $(swapon --noheadings --show) ]] || {
  echo 'Review swap first: RAM-backed logs must not enter disk snapshots via swap.' >&2; exit 1;
}
source_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
install -m 0644 "$source_dir/run-cardellinotech.mount" /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now run-cardellinotech.mount
install -m 0644 "$source_dir/cardellinotech-tmpfiles.conf" /etc/tmpfiles.d/cardellinotech.conf
systemd-tmpfiles --create /etc/tmpfiles.d/cardellinotech.conf
install -m 0644 "$source_dir/logrotate.conf" /etc/cardellinotech-logrotate.conf
install -m 0644 "$source_dir/cardellinotech-logrotate.service" /etc/systemd/system/
install -m 0644 "$source_dir/cardellinotech-logrotate.timer" /etc/systemd/system/
logrotate --debug /etc/cardellinotech-logrotate.conf
systemctl daemon-reload
systemctl enable --now cardellinotech-logrotate.timer
systemctl start cardellinotech-logrotate.service
echo 'Log policy installed. Install the nginx vhost separately after the preflight review.'

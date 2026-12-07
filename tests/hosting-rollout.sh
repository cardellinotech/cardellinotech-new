#!/usr/bin/env bash
# Fault injection with fake Docker/curl; run only in the config-test container.
set -euo pipefail
workspace=$(mktemp -d)
trap 'rm -rf "$workspace"' EXIT
mkdir -p "$workspace/bin" /run/cardellinotech/app
cat > "$workspace/bin/docker" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
printf '%s %s\n' "$APP_TAG" "$*" >> "$MOCK_CALLS"
case "$1 $2" in
  'compose pull') [[ ${FAIL_PULL:-false} != true ]] ;;
  'compose ps') echo test-container ;;
  'inspect --format')
    if [[ ${FAIL_NEW:-false} == true && $APP_TAG == "$NEW_SHA" ]]; then echo unhealthy; else echo healthy; fi ;;
esac
EOF
printf '#!/usr/bin/env bash\nexit 0\n' > "$workspace/bin/curl"
cp "$workspace/bin/curl" "$workspace/bin/sleep"
cp "$workspace/bin/curl" "$workspace/bin/swapon"
cat > "$workspace/bin/findmnt" <<'EOF'
#!/usr/bin/env bash
echo "${MOCK_FS:-tmpfs}"
EOF
cat > "$workspace/bin/systemctl" <<'EOF'
#!/usr/bin/env bash
[[ $1 == is-active && ${TIMER_ACTIVE:-true} == true ]]
EOF
chmod +x "$workspace/bin/"*
export PATH="$workspace/bin:$PATH"
export OLD_SHA=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
export NEW_SHA=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
export MOCK_CALLS="$workspace/calls"
source_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../deploy" && pwd)
scenario() {
  mkdir "$workspace/$1"
  cp "$source_dir/rollout.sh" "$workspace/$1/rollout.sh"
  : > "$MOCK_CALLS"
}
scenario success
printf '%s\n' "$OLD_SHA" > "$workspace/success/current-sha"
bash "$workspace/success/rollout.sh" "$NEW_SHA"
[[ $(cat "$workspace/success/current-sha") == "$NEW_SHA" ]]
[[ $(cat "$workspace/success/previous-sha") == "$OLD_SHA" ]]

scenario rollback
printf '%s\n' "$OLD_SHA" > "$workspace/rollback/current-sha"
if FAIL_NEW=true bash "$workspace/rollback/rollout.sh" "$NEW_SHA"; then exit 1; fi
[[ $(cat "$workspace/rollback/current-sha") == "$OLD_SHA" ]]
grep -q "$OLD_SHA compose up -d --no-deps app" "$MOCK_CALLS"

scenario pull-failure
printf '%s\n' "$OLD_SHA" > "$workspace/pull-failure/current-sha"
if FAIL_PULL=true bash "$workspace/pull-failure/rollout.sh" "$NEW_SHA"; then exit 1; fi
[[ $(cat "$workspace/pull-failure/current-sha") == "$OLD_SHA" ]]
if grep -q 'compose up' "$MOCK_CALLS"; then exit 1; fi

scenario first-failure
if FAIL_NEW=true bash "$workspace/first-failure/rollout.sh" "$NEW_SHA"; then exit 1; fi
[[ ! -e $workspace/first-failure/current-sha ]]
grep -q 'compose stop app' "$MOCK_CALLS"

scenario invalid
if bash "$workspace/invalid/rollout.sh" 'latest'; then exit 1; fi
[[ ! -s $MOCK_CALLS ]]
scenario inactive-timer
if TIMER_ACTIVE=false bash "$workspace/inactive-timer/rollout.sh" "$NEW_SHA"; then exit 1; fi
[[ ! -s $MOCK_CALLS ]]
scenario disk-logs
if MOCK_FS=ext4 bash "$workspace/disk-logs/rollout.sh" "$NEW_SHA"; then exit 1; fi
[[ ! -s $MOCK_CALLS ]]
echo 'Rollout success, rollback, pull failure, failed first launch and invalid SHA tests passed.'

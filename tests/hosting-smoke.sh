#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
test_image=${TEST_IMAGE:-cardellinotech-hosting:test}
test_dir=$(mktemp -d)
project="cardellinotech-smoke-$$"
export APP_TAG=0000000000000000000000000000000000000000
cleanup() {
  docker compose -p "$project" -f deploy/compose.yaml -f "$test_dir/override.yaml" down --volumes >/dev/null
  rm -rf "$test_dir"
}
trap cleanup EXIT
cat > "$test_dir/override.yaml" <<EOF
services:
  app:
    image: $test_image
    ports: !override ['127.0.0.1:3011:3000']
    volumes: !override
      - type: tmpfs
        target: /logs
        tmpfs: {size: 8388608, mode: 01777}
EOF
docker compose -p "$project" -f deploy/compose.yaml -f "$test_dir/override.yaml" up -d --wait --wait-timeout 90
for path in /api/health /de /en /de/privacy /en/privacy /de/imprint /en/imprint; do
  curl --fail --silent --show-error "http://127.0.0.1:3011$path" >/dev/null
done
test "$(curl --silent --output /dev/null --write-out '%{http_code}' http://127.0.0.1:3011/fr)" = 404
test "$(curl --silent --output /dev/null --write-out '%{redirect_url}' http://127.0.0.1:3011/)" = 'http://127.0.0.1:3011/de'
curl --fail --silent --show-error 'http://127.0.0.1:3011/_next/image?url=%2Fimages%2Fdominic-cardellino.webp&w=640&q=75' >/dev/null
id=$(docker compose -p "$project" -f deploy/compose.yaml -f "$test_dir/override.yaml" ps -q app)
test "$(docker inspect --format '{{.HostConfig.LogConfig.Type}}' "$id")" = none
test "$(docker inspect --format '{{.HostConfig.ReadonlyRootfs}}' "$id")" = true
docker exec "$id" sh -c 'test "$(id -u)" = 1000 && test -s /logs/runtime.log'
echo 'Container smoke test passed, including native sharp image optimization.'

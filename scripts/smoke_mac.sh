#!/usr/bin/env bash
# Smoke-tests the packaged macOS apps in dist/: the signature is valid, the bundled Python and
# FFmpeg run, HTTPS certificate checks pass, and the app starts its backend headless.
#
#   scripts/smoke_mac.sh [--require-youtube-credentials]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REQUIRE_YOUTUBE=0
[ "${1:-}" = "--require-youtube-credentials" ] && REQUIRE_YOUTUBE=1

smoke_app() {
  local app="$1" arch="$2" runner=()
  echo "== Smoke test $app ($arch)"
  [ -d "$app" ] || { echo "Missing $app" >&2; exit 1; }
  codesign --verify --deep --strict "$app"

  local res="$app/Contents/Resources"
  for required in "$res/python/bin/python3" "$res/python/ssl/cacert.pem" "$res/ffmpeg/ffmpeg" \
    "$res/ffmpeg/ffprobe" "$res/app/scripts/web_ui.py" "$res/app/web/index.html" "$res/app-update.yml"; do
    [ -e "$required" ] || { echo "Missing packaged resource: $required" >&2; exit 1; }
  done
  if [ "$REQUIRE_YOUTUBE" = "1" ] && [ ! -s "$res/seed-data/youtube.oauth.seed.json" ]; then
    echo "Missing YouTube OAuth seed in $app" >&2
    exit 1
  fi

  if [ "$arch" = "x64" ] && [ "$(uname -m)" = "arm64" ]; then
    if arch -x86_64 /usr/bin/true 2>/dev/null; then
      runner=(arch -x86_64)
    else
      echo "Rosetta is not available: checked files and signature only for x64"
      return
    fi
  fi

  SSL_CERT_FILE="$res/python/ssl/cacert.pem" "${runner[@]}" "$res/python/bin/python3" - <<'PY'
import ssl, socket
ctx = ssl.create_default_context()
with socket.create_connection(("www.googleapis.com", 443), timeout=20) as sock:
    with ctx.wrap_socket(sock, server_hostname="www.googleapis.com") as tls:
        print("https ok", tls.version())
PY
  "${runner[@]}" "$res/ffmpeg/ffmpeg" -hide_banner -version | head -n 1

  local user_data
  user_data="$(mktemp -d "${TMPDIR:-/tmp}/castarro-smoke-$arch.XXXXXX")"
  STREAM_HEADLESS_SMOKE=1 STREAM_DISABLE_AUTO_UPDATE=1 STREAM_DESKTOP_USER_DATA_DIR="$user_data" \
    "${runner[@]}" "$app/Contents/MacOS/Castarro" &
  local pid=$! waited=0
  while kill -0 "$pid" 2>/dev/null && [ "$waited" -lt 120 ]; do
    sleep 1
    waited=$((waited + 1))
  done
  if kill -0 "$pid" 2>/dev/null; then
    kill "$pid" 2>/dev/null || true
    echo "Packaged app did not finish the headless smoke test in 120 s" >&2
    cat "$user_data"/logs/*.log 2>/dev/null || true
    exit 1
  fi
  if [ ! -s "$user_data/packaged-smoke-ok.json" ]; then
    echo "Packaged app backend did not become healthy" >&2
    cat "$user_data"/logs/*.log 2>/dev/null || true
    exit 1
  fi
  cat "$user_data/packaged-smoke-ok.json"
  rm -rf "$user_data"
}

smoke_app "$ROOT/dist/mac-arm64/Castarro.app" arm64
smoke_app "$ROOT/dist/mac/Castarro.app" x64
echo "macOS smoke tests passed"

#!/usr/bin/env bash
# Castarro headless boot launcher.
# Starts the Castarro backend after a reboot exactly the way the desktop app
# (desktop/main.js startBackend) does, so the 24/7 relays resume from the saved
# position in stream-relay-runtime.json without anyone logging in over RDP.
# When the desktop app is opened later it finds backend-info.json and attaches
# to this backend instead of starting a second one.
#
# The packaged app registers this script in the user's crontab as an @reboot
# entry (desktop/main.js ensureLinuxBootAutostart). It ships inside the .deb at
# <resources>/app/scripts/linux/, so it is replaced together with the app on updates.
set -u

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="${CASTARRO_RESOURCES_DIR:-$(cd "$SCRIPT_DIR/../../.." && pwd)}"
USER_DATA="$HOME/.config/Castarro"
DATA="$USER_DATA/data"
LOGS="$USER_DATA/logs"
INFO="$DATA/backend-info.json"
LEGACY_DATA="$HOME/.config/FFmpeg Live Streaming/data"
BOOT_LOG="$LOGS/boot-autostart.log"
NETWORK_WAIT_SECONDS=600

mkdir -p "$DATA" "$LOGS"
exec >>"$BOOT_LOG" 2>&1
log() { echo "[$(date '+%F %T %Z')] $*"; }

exec 9>"$DATA/.boot-autostart.lock"
if ! flock -n 9; then log "another launcher is already running; exiting"; exit 0; fi

backend_healthy() {
  local port
  port=$(python3 -c 'import json,sys; print(int(json.load(open(sys.argv[1]))["port"]))' "$INFO" 2>/dev/null) || return 1
  curl -fsS -m 5 "http://127.0.0.1:${port}/api/status" >/dev/null 2>&1
}

log "boot launcher started (uptime: $(cut -d' ' -f1 /proc/uptime)s)"

if backend_healthy; then
  log "backend already running and healthy; nothing to do"
  exit 0
fi

VERSION=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$APP_DIR/app/package.json" 2>/dev/null)
if [ -z "$VERSION" ]; then log "ERROR: cannot read installed Castarro version from $APP_DIR/app/package.json"; exit 1; fi
SAFE_VERSION=$(printf '%s' "$VERSION" | sed -E 's/[^A-Za-z0-9._-]+/-/g; s/^-+|-+$//g')
RUNTIME="$DATA/service-runtimes/$SAFE_VERSION"
CODE_ROOT="$APP_DIR/app"
[ -d "$APP_DIR/app.asar.unpacked" ] && CODE_ROOT="$APP_DIR/app.asar.unpacked"

copy_entry() { # mirrors copyRuntimeEntry: replace target with a copy of source, if source exists
  [ -e "$1" ] || return 0
  rm -rf "$2" && cp -a "$1" "$2"
}

# Prepare the per-version runtime the same way the desktop app does (prepareBackendRuntime).
MARKER_VERSION=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1])).get("appVersion",""))' "$RUNTIME/runtime-ready.json" 2>/dev/null)
if [ "$MARKER_VERSION" = "$VERSION" ]; then
  copy_entry "$APP_DIR/seed-data" "$RUNTIME/seed-data"
else
  log "preparing backend runtime for v$VERSION"
  TMP="$RUNTIME.tmp-$$"
  rm -rf "$TMP" && mkdir -p "$TMP/app"
  copy_entry "$CODE_ROOT/scripts" "$TMP/app/scripts"
  copy_entry "$CODE_ROOT/web" "$TMP/app/web"
  copy_entry "$APP_DIR/python" "$TMP/python"
  copy_entry "$APP_DIR/ffmpeg" "$TMP/ffmpeg"
  copy_entry "$APP_DIR/seed-data" "$TMP/seed-data"
  for f in package.json config.example.json README.md; do
    [ -f "$CODE_ROOT/$f" ] && cp -a "$CODE_ROOT/$f" "$TMP/app/$f"
  done
  printf '{\n  "appVersion": "%s",\n  "preparedAt": %s\n}\n' "$VERSION" "$(date +%s%3N)" >"$TMP/runtime-ready.json"
  rm -rf "$RUNTIME" && mv "$TMP" "$RUNTIME"
fi

BACKEND_CODE="$RUNTIME/app"
SCRIPTS="$BACKEND_CODE/scripts"
PYTHON=python3; [ -x "$RUNTIME/python/python" ] && PYTHON="$RUNTIME/python/python"
FFMPEG=ffmpeg;  [ -x "$RUNTIME/ffmpeg/ffmpeg" ] && FFMPEG="$RUNTIME/ffmpeg/ffmpeg"
FFPROBE=ffprobe; [ -x "$RUNTIME/ffmpeg/ffprobe" ] && FFPROBE="$RUNTIME/ffmpeg/ffprobe"
SEED_ROOT="$RUNTIME/seed-data"; [ -d "$LEGACY_DATA" ] && SEED_ROOT="$LEGACY_DATA"
OAUTH_SEED=""
for c in "$RUNTIME/seed-data/youtube.oauth.seed.json" "$SEED_ROOT/youtube.oauth.seed.json"; do
  [ -f "$c" ] && { OAUTH_SEED="$c"; break; }
done

# Wait for working internet (DNS + YouTube ingest reachable) so the first relay start succeeds.
waited=0
until getent hosts a.rtmp.youtube.com >/dev/null 2>&1 && timeout 5 bash -c '</dev/tcp/a.rtmp.youtube.com/1935' 2>/dev/null; do
  if [ "$waited" -ge "$NETWORK_WAIT_SECONDS" ]; then
    log "network still not ready after ${waited}s; starting backend anyway (the relay retries failed starts every 15s)"
    break
  fi
  sleep 5; waited=$((waited + 5))
done
[ "$waited" -lt "$NETWORK_WAIT_SECONDS" ] && log "network ready after ${waited}s"

# Re-check: the desktop app may have started a backend while we waited.
if backend_healthy; then log "backend came up while waiting for network; nothing to do"; exit 0; fi

PORT=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()')

BASE_PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/snap/bin"
[ "$FFMPEG" != ffmpeg ] && BASE_PATH="$(dirname "$FFMPEG"):$BASE_PATH"
ENV_VARS=(
  "HOME=$HOME" "USER=${USER:-$(id -un)}" "LANG=${LANG:-en_US.UTF-8}"
  "PATH=$BASE_PATH"
  "STREAM_UI_PORT=$PORT"
  "STREAM_APP_CODE_DIR=$BACKEND_CODE"
  "STREAM_APP_DATA_DIR=$DATA"
  "STREAM_WEB_ROOT=$BACKEND_CODE/web"
  "STREAM_LEGACY_ROOT=$SEED_ROOT"
  "PYTHONPATH=$SCRIPTS"
  "STREAM_FFMPEG_PATH=$FFMPEG"
  "STREAM_FFPROBE_PATH=$FFPROBE"
)
[ -n "$OAUTH_SEED" ] && ENV_VARS+=("STREAM_YOUTUBE_OAUTH_SEED=$OAUTH_SEED")

cd "$DATA" || exit 1
env -i "${ENV_VARS[@]}" setsid "$PYTHON" "$SCRIPTS/web_ui.py" \
  </dev/null >>"$LOGS/backend.out.log" 2>>"$LOGS/backend.err.log" 9>&- &
PID=$!

# Same format desktop/main.js writeBackendInfo uses, so the UI attaches to this backend.
TMP_INFO="$INFO.tmp-$$"
printf '{\n  "pid": %s,\n  "port": %s,\n  "appVersion": "%s",\n  "startedAt": %s\n}\n' "$PID" "$PORT" "$VERSION" "$(date +%s%3N)" >"$TMP_INFO"
mv "$TMP_INFO" "$INFO"
log "started backend v$VERSION pid=$PID port=$PORT"

for _ in $(seq 1 60); do
  if curl -fsS -m 5 "http://127.0.0.1:${PORT}/api/status" >/dev/null 2>&1; then
    log "backend healthy; relays resume from saved position"
    exit 0
  fi
  kill -0 "$PID" 2>/dev/null || { log "ERROR: backend exited during startup; see $LOGS/backend.err.log"; exit 1; }
  sleep 2
done
log "ERROR: backend did not answer /api/status within 120s"
exit 1

#!/usr/bin/env bash
# Castarro launcher for macOS and Linux (runs the app from source).
# macOS users can double-click start.command instead, which calls this file.
#
# Needs: Node.js 18+, Python 3.9+, FFmpeg (ffmpeg + ffprobe).
# Your keys go in .env (created from .env.example on first run).

set -u
cd "$(dirname "$0")" || exit 1

OS="$(uname -s)"
MISSING=0

hint() {
  # $1 = macOS command, $2 = Linux command, $3 = website
  if [ "$OS" = "Darwin" ]; then
    echo "    Install on macOS:  $1"
  else
    echo "    Install on Linux:  $2"
  fi
  echo "    Or download:       $3"
}

echo "Castarro: checking requirements..."

# Node.js + npm
if command -v node >/dev/null 2>&1 && command -v npm >/dev/null 2>&1 \
  && node -e 'process.exit(parseInt(process.versions.node) >= 18 ? 0 : 1)' >/dev/null 2>&1; then
  echo "  [ok] Node.js $(node --version)"
else
  echo "  [missing] Node.js 18 or newer"
  hint "brew install node" "sudo apt install nodejs npm" "https://nodejs.org"
  MISSING=1
fi

# Python 3.9+
PY=""
for candidate in desktop/resources/python/bin/python3 python3 python; do
  if command -v "$candidate" >/dev/null 2>&1 \
    && "$candidate" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)' >/dev/null 2>&1; then
    PY="$(command -v "$candidate")"
    break
  fi
done
if [ -n "$PY" ]; then
  echo "  [ok] Python $("$PY" -c 'import platform; print(platform.python_version())')"
else
  echo "  [missing] Python 3.9 or newer"
  hint "brew install python" "sudo apt install python3" "https://www.python.org/downloads/"
  MISSING=1
fi

# FFmpeg + FFprobe
for tool in ffmpeg ffprobe; do
  if [ -x "desktop/resources/ffmpeg/$tool" ] || command -v "$tool" >/dev/null 2>&1; then
    echo "  [ok] $tool"
  else
    echo "  [missing] $tool"
    hint "brew install ffmpeg" "sudo apt install ffmpeg" "https://ffmpeg.org/download.html"
    MISSING=1
  fi
done

if [ "$MISSING" -ne 0 ]; then
  echo
  echo "Install the missing items above, then run this launcher again."
  exit 1
fi

if [ "${1:-}" = "--check" ]; then
  echo
  echo "All requirements found."
  exit 0
fi

# Personal settings file (never uploaded to GitHub)
if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
  echo
  echo "Created .env from .env.example. Add your own keys there if you use YouTube API features."
fi

# App dependencies (first run only)
if [ ! -d node_modules/electron ]; then
  echo
  echo "Installing app dependencies (first run only)..."
  npm install --no-fund --no-audit || { echo "npm install failed."; exit 1; }
fi

export STREAM_PYTHON="$PY"

echo
echo "Starting Castarro..."
if [ "$OS" = "Linux" ]; then
  exec npx electron . --no-sandbox "$@"
else
  exec npx electron . "$@"
fi

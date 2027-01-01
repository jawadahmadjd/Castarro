#!/usr/bin/env bash
# Bundles a portable Python and static FFmpeg/FFprobe into the macOS app, one set per CPU.
#
#   scripts/package_runtime_mac.sh            # both arm64 (Apple Silicon) and x64 (Intel)
#   scripts/package_runtime_mac.sh arm64      # one architecture
#
# Output: desktop/resources/mac-<arch>/{python,ffmpeg}. electron-builder picks the folder
# that matches the architecture it is building (see build.mac.extraResources).
set -Eeuo pipefail
trap 'echo "::error file=scripts/package_runtime_mac.sh,line=$LINENO::failed (exit $?): $BASH_COMMAND"' ERR

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CACHE="$ROOT/.runtime/package-cache/mac"
PBS_TAG="${CASTARRO_MAC_PBS_TAG:-20261215}"
PY_VERSION="${CASTARRO_MAC_PYTHON_VERSION:-3.13.18}"
PY_MINOR="${PY_VERSION%.*}"
FFMPEG_BASE="${CASTARRO_MAC_FFMPEG_BASE:-https://ffmpeg.martin-riedl.de/redirect/latest/macos}"

ARCHES=("$@")
if [ "${#ARCHES[@]}" -eq 0 ]; then ARCHES=(arm64 x64); fi

mkdir -p "$CACHE"

first_line() { printf '%s\n' "${1%%$'\n'*}"; }

download() {
  local url="$1" out="$2"
  if [ -s "$out" ]; then
    echo "Using cached $(basename "$out")"
    return
  fi
  echo "Downloading $url"
  curl --fail --location --retry 5 --retry-delay 5 --silent --show-error -o "$out.part" "$url"
  mv "$out.part" "$out"
}

# Replace every symlink with a real copy: the backend runtime is copied out of the app
# bundle, and a symlink would otherwise keep pointing back into the old app.
dereference_symlinks() {
  local link
  while IFS= read -r link; do
    if [ -e "$link" ]; then
      cp -RL "$link" "$link.deref"
      rm "$link"
      mv "$link.deref" "$link"
    else
      rm "$link"
    fi
  done < <(find "$1" -type l)
}

bundle_python() {
  local arch="$1" dest="$2" triple
  case "$arch" in
    arm64) triple="aarch64-apple-darwin" ;;
    x64) triple="x86_64-apple-darwin" ;;
    *) echo "Unknown arch $arch" >&2; exit 1 ;;
  esac
  local name="cpython-${PY_VERSION}+${PBS_TAG}-${triple}-install_only_stripped.tar.gz"
  local archive="$CACHE/$name"
  download "https://github.com/astral-sh/python-build-standalone/releases/download/${PBS_TAG}/${name}" "$archive"

  rm -rf "$dest"
  mkdir -p "$dest"
  tar -xzf "$archive" -C "$dest" --strip-components 1

  local lib="$dest/lib/python${PY_MINOR}"
  # Trust store: this Python has no CA certificates of its own, so ship Mozilla's bundle
  # (from the bundled pip) and point SSL_CERT_FILE at it (desktop/main.js does that).
  mkdir -p "$dest/ssl"
  local certs
  certs="$(find "$lib/site-packages" -path "*certifi/cacert.pem" | head -n 1 || true)"
  if [ -n "$certs" ]; then
    cp "$certs" "$dest/ssl/cacert.pem"
  elif [ -f /etc/ssl/cert.pem ]; then
    cp /etc/ssl/cert.pem "$dest/ssl/cacert.pem"
  else
    echo "No CA certificate bundle found for Python" >&2
    exit 1
  fi

  # The backend uses only the standard library: drop the GUI toolkit, tests, pip and headers.
  rm -rf "$dest/include" "$dest/share" "$dest/lib/pkgconfig" \
    "$dest"/lib/tcl* "$dest"/lib/tk* "$dest"/lib/itcl* "$dest"/lib/thread* \
    "$dest"/lib/libtcl* "$dest"/lib/libtk* \
    "$lib/test" "$lib/idlelib" "$lib/tkinter" "$lib/turtledemo" "$lib/ensurepip" \
    "$lib"/config-* "$lib"/site-packages/pip* \
    "$lib"/lib-dynload/_tkinter*

  # bin/python3 is a symlink to python3.13: make the real binary python3 and drop the rest.
  (
    cd "$dest/bin"
    if [ -L python3 ]; then rm python3; fi
    mv "python${PY_MINOR}" python3
    find . -maxdepth 1 ! -name python3 ! -name . -exec rm -rf {} +
  )
  dereference_symlinks "$dest"
  chmod 755 "$dest/bin/python3"
}

bundle_ffmpeg() {
  local arch="$1" dest="$2" farch tool
  case "$arch" in
    arm64) farch="arm64" ;;
    x64) farch="amd64" ;;
  esac
  rm -rf "$dest"
  mkdir -p "$dest"
  for tool in ffmpeg ffprobe; do
    local archive="$CACHE/${tool}-${farch}.zip"
    download "$FFMPEG_BASE/$farch/release/$tool.zip" "$archive"
    unzip -o -q "$archive" -d "$dest"
    chmod 755 "$dest/$tool"
  done
  cat > "$dest/README-macOS.txt" <<'EOF'
FFmpeg and FFprobe static builds for macOS from https://ffmpeg.martin-riedl.de
FFmpeg is licensed under the GNU GPL / LGPL: https://ffmpeg.org/legal.html
EOF
}

verify() {
  local arch="$1" out="$2" want
  case "$arch" in
    arm64) want="arm64" ;;
    x64) want="x86_64" ;;
  esac
  for bin in "$out/python/bin/python3" "$out/ffmpeg/ffmpeg" "$out/ffmpeg/ffprobe"; do
    [ -x "$bin" ] || { echo "Missing $bin" >&2; exit 1; }
    if command -v lipo >/dev/null 2>&1; then
      local archs
      archs="$(lipo -archs "$bin")"
      case " $archs " in
        *" $want "*) ;;
        *) echo "$bin is not $want: $archs" >&2; exit 1 ;;
      esac
    fi
  done
  # Run the tools when this machine can (natively, or under Rosetta for x64 on Apple Silicon).
  local runner=()
  if [ "$(uname -s)" = "Darwin" ]; then
    if [ "$arch" = "x64" ] && [ "$(uname -m)" = "arm64" ]; then
      if arch -x86_64 /usr/bin/true 2>/dev/null; then runner=(arch -x86_64); else
        echo "Rosetta not available: skipping run check for x64"; return; fi
    fi
    SSL_CERT_FILE="$out/python/ssl/cacert.pem" ${runner[@]+"${runner[@]}"} "$out/python/bin/python3" -c \
      "import ssl, sqlite3, json, urllib.request, zoneinfo; ssl.create_default_context(); print('python ok', ssl.OPENSSL_VERSION)"
    first_line "$(${runner[@]+"${runner[@]}"} "$out/ffmpeg/ffmpeg" -hide_banner -version)"
    first_line "$(${runner[@]+"${runner[@]}"} "$out/ffmpeg/ffprobe" -hide_banner -version)"
  fi
}

# Ad-hoc signing happens later for the whole app (scripts/mac_after_pack.js).
for arch in "${ARCHES[@]}"; do
  out="$ROOT/desktop/resources/mac-$arch"
  echo "== macOS runtime for $arch -> $out"
  bundle_python "$arch" "$out/python"
  bundle_ffmpeg "$arch" "$out/ffmpeg"
  verify "$arch" "$out"
  du -sh "$out/python" "$out/ffmpeg"
done

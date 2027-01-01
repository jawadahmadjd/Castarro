#!/usr/bin/env bash
# Castarro launcher for macOS: double-click this file in Finder.
# If macOS says it can't be opened, right-click it and choose Open once,
# or run this in Terminal:  chmod +x start.command start.sh

cd "$(dirname "$0")" || exit 1
bash ./start.sh "$@"
status=$?
if [ "$status" -ne 0 ]; then
  echo
  read -r -n 1 -p "Press any key to close this window..."
fi
exit "$status"

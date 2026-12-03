#!/usr/bin/env bash
# Copies the parts of The Current that Sentinel builds on, and records which
# engine commit they came from:
#   native/src/core headers  -> native/src/current/
#   kit/addons/current_kit   -> game/addons/current_kit/
#
#   native/tools/sync_current.sh [path/to/current-game-engine-]
#
# Both copies are generated: edit them in The Current, then sync.
set -eu
cd "$(dirname "$0")/.."
SRC=${1:-${CURRENT:-../../current-game-engine-}}
FILES="dmath.h drandom.h"
mkdir -p src/current
for f in $FILES; do cp "$SRC/native/src/core/$f" "src/current/$f"; done
rm -rf ../game/addons/current_kit
cp -R "$SRC/kit/addons/current_kit" ../game/addons/current_kit
rev=$(git -C "$SRC" rev-parse --short HEAD 2>/dev/null || echo unknown)
dirty=$(git -C "$SRC" status --porcelain -- native/src/core kit/addons 2>/dev/null | head -1)
{
  echo "These files are copied from The Current (native/src/core) by native/tools/sync_current.sh."
  echo "Do not edit them here."
  echo
  echo "engine commit: $rev${dirty:+ (with uncommitted changes)}"
  echo "files: $FILES"
  echo "also: game/addons/current_kit (from kit/addons/current_kit)"
} > src/current/README.txt
echo "synced $FILES and current_kit from The Current $rev${dirty:+ (uncommitted changes)}"

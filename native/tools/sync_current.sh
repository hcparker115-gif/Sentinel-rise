#!/usr/bin/env bash
# Copies The Current's engine-free headers that Sentinel's native code builds on
# into src/current/, and records which engine commit they came from.
#
#   native/tools/sync_current.sh [path/to/current-game-engine-]
#
# The files in src/current/ are generated: edit them in The Current, then sync.
set -eu
cd "$(dirname "$0")/.."
SRC=${1:-${CURRENT:-../../current-game-engine-}}
FILES="dmath.h drandom.h"
mkdir -p src/current
for f in $FILES; do cp "$SRC/native/src/core/$f" "src/current/$f"; done
rev=$(git -C "$SRC" rev-parse --short HEAD 2>/dev/null || echo unknown)
dirty=$(git -C "$SRC" status --porcelain -- native/src/core 2>/dev/null | head -1)
{
  echo "These files are copied from The Current (native/src/core) by native/tools/sync_current.sh."
  echo "Do not edit them here."
  echo
  echo "engine commit: $rev${dirty:+ (with uncommitted changes)}"
  echo "files: $FILES"
} > src/current/README.txt
echo "synced $FILES from The Current $rev${dirty:+ (uncommitted changes)}"

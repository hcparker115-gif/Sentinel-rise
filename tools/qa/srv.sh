#!/bin/bash
# Run a command with the game served on http://localhost:8765 for its duration.
#   tools/qa/srv.sh python3 tools/qa/first.py
# Scripts load http://localhost:8765/index_test.html, so build first: python3 src/build.py
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
(cd "$ROOT" && python3 -m http.server 8765 >/dev/null 2>&1) &
S=$!; sleep 1; cd "$ROOT"; "$@"; R=$?; kill $S; exit $R

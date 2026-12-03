#!/usr/bin/env bash
# Builds and runs every Sentinel Rise golden test against recordings of the original game:
#   maps     all 20 generated maps, tile for tile
#   sim      20 recorded missions (every map), 1,000 state checksums each plus every command result
#   regions  45 endless-world regions (reference recorded from the port after it matched the original)
set -eu
cd "$(dirname "$0")/.."
CXX=${CXX:-g++}
mkdir -p build
SRC="src/sim/content.cpp src/sim/sim_cmd.cpp src/sim/sim_combat.cpp src/sim/sim_tick.cpp src/sim/sim_world.cpp src/world/mapgen.cpp"
$CXX -O2 -std=c++17 -ffp-contract=off -o build/golden_maps tests/golden_maps.cpp src/world/mapgen.cpp
$CXX -O2 -std=c++17 -ffp-contract=off -o build/golden_sim tests/golden_sim.cpp $SRC
$CXX -O2 -std=c++17 -ffp-contract=off -o build/golden_regions tests/golden_regions.cpp $SRC
CONTENT=../game/data/content.json
fail=0
echo "== maps"
maps=$(build/golden_maps tests/golden)
echo "$maps" | tail -1
echo "$maps" | grep -q "20/20 maps match" || fail=1
echo "== sim"
for f in tests/golden/sim/*.txt; do
  build/golden_sim "$CONTENT" "$f" | head -1 || fail=1
done
echo "== regions"
if build/golden_regions "$CONTENT" | diff -q - tests/golden/regions.txt >/dev/null; then
  echo "45/45 regions match"
else
  echo "regions differ"; fail=1
fi
exit $fail

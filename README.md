# Sentinel Rise (Godot remake)

A full remake of the Sentinel Rise web game on Godot 4.5+, with the heavy systems in native C++
(Forge) and development driven through Gamewright.

## Status

| Part | State |
|---|---|
| Content tables (units, Hive, structures, gear, synergies, heroes, mutations, combos, maps) | exported: `game/data/content.json` |
| World generation: 10 layouts, districts, airlifts, fractures, civilian placement | ported to C++: **20/20 maps identical to the original** |
| Mission sim, meta screens | in progress |

## World generation golden test

`native/tests/golden/` holds summaries of every map as the original generates it (FNV-1a hashes of the tile,
district and building grids, plus every relief, fracture pool and civilian group). They were dumped from the
original with `dump_maps.js`.

```bash
g++ -O2 -std=c++17 -o native/build/golden_maps native/tests/golden_maps.cpp native/src/world/mapgen.cpp
```

```bash
native/build/golden_maps native/tests/golden
```

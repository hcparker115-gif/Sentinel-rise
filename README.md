# Sentinel Rise (Godot remake)

A full remake of the Sentinel Rise web game on Godot 4.5+, built on The Current: game rules and screens in
GDScript, the mission sim and world generation in native C++, saves through Current Kit's `SaveFile`, and
development driven through Current AI.

## Status

| Part | State |
|---|---|
| Content tables (units, Hive, structures, gear, synergies, heroes, mutations, combos, maps) | exported: `game/data/content.json` |
| World generation: 10 layouts, districts, airlifts, fractures, civilian placement | C++: **20/20 maps identical to the original** |
| Mission sim | C++: **identical to the original on all 20 maps**, checksum for checksum ([outcomes](native/tests/perf/outcomes.md)) |
| Endless world regions | C++: 45/45 regions match |
| Meta screens: hub, world map, armoury, forge, research, codex | GDScript |
| Saves | versioned, with migrations and recovery (`SaveFile`); `game/tests/save_test.gd` |
| Modes (new): Endless siege (16 escalating districts on an enlarged map) and Chaos (three random rules) | seeded missions from campaign maps via `SentinelMission.setup_custom`; bests kept in the save |
| Settings (new): volume, sound, fullscreen, vsync, interface size, starting speed | `user://settings.json`, apart from the campaign |
| Credits, licences, app icon | `credits` screen, `game/icon.svg` |

## Tests

Everything is checked against recordings of the original JavaScript game.

```bash
native/tests/run_golden.sh
```

That builds and runs all three golden tests: the 20 maps tile for tile (summaries dumped from the original with
`dump_maps.js`), the 20 recorded missions with 1,000 state checksums each plus every command result, and 45
endless-world regions.

```bash
python3 native/tests/compare_stats.py
```

Prints each map's final tallies (district reached, Hive killed, civilians evacuated, fractured) from the original
next to the port's: [native/tests/perf/outcomes.md](native/tests/perf/outcomes.md).

```bash
python3 native/tests/perf.py --js
```

Times every mission with the C++ sim and with the original JavaScript: [native/tests/perf/baseline.md](native/tests/perf/baseline.md).
`--compare REF` also times another commit on the same machine and fails if the total got more than 10% slower;
CI runs it against the previous commit.

The save format has its own test:

```bash
godot --headless --path game -s tests/save_test.gd
```

Modes, settings and the new screens have a scripted check (headless, exits non-zero on failure):

```bash
godot --headless --path game -- --dev=modes
```

## Engine code

The headers in `native/src/current/` and the add-on in `game/addons/current_kit/` are copied from The Current by
`native/tools/sync_current.sh`. Edit them there, then sync.

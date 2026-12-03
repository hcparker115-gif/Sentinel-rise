# Mission sim performance: C++ port vs original JavaScript

Recorded with `native/tests/perf.py --js --compare 83d50a1 --repeat 2` on a 2.1 GHz Xeon (one thread, g++ 13 -O2, Node 22), 2026-12-03. The 83d50a1 column is the sim before the P2 performance work (map generation, hive mutation copy, spatial grid). Per-map changes within ±10% are measurement noise (an earlier run of two identical builds varied by up to ±8% per map), which is why the CI gate judges the 20-map total.

| Map | C++ ms/tick | C++ setup ms | 83d50a1 ms/tick | change | JS ms/tick | JS setup ms | C++ speed-up |
|---|---|---|---|---|---|---|---|
|  0 gatefield | 0.583 | 545 | 0.581 | +0.3% | 2.168 | 4723 | 3.7× |
|  1 harbor | 0.450 | 541 | 0.482 | -6.6% | 1.704 | 3706 | 3.8× |
|  2 anchor | 0.927 | 744 | 0.874 | +6.1% | 2.874 | 4105 | 3.1× |
|  3 lantern | 0.245 | 15 | 0.254 | -3.5% | 0.576 | 200 | 2.4× |
|  4 thornfield | 0.285 | 44 | 0.300 | -5.0% | 0.475 | 433 | 1.7× |
|  5 millbrook | 0.394 | 43 | 0.399 | -1.3% | 0.643 | 345 | 1.6× |
|  6 veilfen | 0.474 | 61 | 0.486 | -2.5% | 0.850 | 471 | 1.8× |
|  7 cinder | 0.619 | 30 | 0.663 | -6.6% | 0.575 | 380 | 0.9× |
|  8 shattered | 0.413 | 53 | 0.438 | -5.7% | 0.765 | 351 | 1.9× |
|  9 highcairn | 0.372 | 79 | 0.407 | -8.6% | 0.619 | 487 | 1.7× |
| 10 wolfsgate | 0.672 | 70 | 0.669 | +0.4% | 0.949 | 493 | 1.4× |
| 11 bellring | 0.774 | 78 | 0.804 | -3.7% | 1.110 | 546 | 1.4× |
| 12 second | 0.443 | 132 | 0.447 | -0.9% | 0.741 | 568 | 1.7× |
| 13 concord | 0.375 | 178 | 0.343 | +9.3% | 1.143 | 1021 | 3.0× |
| 14 saltmarsh | 0.209 | 165 | 0.225 | -7.1% | 0.743 | 941 | 3.6× |
| 15 gorge | 0.173 | 79 | 0.202 | -14.4% | 0.765 | 519 | 4.4× |
| 16 glasswater | 0.281 | 210 | 0.283 | -0.7% | 1.128 | 1286 | 4.0× |
| 17 beaconspire | 0.579 | 351 | 0.524 | +10.5% | 1.895 | 2537 | 3.3× |
| 18 sevenwalls | 0.558 | 297 | 0.576 | -3.1% | 1.941 | 2501 | 3.5× |
| 19 lastcity | 1.382 | 874 | 1.426 | -3.1% | 4.319 | 7050 | 3.1× |
| **All 20 maps** | **10.208** |  | **10.383** | **-1.7%** | **25.983** |  | **2.5×** |

Each map: the golden-test mission, 6,000 ticks of 50 ms. Fastest of 2 runs. One CPU thread.

## What P2 changed

- **Mission load (setup ms).** Map generation was the cost. Relief lookups now use a bucket grid, building
  clears compact in place, and district edges use a precomputed sine table. Setup fell about 3× on the big maps:
  gatefield 1,569 → 545 ms, harbor 1,296 → 541 ms, lastcity 2,776 → 874 ms. The same run's JavaScript setup
  times moved only about 15–20% between the two recordings, so most of that is the change, not the machine.
- **Per tick.** 1.7% faster over all 20 maps. That is within noise for any single map.
- **Results.** All 20 maps replay to identical checksums, and the side-by-side stats in `outcomes.md` match the
  original exactly.

## Cinder

Cinder is still the one map where the original JavaScript is faster (0.9×, 0.619 vs 0.575 ms/tick). Profiling
with callgrind puts the remaining time in two places that follow the original's algorithms exactly: the budgeted
job queue (`run_job`, about 13%), whose order affects results, and trail decay. Making either faster without
changing a checksum needs a different data structure with the same visiting order. That is left as a known gap
rather than letting the port drift from the original.

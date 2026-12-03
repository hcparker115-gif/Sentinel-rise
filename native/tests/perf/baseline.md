# Mission sim performance: C++ port vs original JavaScript

Recorded with `native/tests/perf.py --js --compare HEAD~1 --repeat 2` on a 2.1 GHz Xeon (one thread, g++ 13 -O2, Node 22), 2026-12-03. The HEAD~1 column compares two builds of the same sim and shows the measurement noise: up to ±8% per map, 0.0% in total, which is why the CI gate judges the 20-map total.

| Map | C++ ms/tick | C++ setup ms | HEAD~1 ms/tick | change | JS ms/tick | JS setup ms | C++ speed-up |
|---|---|---|---|---|---|---|---|
|  0 gatefield | 0.717 | 1569 | 0.773 | -7.2% | 2.408 | 5705 | 3.4× |
|  1 harbor | 0.674 | 1296 | 0.622 | +8.4% | 2.346 | 4314 | 3.5× |
|  2 anchor | 1.267 | 1638 | 1.257 | +0.8% | 3.277 | 5061 | 2.6× |
|  3 lantern | 0.305 | 29 | 0.300 | +1.7% | 0.811 | 256 | 2.7× |
|  4 thornfield | 0.386 | 54 | 0.415 | -7.0% | 0.632 | 424 | 1.6× |
|  5 millbrook | 0.484 | 81 | 0.469 | +3.2% | 0.764 | 575 | 1.6× |
|  6 veilfen | 0.546 | 112 | 0.552 | -1.1% | 0.974 | 516 | 1.8× |
|  7 cinder | 0.718 | 46 | 0.712 | +0.8% | 0.603 | 500 | 0.8× |
|  8 shattered | 0.529 | 76 | 0.519 | +1.9% | 0.778 | 369 | 1.5× |
|  9 highcairn | 0.492 | 144 | 0.497 | -1.0% | 0.870 | 683 | 1.8× |
| 10 wolfsgate | 0.865 | 92 | 0.848 | +2.0% | 1.209 | 580 | 1.4× |
| 11 bellring | 0.958 | 139 | 0.926 | +3.5% | 1.405 | 654 | 1.5× |
| 12 second | 0.544 | 178 | 0.562 | -3.2% | 1.005 | 755 | 1.8× |
| 13 concord | 0.488 | 359 | 0.514 | -5.1% | 1.565 | 1288 | 3.2× |
| 14 saltmarsh | 0.275 | 355 | 0.259 | +6.2% | 0.918 | 1248 | 3.3× |
| 15 gorge | 0.233 | 159 | 0.232 | +0.4% | 0.960 | 635 | 4.1× |
| 16 glasswater | 0.355 | 423 | 0.382 | -7.1% | 1.403 | 1288 | 4.0× |
| 17 beaconspire | 0.654 | 878 | 0.622 | +5.1% | 2.116 | 2812 | 3.2× |
| 18 sevenwalls | 0.677 | 783 | 0.709 | -4.5% | 2.229 | 2737 | 3.3× |
| 19 lastcity | 1.789 | 2776 | 1.787 | +0.1% | 5.773 | 8938 | 3.2× |
| **All 20 maps** | **12.956** |  | **12.957** | **-0.0%** | **32.046** |  | **2.5×** |

Each map: the golden-test mission, 6,000 ticks of 50 ms. Fastest of 2 runs. One CPU thread.

On cinder, the original JavaScript is faster than the port (0.8×). That is the first place to look for C++ sim optimisation.

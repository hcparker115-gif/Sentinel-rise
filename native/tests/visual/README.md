# Visual parity test

Renders the same mission state with the original web renderer (in Chromium) and
with the Godot port, then diffs the screenshots.

1. Port: `godot --path game --rendering-driver opengl3 -- --map=3 --out=/tmp/port --seconds=40`
   (under `xvfb-run` when headless). Writes the screenshots plus `cmds.txt`
   (the builds it made and the camera for each shot).
2. Original: patch the original bundle so the last line `Ut();` becomes
   `window.__x = { Ji, hi, qi, ws, Ci, Jt, ca };`, then
   `node run_orig.js bundle.js /tmp/port/cmds.txt /tmp/orig` (needs Playwright).
3. `python3 diff.py /tmp/orig /tmp/port` (fails if any frame's mean difference is ≥ 2/255).

Last run (map 3, 40 s of battle): mean difference 0.06–0.54 per channel; at most
0.10% of pixels differ by more than 24/255 (text glyphs and anti-aliasing).

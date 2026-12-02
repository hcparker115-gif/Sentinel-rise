// Renders the original game's view for the same commands/frames as smoke.gd.
// node run_orig.js <bundle.js> <cmds.txt> <outdir>
// <bundle.js> is the original game bundle with its final `Ut();` replaced by
//   window.__x = { Ji, hi, qi, ws, Ci, Jt, ca };
// (see README.md). The original is not part of this repository.
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const [bundle, cmdsPath, outDir] = process.argv.slice(2);
const lines = fs.readFileSync(cmdsPath, "utf8").trim().split("\n").map((l) => l.split(" "));
const mi = +lines[0][1];
const builds = lines.filter((l) => l[0] === "build");
const shots = lines.filter((l) => l[0] === "shot").map((l) => ({ f: +l[1], cam: { x: +l[2], y: +l[3], z: +l[4] }, name: l[5] }));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  p.on("pageerror", (e) => console.log("pageerror", e.message));
  p.on("console", (m) => console.log("page:", m.text()));
  await p.setContent(`<html><body style="margin:0;background:#000"><canvas id=c style="width:1600px;height:900px;display:block"></canvas></body></html>`);
  await p.addScriptTag({ path: path.resolve(bundle), type: "module" });
  await p.waitForFunction(() => window.__x);
  await p.evaluate(({ mi, builds }) => {
    const X = window.__x;
    const g = X.hi(X.Jt[mi], ["rifle", "gunner", "grenadier", "flametrooper", "artillery", "medic", "engineer"], 12, X.ca(12), {});
    for (const [, t, x, y] of builds) {
      const r = X.ws(g, t, +x, +y);
      if (r !== undefined) console.log("build refused", t, x, y, r);
    }
    const r = new X.Ji(document.getElementById("c"));
    r.resize();
    r.bake(g);
    window.G = { g, r, X, ui: { sel: new Set() } };
  }, { mi, builds });
  const last = shots[shots.length - 1].f + 1;
  for (let frame = 1; frame <= last; frame++) {
    const sh = shots.find((s) => s.f === frame);
    const res = await p.evaluate(({ frame, cam }) => {
      const { g, r, X, ui } = window.G;
      let out;
      if (frame === 8) out = X.Ci(g) ?? "";
      if (frame > 8) X.qi(g, 0.05);
      if (cam) r.cam = cam;
      r.draw(g, 0.05, ui);
      return out;
    }, { frame, cam: sh ? sh.cam : null });
    if (res !== undefined && res !== null) console.log("start:", JSON.stringify(res));
    const prev = shots.find((s) => s.f + 1 === frame);
    if (prev) {
      await p.locator("#c").screenshot({ path: path.join(outDir, prev.name + ".png") });
      const st = await p.evaluate(() => ({ t: window.G.g.t, kills: window.G.g.kills, enemies: window.G.g.enemies.length }));
      console.log("saved", prev.name, JSON.stringify(st));
    }
  }
  await b.close();
})();

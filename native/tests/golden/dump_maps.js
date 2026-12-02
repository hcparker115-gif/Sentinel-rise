// Dump the original's maps as a canonical summary, for the C++ golden test.
// usage: node dump_maps.js <oracle.js> <outdir> [mapIndex...]
const fs = require("fs");
const o = require(require("path").resolve(process.argv[2]));
const out = process.argv[3];
const only = process.argv.slice(4).map(Number);
function fnv(buf) {
  const b = new Uint8Array(buf.buffer ?? buf, buf.byteOffset ?? 0, buf.byteLength ?? buf.length);
  let h = 0x811c9dc5;
  for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}
const i32 = (a) => fnv(Int32Array.from(a));
let defs = "";
const keys = Object.keys(o.Jt);
for (const k of keys) {
  const m = o.Jt[k];
  defs += `${m.id} ${m.layout} ${m.seed} ${m.w} ${m.h} ${m.stages.length}`;
  for (const s of m.stages) defs += ` ${s.civs} ${s.fractures} ${s.budget}`;
  defs += "\n";
}
fs.writeFileSync(`${out}/maps.txt`, defs);
for (const k of keys) {
  if (only.length && !only.includes(+k)) continue;
  const m = o.Jt[k];
  const t0 = Date.now();
  const g = o.fn.Ks(m);
  const L = [];
  L.push(`size ${g.w} ${g.h}`);
  L.push(`tiles ${fnv(g.tiles)}`);
  L.push(`stage_of ${fnv(Uint8Array.from(g.stageOf))}`);
  L.push(`bldg_at ${fnv(g.bldgAt)}`);
  L.push(`buildings ${g.buildings.length} ${i32(g.buildings.flatMap((b) => [b.x, b.y, b.w, b.h, b.ht]))}`);
  for (const r of g.reliefs) L.push(`relief ${r.x} ${r.y} ${r.w} ${r.h} ${r.stage} ${r.kind} ${r.name}`);
  L.push(`presets ${g.presets.length} ${i32(g.presets.flatMap((p) => [p.x, p.y]))}`);
  L.push(`ships ${(g.ships ?? []).length} ${i32((g.ships ?? []).flatMap((p) => [p.x, p.y, p.len]))}`);
  L.push(`landing ${g.landing.x} ${g.landing.y}`);
  g.stages.forEach((s, i) => {
    L.push(`stage ${i} ${s.name}`);
    L.push(`  focus ${s.focus.x} ${s.focus.y} box ${s.box.x0} ${s.box.y0} ${s.box.x1} ${s.box.y1}`);
    L.push(`  fractures ${s.fractures.length} ${i32(s.fractures.flatMap((p) => [p.x, p.y]))}`);
    L.push(`  pools ${s.pool.homes.length} ${s.pool.open.length} ${s.pool.far.length} ${fnv(s.pool.homes)} ${fnv(s.pool.open)} ${fnv(s.pool.far)}`);
    L.push(`  civs ${s.civs.length} ${s.civs.reduce((a, c) => a + c.n, 0)} ${fnv(Float64Array.from(s.civs.flatMap((c) => [c.x, c.y, c.n])))}`);
  });
  fs.writeFileSync(`${out}/${m.id}.txt`, L.join("\n") + "\n");
  console.log(m.id, Date.now() - t0, "ms");
}

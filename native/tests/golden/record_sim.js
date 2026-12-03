// Drive the original sim with a scripted commander; record every command, its
// result, and a state checksum every 20 ticks. golden_sim replays the same
// commands through the C++ port and compares.
// usage: node record_sim.js <oracle.js> <out.txt> <mapIndex> [ticks]
const fs = require("fs");
const o = require(require("path").resolve(process.argv[2]));
const fn = o.fn;
const out = process.argv[3];
const mi = +process.argv[4];
const TICKS = +(process.argv[5] ?? 6000);
const DT = 0.05;
const m = o.Jt[mi];
const LEVEL = 12;
const SQUADS = ["rifle", "gunner", "grenadier", "flametrooper", "artillery", "medic", "engineer"];

const buf = new ArrayBuffer(8), f64 = new Float64Array(buf), u8 = new Uint8Array(buf);
function checksum(e, part) {
  let h = 0x811c9dc5;
  const put = (v) => {
    f64[0] = v;
    for (let i = 0; i < 8; i++) { h ^= u8[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  };
  const cs = { idle: 0, flee: 1, shelter: 2, saved: 3, dead: 4 };
  const P = (k) => part === undefined || part === k;
  if (P("g")) { put(e.t); put(e.supply); put(e.stage); put(e.phase === "battle" ? 1 : 0);
  put(!e.outcome ? 0 : e.outcome === "win" ? 1 : 2);
  put(e.kills); put(e.hiveN); put(e.nextId); }
  if (P("e")) { put(e.enemies.length);
  for (const x of e.enemies) { put(x.id); put(x.x); put(x.y); put(x.hp); put(x.n); } }
  if (P("u")) { put(e.units.length);
  for (const x of e.units) { put(x.id); put(x.x); put(x.y); put(x.hp); } }
  if (P("c")) { put(e.civs.length);
  for (const x of e.civs) { put(x.id); put(x.x); put(x.y); put(x.n); put(cs[x.state]); } }
  if (P("s")) { put(e.structs.length);
  for (const x of e.structs) { put(x.id); put(x.hp); put(x.built); }
  put(e.fires.size); put(e.razed.length); }
  return h.toString(16).padStart(8, "0");
}

const t0 = process.hrtime.bigint();
const e = fn.hi(m, SQUADS, LEVEL, fn.ca(LEVEL), {});
const initMs = Number(process.hrtime.bigint() - t0) / 1e6;
let simNs = 0n;
const L = [`mission ${mi} ${m.id} level ${LEVEL} squads ${SQUADS.join(",")} dt ${DT}`];
let tick = 0;
const res = (r) => (r === undefined ? "-" : typeof r === "string" ? JSON.stringify(r) : String(r));
const ids = (a) => (a.length ? a.map((u) => u.id).join(",") : "none");
function run(op, args, r) { L.push(`cmd ${tick} ${op} ${args.join(" ")} => ${res(r)}`); return r; }
const C = {
  build: (t, x, y) => run("build", [t, x, y], fn.ws(e, t, x, y)),
  line: (t, a, b, c, d) => run("line", [t, a, b, c, d], fn.Ri(e, t, a, b, c, d)),
  sell: (x, y) => run("sell", [x, y], fn.Wa(e, x, y)),
  start: () => run("start", [], fn.Ci(e)),
  move: (us, x, y, am) => run("move", [ids(us), x, y, am ? 1 : 0], fn.bs(e, us.map((u) => u.id), x, y, am)),
  attack: (us, id) => run("attack", [ids(us), id], fn.$i(e, us.map((u) => u.id), id)),
  hold: (us) => run("hold", [ids(us)], fn.Ba(e, us.map((u) => u.id))),
  ability: (id, x, y) => run("ability", [id, x, y], fn.Ii(e, id, x, y)),
  power: (t, x, y) => run("power", [t, x, y], fn.Pi(e, t, x, y)),
  train: (sid, t) => run("train", [sid, t], fn.Hi(e, sid, t)),
  refit: (us, t) => run("refit", [ids(us), t], fn.Di(e, us.map((u) => u.id), t)),
  jump: (us, x, y) => run("jump", [ids(us), x, y], fn.Si(e, us.map((u) => u.id), x, y)),
  airdrop: (us, x, y) => run("airdrop", [ids(us), x, y], fn.Ai(e, us.map((u) => u.id), x, y)),
};

// Find the first spot on an expanding square ring where a structure fits.
function spot(type, cx, cy, r0 = 0, r1 = 60) {
  for (let r = r0; r <= r1; r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (fn.Xe(e, type, cx + dx, cy + dy) === undefined) return [cx + dx, cy + dy];
      }
  return null;
}
const evacs = () => e.structs.filter((s) => s.type === "evac");
const soldiers = () => e.units.filter((u) => u.hp > 0 && !fn.X(u.type).hero && u.air === undefined);
const heroes = () => e.units.filter((u) => u.hp > 0 && fn.X(u.type).hero);

function plan() {
  const f = e.map.stages[e.stage].focus;
  if (!evacs().length) { const p = spot("evac", f.x - 3, f.y - 2); if (p) C.build("evac", ...p); }
  const ev = evacs()[evacs().length - 1];
  if (!ev) return;
  const cx = ev.tx + 3, cy = ev.ty + 2;
  if (e.stage === 0) {
    const b = spot("barracks", cx, cy + 8, 6); if (b) C.build("barracks", ...b);
    const w = spot("workshop", cx + 8, cy, 6); if (w) C.build("workshop", ...w);
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + e.stage;
    const p = spot(k % 3 === 2 ? "flamer" : "turret", Math.round(cx + Math.cos(a) * 9), Math.round(cy + Math.sin(a) * 7), 0, 6);
    if (p) C.build(k % 3 === 2 ? "flamer" : "turret", ...p);
  }
  const mo = spot("mortar", cx - 9, cy - 6, 0, 10); if (mo) C.build("mortar", ...mo);
  const li = spot("light", cx + 5, cy - 8, 0, 8); if (li) C.build("light", ...li);
  // A roof gun on the nearest standing building.
  for (let r = 3; r < 30; r++) {
    let done = false;
    for (let k = 0; k < 16 && !done; k++) {
      const x = Math.round(cx + Math.cos(k / 2.55) * r), y = Math.round(cy + Math.sin(k / 2.55) * r);
      if (fn.Xe(e, "roof", x, y) === undefined) { C.build("roof", x, y); done = true; }
    }
    if (done) break;
  }
  C.line("barricade", cx - 12, cy + 12, cx - 4, cy + 14);
  C.move(soldiers(), cx, cy - 6, false);
  C.start();
}

const H = [];
let lastStage = -1, lastPhase = "";
for (tick = 0; tick < TICKS && !e.outcome; tick++) {
  if (e.phase === "plan" && (e.stage !== lastStage || lastPhase !== "plan")) plan();
  lastStage = e.stage;
  lastPhase = e.phase;
  if (e.phase === "battle") {
    const fr = e.enemies.filter((x) => x.type === "fracture" && x.hp > 0);
    if (tick % 40 === 7 && fr.length) {
      const s = soldiers();
      const t = fr[tick % fr.length];
      if (s.length) C.move(s.slice(0, Math.ceil(s.length / 2)), t.x, t.y, true);
    }
    if (tick % 200 === 50) for (const h of heroes()) C.ability(h.id, fr.length ? fr[0].x : h.x + 3, fr.length ? fr[0].y : h.y);
    if (tick % 120 === 60 && fr.length) C.power(tick % 240 === 60 ? "gunship" : "bomber", fr[0].x, fr[0].y);
    if (tick % 300 === 100) {
      const b = e.structs.find((s) => s.type === "barracks");
      if (b) C.train(b.id, "rifle");
    }
    if (tick % 500 === 250 && e.enemies.length) C.attack(heroes(), e.enemies[e.enemies.length - 1].id);
    if (tick === 900) C.refit(soldiers().slice(0, 2), "gunner");
    if (tick === 1300) C.hold(soldiers().slice(-3));
    if (tick === 1700) { const t = e.structs.find((s) => s.type === "light"); if (t) C.sell(t.tx, t.ty); }
  }
  const q0 = process.hrtime.bigint();
  fn.qi(e, DT);
  simNs += process.hrtime.bigint() - q0;
  if (+process.env.DUMP_TICK === tick) {
    const g = (v) => (v === undefined ? "u" : Number.isInteger(v) ? String(v) : v.toPrecision(17));
    const D = [];
    for (const x of e.civs) D.push(`civ ${x.id} ${g(x.x)} ${g(x.y)} ${x.n} ${x.state} ${g(x.hp)} ${g(x.aware)} ${g(x.facing)}`);
    for (const x of e.enemies) D.push(`hive ${x.id} ${g(x.x)} ${g(x.y)} ${g(x.hp)} ${g(x.n)} ${x.state} ${g(x.cd)}`);
    for (const x of e.units) D.push(`unit ${x.id} ${g(x.x)} ${g(x.y)} ${g(x.hp)} ${g(x.cd)}`);
    fs.writeFileSync(out + ".dump", D.join("\n") + "\n");
  }
  if (process.env.DETAIL) L.push(`part ${tick} ` + ["g", "e", "u", "c", "s"].map((k) => k + "=" + checksum(e, k)).join(" "));
  if (tick % 20 === 19 || e.outcome) L.push(`hash ${tick} ${checksum(e)} t=${e.t.toFixed(2)} hive=${e.enemies.length}/${e.hiveN} civs=${e.civs.length} units=${e.units.length} supply=${Math.round(e.supply)}`);
}
L.push(`end ${tick} ${e.outcome ?? "-"} stage=${e.stage} kills=${e.kills} evacuated=${e.evacuated} fractured=${e.fractured} log=${e.log.length}`);
fs.writeFileSync(out, L.join("\n") + "\n");
console.log(L[L.length - 1]);
// Timing goes to stdout only, so recordings stay byte-identical between runs.
console.log(`timing init ${initMs.toFixed(0)} ms, ${(Number(simNs) / 1e6 / tick).toFixed(3)} ms/tick`);

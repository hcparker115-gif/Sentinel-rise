#!/usr/bin/env python3
"""Plays every recorded mission (all 20 maps) and writes a performance table.

  tests/perf.py                       C++ sim, every map
  tests/perf.py --js                  also time the original JavaScript sim
  tests/perf.py --compare REF         also time the C++ sim at git REF on this
                                      machine; exit 1 if it got >10% slower
  tests/perf.py --out perf.md         also write the table to a file

Each mission is the same scripted game the golden tests replay: 6,000 ticks of
50 ms (five minutes of play) with building, abilities, air strikes and a full
hive. Times are the fastest of --repeat runs, so background noise only ever
makes a number worse, never better. Run from anywhere.
"""
import argparse, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
NATIVE = os.path.dirname(HERE)
CONTENT = os.path.join(NATIVE, "..", "game", "data", "content.json")
SIM_DIR = os.path.join(HERE, "golden", "sim")
SRC = ["src/sim/content.cpp", "src/sim/sim_cmd.cpp", "src/sim/sim_combat.cpp", "src/sim/sim_tick.cpp", "src/sim/sim_world.cpp", "src/world/mapgen.cpp"]
GATE = 1.10


def build(root, out):
    cxx = os.environ.get("CXX", "g++")
    subprocess.run([cxx, "-O2", "-std=c++17", "-ffp-contract=off", "-o", out, "tests/golden_sim.cpp", *SRC], cwd=root, check=True)


def missions():
    out = []
    for f in sorted(os.listdir(SIM_DIR)):
        head = open(os.path.join(SIM_DIR, f)).readline().split()
        out.append((int(head[1]), head[2], os.path.join(SIM_DIR, f)))
    return sorted(out)


def run_cpp(binary, rec):
    o = subprocess.run([binary, CONTENT, rec], capture_output=True, text=True).stdout
    m = re.search(r"(\d+)/(\d+) checksums match.*init (\d+) ms, ([\d.]+) ms/tick", o)
    if not m:
        sys.exit(f"could not read {binary} output:\n{o}")
    return {"ok": m.group(1) == m.group(2), "init": float(m.group(3)), "tick": float(m.group(4))}


def run_js(index):
    with tempfile.NamedTemporaryFile(suffix=".txt") as t:
        o = subprocess.run(["node", os.path.join(HERE, "golden", "record_sim.js"), os.path.join(HERE, "golden", "oracle.js"), t.name, str(index)],
                           capture_output=True, text=True).stdout
    m = re.search(r"timing init (\d+) ms, ([\d.]+) ms/tick", o)
    if not m:
        sys.exit(f"could not read record_sim.js output:\n{o}")
    return {"init": float(m.group(1)), "tick": float(m.group(2))}


def fastest(fn, n):
    runs = [fn() for _ in range(n)]
    best = min(runs, key=lambda r: r["tick"])
    return dict(best, init=min(r["init"] for r in runs))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--js", action="store_true")
    ap.add_argument("--compare", metavar="REF")
    ap.add_argument("--repeat", type=int, default=3)
    ap.add_argument("--out")
    a = ap.parse_args()

    os.makedirs(os.path.join(NATIVE, "build"), exist_ok=True)
    cur = os.path.join(NATIVE, "build", "perf_sim")
    build(NATIVE, cur)
    base = None
    if a.compare:
        wt = tempfile.mkdtemp(prefix="perf-base-")
        top = subprocess.run(["git", "rev-parse", "--show-toplevel"], cwd=NATIVE, capture_output=True, text=True, check=True).stdout.strip()
        subprocess.run(["git", "worktree", "add", "-q", "--detach", wt, a.compare], cwd=top, check=True)
        try:
            base = os.path.join(NATIVE, "build", "perf_sim_base")
            build(os.path.join(wt, "native"), base)
        finally:
            subprocess.run(["git", "worktree", "remove", "--force", wt], cwd=top)

    head = ["Map", "C++ ms/tick", "C++ setup ms"]
    if base:
        head += [f"{a.compare} ms/tick", "change"]
    if a.js:
        head += ["JS ms/tick", "JS setup ms", "C++ speed-up"]
    rows, tot, tot_base, tot_js, all_ok = [], 0.0, 0.0, 0.0, True
    for index, name, rec in missions():
        # Alternate current and base runs so drift in machine speed hits both alike.
        cur_runs, base_runs = [], []
        for _ in range(a.repeat):
            cur_runs.append(run_cpp(cur, rec))
            if base:
                base_runs.append(run_cpp(base, rec))
        c = min(cur_runs, key=lambda r: r["tick"])
        all_ok &= all(r["ok"] for r in cur_runs)
        tot += c["tick"]
        row = [f"{index:2d} {name}" + ("" if c["ok"] else " (DIFFERS)"), f"{c['tick']:.3f}", f"{min(r['init'] for r in cur_runs):.0f}"]
        if base:
            b = min(base_runs, key=lambda r: r["tick"])
            tot_base += b["tick"]
            row += [f"{b['tick']:.3f}", f"{(c['tick'] / b['tick'] - 1) * 100:+.1f}%"]
        if a.js:
            j = fastest(lambda: run_js(index), 1)
            tot_js += j["tick"]
            row += [f"{j['tick']:.3f}", f"{j['init']:.0f}", f"{j['tick'] / c['tick']:.1f}×"]
        rows.append(row)
        print("  " + " | ".join(row), file=sys.stderr)

    total = ["**All 20 maps**", f"**{tot:.3f}**", ""]
    if base:
        total += [f"**{tot_base:.3f}**", f"**{(tot / tot_base - 1) * 100:+.1f}%**"]
    if a.js:
        total += [f"**{tot_js:.3f}**", "", f"**{tot_js / tot:.1f}×**"]
    rows.append(total)
    table = "| " + " | ".join(head) + " |\n|" + "---|" * len(head) + "\n" + "".join("| " + " | ".join(r) + " |\n" for r in rows)
    note = "\nEach map: the golden-test mission, 6,000 ticks of 50 ms. Fastest of %d runs. One CPU thread.\n" % a.repeat
    print(table + note)
    if a.out:
        open(a.out, "w").write(table + note)

    rc = 0
    if not all_ok:
        print("FAIL: the C++ sim no longer matches the recordings (run tests/run_golden.sh).")
        rc = 1
    if base and tot > tot_base * GATE:
        print(f"FAIL: the sim is {(tot / tot_base - 1) * 100:.1f}% slower than {a.compare} (limit {(GATE - 1) * 100:.0f}%).")
        rc = 1
    sys.exit(rc)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Side-by-side outcomes: the original JavaScript game against the port, per map.

Each recorded mission (tests/golden/sim, one per map) ends with the original's
final tallies. This replays every recording with the C++ sim and prints both
next to each other, with whether every state checksum and command result on
the way matched.

  tests/compare_stats.py              print the table
  tests/compare_stats.py --out F.md   also write it to a file
Exit 1 if any map differs.
"""
import argparse, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
NATIVE = os.path.dirname(HERE)
CONTENT = os.path.join(NATIVE, "..", "game", "data", "content.json")
SIM_DIR = os.path.join(HERE, "golden", "sim")
SRC = ["src/sim/content.cpp", "src/sim/sim_cmd.cpp", "src/sim/sim_combat.cpp", "src/sim/sim_tick.cpp", "src/sim/sim_world.cpp", "src/world/mapgen.cpp"]
FIELDS = ["stage", "kills", "evacuated", "fractured"]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out")
    a = ap.parse_args()
    binary = os.path.join(NATIVE, "build", "compare_sim")
    os.makedirs(os.path.dirname(binary), exist_ok=True)
    subprocess.run([os.environ.get("CXX", "g++"), "-O2", "-std=c++17", "-ffp-contract=off", "-o", binary, "tests/golden_sim.cpp", *SRC], cwd=NATIVE, check=True)
    rows, all_ok, totals = [], True, {f: [0, 0] for f in FIELDS[1:]}
    recs = []
    for f in sorted(os.listdir(SIM_DIR)):
        head = open(os.path.join(SIM_DIR, f)).readline().split()
        recs.append((int(head[1]), head[2], os.path.join(SIM_DIR, f)))
    for index, name, rec in sorted(recs):
        out = subprocess.run([binary, CONTENT, rec], capture_output=True, text=True).stdout
        m = re.search(r"(\d+)/(\d+) checksums match, (\d+)/(\d+) command results differ", out)
        orig = dict(re.findall(r"(\w+)=(\d+)", re.search(r"original: (.*)", out).group(1)))
        port = dict(re.findall(r"(\w+)=(\d+)", re.search(r"port: (.*)", out).group(1)))
        ticks = re.search(r"original: end (\d+)", out)
        same = m and m.group(1) == m.group(2) and m.group(3) == "0" and all(orig.get(k) == port.get(k) for k in FIELDS)
        all_ok &= bool(same)
        row = [f"{index:2d} {name}", ticks.group(1) if ticks else "?"]
        for k in FIELDS:
            o, p = orig.get(k, "?"), port.get(k, "?")
            if k == "stage" and o.isdigit() and p.isdigit():
                o, p = str(int(o) + 1), str(int(p) + 1)  # stages count from 0 in the data
            row.append(f"{int(o):,}" if o == p and o != "?" else f"{o} / **{p}**")
            if k in totals and o.isdigit() and p.isdigit():
                totals[k][0] += int(o)
                totals[k][1] += int(p)
        row.append(f"{m.group(1)}/{m.group(2)}" if m else "?")
        row.append("identical" if same else "**DIFFERS**")
        rows.append(row)
        print("  " + " | ".join(row), file=sys.stderr)
    head = ["Map", "Ticks", "District reached", "Hive killed", "Civilians evacuated", "Fractured", "Checksums", "Result"]
    total = ["**All 20 maps**", "", ""] + [f"**{o:,}**" if o == p else f"**{o:,} / {p:,}**" for o, p in totals.values()] + ["", "**identical**" if all_ok else "**DIFFERS**"]
    rows.append(total)
    table = "| " + " | ".join(head) + " |\n|" + "---|" * len(head) + "\n" + "".join("| " + " | ".join(r) + " |\n" for r in rows)
    note = ("\nEach row replays the mission recorded from the original game on that map (a scripted five-minute game with building, "
            "abilities and air strikes) and compares the final tallies. A single number means the original and the port agree; "
            "a difference would show as original / **port**. Checksums: game state compared every 20 ticks on the way.\n")
    print(table + note)
    if a.out:
        open(a.out, "w").write(table + note)
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()

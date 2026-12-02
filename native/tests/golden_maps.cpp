// Golden test: generate every map and compare against summaries dumped from the
// original (tests/golden/*.txt, produced by dump_maps.js).
// usage: golden_maps <golden dir> [map id...]   (exit code = number of failing maps)
#include "../src/world/mapgen.h"

#include <chrono>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <sstream>

using namespace sentinel;

static std::string fnv(const void *p, size_t n) {
	const uint8_t *b = static_cast<const uint8_t *>(p);
	uint32_t h = 0x811c9dc5u;
	for (size_t i = 0; i < n; i++) { h ^= b[i]; h *= 0x01000193u; }
	char s[16];
	snprintf(s, sizeof s, "%08x", h);
	return s;
}
template <typename T> static std::string fnvv(const std::vector<T> &v) { return fnv(v.data(), v.size() * sizeof(T)); }

static std::string summary(const Map &g) {
	std::ostringstream L;
	L << "size " << g.w << " " << g.h << "\n";
	L << "tiles " << fnvv(g.tiles) << "\n";
	L << "stage_of " << fnvv(g.stage_of) << "\n";
	L << "bldg_at " << fnvv(g.bldg_at) << "\n";
	std::vector<int32_t> b;
	for (auto &x : g.buildings) b.insert(b.end(), {x.x, x.y, x.w, x.h, x.ht});
	L << "buildings " << g.buildings.size() << " " << fnvv(b) << "\n";
	for (auto &r : g.reliefs) L << "relief " << r.x << " " << r.y << " " << r.w << " " << r.h << " " << r.stage << " " << r.kind << " " << r.name << "\n";
	std::vector<int32_t> p;
	for (auto &x : g.presets) p.insert(p.end(), {x.x, x.y});
	L << "presets " << g.presets.size() << " " << fnvv(p) << "\n";
	p.clear();
	for (auto &x : g.ships) p.insert(p.end(), {x.x, x.y, x.len});
	L << "ships " << g.ships.size() << " " << fnvv(p) << "\n";
	L << "landing " << g.landing.x << " " << g.landing.y << "\n";
	for (size_t i = 0; i < g.stages.size(); i++) {
		const Stage &s = g.stages[i];
		L << "stage " << i << " " << s.name << "\n";
		L << "  focus " << s.focus.x << " " << s.focus.y << " box " << s.box.x0 << " " << s.box.y0 << " " << s.box.x1 << " " << s.box.y1 << "\n";
		p.clear();
		for (auto &x : s.fractures) p.insert(p.end(), {x.x, x.y});
		L << "  fractures " << s.fractures.size() << " " << fnvv(p) << "\n";
		L << "  pools " << s.homes.size() << " " << s.open.size() << " " << s.far.size() << " " << fnvv(s.homes) << " " << fnvv(s.open) << " " << fnvv(s.far) << "\n";
		std::vector<double> c;
		long total = 0;
		for (auto &x : s.civs) { c.insert(c.end(), {x.x, x.y, double(x.n)}); total += x.n; }
		L << "  civs " << s.civs.size() << " " << total << " " << fnvv(c) << "\n";
	}
	return L.str();
}

int main(int argc, char **argv) {
	if (argc < 2) { fprintf(stderr, "usage: golden_maps <dir> [id...]\n"); return 2; }
	const std::string dir = argv[1];
	std::ifstream defs(dir + "/maps.txt");
	std::string line;
	int failed = 0, ran = 0;
	while (std::getline(defs, line)) {
		std::istringstream in(line);
		MapDef d;
		int ns;
		in >> d.id >> d.layout >> d.seed >> d.w >> d.h >> ns;
		for (int i = 0; i < ns; i++) { StageDef s; in >> s.civs >> s.fractures >> s.budget; d.stages.push_back(s); }
		bool want = argc == 2;
		for (int i = 2; i < argc; i++) want |= d.id == argv[i];
		if (!want) continue;
		const auto t0 = std::chrono::steady_clock::now();
		const Map g = generate(d);
		const double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
		std::ifstream gf(dir + "/" + d.id + ".txt");
		std::stringstream want_s;
		want_s << gf.rdbuf();
		std::istringstream a(summary(g)), e(want_s.str());
		std::string la, le;
		int diffs = 0, n = 0;
		std::string first;
		while (true) {
			const bool ga = bool(std::getline(a, la)), ge = bool(std::getline(e, le));
			if (!ga && !ge) break;
			n++;
			if (!ga || !ge || la != le) {
				if (diffs < 6) first += "    want: " + (ge ? le : "<eof>") + "\n    got:  " + (ga ? la : "<eof>") + "\n";
				diffs++;
			}
		}
		ran++;
		printf("%-12s %-9s %5dx%-5d %8.1f ms  %s (%d/%d lines differ)\n", d.id.c_str(), d.layout.c_str(), d.w, d.h, ms, diffs ? "FAIL" : "ok", diffs, n);
		if (diffs) { failed++; fputs(first.c_str(), stdout); }
	}
	printf("%d/%d maps match\n", ran - failed, ran);
	return failed;
}

// Golden test for the mission sim: replay commands recorded from the original
// (tests/golden/record_sim.js) and compare every result and every checksum.
// usage: golden_sim <content.json> <recording.txt> [--verbose]
#include "../src/sim/sim.h"

#include <chrono>
#include <cstring>
#include <cstdio>
#include <fstream>
#include <map>
#include <sstream>

using namespace sentinel;

static std::vector<int> parse_ids(const std::string &s) {
	std::vector<int> o;
	if (s == "none") return o;
	std::stringstream in(s);
	std::string t;
	while (std::getline(in, t, ',')) o.push_back(std::stoi(t));
	return o;
}

static std::string part(const Sim &s, char k) {
	uint32_t h = 0x811c9dc5u;
	auto put = [&](double v) {
		uint8_t b[8];
		memcpy(b, &v, 8);
		for (uint8_t c : b) { h ^= c; h *= 0x01000193u; }
	};
	if (k == 'g') {
		put(s.t); put(s.supply); put(s.stage); put(s.battle ? 1 : 0);
		put(s.outcome.empty() ? 0 : s.outcome == "win" ? 1 : 2);
		put(double(s.kills)); put(s.hiveN); put(s.nextId);
	} else if (k == 'e') {
		put(double(s.enemies.size()));
		for (auto &e : s.enemies) { put(e->id); put(e->x); put(e->y); put(e->hp); put(e->n); }
	} else if (k == 'u') {
		put(double(s.units.size()));
		for (auto &u : s.units) { put(u->id); put(u->x); put(u->y); put(u->hp); }
	} else if (k == 'c') {
		put(double(s.civs.size()));
		for (auto &c : s.civs) { put(c->id); put(c->x); put(c->y); put(c->n); put(double(int(c->state))); }
	} else {
		put(double(s.structs.size()));
		for (auto &x : s.structs) { put(x->id); put(x->hp); put(x->built); }
		put(double(s.fires.size())); put(double(s.razed.size()));
	}
	char o[16];
	snprintf(o, sizeof o, "%08x", h);
	return o;
}

static std::string quote(const std::string &s) { return s.empty() ? "-" : "\"" + s + "\""; }

int main(int argc, char **argv) {
	if (argc < 3) {
		fprintf(stderr, "usage: golden_sim <content.json> <recording.txt> [--verbose]\n");
		return 2;
	}
	const bool verbose = argc > 3 && std::string(argv[3]) == "--verbose";
	std::ifstream cf(argv[1]);
	std::stringstream cs;
	cs << cf.rdbuf();
	Content content;
	content.load(json::parse(cs.str()));

	std::ifstream rf(argv[2]);
	std::string line;
	std::getline(rf, line);
	std::istringstream head(line);
	std::string w, id, squads_s;
	int mi, level;
	double dt;
	head >> w >> mi >> id >> w >> level >> w >> squads_s >> w >> dt;
	std::vector<std::string> squads;
	{
		std::stringstream in(squads_s);
		std::string t;
		while (std::getline(in, t, ',')) squads.push_back(t);
	}
	struct Cmd { std::string op; std::vector<std::string> args; std::string want; };
	std::multimap<int, Cmd> cmds;
	std::map<int, std::pair<std::string, std::string>> hashes;
	std::map<int, std::string> parts;
	std::string end_line;
	while (std::getline(rf, line)) {
		std::istringstream in(line);
		std::string kind;
		int tick;
		in >> kind;
		if (kind == "end") { end_line = line; continue; }
		in >> tick;
		if (kind == "part") {
			std::string rest;
			std::getline(in, rest);
			parts[tick] = rest.substr(1);
			continue;
		}
		if (kind == "hash") {
			std::string h, rest;
			in >> h;
			std::getline(in, rest);
			hashes[tick] = {h, rest};
			continue;
		}
		Cmd c;
		in >> c.op;
		std::string t;
		while (in >> t && t != "=>") c.args.push_back(t);
		std::getline(in, c.want);
		c.want.erase(0, c.want.find_first_not_of(' '));
		cmds.emplace(tick, c);
	}

	Sim s;
	const auto t0 = std::chrono::steady_clock::now();
	s.init(content, content.missions[mi], squads, level, 2400 + (level - 1) * 200);
	const double init_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
	int cmd_bad = 0, hash_bad = 0, hash_ok = 0, first_bad = -1;
	double tick_ms = 0;
	const int last = hashes.empty() ? 0 : hashes.rbegin()->first;
	for (int tick = 0; tick <= last; tick++) {
		auto range = cmds.equal_range(tick);
		for (auto it = range.first; it != range.second; ++it) {
			const Cmd &c = it->second;
			const auto &a = c.args;
			std::string got;
			if (c.op == "build") got = quote(s.build(a[0], std::stoi(a[1]), std::stoi(a[2])));
			else if (c.op == "line") got = std::to_string(s.build_line(a[0], std::stoi(a[1]), std::stoi(a[2]), std::stoi(a[3]), std::stoi(a[4])));
			else if (c.op == "sell") got = s.sell(std::stoi(a[0]), std::stoi(a[1])) ? "true" : "false";
			else if (c.op == "start") got = quote(s.start());
			else if (c.op == "move") got = std::to_string(s.move(parse_ids(a[0]), std::stod(a[1]), std::stod(a[2]), a[3] == "1"));
			else if (c.op == "attack") { s.attack(parse_ids(a[0]), std::stoi(a[1])); got = "-"; }
			else if (c.op == "hold") { s.hold(parse_ids(a[0])); got = "-"; }
			else if (c.op == "ability") got = quote(s.ability(std::stoi(a[0]), std::stod(a[1]), std::stod(a[2])));
			else if (c.op == "power") got = quote(s.power(a[0], std::stod(a[1]), std::stod(a[2])));
			else if (c.op == "train") got = quote(s.train(std::stoi(a[0]), a[1]));
			else if (c.op == "refit") got = quote(s.refit(parse_ids(a[0]), a[1]));
			else if (c.op == "jump") got = quote(s.jump(parse_ids(a[0]), std::stod(a[1]), std::stod(a[2])));
			else if (c.op == "airdrop") got = quote(s.airdrop(parse_ids(a[0]), std::stod(a[1]), std::stod(a[2])));
			if (got != c.want) {
				if (cmd_bad < 5) printf("  tick %d %s: want %s, got %s\n", tick, c.op.c_str(), c.want.c_str(), got.c_str());
				cmd_bad++;
			}
		}
		const auto t1 = std::chrono::steady_clock::now();
		s.tick(dt);
		tick_ms += std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t1).count();
		if (getenv("DUMP_TICK") && atoi(getenv("DUMP_TICK")) == tick) {
			auto g = [](double v) {
				char b[40];
				if (v != v) return std::string("u");
				if (v == std::floor(v) && std::fabs(v) < 1e15) snprintf(b, sizeof b, "%.0f", v);
				else snprintf(b, sizeof b, "%.17g", v);
				std::string r = b;
				// JS toPrecision(17) keeps trailing zeros and may use fixed notation; normalise both via strtod later.
				return r;
			};
			const char *cn[] = {"idle", "flee", "shelter", "saved", "dead"};
			const char *en[] = {"march", "chase", "investigate"};
			FILE *f = fopen((std::string(argv[2]) + ".cdump").c_str(), "w");
			for (auto &x : s.civs) fprintf(f, "civ %d %s %s %d %s %s %s %s\n", x->id, g(x->x).c_str(), g(x->y).c_str(), x->n, cn[int(x->state)], g(x->hp).c_str(), g(x->aware).c_str(), g(x->facing).c_str());
			for (auto &x : s.enemies) fprintf(f, "hive %d %s %s %s %s %s %s\n", x->id, g(x->x).c_str(), g(x->y).c_str(), g(x->hp).c_str(), g(x->n).c_str(), en[int(x->state)], g(x->cd).c_str());
			for (auto &x : s.units) fprintf(f, "unit %d %s %s %s %s\n", x->id, g(x->x).c_str(), g(x->y).c_str(), g(x->hp).c_str(), g(x->cd).c_str());
			fclose(f);
		}
		auto pp = parts.find(tick);
		if (pp != parts.end() && first_bad < 0) {
			std::string mine;
			for (char k : std::string("geucs")) mine += std::string(mine.empty() ? "" : " ") + k + "=" + part(s, k);
			if (mine != pp->second) {
				printf("  tick %d parts differ\n    want %s\n    got  %s\n", tick, pp->second.c_str(), mine.c_str());
				first_bad = tick;
			}
		}
		auto h = hashes.find(tick);
		if (h == hashes.end()) continue;
		char got[16];
		snprintf(got, sizeof got, "%08x", unsigned(s.checksum()));
		if (h->second.first == got) {
			hash_ok++;
			if (verbose) printf("  tick %d ok %s\n", tick, h->second.second.c_str());
		} else {
			if (first_bad < 0) {
				first_bad = tick;
				printf("  first divergence at tick %d\n    want%s\n    got   t=%.2f hive=%zu/%.0f civs=%zu units=%zu supply=%.0f\n", tick,
					h->second.second.c_str(), s.t, s.enemies.size(), s.hiveN, s.civs.size(), s.units.size(), js::round(s.supply));
			}
			hash_bad++;
		}
	}
	printf("%s: %d/%d checksums match, %d/%zu command results differ; init %.0f ms, %.3f ms/tick\n", id.c_str(), hash_ok,
		hash_ok + hash_bad, cmd_bad, cmds.size(), init_ms, tick_ms / (last + 1));
	printf("  original: %s\n  port:     end stage=%d kills=%ld evacuated=%ld fractured=%ld outcome=%s\n", end_line.c_str(),
		s.stage, s.kills, s.evacuated, s.fractured, s.outcome.empty() ? "-" : s.outcome.c_str());
	return hash_bad || cmd_bad ? 1 : 0;
}

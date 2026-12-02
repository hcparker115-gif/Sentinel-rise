// Mission setup, masks, flow fields, spawning and Hive evolution.
#include "rules.h"

#include <algorithm>
#include <set>

namespace sentinel {

namespace {
const int MARGIN = 40;  // Mt
const int DIRS_X[8] = {1, -1, 0, 0, 1, 1, -1, -1};  // tt
const int DIRS_Y[8] = {0, 0, 1, -1, 1, -1, 1, -1};  // at

struct Costs {
	int32_t straight[16], diag[16];
	Costs() {
		for (int e = 0; e < 16; e++) {
			const int t = (e == ROAD || e == BRIDGE || e == PIER || e == PLAZA) ? 8 : e == FIELD ? 12 : e == TREE ? 15 : e == RUBBLE ? 16 : 10;
			straight[e] = t;
			diag[e] = js::iround(t * 1.41);
		}
	}
};
const Costs COST;

double upgrade_mul(const std::string &stat, double t) {  // me
	if (stat == "dmg") return 1 + 0.02 * t;
	if (stat == "range") return 1 + 0.01 * t;
	if (stat == "rate") return 1 / (1 + 0.015 * t);
	if (stat == "hp") return 1 + 0.03 * t;
	return std::max(0.3, 1 - 0.008 * t);
}
} // namespace

const UnitDef &Sim::X(const std::string &e) {
	auto it = unit_cache.find(e);
	if (it != unit_cache.end()) return *it->second;
	const UnitDef &i = C->units.at(e);
	const std::string s = Content::frame_of(e, C);
	auto lv = [&](const char *k) { auto f = upgrades.find(s + "." + k); return f == upgrades.end() ? 0.0 : f->second; };
	auto t = std::make_unique<UnitDef>(i);
	t->dmg = i.dmg * upgrade_mul("dmg", lv("dmg"));
	t->range = i.range * upgrade_mul("range", lv("range"));
	t->rate = i.rate * upgrade_mul("rate", lv("rate"));
	t->hp = js::round(i.hp * upgrade_mul("hp", lv("hp")));
	t->cost = js::round(i.cost * upgrade_mul("cost", lv("cost")));
	const UnitDef &r = *t;
	unit_cache[e] = std::move(t);
	return r;
}

const StructDef &Sim::S(const std::string &e) {
	auto it = struct_cache.find(e);
	if (it != struct_cache.end()) return *it->second;
	const StructDef &i = C->structs.at(e);
	auto lv = [&](const char *k) { auto f = upgrades.find(e + "." + k); return f == upgrades.end() ? 0.0 : f->second; };
	auto t = std::make_unique<StructDef>(i);
	t->hp = js::round(i.hp * upgrade_mul("hp", lv("hp")));
	t->cost = js::round(i.cost * upgrade_mul("cost", lv("cost")));
	if (i.dmg == i.dmg) t->dmg = i.dmg * upgrade_mul("dmg", lv("dmg"));
	if (i.range == i.range) t->range = i.range * upgrade_mul("range", lv("range"));
	if (i.rate == i.rate) t->rate = i.rate * upgrade_mul("rate", lv("rate"));
	const StructDef &r = *t;
	struct_cache[e] = std::move(t);
	return r;
}

Sim::Roof Sim::roof_stats(const Building &e, const std::string &type) {
	const double i = double(e.w) * e.h, s = std::min(e.h * 0.8, e.ht * 0.55);
	if (type == "roofmortar") {
		const double n = std::max(1.0, std::min(3.0, 1 + std::floor(i / 16)));
		return {n, js::round((18 + e.ht * 4 + std::min(3.0, std::sqrt(i) * 0.4)) * 30) / 10, 6, 55.0 + e.ht * 5, 4, 2.4,
			80 + n * 50 + e.ht * 20, s};
	}
	const double a = std::max(1.0, std::min(5.0, 1 + std::floor(i / 10)));
	return {a, js::round((5 + e.ht * 2.5 + std::min(3.0, std::sqrt(i) * 0.4)) * 10) / 10, 0, 10.0 + e.ht * 2, 0.5, 0,
		30 + a * 25 + e.ht * 15, s};
}

void Sim::say(const std::string &text, const std::string &kind) {
	log.push_back({t, text, kind});
	log_total++;
	if (log.size() > 60) log.erase(log.begin());
}

std::vector<std::shared_ptr<Structure>> Sim::live_evacs() const {
	std::vector<std::shared_ptr<Structure>> o;
	for (const auto &s : structs)
		if (s->type == "evac" && s->hp > 0 && s->built >= 1) o.push_back(s);
	return o;
}

Sim::Zone Sim::rally() const {
	const IPoint t = map.stages[stage].focus;
	const auto i = live_evacs();
	if (i.empty()) return {map.landing.x, map.landing.y, 1, 1, "the landing zone"};
	std::shared_ptr<Structure> s = i[0];
	for (size_t k = 1; k < i.size(); k++) {
		const auto &n = i[k];
		if (js::hypot(n->tx - t.x, n->ty - t.y) < js::hypot(s->tx - t.x, s->ty - t.y)) s = n;
	}
	return {s->tx, s->ty, s->w, s->h, "the evacuation point"};
}

// ------------------------------------------------------------------ init (`hi`)

void Sim::init(const Content &content, const MissionDef &e, const std::vector<std::string> &squads, int lvl, double sup,
		const std::unordered_map<std::string, double> &ups) {
	C = &content;
	upgrades = ups;
	unit_cache.clear();
	struct_cache.clear();
	m = e;
	map = generate(e.map_def());
	const size_t o = size_t(map.w) * map.h;
	const size_t d = map.buildings.size();
	supply = sup;
	blocked.assign(o, -1);
	friendly.assign(o, 0);
	slow.assign(o, 0);
	evacMask.assign(o, 0);
	zone.assign(o, 0);
	openMask.assign(o, 0);
	hiveTrail.assign(o, 0);
	civTrail.assign(o, 0);
	bHp.assign(d, 0);
	bDead.assign(d, 0);
	rand = js::Rng(e.seed + 99);
	level = lvl;
	dmgMul = 1 + (lvl - 1) * 0.04;
	for (size_t k = 0; k < d; k++) {
		const Building &h = map.buildings[k];
		bHp[k] = float(js::round(150 + double(h.w) * h.h * 50 * (1 + h.ht * 0.4)));
	}
	const StructDef &sp = C->structs.at("spire");
	for (const IPoint &h : map.presets) {
		auto s = std::make_shared<Structure>();
		s->id = nextId++;
		s->type = "spire";
		s->def = &sp;
		s->tx = h.x;
		s->ty = h.y;
		s->w = int(sp.w);
		s->h = int(sp.h);
		s->hp = s->maxHp = sp.hp;
		s->built = 1;
		s->preset = true;
		structs.push_back(s);
	}
	reveal();
	rebuild_masks();
	const Zone c = rally();
	std::vector<std::string> l = {"harper", "anisia", "mia"};
	for (const auto &h : squads) {
		const int n = int(OR(X(h).squad, 1));
		for (int k = 0; k < n; k++) l.push_back(h);
	}
	for (size_t k = 0; k < l.size(); k++) {
		const Pt2 b = place_near(c.x + c.w / 2.0, c.y - 2, int(k));
		add_unit(l[k], b.x, b.y);
	}
	spawn_civs();
	const int u = int(std::floor((OR(m.diff, 1) - 1) / 0.24));
	for (int h = 0; h < u; h++) evolve(true);
	say(m.place + ": " + map.stages[0].name + ", district 1 of " + std::to_string(m.stages.size()) +
		". The clock is stopped: draw walls and gates for safe zones, place defences, then start the outbreak.");
}

Pt2 Sim::place_near(double t, double i, int s) {
	for (int n = s; n < s + 4000; n += 53) {
		const double o = t + ((n % 12) - 6) * 0.9, d = i - std::floor(n / 12.0) * 0.9;
		if (passable(o, d, true)) return {o, d};
		const double r = i + 2 + std::floor(n / 12.0) * 0.9;
		if (passable(o, r, true)) return {o, r};
	}
	return {t, i};
}

std::shared_ptr<Unit> Sim::add_unit(const std::string &type, double x, double y) {
	const UnitDef &a = X(type);
	auto n = std::make_shared<Unit>();
	n->id = nextId++;
	n->type = type;
	n->x = x;
	n->y = y;
	n->hp = n->maxHp = a.hp;
	n->facing = -js::PI_ / 2;
	n->retarget = rand() * 0.3;
	units.push_back(n);
	return n;
}

// ------------------------------------------------------------------ civilians (`cs`)

void Sim::spawn_civs() {
	const int t = stage, i = map.w;
	const int s = m.stages[t].civs;
	const int a = m.stages[t].fractures + t / 2;
	std::vector<double> n;
	double o = 0;
	for (int r = 0; r <= t; r++) { n.push_back(double(map.stages[r].open.size())); o += n.back(); }
	if (o == 0) o = 1;
	civs.clear();
	sites.clear();
	wavePeople = 0;
	waveFractured = 0;
	auto d = [&](int r) { return openMask[r] && blocked[r] < 0; };
	for (int r = 0; r <= t; r++) {
		const Stage &c = map.stages[r];
		const double l = n[r] / o;
		const int u = std::max(1, js::iround(a * l));
		for (int mm = 0, b = 0; mm < 600 && b < u && !c.far.empty(); mm++) {
			const int f = c.far[size_t(std::floor(rand() * c.far.size()))];
			if (!d(f) || zone[f]) continue;
			const int y = f % i, g = f / i;
			bool near = false;
			for (const IPoint &v : sites)
				if (std::abs(v.x - y) < 45 && std::abs(v.y - g) < 45) { near = true; break; }
			if (!near) { sites.push_back({y, g}); b++; }
		}
		long h = js::iround(s * l);
		for (int mm = 0; h > 0 && mm < 200000; mm++) {
			const bool homes = rand() < 0.8 && !c.homes.empty();
			const std::vector<int32_t> &b = homes ? c.homes : c.open;
			if (b.empty()) break;
			const int f = b[size_t(std::floor(rand() * b.size()))];
			if (!d(f)) continue;
			const long y = std::min(h, long(js::iround(50 * (0.6 + rand() * 0.8))));
			h -= y;
			wavePeople += y;
			auto cv = std::make_shared<Civ>();
			cv->id = nextId++;
			cv->x = (f % i) + 0.2 + rand() * 0.6;
			cv->y = (f / i) + 0.2 + rand() * 0.6;
			cv->state = CState::Idle;
			cv->hp = 30;
			cv->aware = 1 + rand() * 14;
			cv->stage = t;
			cv->facing = rand() * 6.28;
			cv->n = int(y);
			civs.push_back(cv);
		}
	}
}

// ------------------------------------------------------------------ the Hive (`qe`, `fs`, `ga`, `ui`, `pi`)

std::shared_ptr<Enemy> Sim::spawn(const std::string &t, double i, double s, EState a, double n) {
	const bool frac = t == "fracture";
	if (!frac && (enemies.size() >= 4000 || hiveN >= 2e5)) return nullptr;
	if (!frac) {
		n = std::max(1.0, std::min(n, 2e5 - hiveN));
		hiveN += n;
	} else {
		n = 1;
	}
	const HiveDef &o = C->hive.at(t);
	const double d = OR(m.diff, 1) * (frac ? 1 + stage * 0.2 : 1 + stage * 0.06 + battleT / 4e3);
	auto r = std::make_shared<Enemy>();
	r->id = nextId++;
	r->type = t;
	r->fracture = frac;
	r->x = i;
	r->y = s;
	r->hp = r->maxHp = o.hp * d;
	r->state = a;
	r->spawnCd = 1 + rand() * m.emit;
	r->think = rand() * 0.4;
	r->facing = rand() * 6.28;
	r->lx = i;
	r->ly = s;
	r->def = o;
	r->born = this->t;
	r->mutT = rand() * 6;
	r->n = n;
	if (frac) {
		r->splitT = 240 * (0.8 + rand() * 0.4);
	} else {
		r->n0 = n;
		if (!genome.empty() && rand() < std::min(0.7, 0.25 + genome.size() * 0.05)) {
			std::vector<std::string> c = genome, l;
			const size_t u = 1 + size_t(std::floor(rand() * std::min<size_t>(4, c.size())));
			while (l.size() < u) {
				const size_t k = size_t(std::floor(rand() * c.size()));
				l.push_back(c[k]);
				c.erase(c.begin() + k);
			}
			apply_genome(*r, l);
		}
	}
	enemies.push_back(r);
	return r;
}

void Sim::apply_genome(Enemy &e, const std::vector<std::string> &t) {
	const HiveDef i = e.def;
	HiveStats s{e.maxHp, i.speed, i.dmg, i.rate, i.radius, OR(i.regen, 0), OR(i.structDmg, 1), T(i.spawns),
		T(i.ranged) ? OR(i.range, 0) : 0};
	Traits a = apply_genes(*C, s, t);
	HiveDef d = i;
	d.speed = s.speed;
	d.dmg = s.dmg;
	d.rate = s.rate;
	d.radius = s.radius;
	d.regen = T(s.regen) ? s.regen : UNDEF;
	d.structDmg = s.structDmg;
	d.spawns = s.spawns ? 1 : 0;
	d.range = T(s.range) ? s.range : i.range;
	d.ranged = T(i.ranged) ? i.ranged : (s.range >= 3 ? 1 : 0);
	d.volatile_ = T(a.death) ? a.death : i.volatile_;
	e.def = d;
	e.maxHp = e.hp = s.hp;
	e.tr = std::make_shared<Traits>(a);
}

static std::string mutation_name(const Content &C, const std::string &id) {
	const Combo *c = C.mutation(id);
	return c ? c->name : id;
}

void Sim::evolve(bool silent) {
	std::vector<const Kit *> i;
	for (const auto &u : units)
		if (u->hp > 0) {
			const UnitDef &d = X(u->type);
			if (d.kit) i.push_back(d.kit.get());
		}
	std::vector<std::pair<std::string, double>> s;
	for (const Combo &u : C->mutations)
		if (std::find(genome.begin(), genome.end(), u.id) == genome.end() && u.level <= 1 + genome.size() / 2.0)
			s.push_back({u.id, 1});
	auto a = [&](const char *u, double h) {
		for (auto &p : s) if (p.first == u) { p.second += h; return; }
	};
	for (const Kit *u : i) {
		if (T(u->burn)) a("fireproof", 0.3);
		if (T(u->cryo)) a("frostproof", 0.3);
		if (T(u->chain)) a("insulated", 0.3);
		if (T(u->acid)) a("acidblood", 0.3);
		if (u->pierce > 4) a("carapace", 0.2);
		if (u->crit > 0.2) a("phantom", 0.2);
	}
	if (s.empty()) return;
	double total = 0;
	for (auto &p : s) total += p.second;
	double o = rand() * total;
	std::string d = s[0].first;
	double dw = s[0].second;
	for (auto &p : s) {
		o -= p.second;
		if (o <= 0) { d = p.first; dw = p.second; break; }
	}
	std::set<std::string> r;
	for (const Combo *u : unlocked_combos(*C, genome)) r.insert(u->id);
	genome.push_back(d);
	std::vector<const Combo *> c;
	for (const Combo *u : unlocked_combos(*C, genome)) if (!r.count(u->id)) c.push_back(u);
	if (silent) return;
	const std::string l = dw > 1.5 ? " It is adapting to your army." : "";
	const Combo *mu = C->mutation(d);
	say("The Hive evolves: " + mu->name + ". " + mu->desc + l, "warn");
	for (const Combo *u : c) say("Hive combo unlocked: " + u->name + "! " + u->desc, "bad");
}

void Sim::apex() {
	std::vector<std::shared_ptr<Enemy>> t;
	for (const auto &o : enemies) if (o->fracture && o->hp > 0) t.push_back(o);
	if (t.empty()) return;
	const auto i = t[size_t(std::floor(rand() * t.size()))];
	static const char *S[4] = {"bulwark", "carrier", "grunt", "spitter"};
	const char *type = S[int(std::floor(rand() * 4))];
	auto a = spawn(type, i->x + 1.5, i->y + 1.5, EState::March, 1);
	if (!a) return;
	a->tr.reset();
	a->def = C->hive.at(a->type);
	apply_genome(*a, genome);
	a->maxHp = a->hp = 2500 * OR(m.diff, 1) * (1 + stage * 0.15) * (1 + genome.size() * 0.3);
	a->def.radius = a->def.radius * 2.2;
	a->tr->apex = true;
	a->n0 = 1;
	const auto n = unlocked_combos(*C, genome);
	std::string g, cn;
	for (size_t k = 0; k < genome.size(); k++) g += (k ? ", " : "") + mutation_name(*C, genome[k]);
	for (size_t k = 0; k < n.size(); k++) cn += (k ? ", " : "") + n[k]->name;
	say("An Apex has torn free: " + g + (n.empty() ? "" : ", with " + cn) + ". " + js::locale(js::round(a->maxHp)) + " health.", "bad");
	burst({a->x, a->y, 4, 1, "#ff2d7a"});
}

void Sim::mutate(Enemy &t) {
	if (!t.mut.empty() || t.fracture) return;
	const std::string a = C->trait_order[size_t(std::floor(rand() * C->trait_order.size()))];
	HiveDef n = t.def;
	if (a == "armoured") { t.maxHp *= 2; t.hp *= 2; n.radius *= 1.25; }
	else if (a == "swift") n.speed *= 1.5;
	else if (a == "frenzied") { n.dmg *= 1.7; n.rate *= 0.7; }
	else if (a == "regen") n.regen = 0.03;
	else if (a == "volatile") n.volatile_ = 35;
	else if (a == "brood") n.spawns = 1;
	else if (a == "morph") {
		static const std::vector<std::string> o = {"grunt", "runner", "bulwark", "spitter", "carrier"};
		std::vector<std::string> f;
		for (const auto &l : o) if (l != t.type) f.push_back(l);
		const size_t k = size_t(std::floor(rand() * (o.size() - 1)));
		const std::string d = k < f.size() ? f[k] : std::string();
		const double r = t.hp / t.maxHp, c = t.maxHp / C->hive.at(t.type).hp;
		const HiveDef &z = C->hive.at(d);
		t.type = d;
		t.maxHp = z.hp * c;
		t.hp = t.maxHp * r;
		// Object.assign(n, ze[d]): only the fields the table defines.
		n.name = z.name;
		n.color = z.color;
		n.hp = z.hp;
		n.speed = z.speed;
		n.dmg = z.dmg;
		n.rate = z.rate;
		n.radius = z.radius;
		if (z.structDmg == z.structDmg) n.structDmg = z.structDmg;
		if (z.range == z.range) n.range = z.range;
		if (z.ranged == z.ranged) n.ranged = z.ranged;
		if (z.spawns == z.spawns) n.spawns = z.spawns;
		if (z.regen == z.regen) n.regen = z.regen;
		if (z.volatile_ == z.volatile_) n.volatile_ = z.volatile_;
	}
	t.def = n;
	t.mut = a;
	t.flash = 0.3;
	mutated += long(t.n);
	stageMutated += long(t.n);
	burst({t.x, t.y, 1.4, 0.5, "#ff4fa0"});
	if (mutLogged == 0) {
		mutLogged = 1;
		std::string nm = C->trait_names.at(a);
		std::transform(nm.begin(), nm.end(), nm.begin(), ::tolower);
		say("The Hive is mutating: swarms that survive 45 s can change at random. First seen: " + nm + ", " +
			js::num(t.n) + " bodies.", "warn");
	} else if (stageMutated >= mutLogged * 10000) {
		mutLogged = long(std::floor(stageMutated / 1e4)) + 1;
		say(js::locale(double(stageMutated)) + " Hive bodies have mutated in this district.", "warn");
	}
}

// ------------------------------------------------------------------ masks, districts, zones

void Sim::reveal() {
	const int t = map.w, i = map.h;
	for (size_t c = 0; c < size_t(t) * i; c++) openMask[c] = map.stage_of[c] <= stage && walkable(map.tiles[c]) ? 1 : 0;
	auto s = [&](const Box &c) {
		const int l = std::max(0, c.x0 - MARGIN), u = std::max(0, c.y0 - MARGIN);
		const int h = std::min(t, c.x1 + MARGIN + 1), mm = std::min(i, c.y1 + MARGIN + 1);
		return Box{l, u, h - l, mm - u};  // x0, y0, w, h
	};
	Box a = map.stages[0].box;
	for (int c = 1; c <= stage; c++) {
		const Box &l = map.stages[c].box;
		a = {std::min(a.x0, l.x0), std::min(a.y0, l.y0), std::max(a.x1, l.x1), std::max(a.y1, l.y1)};
	}
	const Box w = s(a);
	win = {w.x0, w.y0, w.x1, w.y1};
	const int n = win.x0, o = win.y0, d = win.w, r = win.h;
	for (int c = 0; c <= stage; c++) {
		const Box l = s(map.stages[c].box);
		if (int(dists.size()) <= c) dists.resize(c + 1);
		District &D = dists[c];
		if (!D.hive) {
			D.win = l;
			D.hive = std::make_shared<Field>(l.x0, l.y0, l.x1, l.y1);
			D.civ = std::make_shared<Field>(l.x0, l.y0, l.x1, l.y1);
		}
		D.dirty = true;
	}
	eg = Grid<std::shared_ptr<Enemy>>(n, o, d, r);
	cg = Grid<std::shared_ptr<Civ>>(n, o, d, r);
	ug = Grid<std::shared_ptr<Unit>>(n, o, d, r);
	frontier.clear();
	for (int c = std::max(1, o); c < std::min(i - 1, o + r); c++)
		for (int l = std::max(1, n); l < std::min(t - 1, n + d); l++) {
			const int u = c * t + l;
			if (!openMask[u]) continue;
			for (int h = 0; h < 4; h++) {
				const int mm = (c + DIRS_Y[h]) * t + l + DIRS_X[h];
				if (map.stage_of[mm] > stage && walkable(map.tiles[mm])) {
					frontier.push_back(u);
					break;
				}
			}
		}
}

District &Sim::district_at(int t, int i) {
	const int s = map.stage_of[size_t(std::max(0, std::min(map.h - 1, i))) * map.w + std::max(0, std::min(map.w - 1, t))];
	return dists[std::min(s, stage)];
}

double Sim::hive_dist(int x, int y) { return district_at(x, y).hive->at(x, y); }

bool Sim::open_at(int t, int i) const {
	return !(t < 0 || i < 0 || t >= map.w || i >= map.h) && openMask[size_t(i) * map.w + t] == 1;
}

int Sim::roof_at(int t, int i) const {
	if (t < 0 || i < 0 || t >= map.w || i >= map.h) return -1;
	const int s = map.bldg_at[size_t(i) * map.w + t];
	return s >= 0 && !bDead[s] ? s : -1;
}

bool Sim::passable(double t, double i, bool s) const {
	const int a = int(std::floor(t)), n = int(std::floor(i));
	if (!open_at(a, n)) return false;
	const size_t o = size_t(n) * map.w + a;
	return !(blocked[o] >= 0 && !(s && friendly[o]));
}

bool Sim::in_window(double t, double i) const {
	return t >= win.x0 && i >= win.y0 && t < win.x0 + win.w && i < win.y0 + win.h;
}

bool Sim::in_zone(double t, double i) const {
	const int s = int(std::floor(t)), a = int(std::floor(i));
	return s >= 0 && a >= 0 && s < map.w && a < map.h && zone[size_t(a) * map.w + s] == 1;
}

std::shared_ptr<Structure> Sim::evac_at(double t, double i) {
	const int s = int(std::floor(t)), a = int(std::floor(i));
	if (s < 0 || a < 0 || s >= map.w || a >= map.h || !evacMask[size_t(a) * map.w + s]) return nullptr;
	for (const auto &n : structs)
		if (n->type == "evac" && n->hp > 0 && n->built >= 1 && t >= n->tx && t <= n->tx + n->w && i >= n->ty && i <= n->ty + n->h)
			return n;
	return nullptr;
}

void Sim::rebuild_masks() {
	std::fill(blocked.begin(), blocked.end(), -1);
	std::fill(friendly.begin(), friendly.end(), 0);
	std::fill(slow.begin(), slow.end(), 0);
	std::fill(evacMask.begin(), evacMask.end(), 0);
	structById.clear();
	for (const auto &i : structs) structById[i->id] = i;
	const int t = map.w;
	for (const auto &ip : structs) {
		Structure &i = *ip;
		if (i.type == "gate") continue;
		const StructDef &s = S(i.type);
		if (i.type == "evac") {
			for (int a = i.ty; a < i.ty + i.h; a++)
				for (int n = i.tx; n < i.tx + i.w; n++) evacMask[size_t(a) * t + n] = 1;
			continue;
		}
		if (T(s.slow) && s.fire == "trap")
			for (int a = i.ty; a < i.ty + i.h; a++)
				for (int n = i.tx; n < i.tx + i.w; n++) slow[size_t(a) * t + n] = std::max<uint8_t>(slow[size_t(a) * t + n], 1);
		auto disc = [&](double a, uint8_t v) {
			const double n = i.tx + 0.5, o = i.ty + 0.5;
			for (int d = int(std::floor(o - a)); d <= o + a; d++)
				for (int r = int(std::floor(n - a)); r <= n + a; r++)
					if (r >= 0 && d >= 0 && r < t && d < map.h && (r + 0.5 - n) * (r + 0.5 - n) + (d + 0.5 - o) * (d + 0.5 - o) <= a * a)
						slow[size_t(d) * t + r] = v;
		};
		if (i.type == "stasis") disc(OR(s.range, 7), 2);
		if (i.type == "light") disc(OR(s.range, 4), 1);
		if (s.blocks)
			for (int a = i.ty; a < i.ty + i.h; a++)
				for (int n = i.tx; n < i.tx + i.w; n++) {
					const size_t o = size_t(a) * t + n;
					blocked[o] = i.id;
					if (s.friendly) friendly[o] = 1;
				}
	}
	flowDirty = true;
}

void Sim::zones() {
	const int t = map.w;
	const int i = win.x0, s = win.y0, a = win.w, n = win.h;
	std::vector<uint8_t> o(size_t(a) * n, 0);
	std::vector<int32_t> d;
	auto r = [&](int mm, int b) {
		const int f = mm - i, y = b - s;
		if (f < 0 || y < 0 || f >= a || y >= n) return;
		const int g = y * a + f;
		const size_t v = size_t(b) * t + mm;
		if (!o[g] && openMask[v] && blocked[v] < 0) { o[g] = 1; d.push_back(g); }
	};
	for (const IPoint &mm : sites) r(mm.x, mm.y);
	for (const auto &mm : enemies) r(int(std::floor(mm->x)), int(std::floor(mm->y)));
	for (int32_t mm : frontier) r(mm % t, mm / t);
	while (!d.empty()) {
		const int mm = d.back();
		d.pop_back();
		const int b = (mm % a) + i, f = (mm / a) + s;
		r(b + 1, f);
		r(b - 1, f);
		r(b, f + 1);
		r(b, f - 1);
	}
	int c = INT32_MAX, l = INT32_MAX, u = -1, h = -1;
	for (int mm = 0; mm < n; mm++)
		for (int b = 0; b < a; b++) {
			const size_t f = size_t(mm + s) * t + b + i;
			const uint8_t y = !o[size_t(mm) * a + b] && blocked[f] < 0 && !evacMask[f] && openMask[f] ? 1 : 0;
			if (y != zone[f]) {
				zone[f] = y;
				if (b < c) c = b;
				if (b > u) u = b;
				if (mm < l) l = mm;
				if (mm > h) h = mm;
			}
		}
	if (u >= 0) {
		zoneVer++;
		zoneRect = {i + c, s + l, u - c + 1, h - l + 1};
	}
}

// ------------------------------------------------------------------ flow fields (`Pt`, `wa`, `na`, `Pa`, `La`, `xi`)

static FlowJob make_job(const std::shared_ptr<Field> &t, const std::vector<int32_t> &seeds, int map_w, bool hive) {
	FlowJob j;
	j.F = t;
	if (t->spare.size() == t->d.size()) j.d = std::move(t->spare);
	else j.d.assign(t->d.size(), 0);
	t->spare.clear();
	std::fill(j.d.begin(), j.d.end(), Field::INF);
	j.bk.assign(256, {});
	for (int32_t c : seeds) {
		const int l = t->li(c % map_w, c / map_w);
		if (l < 0 || j.d[l] == 0) continue;
		j.d[l] = 0;
		j.bk[0].push_back(l);
		j.count++;
	}
	j.hive = hive;
	return j;
}

static bool run_job(Sim &e, FlowJob &t, double budget) {
	const int s = e.map.w;
	const uint8_t *a = e.map.tiles.data();
	const uint8_t *n = e.openMask.data();
	const int32_t *o = e.blocked.data();
	const uint8_t *d = e.friendly.data();
	const bool r = t.hive;
	std::vector<int32_t> &c = t.d;
	auto &l = t.bk;
	const int u = t.F->x0, h = t.F->y0, mw = t.F->w, b = t.F->h;
	long f = t.cur, y = t.count;
	double i = budget;
	while (y > 0 && i > 0) {
		std::vector<int32_t> &g = l[f & 255];
		while (!g.empty() && i > 0) {
			const int v = g.back();
			g.pop_back();
			y--;
			if (c[v] != f) continue;
			i--;
			const int M = v % mw, $ = v / mw, Tx = M + u, W = $ + h;
			for (int L = 0; L < 8; L++) {
				const int F = M + DIRS_X[L], w = $ + DIRS_Y[L];
				if (F < 0 || w < 0 || F >= mw || w >= b) continue;
				const long k = long(W + DIRS_Y[L]) * s + Tx + DIRS_X[L];
				if (!n[k]) continue;
				if (L >= 4) {
					const long U = long(W) * s + Tx + DIRS_X[L], z = long(W + DIRS_Y[L]) * s + Tx;
					if (!n[U] || !n[z] || o[U] >= 0 || o[z] >= 0) continue;
				}
				int A = 0;
				if (o[k] >= 0) {
					if (r) A = 140;
					else if (!d[k]) continue;
				}
				const long E = f + (L >= 4 ? COST.diag[a[k]] : COST.straight[a[k]]) + A;
				const int I = w * mw + F;
				if (E < c[I]) {
					c[I] = int32_t(E);
					l[E & 255].push_back(I);
					y++;
				}
			}
		}
		if (g.empty()) f++;
	}
	t.cur = f;
	t.count = y;
	if (y > 0) return false;
	t.F->spare = std::move(t.F->d);
	t.F->d = std::move(c);
	return true;
}

static void solve(Sim &e, const std::shared_ptr<Field> &t, const std::vector<int32_t> &seeds, bool hive) {
	FlowJob j = make_job(t, seeds, e.map.w, hive);
	run_job(e, j, INFINITY);
}

std::vector<int32_t> Sim::flow_seeds(const District &t) {
	const int i = map.w;
	const int s = t.win.x0, a = t.win.y0, n = t.win.x1, o = t.win.y1;  // x0, y0, w, h
	std::vector<int32_t> d;
	for (const auto &r : live_evacs())
		if (r->tx >= s && r->ty >= a && r->tx < s + n && r->ty < a + o)
			for (int c = r->ty; c < r->ty + r->h; c++)
				for (int l = r->tx; l < r->tx + r->w; l++) d.push_back(c * i + l);
	for (int r = a; r < a + o; r++)
		for (int c = s; c < s + n; c++)
			if (zone[size_t(r) * i + c]) d.push_back(r * i + c);
	return d;
}

void Sim::flow_plan(bool full) {
	if (full && flowDirty) {
		zones();
		for (auto &s : dists) s.dirty = true;
		flowDirty = false;
		flowStamp++;
	}
	bool i = !battle;
	if (!i)
		for (const auto &s : civs)
			if (s->state == CState::Flee || s->state == CState::Idle) { i = true; break; }
	if (!battle) {
		for (auto &s : dists) {
			if (!s.dirty) continue;
			const auto a = flow_seeds(s);
			solve(*this, s.hive, a, true);
			if (i) solve(*this, s.civ, a, false);
			s.dirty = false;
		}
		flow.reset();
		return;
	}
	if (!flow) {
		const int len = int(dists.size());
		for (int s = -1; s < len; s++) {
			const int a = s < 0 ? std::min(stage, len - 1) : (flowRR + s) % len;
			District &n = dists[a];
			if (!n.dirty) continue;
			const auto o = flow_seeds(n);
			flow = std::make_unique<Flow>();
			flow->D = size_t(a);
			flow->stamp = flowStamp;
			flow->jobs.push_back(make_job(n.hive, o, map.w, true));
			if (i) flow->jobs.push_back(make_job(n.civ, o, map.w, false));
			flowRR = (a + 1) % len;
			break;
		}
	}
}

bool Sim::flow_step() {
	if (!flow) return false;
	FlowJob &i = flow->jobs[0];
	if (run_job(*this, i, std::max(6e4, std::ceil(i.d.size() / 6.0)))) flow->jobs.erase(flow->jobs.begin());
	if (!flow->jobs.empty()) return false;
	if (flow->stamp == flowStamp) dists[flow->D].dirty = false;
	flow.reset();
	return true;
}

std::shared_ptr<Field> Sim::path_to(const std::vector<std::shared_ptr<Unit>> &t, double i, double s) {
	int a = int(std::floor(i)), n = int(std::floor(s));
	if (!passable(a + 0.5, n + 0.5, true)) {
		bool found = false;
		IPoint h{0, 0};
		int mm = 1000000000;
		for (int b = 1; b < 8 && !found; b++)
			for (int f = -b; f <= b; f++)
				for (int y = -b; y <= b; y++)
					if (passable(a + y + 0.5, n + f + 0.5, true)) {
						const int g = y * y + f * f;
						if (g < mm) { mm = g; h = {a + y, n + f}; found = true; }
					}
		if (!found) return nullptr;
		a = h.x;
		n = h.y;
	}
	int o = a, d = n, r = a, c = n;
	for (const auto &h : t) {
		o = std::min(o, int(std::floor(h->x)));
		d = std::min(d, int(std::floor(h->y)));
		r = std::max(r, int(std::floor(h->x)));
		c = std::max(c, int(std::floor(h->y)));
	}
	const int l = 60;
	o = std::max(0, o - l);
	d = std::max(0, d - l);
	r = std::min(map.w, r + l + 1);
	c = std::min(map.h, c + l + 1);
	auto u = std::make_shared<Field>(o, d, r - o, c - d);
	solve(*this, u, {n * map.w + a}, false);
	return u;
}

std::vector<std::shared_ptr<Structure>> Sim::radios() {
	std::vector<std::shared_ptr<Structure>> t;
	for (const auto &s : structs) if (s->type == "radio" && s->hp > 0 && s->built >= 1) t.push_back(s);
	for (auto it = radioF.begin(); it != radioF.end();) {
		bool keep = false;
		for (const auto &a : t) if (a->id == it->first) { keep = true; break; }
		it = keep ? std::next(it) : radioF.erase(it);
	}
	int i = 1;
	const int Ze = 90;
	for (const auto &s : t) {
		auto a = radioF.find(s->id);
		if (a != radioF.end() && a->second.stamp == flowStamp) continue;
		if (i-- <= 0) break;
		const int n = map.w, o = map.h;
		const int d = std::max(0, s->tx - Ze), r = std::max(0, s->ty - Ze);
		const int c = std::min(n, s->tx + s->w + Ze), l = std::min(o, s->ty + s->h + Ze);
		auto u = a != radioF.end() ? a->second.F : std::make_shared<Field>(d, r, c - d, l - r);
		std::vector<int32_t> h;
		for (int mm = s->ty; mm < s->ty + s->h; mm++)
			for (int b = s->tx; b < s->tx + s->w; b++) h.push_back(mm * n + b);
		solve(*this, u, h, false);
		radioF[s->id] = {u, flowStamp};
	}
	std::vector<std::shared_ptr<Structure>> out;
	for (const auto &s : t) if (radioF.count(s->id)) out.push_back(s);
	return out;
}

} // namespace sentinel

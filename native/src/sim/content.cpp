#include <cctype>
#include <cstdio>
// Content tables, plus the rules the original keeps as code next to its data:
// gear synergies (`dt[].apply`), Hive mutations (`Ht[].apply`) and Hive combos
// (`ct[].apply`), and the forge build compiler (`Ja`).
#include "rules.h"

#include <algorithm>
#include <set>

namespace sentinel {

double *Kit::field(const std::string &k) {
#define F(n) if (k == #n) return &n;
	F(burn) F(cryo) F(acid) F(chain) F(chainR) F(chainDmg) F(split) F(bounce) F(crit) F(critMul) F(leech) F(pull)
	F(nova) F(novaEvery) F(novaR) F(martyr) F(execute) F(regen) F(armor) F(aura) F(thorns) F(heal) F(amp) F(shatter)
	F(chainIgnite) F(chainChill) F(killBlast) F(wildfire) F(doubleTap) F(blessed) F(berserk) F(freezeAt) F(bomblets)
	F(splash) F(pierce)
#undef F
	return nullptr;
}

MapDef MissionDef::map_def() const {
	MapDef d;
	d.id = id;
	d.layout = layout;
	d.seed = seed;
	d.w = w;
	d.h = h;
	for (const MissionStage &s : stages) d.stages.push_back({s.civs, s.fractures, s.budget});
	return d;
}

static std::vector<std::string> strings(const json::Value &v) {
	std::vector<std::string> o;
	for (const auto &x : v.arr) o.push_back(x.str());
	return o;
}

static UnitDef unit_from(const std::string &id, const json::Value &v) {
	UnitDef u;
	u.id = id;
	u.name = v["name"].str();
	u.role = v["role"].str();
	u.color = v["color"].str();
	u.core = v["core"].str();
	u.desc = v["desc"].str();
	u.frame = v["frame"].str();
	u.hp = v["hp"].num(0);
	u.speed = v["speed"].num(0);
	u.range = v["range"].num(0);
	u.dmg = v["dmg"].num(0);
	u.rate = v["rate"].num(1);
	u.vision = v["vision"].num(0);
	u.radius = v["radius"].num(0.4);
	u.cost = v["cost"].num(0);
	u.hero = v["hero"].truthy();
	u.melee = v["melee"].truthy();
	u.shell = v["shell"].truthy();
	u.splash = v["splash"].num();
	u.pierce = v["pierce"].num();
	u.squad = v["squad"].num();
	u.train = v["train"].num();
	u.builder = v["builder"].num();
	u.heal = v["heal"].num();
	u.minRange = v["minRange"].num();
	u.seats = v["seats"].num();
	u.level = v["level"].num();
	if (v.has("ability")) {
		const auto &a = v["ability"];
		u.has_ability = true;
		u.ability = {a["key"].str(), a["name"].str(), a["desc"].str(), a["cd"].num(0)};
	}
	return u;
}

static HiveDef hive_from(const json::Value &v) {
	HiveDef h;
	h.name = v["name"].str();
	h.color = v["color"].str();
	h.hp = v["hp"].num(0);
	h.speed = v["speed"].num(0);
	h.dmg = v["dmg"].num(0);
	h.rate = v["rate"].num(1);
	h.radius = v["radius"].num(0.3);
	h.structDmg = v["structDmg"].num();
	h.range = v["range"].num();
	h.ranged = v["ranged"].num();
	h.spawns = v["spawns"].num();
	h.regen = v["regen"].num();
	h.volatile_ = v["volatile"].num();
	return h;
}

void Content::load(const json::Value &root) {
	for (const auto &[k, v] : root["units"].obj) units[k] = unit_from(k, v);
	for (const auto &[k, v] : root["hive"].obj) {
		hive_order.push_back(k);
		hive[k] = hive_from(v);
	}
	for (const auto &[k, v] : root["structures"].obj) {
		StructDef s;
		s.id = k;
		s.group = v["group"].str();
		s.kind = v["kind"].str();
		s.name = v["name"].str();
		s.key = v["key"].str();
		s.desc = v["desc"].str();
		s.fire = v["fire"].str();
		s.prefer = v["prefer"].str();
		s.look_c = v["look"]["c"].str();
		s.look_g = v["look"]["g"].str();
		s.cost = v["cost"].num(0);
		s.hp = v["hp"].num(0);
		s.buildTime = v["buildTime"].num(1);
		s.w = v["w"].num(1);
		s.h = v["h"].num(1);
		s.level = v["level"].num(1);
		s.blocks = v["blocks"].truthy();
		s.friendly = v["friendly"].truthy();
		s.range = v["range"].num();
		s.dmg = v["dmg"].num();
		s.rate = v["rate"].num();
		s.slow = v["slow"].num();
		s.pierce = v["pierce"].num();
		s.splash = v["splash"].num();
		s.chain = v["chain"].num();
		s.salvo = v["salvo"].num();
		s.minRange = v["minRange"].num();
		s.income = v["income"].num();
		s.trains = strings(v["trains"]);
		struct_order.push_back(k);
		structs[k] = s;
	}
	for (const auto &v : root["gear"].arr) {
		GearDef g;
		g.id = v["id"].str();
		g.slot = v["slot"].str();
		g.name = v["name"].str();
		g.color = v["color"].str();
		g.level = int(v["level"].num(1));
		g.tags = strings(v["tags"]);
		g.dmg = v["dmg"].num();
		g.rate = v["rate"].num();
		g.range = v["range"].num();
		g.rangeSet = v["rangeSet"].num();
		g.minRange = v["minRange"].num();
		g.hp = v["hp"].num();
		g.speed = v["speed"].num();
		g.melee = v["melee"].truthy();
		g.shell = v["shell"].truthy();
		for (const auto &[kk, kv] : v["k"].obj)
			if (kv.type == json::Value::NUM) g.k.push_back({kk, kv.n});
		gear_order.push_back(g.id);
		gear[g.id] = g;
	}
	auto combos = [](const json::Value &arr) {
		std::vector<Combo> o;
		for (const auto &v : arr.arr)
			o.push_back({v["id"].str(), v["name"].str(), v["desc"].str(), int(v["tier"].num(0)), int(v["level"].num(0)), strings(v["needs"])});
		return o;
	};
	synergies = combos(root["synergies"]);
	mutations = combos(root["mutations"]);
	hive_combos = combos(root["combos"]);
	for (const auto &[k, v] : root["hive_traits"].obj) {
		trait_order.push_back(k);
		trait_names[k] = v["name"].str();
	}
	for (const auto &v : root["maps"].arr) {
		MissionDef m;
		m.id = v["id"].str();
		m.name = v["name"].str();
		m.place = v["place"].str();
		m.layout = v["layout"].str();
		m.who = v["who"].str();
		m.line = v["line"].str();
		m.brief = v["brief"].str();
		m.seed = v["seed"].num(0);
		m.emit = v["emit"].num(4);
		m.burst = v["burst"].num(3);
		m.diff = v["diff"].num();
		m.w = int(v["w"].num(0));
		m.h = int(v["h"].num(0));
		m.slots = int(v["slots"].num(0));
		for (const auto &[k, x] : v["mix"].obj) m.mix.push_back({k, x.num(0)});
		for (const auto &s : v["stages"].arr)
			m.stages.push_back({int(s["civs"].num(0)), int(s["fractures"].num(0)), int(s["budget"].num(0))});
		missions.push_back(m);
	}
	layouts = strings(root["layouts"]);
	syllables = strings(root["name_syllables"]);
	suffixes = strings(root["name_suffixes"]);
	for (const auto &[k, v] : root["layout_names"].obj) layout_names[k] = v.str();
	for (const auto &[k, v] : root["unit_levels"].obj) squad_slots[k] = v.num(1);
	for (const auto &[k, v] : root["hive_weights"].obj) hive_loot[k] = v.num(0.5);
	for (const auto &[k, v] : root["powers"].obj)
		powers[k] = {v["name"].str(), v["key"].str(), v["desc"].str(), v["cost"].num(0), v["cd"].num(0), v["level"].num(1)};
}

const Combo *Content::mutation(const std::string &id) const {
	for (const Combo &c : mutations)
		if (c.id == id) return &c;
	return nullptr;
}

std::string Content::frame_of(const std::string &e, const Content *c) {
	if (e.rfind("forge:", 0) == 0) {
		if (c) {
			auto it = c->units.find(e);
			if (it != c->units.end() && !it->second.frame.empty()) return it->second.frame;
		}
		return "rifle";
	}
	const size_t t = e.find('.');
	return t == std::string::npos ? e : e.substr(0, t);
}

int Content::unit_level(const std::string &e) const {
	if (e.rfind("forge:", 0) == 0) {
		auto it = units.find(e);
		return it == units.end() ? 1 : int(OR(it->second.level, 1));
	}
	std::vector<std::string> t;
	size_t p = 0, q;
	while ((q = e.find('.', p)) != std::string::npos) { t.push_back(e.substr(p, q - p)); p = q + 1; }
	t.push_back(e.substr(p));
	auto lv = [&](const std::string &k) { auto it = squad_slots.find(k); return it == squad_slots.end() ? 1.0 : it->second; };
	if (t.size() != 3) return int(lv(e));
	return int(std::max(lv(t[0]), std::stod(t[1]) + std::floor(std::stod(t[2]) / 2)));
}

// ------------------------------------------------------------------ rules

void apply_synergy(const std::string &id, Kit &e, BuildStats &t) {
	if (id == "shatter") e.shatter = std::max(e.shatter, 3.0);
	else if (id == "superconductor") { e.chain += 3; e.chainChill = 1; }
	else if (id == "plasma") { e.chainIgnite = 1; e.burn = std::max(e.burn, 4.0); }
	else if (id == "meltdown") e.burn *= 2.5;
	else if (id == "thermal") { t.dmg *= 1.6; e.amp += 0.5; }
	else if (id == "blackhole") { e.splash *= 2; e.pull = std::max(3.0, e.pull * 2); }
	else if (id == "horizon") { e.chainR *= 2; e.chain += 1; }
	else if (id == "pinball") e.bounce += 4;
	else if (id == "hydra") { e.split += 2; e.bounce += 2; }
	else if (id == "glasscannon") { e.critMul += 4; t.hp *= 0.8; }
	else if (id == "bloodmill") e.leech *= 3;
	else if (id == "supernova") { e.novaR *= 2; e.nova *= 3; }
	else if (id == "chainreaction") { e.killBlast = std::max(e.killBlast, 1.5); e.martyr *= 3; }
	else if (id == "acidrain") { e.acid *= 2; e.splash += 0.5; }
	else if (id == "railstorm") { e.chain += 3; e.chainR += 1; }
	else if (id == "abszero") e.freezeAt = 2;
	else if (id == "inferno") { e.burn *= 4; e.wildfire = 1; }
	else if (id == "lightninggod") e.chain += 8;
	else if (id == "doommortar") e.bomblets = 5;
	else if (id == "gallery") { e.execute = 0.6; e.crit += 0.2; }
	else if (id == "bullethell") t.rate *= 0.5;
	else if (id == "saint") { e.leech *= 2; e.armor = std::min(0.85, e.armor + 0.2); }
	else if (id == "gravitywell") { e.pull *= 3; e.splash += 1; }
	else if (id == "avalanche") { e.acid *= 2; e.splash *= 1.5; }
	else if (id == "judgement") e.blessed *= 3;
	else if (id == "overclock") { t.dmg *= 1.5; t.rate *= 0.8; t.hp *= 0.7; }
	else if (id == "unkillable") { t.hp *= 1.5; e.regen *= 2; }
	else if (id == "warlord") e.aura += 0.3;
	else if (id == "fractal") e.split *= 2;
	else if (id == "thornking") { e.thorns *= 2; e.leech += 0.05; }
	else if (id == "bigbang") { e.nova *= 2; e.novaR *= 1.5; e.pull += 4; }
	else if (id == "apocalypse") t.dmg *= 2;
	else if (id == "singularityprime") { e.pull = std::max(e.pull, 10.0); e.splash *= 2; }
	else if (id == "stormfront") { e.chain *= 2; e.chainDmg = 1; }
	else if (id == "deathblossom") { e.split *= 2; e.bounce *= 2; }
	else if (id == "immortal") { e.armor = 0.9; e.regen += 0.06; }
	else if (id == "godslayer") { t.dmg *= 3; e.amp += 1; }
}

void apply_mutation(const std::string &id, HiveStats &e, Traits &t) {
	if (id == "armoured") { e.hp *= 2; e.radius *= 1.2; }
	else if (id == "swift") e.speed *= 1.5;
	else if (id == "frenzied") { e.dmg *= 1.7; e.rate *= 0.7; }
	else if (id == "regen") e.regen += 0.03;
	else if (id == "volatile") { t.death += 35; t.deathR = std::max(t.deathR, 2.5); }
	else if (id == "brood") e.spawns = true;
	else if (id == "giant") { e.hp *= 4; e.dmg *= 2; e.speed *= 0.7; e.radius *= 1.6; }
	else if (id == "carapace") t.carapace += 6;
	else if (id == "reflective") t.reflect += 0.15;
	else if (id == "fireproof") t.fireproof = 1;
	else if (id == "frostproof") t.frostproof = 1;
	else if (id == "insulated") t.insulated = 1;
	else if (id == "acidblood") { t.acidproof = 1; t.siege += 0.5; t.death += 10; t.deathR = std::max(t.deathR, 2.0); }
	else if (id == "adaptive") t.adaptCap = std::max(t.adaptCap, 0.5);
	else if (id == "leaping") t.leap = std::max(t.leap, 6.0);
	else if (id == "siege") { e.structDmg = std::max(1.0, e.structDmg) * 4; t.siege += 1; }
	else if (id == "spore") t.spore += 0.4;
	else if (id == "phantom") t.dodge = std::min(0.75, t.dodge + 0.25);
	else if (id == "spitting") e.range = std::max(e.range, 5.0);
	else if (id == "hivemind") { t.resist = 1 - (1 - t.resist) * 0.75; e.dmg *= 1.25; }
}

void apply_hive_combo(const std::string &id, HiveStats &e, Traits &t) {
	if (id == "fortress") { e.hp *= 1.5; e.regen *= 2; }
	else if (id == "tide") { e.speed *= 1.25; e.dmg *= 1.3; }
	else if (id == "plaguebomb") { t.death *= 2; t.spore *= 2; }
	else if (id == "titan") e.structDmg *= 3;
	else if (id == "mirror") { t.reflect *= 2; t.carapace *= 1.5; }
	else if (id == "evolver") t.adaptCap = 0.85;
	else if (id == "magma") { t.ignite = 1; t.death *= 1.5; }
	else if (id == "pouncer") t.leap *= 2;
	else if (id == "ghost") t.dodge = std::min(0.8, t.dodge + 0.2);
	else if (id == "glacier") e.hp *= 1.5;
	else if (id == "stormeater") t.reflect *= 2;
	else if (id == "mother") t.spore *= 3;
	else if (id == "aciddrake") { t.deathR *= 2; t.death *= 2; }
	else if (id == "artillery") e.range *= 2;
	else if (id == "unmaking") e.hp *= 2;
	else if (id == "choir") { e.dmg *= 1.5; e.speed *= 1.2; t.death *= 1.5; }
	else if (id == "worldeater") { e.hp *= 3; e.structDmg *= 3; }
}

// `Vs`
Traits apply_genes(const Content &C, HiveStats &e, const std::vector<std::string> &genes) {
	Traits i;
	std::vector<std::string> order;  // Set insertion order
	std::set<std::string> s;
	for (const auto &a : genes)
		if (C.mutation(a) && s.insert(a).second) order.push_back(a);
	for (const auto &a : order) apply_mutation(a, e, i);
	for (bool again = true; again;) {
		again = false;
		for (const Combo &n : C.hive_combos) {
			if (s.count(n.id)) continue;
			bool all = true;
			for (const auto &o : n.needs) if (!s.count(o)) { all = false; break; }
			if (!all) continue;
			s.insert(n.id);
			apply_hive_combo(n.id, e, i);
			i.combos.push_back(n.id);
			again = true;
		}
	}
	for (const auto &a : genes) if (C.mutation(a)) i.names.push_back(a);
	std::sort(i.names.begin(), i.names.end());
	for (size_t k = 0; k < i.names.size(); k++) i.key += (k ? "+" : "") + i.names[k];
	return i;
}

// `pt`
std::vector<const Combo *> unlocked_combos(const Content &C, const std::vector<std::string> &genome) {
	std::set<std::string> t(genome.begin(), genome.end());
	std::vector<const Combo *> out;
	for (bool again = true; again;) {
		again = false;
		for (const Combo &a : C.hive_combos) {
			if (t.count(a.id)) continue;
			bool all = true;
			for (const auto &n : a.needs) if (!t.count(n)) { all = false; break; }
			if (!all) continue;
			t.insert(a.id);
			out.push_back(&a);
			again = true;
		}
	}
	return out;
}

UnitDef Content::compile(const Build &e) const {
	const int tier = std::max(1, std::min(50, e.tier));
	const std::string tk = e.frame + "." + std::to_string(tier) + ".0";
	auto bit = units.find(tk);
	if (bit == units.end()) bit = units.find(e.frame);
	const UnitDef &t = bit->second;
	std::vector<std::string> parts;
	for (const auto &p : std::vector<std::string>{e.weapon}) if (gear.count(p)) parts.push_back(p);
	for (const auto &p : e.ammo) if (gear.count(p)) parts.push_back(p);
	for (const auto &p : e.mods) if (gear.count(p)) parts.push_back(p);
	if (gear.count(e.gear)) parts.push_back(e.gear);
	auto s = std::make_shared<Kit>();
	s->parts = parts;
	s->ap = std::find(parts.begin(), parts.end(), "ap") != parts.end();
	BuildStats n{(t.dmg / t.rate) * 0.5, 0.5, t.melee ? 7 : t.range, t.hp, t.speed};
	bool melee = false, shell = false;
	double minr = 0;
	for (const auto &y : parts) {
		const GearDef &g = gear.at(y);
		if (T(g.dmg)) n.dmg *= g.dmg;
		if (T(g.rate)) n.rate *= g.rate;
		if (T(g.range)) n.range *= g.range;
		if (T(g.hp)) n.hp *= g.hp;
		if (T(g.speed)) n.speed *= g.speed;
		if (T(g.rangeSet)) n.range = g.rangeSet;
		if (g.melee) melee = true;
		if (g.shell) { shell = true; minr = OR(g.minRange, 6); }
		for (const auto &[k, v] : g.k)
			if (double *f = s->field(k)) *f += v;
		if (g.slot == "weapon" && !g.color.empty()) s->color = g.color;
	}
	// `Za`: synergies unlocked by the parts and their tags.
	std::set<std::string> have;
	for (const auto &p : parts) {
		have.insert(p);
		for (const auto &tag : gear.at(p).tags) have.insert(tag);
	}
	std::vector<const Combo *> c;
	for (bool again = true; again;) {
		again = false;
		for (const Combo &a : synergies) {
			if (have.count(a.id)) continue;
			bool all = true;
			for (const auto &x : a.needs) if (!have.count(x)) { all = false; break; }
			if (!all) continue;
			have.insert(a.id);
			c.push_back(&a);
			again = true;
		}
	}
	for (const Combo *y : c) apply_synergy(y->id, *s, n);
	for (const Combo *y : c) s->combos.push_back(y->id);
	const double l = 1 + s->amp;
	s->burn *= l;
	s->cryo *= l;
	s->acid *= l;
	s->chain = js::round(s->chain * (T(s->chain) ? l : 1));
	s->pierce = js::round(s->pierce);
	s->split = js::round(s->split);
	s->bounce = js::round(s->bounce);
	int u = unit_level(tk);
	for (const auto &y : parts) u = std::max(u, gear.at(y).level);
	double tiers = 0;
	for (const Combo *y : c) tiers += y->tier * 0.15;
	UnitDef o = t;
	o.id = "forge:" + e.id;
	o.name = e.name.empty() ? "Custom build" : e.name;
	auto wit = gear.find(e.weapon);
	o.role = (wit != gear.end() ? wit->second.name : "Custom") +
		(c.empty() ? "" : " • " + std::to_string(c.size()) + " combo" + (c.size() == 1 ? "" : "s"));
	o.hp = js::round(n.hp);
	o.speed = n.speed;
	o.range = js::round(n.range * 10) / 10;
	o.dmg = js::round(n.dmg * 10) / 10;
	o.rate = std::max(0.03, n.rate);
	o.melee = melee;
	o.shell = shell;
	o.minRange = shell ? minr : UNDEF;
	o.splash = T(s->splash) ? s->splash : UNDEF;
	o.pierce = T(s->pierce) ? s->pierce : UNDEF;
	o.heal = T(s->heal) ? s->heal : t.heal;
	o.cost = js::round(t.cost * (1 + parts.size() * 0.12 + tiers));
	o.kit = s;
	o.level = u;
	o.frame = e.frame;
	o.core = s->color;
	return o;
}

void Content::register_builds(const std::vector<Build> &builds) {
	for (auto it = units.begin(); it != units.end();)
		it = it->first.rfind("forge:", 0) == 0 ? units.erase(it) : std::next(it);
	for (const Build &b : builds) units["forge:" + b.id] = compile(b);
}

} // namespace sentinel

namespace sentinel {

namespace {

int32_t to_int32(double v) {
	if (!std::isfinite(v)) return 0;
	double m = std::fmod(std::trunc(v), 4294967296.0);
	if (m < 0) m += 4294967296.0;
	return int32_t(uint32_t(m));
}

// `Ns`: a 3-D hash in [0, 1). Same double arithmetic as the original.
double hash3(double e, double t, double i) {
	uint32_t s = uint32_t(to_int32(e * 374761393.0 + t * 668265263.0 + i * 2147483647.0));
	s = (s ^ (s >> 13)) * 1274126177u;
	s ^= s >> 16;
	return double(s) / 4294967296.0;
}

std::string lower(std::string s) {
	for (char &c : s) c = char(std::tolower(static_cast<unsigned char>(c)));
	return s;
}

} // namespace

MissionDef Content::world_region(double e, int t, int i) const {
	auto s = [&](int m) { return hash3(e + m * 7919.0, t, i); };
	const int a = std::max(std::abs(t), std::abs(i));
	const std::string n = layouts[size_t(std::floor(s(1) * layouts.size()))];
	const int o = int(std::min(3200.0, 400 + a * 110 + std::floor(s(2) * 600)));
	int d = o, r = int(js::round(o * (0.7 + s(3) * 0.6)));
	if (n == "canyon") {
		d = int(std::max(300.0, js::round(o * 0.3)));
		r = std::min(3200, o * 2);
	}
	const int c = int(std::max(3.0, std::min(14.0, js::round(double(d) * r / 38e4) + 2)));
	std::string l = syllables[size_t(std::floor(s(4) * syllables.size()))] + syllables[size_t(std::floor(s(5) * syllables.size()))];
	if (!l.empty()) l[0] = char(std::toupper(static_cast<unsigned char>(l[0])));
	l += suffixes[size_t(std::floor(s(6) * suffixes.size()))];
	const double u = 1 + a * 0.12, h = std::min(0.4, 0.04 + a * 0.02);
	const std::string ln = layout_names.count(n) ? layout_names.at(n) : n;
	MissionDef m;
	auto num = [](double v) {  // JS number to string for integers / short decimals
		char b[32];
		std::snprintf(b, sizeof b, "%.15g", v);
		return std::string(b);
	};
	m.id = "world." + num(e) + "." + std::to_string(t) + "." + std::to_string(i);
	m.name = ln + " \xe2\x80\xa2 " + (a ? std::to_string(a) + " regions out" : std::string("home"));
	m.place = l;
	m.layout = n;
	m.seed = std::floor(s(7) * 1e9);
	m.w = d;
	m.h = r;
	m.brief = "A " + lower(ln) + " " + std::to_string(d) + "\xc3\x97" + std::to_string(r) + " tiles across, in " + std::to_string(c) +
			  " districts, " + std::to_string(a) + " region" + (a == 1 ? "" : "s") + " from home. The Hive here is " +
			  num(js::round(u * 100)) + "% as tough as at home.";
	m.who = "Field survey";
	m.line = a ? "Further out, the fractures run deeper." : "Home ground. Hold it and the roads open.";
	m.burst = std::min(8, 3 + a / 4);
	m.diff = u;
	m.mix = {{"grunt", 1}, {"runner", 0.3}, {"spitter", 0.2 + h / 2}, {"bulwark", h / 2}, {"carrier", h / 3}};
	// `ae`
	const double T = double(d) * r / c, I = std::max(5e3, js::round(T * 0.25 / 50) * 50), S = std::max(3.0, js::round(T / 85e3));
	for (int k = 0; k < c; k++)
		m.stages.push_back({int(js::round(I * (1 + k * 0.08) / 50) * 50), int(S + std::floor(k / 2.0)),
			k ? int(1200 + k * 120 + js::round(T / 1e3)) : 0});
	m.emit = 4.5;
	m.slots = std::min(16, 4 + c);
	return m;
}

} // namespace sentinel

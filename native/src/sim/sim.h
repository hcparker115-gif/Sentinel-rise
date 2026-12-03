// Sentinel Rise mission simulation, ported from the original web build.
//
// Engine-free. Deterministic: one seeded RNG, fixed call order. Verified against
// the original tick by tick (tests/golden_sim).
//
// Conventions kept from the original so the port can be checked line by line:
//  * NaN stands for `undefined` in optional numeric fields; use `T()` for JS
//    truthiness and `OR()` for `??`.
//  * Entities are shared_ptr so references (targets, shell owners) behave like JS
//    object references: a dead enemy stays readable until nothing points at it.
#pragma once

#include "../world/mapgen.h"
#include "json.h"

#include <algorithm>
#include <map>
#include <memory>
#include <string>
#include <unordered_map>
#include <vector>

namespace sentinel {

inline bool T(double v) { return v != 0 && v == v; }
inline double OR(double v, double d) { return v == v ? v : d; }
const double UNDEF = NAN;

// ------------------------------------------------------------------ content

struct Kit {
	double burn = 0, cryo = 0, acid = 0, chain = 0, chainR = 4, chainDmg = 0.6, split = 0, bounce = 0, crit = 0.05,
		critMul = 2, leech = 0, pull = 0, nova = 0, novaEvery = 10, novaR = 2.5, martyr = 0, execute = 0, regen = 0,
		armor = 0, aura = 0, thorns = 0, heal = 0, amp = 0, shatter = 1, chainIgnite = 0, chainChill = 0,
		killBlast = 0, wildfire = 0, doubleTap = 0, blessed = 0, berserk = 0, freezeAt = 5, bomblets = 0, splash = 0,
		pierce = 0;
	std::string color = "#9fe8ff";
	std::vector<std::string> combos, parts;
	bool ap = false;  // parts includes "ap"
	double *field(const std::string &k);
};

struct Ability { std::string key, name, desc; double cd = 0; };

struct UnitDef {
	std::string id, name, role, color, core, desc, frame;
	double hp = 0, speed = 0, range = 0, dmg = 0, rate = 1, vision = 0, radius = 0.4, cost = 0;
	bool hero = false, melee = false, shell = false;
	double splash = UNDEF, pierce = UNDEF, squad = UNDEF, train = UNDEF, builder = UNDEF, heal = UNDEF,
		minRange = UNDEF, seats = UNDEF, level = UNDEF;
	bool has_ability = false;
	Ability ability;
	std::shared_ptr<Kit> kit;
};

struct HiveDef {
	std::string name, color;
	double hp = 0, speed = 0, dmg = 0, rate = 1, radius = 0.3;
	double structDmg = UNDEF, range = UNDEF, ranged = UNDEF, spawns = UNDEF, regen = UNDEF, volatile_ = UNDEF;
};

struct StructDef {
	std::string id, group, kind, name, key, desc, fire, prefer, look_c, look_g;
	double cost = 0, hp = 0, buildTime = 1, w = 1, h = 1, level = 1;
	bool blocks = false, friendly = false;
	double range = UNDEF, dmg = UNDEF, rate = UNDEF, slow = UNDEF, pierce = UNDEF, splash = UNDEF, chain = UNDEF,
		salvo = UNDEF, minRange = UNDEF, income = UNDEF;
	std::vector<std::string> trains;
};

struct GearDef {
	std::string id, slot, name, color;
	int level = 1;
	std::vector<std::string> tags;
	double dmg = UNDEF, rate = UNDEF, range = UNDEF, rangeSet = UNDEF, minRange = UNDEF, hp = UNDEF, speed = UNDEF;
	bool melee = false, shell = false;
	std::vector<std::pair<std::string, double>> k;
};

struct Combo { std::string id, name, desc; int tier = 0, level = 0; std::vector<std::string> needs; };

struct MissionStage { int civs = 0, fractures = 0, budget = 0; };
struct MissionDef {
	std::string id, name, place, layout, who, line, brief;
	double seed = 0, emit = 4, burst = 3, diff = UNDEF;
	int w = 0, h = 0, slots = 0;
	std::vector<std::pair<std::string, double>> mix;
	std::vector<MissionStage> stages;
	MapDef map_def() const;
};

struct Build {  // a custom unit from the forge (`Ja` input)
	std::string id, name, frame, weapon, gear;
	int tier = 1;
	std::vector<std::string> ammo, mods;
};

struct Content {
	std::unordered_map<std::string, UnitDef> units;
	std::vector<std::string> hive_order;  // ze key order
	std::unordered_map<std::string, HiveDef> hive;
	std::unordered_map<std::string, StructDef> structs;
	std::vector<std::string> struct_order;
	std::unordered_map<std::string, GearDef> gear;
	std::vector<std::string> gear_order;
	std::vector<Combo> synergies;   // dt
	std::vector<Combo> mutations;   // Ht
	std::vector<Combo> hive_combos; // ct
	std::vector<std::string> trait_order;  // Ta keys
	std::unordered_map<std::string, std::string> trait_names;
	std::vector<MissionDef> missions;
	std::vector<std::string> layouts, syllables, suffixes;  // Aa, xt, Ra
	std::unordered_map<std::string, std::string> layout_names;  // Et
	MissionDef world_region(double seed, int i, int j) const;  // Ka (+ ae)
	std::unordered_map<std::string, double> squad_slots;  // st
	std::unordered_map<std::string, double> hive_loot;    // Wi
	struct Power { std::string name, key, desc; double cost = 0, cd = 0, level = 1; };
	std::unordered_map<std::string, Power> powers;

	void load(const json::Value &root);
	const Combo *mutation(const std::string &id) const;
	// `Ja`: compile a forge build into a unit definition (registered as "forge:<id>").
	UnitDef compile(const Build &b) const;
	void register_builds(const std::vector<Build> &builds);
	// `ce`: account level a unit type unlocks at.
	int unit_level(const std::string &type) const;
	static std::string frame_of(const std::string &type, const Content *c = nullptr);
};

// ------------------------------------------------------------------ fields & grids

// `Ct`: a distance field over a window of the map, in tenths of a tile.
struct Field {
	static constexpr int32_t INF = 1073741823;  // constexpr: implicitly inline, so it links even when a use isn't optimised away
	int x0, y0, w, h;
	std::vector<int32_t> d, spare;
	Field(int x0_, int y0_, int w_, int h_) : x0(x0_), y0(y0_), w(w_), h(h_), d(size_t(w_) * h_, INF) {}
	int li(int x, int y) const {
		x -= x0;
		y -= y0;
		return (x < 0 || y < 0 || x >= w || y >= h) ? -1 : y * w + x;
	}
	double at(int x, int y) const {
		const int s = li(x, y);
		return (s < 0 || d[s] >= INF) ? 1e9 : d[s] / 10.0;
	}
};

struct FlowJob {  // `Pt`
	std::shared_ptr<Field> F;
	std::vector<int32_t> d;
	std::vector<std::vector<int32_t>> bk;
	long cur = 0, count = 0;
	bool hive = false;
};

struct District {  // e.dists[]
	Box win;
	std::shared_ptr<Field> hive, civ;
	bool dirty = true;
};

// `Je`: bucket grid over the active window, rebuilt every tick.
template <typename P>
struct Grid {
	static constexpr double CELL = 4;
	double x0 = 0, y0 = 0;
	int cw = 1, ch = 1;
	std::vector<int32_t> head, next;
	// Raw pointers: the grid is rebuilt every tick and the owning vectors keep
	// every entity alive until then, so no reference counting is needed.
	std::vector<typename P::element_type *> items;
	std::vector<int32_t> used;  // cells written by the last build, reset by the next
	Grid() : head(1, -1) {}
	Grid(double x, double y, double w, double h) : x0(x), y0(y), cw(int(std::ceil(w / CELL))), ch(int(std::ceil(h / CELL))), head(size_t(cw) * ch, -1) {}
	template <typename V, typename F>
	void build(const std::vector<V> &all, F &&keep) {
		for (int32_t o : used) head[o] = -1;  // the same as refilling every cell, without touching the empty ones
		used.clear();
		items.clear();
		if (next.size() < all.size()) next.assign(all.size() * 2, 0);
		for (const V &s : all) {
			if (!keep(*s)) continue;
			const int a = std::min(cw - 1, std::max(0, js::trunc_i((s->x - x0) / CELL)));
			const int o = std::min(ch - 1, std::max(0, js::trunc_i((s->y - y0) / CELL))) * cw + a;
			const int d = int(items.size());
			items.push_back(s.get());
			if (head[o] < 0) used.push_back(o);
			next[d] = head[o];
			head[o] = d;
		}
	}
	// Visit items near (x, y); the callback returns true to stop.
	template <typename F>
	void each(double t, double i, double s, F &&f) const {
		t -= x0;
		i -= y0;
		const int n = std::max(0, js::trunc_i((t - s) / CELL)), o = std::min(cw - 1, js::trunc_i((t + s) / CELL));
		const int d = std::max(0, js::trunc_i((i - s) / CELL)), r = std::min(ch - 1, js::trunc_i((i + s) / CELL));
		for (int c = d; c <= r; c++)
			for (int l = n; l <= o; l++)
				for (int u = head[size_t(c) * cw + l]; u >= 0; u = next[u])
					if (f(*items[u])) return;
	}
};

// ------------------------------------------------------------------ entities

struct Enemy;
struct Civ;

struct Traits {  // `Xs`
	double carapace = 0, reflect = 0, dodge = 0, adaptCap = 0, resist = 0, fireproof = 0, frostproof = 0,
		insulated = 0, acidproof = 0, leap = 0, spore = 0, death = 0, deathR = 0, ignite = 0, siege = 0;
	bool apex = false;
	std::vector<std::string> names, combos;
	std::string key;
};

struct Pt2 { double x, y; };

struct Unit : std::enable_shared_from_this<Unit> {
	int id = 0;
	std::string type;
	double x = 0, y = 0, hp = 0, maxHp = 0, cd = 0, spread = 0, abilityCd = 0, facing = 0, flash = 0, stuck = 0, retarget = 0;
	bool amove = false, hold = false, has_dest = false;
	Pt2 dest{0, 0};
	std::shared_ptr<Field> field;
	std::shared_ptr<Enemy> target;
	double respawnAt = UNDEF, air = UNDEF, airX = UNDEF, airY = UNDEF, airT0 = UNDEF, shots = UNDEF;
};

enum class EState : uint8_t { March, Chase, Investigate };

struct Enemy : std::enable_shared_from_this<Enemy> {
	int id = 0;
	std::string type;
	bool fracture = false;
	double x = 0, y = 0, hp = 0, maxHp = 0, cd = 0, slowUntil = 0, spawnCd = 0, think = 0, facing = 0, flash = 0;
	double lx = 0, ly = 0, stuckT = 0, born = 0, mutT = 0, n = 1;
	EState state = EState::March;
	HiveDef def;
	double splitT = UNDEF, n0 = UNDEF, adapt = UNDEF, acidUntil = UNDEF, acidAmp = UNDEF, sporeAcc = UNDEF,
		burnUntil = UNDEF, burnDps = UNDEF, chill = UNDEF, frozenUntil = UNDEF, leapAt = UNDEF;
	bool wild = false, has_inv = false;
	Pt2 inv{0, 0};
	std::string mut;  // empty = none
	std::shared_ptr<Traits> tr;
	std::shared_ptr<Unit> tu;
	std::shared_ptr<Civ> tc;
};

enum class CState : uint8_t { Idle, Flee, Shelter, Saved, Dead };

struct Civ : std::enable_shared_from_this<Civ> {
	int id = 0;
	double x = 0, y = 0, hp = 0, aware = 0, facing = 0;
	int stage = 0, n = 0;
	CState state = CState::Idle;
};

struct Structure {
	int id = 0;
	std::string type;
	const StructDef *def = nullptr;
	int tx = 0, ty = 0, w = 1, h = 1;
	double hp = 0, maxHp = 0, built = 0, cd = 0, prog = 0, taken = UNDEF;
	std::vector<std::string> queue;
	bool preset = false;
	int roof = -1;
};

struct Shot { double x, y, tx, ty, t; std::string color; double width; };
struct Burst { double x, y, r, t; std::string color; };
struct Shell {
	double x, y, tx, ty, t, dur, dmg, splash;
	bool hostile;
	std::shared_ptr<Kit> kit;
	std::shared_ptr<Unit> by;
};
struct Strike { std::string type; double x, y, t, until; bool done = false; };
struct LogLine { double t; std::string text, kind; };
struct StageResult { long civs, evacuated, sheltered, fractured, kills; };

// Insertion-ordered map with JS Map semantics (fires).
struct FireMap {
	std::vector<std::pair<int, double>> e;
	std::unordered_map<int, size_t> at;
	size_t live = 0;
	bool has(int k) const { return at.count(k) != 0; }
	size_t size() const { return live; }
	void set(int k, double v) {
		auto it = at.find(k);
		if (it != at.end()) { e[it->second].second = v; return; }
		at[k] = e.size();
		e.push_back({k, v});
		live++;
	}
	void del(int k) {
		auto it = at.find(k);
		if (it == at.end()) return;
		e[it->second].first = -1;
		at.erase(it);
		live--;
		if (e.size() > 64 && live * 2 < e.size()) compact();
	}
	void compact() {
		std::vector<std::pair<int, double>> o;
		at.clear();
		for (auto &p : e)
			if (p.first >= 0) { at[p.first] = o.size(); o.push_back(p); }
		e.swap(o);
	}
	std::vector<std::pair<int, double>> snapshot() const {
		std::vector<std::pair<int, double>> o;
		o.reserve(live);
		for (auto &p : e) if (p.first >= 0) o.push_back(p);
		return o;
	}
};

// ------------------------------------------------------------------ the sim

struct Sim {
	const Content *C = nullptr;
	MissionDef m;
	Map map;
	double t = 0, supply = 0;
	std::vector<std::shared_ptr<Unit>> units;
	std::vector<std::shared_ptr<Enemy>> enemies;
	std::vector<std::shared_ptr<Structure>> structs;
	std::vector<std::shared_ptr<Civ>> civs;
	std::vector<Shot> shots;
	std::vector<Shell> shells;
	std::vector<Burst> bursts;
	std::vector<Strike> strikes;
	std::map<std::string, double> airCd{{"gunship", 0}, {"bomber", 0}};
	std::vector<int32_t> blocked;
	std::vector<uint8_t> friendly, slow, evacMask, zone, openMask;
	int zoneVer = 0;
	struct { int x0 = 0, y0 = 0, w = 0, h = 0; } zoneRect;
	std::vector<District> dists;
	struct Flow { size_t D; int stamp; std::vector<FlowJob> jobs; };
	std::unique_ptr<Flow> flow;
	int flowRR = 0;
	bool flowDirty = true;
	double flowT = 0, flowEvery = 1.5;
	int flowStamp = 0;
	std::vector<float> hiveTrail, civTrail;
	double trailT = 0;
	struct { int x0 = 0, y0 = 0, w = 1, h = 1; } win;
	std::vector<int32_t> frontier;
	std::unordered_map<int, std::shared_ptr<Structure>> structById;
	Grid<std::shared_ptr<Enemy>> eg;
	Grid<std::shared_ptr<Civ>> cg;
	Grid<std::shared_ptr<Unit>> ug;
	std::vector<float> bHp;
	std::vector<uint8_t> bDead;
	FireMap fires;
	std::vector<int> razed;
	double fireT = 0, jumpCd = 0, dropCd = 0;
	struct Radio { std::shared_ptr<Field> F; int stamp; };
	std::map<int, Radio> radioF;
	int stage = 0;
	bool battle = false;  // phase: false = "plan"
	std::string outcome, loseReason;
	std::vector<StageResult> results;
	long evacuated = 0, fractured = 0, kills = 0, stageKills = 0, mutated = 0, stageMutated = 0, splits = 0;
	double hiveN = 0, loot = 0;
	long mutLogged = 0;
	double waveEnd = 0;
	std::vector<IPoint> sites;
	long wavePeople = 0, waveFractured = 0, savedBefore = 0;
	std::vector<std::string> genome;
	double evoT = 0, apexT = 0;
	long apexKills = 0;
	std::vector<std::shared_ptr<Unit>> banners;
	int nextId = 1;
	std::vector<LogLine> log;
	long log_total = 0;
	double dt = 0.05;
	js::Rng rand{1};
	int level = 1;
	double dmgMul = 1, incomeT = 0, battleT = 0;
	bool has_bastion = false;
	struct { double x, y, until; } bastion{0, 0, 0};
	std::unordered_map<std::string, double> upgrades;  // `is`: "frame.stat" -> level
	std::unordered_map<std::string, std::unique_ptr<UnitDef>> unit_cache;
	std::unordered_map<std::string, std::unique_ptr<StructDef>> struct_cache;

	// `hi`: start a mission.
	void init(const Content &content, const MissionDef &mission, const std::vector<std::string> &squads, int level,
		double supply, const std::unordered_map<std::string, double> &upgrades = {});
	// `qi`: advance by dt seconds.
	void tick(double dt);

	// Player commands. Each returns an error message, or "" on success.
	std::string can_build(const std::string &type, int x, int y);           // Xe
	std::string build(const std::string &type, int x, int y, bool refresh = true);  // ws
	int build_line(const std::string &type, int x0, int y0, int x1, int y1);   // Ri
	bool sell(int x, int y);                                                   // Wa
	std::string start();                                                       // Ci
	int move(const std::vector<int> &ids, double x, double y, bool amove);     // bs
	void attack(const std::vector<int> &ids, int enemy_id);                    // $i
	void hold(const std::vector<int> &ids);                                    // Ba
	std::string jump(const std::vector<int> &ids, double x, double y);         // Si
	std::string airdrop(const std::vector<int> &ids, double x, double y);      // Ai
	std::string train(int struct_id, const std::string &type);                 // Hi
	std::string ability(int unit_id, double x, double y);                      // Ii
	std::string power(const std::string &type, double x, double y);            // Pi
	std::string refit(const std::vector<int> &ids, const std::string &type);   // Di

	// Read-outs for the HUD.
	int army_size() const;  // Ms
	struct EvacHp { double hp, max; };
	EvacHp evac_hp() const;  // Ki
	struct Census { long total, idle, flee, shelter, saved, dead, savedAll; };
	Census census() const;   // Ts
	double wave_length() const { return 360 + stage * 30.0; }  // Oa
	struct Zone { int x, y, w, h; std::string name; };
	Zone rally() const;      // yt

	const UnitDef &X(const std::string &type);
	const StructDef &S(const std::string &type);
	// Roof gun stats for a building (`Le`).
	struct Roof { double guns, range, minRange, dmg, rate, splash, cost, lift; };
	static Roof roof_stats(const Building &b, const std::string &type);

	uint64_t checksum() const;

	// ---- internals (named after the original where that helps cross-checking)
	void say(const std::string &text, const std::string &kind = "info");
	void reveal();                     // ms
	void spawn_civs();                 // cs
	std::shared_ptr<Unit> add_unit(const std::string &type, double x, double y);  // ds
	Pt2 place_near(double x, double y, int k);  // ba
	std::shared_ptr<Enemy> spawn(const std::string &type, double x, double y, EState st, double n = 1);  // qe
	void apply_genome(Enemy &e, const std::vector<std::string> &genes);  // fs
	void evolve(bool silent = false);  // ga
	void apex();                       // ui
	void mutate(Enemy &e);             // pi
	void rebuild_masks();              // gt
	void zones();                      // bi
	void flow_plan(bool full = true);  // La
	bool flow_step();                  // xi
	bool passable(double x, double y, bool friendly_ok) const;  // He
	bool open_at(int x, int y) const;  // Ft
	int roof_at(int x, int y) const;   // qt
	District &district_at(int x, int y);  // va
	double hive_dist(int x, int y);    // ys
	std::shared_ptr<Structure> evac_at(double x, double y);  // Ye
	bool in_zone(double x, double y) const;  // Mi
	bool in_window(double x, double y) const;  // et
	template <typename E> bool step(E &a, double dx, double dy, double r, bool fr);  // oe
	template <typename E> bool step_to(E &a, double x, double y, double d, double r, bool fr);  // Oe
	std::shared_ptr<Field> path_to(const std::vector<std::shared_ptr<Unit>> &us, double x, double y);  // ki
	void stage_end();                  // Fi
	void check_zone();                 // ji
	void update_strikes(double dt);    // Ni
	void update_units(double dt);      // za
	std::vector<std::shared_ptr<Structure>> radios();  // Ui
	void update_civs(double dt);       // Gi
	void split(Enemy &f);              // _i
	void update_hive(double dt);       // Yi
	void hive_march(Enemy &e, double d);  // Xt
	void update_structs(double dt);    // Xi
	void fire(Structure &s, const StructDef &d, Pt2 c);  // Vi
	void open_fracture(double x, double y, int n);  // ks
	void burn_area(double x, double y, double r, double dmg, double p);  // Nt
	void hit_building(int b, double dmg, double p);  // Li
	void ignite(int b);                // $s
	void raze(int b);                  // Ss
	void update_fires(double dt);      // Bi
	void alert(double x, double y, double r);  // Ee
	void hurt(Enemy &e, double dmg, double n = 1, bool ap = false);  // ne
	void volatile_burst(double x, double y, double r, double dmg, double p = 0.2);  // zi
	void hurt_unit(Unit &u, double dmg);  // vt
	void hurt_civ(Civ &c, double dmg, Enemy *by = nullptr);  // wt
	void blast(double x, double y, double r, double dmg);  // je
	void afflict(Enemy &e, const Kit &k, double burn = 1, double chill = 1);  // oa
	void pull(double x, double y, double r, double d);  // xa
	void kit_blast(Unit *by, const Kit &k, double x, double y, double r, double dmg);  // bt
	void kit_hit(Unit *by, const Kit &k, Enemy &e, double dmg, int depth = 0);  // ra
	void kit_fire(Unit &u, const UnitDef &d, const Kit &k, Enemy &target);  // Oi
	std::shared_ptr<Enemy> nearest(double x, double y, double r, double min_r = 0);  // ht
	std::shared_ptr<Enemy> densest(double x, double y, double r, double min_r);  // Ma
	void shot(const Shot &s) { if (shots.size() < 500) shots.push_back(s); }  // we
	void burst(const Burst &b) { if (bursts.size() < 200) bursts.push_back(b); }
	std::vector<std::shared_ptr<Structure>> live_evacs() const;  // Pe
	std::vector<int32_t> flow_seeds(const District &D);  // Pa
};

std::vector<IPoint> line_cells(int x0, int y0, int x1, int y1);  // xs: tiles of a wall line

} // namespace sentinel

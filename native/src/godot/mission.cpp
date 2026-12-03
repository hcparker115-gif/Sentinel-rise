#include "mission.h"

#include "../sim/rules.h"

#include <algorithm>
#include <godot_cpp/classes/image.hpp>

#include <godot_cpp/classes/file_access.hpp>
#include <godot_cpp/classes/theme_db.hpp>
#include <godot_cpp/classes/time.hpp>
#include <godot_cpp/core/class_db.hpp>
#include <godot_cpp/variant/utility_functions.hpp>

#include <cmath>

using namespace godot;

namespace sentinel {

namespace {

std::shared_ptr<Content> g_content;

std::string S_(const String &s) { return std::string(s.utf8().get_data()); }
String G_(const std::string &s) { return String::utf8(s.c_str()); }

std::vector<int> ids_of(const PackedInt32Array &a) {
	std::vector<int> o;
	o.reserve(size_t(a.size()));
	for (int64_t i = 0; i < a.size(); i++) o.push_back(a[i]);
	return o;
}

Variant num(double v) { return v == v ? Variant(v) : Variant(); }  // NaN (undefined) -> null

PackedStringArray strings(const std::vector<std::string> &v) {
	PackedStringArray o;
	for (auto &s : v) o.push_back(G_(s));
	return o;
}

} // namespace

SentinelMission::SentinelMission() {}
SentinelMission::~SentinelMission() {
	ctx.release();
	mini_ctx.release();
}

bool SentinelMission::load_content(const String &path) {
	Ref<FileAccess> f = FileAccess::open(path, FileAccess::READ);
	if (f.is_null()) {
		UtilityFunctions::push_error("SentinelMission: cannot open ", path);
		return false;
	}
	const PackedByteArray bytes = f->get_buffer(int64_t(f->get_length()));
	const std::string text(reinterpret_cast<const char *>(bytes.ptr()), size_t(bytes.size()));
	auto c = std::make_shared<Content>();
	c->load(json::parse(text));
	g_content = c;
	return true;
}

int SentinelMission::mission_count() { return g_content ? int(g_content->missions.size()) : 0; }

static Dictionary info_of(const MissionDef &m) {
	Dictionary d;
	d["id"] = G_(m.id);
	d["name"] = G_(m.name);
	d["place"] = G_(m.place);
	d["layout"] = G_(m.layout);
	d["who"] = G_(m.who);
	d["line"] = G_(m.line);
	d["brief"] = G_(m.brief);
	d["w"] = m.w;
	d["h"] = m.h;
	d["slots"] = m.slots;
	d["diff"] = num(m.diff);
	d["burst"] = m.burst;
	d["emit"] = m.emit;
	Array stages;
	for (auto &s : m.stages) {
		Dictionary sd;
		sd["civs"] = s.civs;
		sd["fractures"] = s.fractures;
		sd["budget"] = s.budget;
		stages.push_back(sd);
	}
	d["stages"] = stages;
	Dictionary mix;
	for (auto &kv : m.mix) mix[G_(kv.first)] = kv.second;
	d["mix"] = mix;
	return d;
}

Dictionary SentinelMission::mission_info(int i) {
	if (!g_content || i < 0 || i >= mission_count()) return Dictionary();
	Dictionary d = info_of(g_content->missions[size_t(i)]);
	d["index"] = i;
	return d;
}

Dictionary SentinelMission::world_region(int64_t seed, int i, int j) {
	if (!g_content) return Dictionary();
	Dictionary d = info_of(g_content->world_region(double(seed), i, j));
	d["i"] = i;
	d["j"] = j;
	return d;
}

Dictionary SentinelMission::region_preview(int64_t seed, int i, int j, int size) {
	Dictionary d;
	if (!g_content) return d;
	const MissionDef m = g_content->world_region(double(seed), i, j);
	const Map map = generate(m.map_def());
	static const uint32_t TILE[15] = {0x121418, 0x2c3139, 0x60646b, 0x14251a, 0x0a1524, 0x132116, 0x1b2716, 0x2a2a2e,
		0x26252a, 0x2c3139, 0x2c3139, 0x3a2d14, 0x252a31, 0x2b2922, 0x2e2924};
	const double k = double(std::max(map.w, map.h)) / size;
	const int w = std::max(1, int(map.w / k)), h = std::max(1, int(map.h / k));
	PackedByteArray px;
	px.resize(int64_t(w) * h * 4);
	uint8_t *p = px.ptrw();
	// Average each cell's tile colours (buildings lightened by height) so dense blocks read as texture.
	for (int y = 0; y < h; y++)
		for (int x = 0; x < w; x++) {
			const int x0 = int(x * k), x1 = std::max(x0 + 1, int((x + 1) * k)), y0 = int(y * k), y1 = std::max(y0 + 1, int((y + 1) * k));
			const int sx = std::max(1, (x1 - x0) / 4), sy = std::max(1, (y1 - y0) / 4);
			double r = 0, g = 0, b = 0;
			int n = 0;
			for (int ty = y0; ty < y1 && ty < map.h; ty += sy)
				for (int tx = x0; tx < x1 && tx < map.w; tx += sx) {
					const size_t idx = size_t(ty) * map.w + tx;
					const int t = map.tiles[idx];
					uint32_t c = t < 15 ? TILE[t] : 0x222222;
					if (t == BLDG && map.bldg_at[idx] >= 0) {
						const int ht = std::min(5, map.buildings[size_t(map.bldg_at[idx])].ht);
						const uint32_t roof[6] = {0x565a61, 0x60646b, 0x6b6f76, 0x767a81, 0x81858c, 0x8c9097};
						c = roof[ht];
					}
					r += (c >> 16) & 255;
					g += (c >> 8) & 255;
					b += c & 255;
					n++;
				}
			uint8_t *q = p + (size_t(y) * w + x) * 4;
			q[0] = uint8_t(r / std::max(1, n));
			q[1] = uint8_t(g / std::max(1, n));
			q[2] = uint8_t(b / std::max(1, n));
			q[3] = 255;
		}
	d["image"] = Image::create_from_data(w, h, false, Image::FORMAT_RGBA8, px);
	d["w"] = map.w;
	d["h"] = map.h;
	d["landing"] = Vector2(map.landing.x, map.landing.y);
	Array stages;
	for (const Stage &s : map.stages) {
		Dictionary sd;
		sd["name"] = G_(s.name);
		sd["box"] = Rect2(s.box.x0, s.box.y0, s.box.x1 - s.box.x0, s.box.y1 - s.box.y0);
		PackedVector2Array fr;
		for (const IPoint &f : s.fractures) fr.push_back(Vector2(f.x, f.y));
		sd["fractures"] = fr;
		int civs = 0;
		for (const CivGroup &c : s.civs) civs += c.n;
		sd["civs"] = civs;
		stages.push_back(sd);
	}
	d["stages"] = stages;
	d["buildings"] = int(map.buildings.size());
	return d;
}

static Build build_of(const Dictionary &b) {
	Build o;
	o.id = S_(String(b.get("id", "")));
	o.name = S_(String(b.get("name", "")));
	o.frame = S_(String(b.get("frame", "rifle")));
	o.weapon = S_(String(b.get("weapon", "")));
	o.gear = S_(String(b.get("gear", "")));
	o.tier = int(b.get("tier", 1));
	const Array ammo = b.get("ammo", Array()), mods = b.get("mods", Array());
	for (int64_t i = 0; i < ammo.size(); i++) o.ammo.push_back(S_(String(ammo[i])));
	for (int64_t i = 0; i < mods.size(); i++) o.mods.push_back(S_(String(mods[i])));
	return o;
}

void SentinelMission::set_builds(const Array &builds) {
	if (!g_content) return;
	std::vector<Build> v;
	for (int64_t i = 0; i < builds.size(); i++) v.push_back(build_of(builds[i]));
	g_content->register_builds(v);
}

static const char *KIT_FIELDS[] = {"splash", "pierce", "split", "bounce", "chain", "burn", "cryo", "acid", "crit", "critMul",
	"leech", "pull", "nova", "armor", "regen", "aura", "thorns", "martyr", "execute", "blessed", "shatter", "killBlast",
	"doubleTap", "bomblets"};

static Dictionary unit_dict(const UnitDef &u) {
	Dictionary d;
	d["id"] = G_(u.id);
	d["name"] = G_(u.name);
	d["role"] = G_(u.role);
	d["desc"] = G_(u.desc);
	d["color"] = G_(u.color);
	d["core"] = G_(u.core);
	d["frame"] = G_(u.frame);
	d["hp"] = u.hp;
	d["speed"] = u.speed;
	d["range"] = u.range;
	d["dmg"] = u.dmg;
	d["rate"] = u.rate;
	d["cost"] = u.cost;
	d["radius"] = u.radius;
	d["hero"] = u.hero;
	d["melee"] = u.melee;
	d["shell"] = u.shell;
	d["splash"] = num(u.splash);
	d["pierce"] = num(u.pierce);
	d["train"] = num(u.train);
	d["squad"] = num(u.squad);
	d["level"] = num(u.level);
	d["min_range"] = num(u.minRange);
	d["has_ability"] = u.has_ability;
	d["ability"] = G_(u.ability.name);
	d["ability_desc"] = G_(u.ability.desc);
	d["ability_cd"] = u.ability.cd;
	if (u.kit) {
		Dictionary k;
		for (const char *f : KIT_FIELDS) {
			double *v = u.kit->field(f);
			if (v) k[f] = *v;
		}
		k["color"] = G_(u.kit->color);
		k["combos"] = strings(u.kit->combos);
		k["parts"] = strings(u.kit->parts);
		d["kit"] = k;
	}
	return d;
}

Dictionary SentinelMission::forge_preview(const Dictionary &b) {
	if (!g_content) return Dictionary();
	return unit_dict(g_content->compile(build_of(b)));
}

int SentinelMission::unit_level(const String &type) { return g_content ? g_content->unit_level(S_(type)) : 1; }

void SentinelMission::setup(int mi, const PackedStringArray &squads, int level, double supply, const Dictionary &upgrades) {
	if (!g_content) {
		UtilityFunctions::push_error("SentinelMission: call load_content() first");
		return;
	}
	ERR_FAIL_INDEX(mi, mission_count());
	setup_def(g_content->missions[size_t(mi)], squads, level, supply, upgrades);
}

void SentinelMission::setup_world(int64_t seed, int i, int j, const PackedStringArray &squads, int level, double supply,
	const Dictionary &upgrades) {
	ERR_FAIL_COND_MSG(!g_content, "SentinelMission: call load_content() first");
	setup_def(g_content->world_region(double(seed), i, j), squads, level, supply, upgrades);
}

// A mission built by the game (endless and chaos modes), in the same shape as
// a "maps" entry of content.json. Every field is checked; returns false (with
// an error) and leaves the current mission alone if anything is out of range.
bool SentinelMission::setup_custom(const Dictionary &d, const PackedStringArray &squads, int level, double supply,
	const Dictionary &upgrades) {
	ERR_FAIL_COND_V_MSG(!g_content, false, "SentinelMission: call load_content() first");
	MissionDef m;
	auto str = [&](const char *k) { return S_(String(d.get(k, ""))); };
	auto num = [&](const char *k, double fb) {
		const Variant v = d.get(k, fb);
		return (v.get_type() == Variant::INT || v.get_type() == Variant::FLOAT) ? double(v) : fb;
	};
	m.id = str("id");
	m.name = str("name");
	m.place = str("place");
	m.layout = str("layout");
	m.who = str("who");
	m.line = str("line");
	m.brief = str("brief");
	m.seed = std::floor(num("seed", 1));
	m.emit = num("emit", 4);
	m.burst = num("burst", 3);
	const bool has_diff = d.has("diff") && d["diff"].get_type() != Variant::NIL;
	m.diff = has_diff ? num("diff", 1) : UNDEF;
	m.w = int(num("w", 0));
	m.h = int(num("h", 0));
	m.slots = int(num("slots", 4));
	const auto &L = g_content->layouts;
	ERR_FAIL_COND_V_MSG(std::find(L.begin(), L.end(), m.layout) == L.end(), false,
		vformat("SentinelMission.setup_custom: unknown layout \"%s\"", String(m.layout.c_str())));
	ERR_FAIL_COND_V_MSG(!(m.w >= 120 && m.w <= 3200 && m.h >= 120 && m.h <= 3200), false, "SentinelMission.setup_custom: w and h must be 120 to 3200");
	ERR_FAIL_COND_V_MSG(!(m.seed >= 0 && m.seed < 4e9), false, "SentinelMission.setup_custom: seed must be 0 to 4e9");
	ERR_FAIL_COND_V_MSG(!(m.emit > 0 && m.emit <= 60 && m.burst >= 1 && m.burst <= 40), false, "SentinelMission.setup_custom: emit 0-60, burst 1-40");
	ERR_FAIL_COND_V_MSG(has_diff && !(m.diff > 0 && m.diff <= 50), false, "SentinelMission.setup_custom: diff must be above 0, at most 50");
	ERR_FAIL_COND_V_MSG(m.slots < 1 || m.slots > 32, false, "SentinelMission.setup_custom: slots must be 1 to 32");
	const Dictionary mix = d.get("mix", Dictionary());
	const Array mk = mix.keys();
	for (int64_t i = 0; i < mk.size(); i++) {
		const std::string k = S_(String(mk[i]));
		const double w = double(mix[mk[i]]);
		ERR_FAIL_COND_V_MSG(!g_content->hive.count(k), false, vformat("SentinelMission.setup_custom: unknown hive type \"%s\"", String(mk[i])));
		ERR_FAIL_COND_V_MSG(!(w >= 0 && w <= 100), false, "SentinelMission.setup_custom: mix weights must be 0 to 100");
		m.mix.push_back({k, w});
	}
	ERR_FAIL_COND_V_MSG(m.mix.empty(), false, "SentinelMission.setup_custom: mix is empty");
	const Array st = d.get("stages", Array());
	// Each stage is a district carved out of the map; the original never goes above 14.
	ERR_FAIL_COND_V_MSG(st.is_empty() || st.size() > 16, false, "SentinelMission.setup_custom: 1 to 16 stages");
	for (int64_t i = 0; i < st.size(); i++) {
		const Dictionary s = st[i];
		const double c = double(s.get("civs", 0)), f = double(s.get("fractures", 0)), b = double(s.get("budget", 0));
		ERR_FAIL_COND_V_MSG(!(c >= 0 && c <= 200000 && f >= 0 && f <= 200 && b >= 0 && b <= 1e6), false,
			vformat("SentinelMission.setup_custom: stage %d out of range", i));
		m.stages.push_back({int(c), int(f), int(b)});
	}
	setup_def(m, squads, level, supply, upgrades);
	return true;
}

void SentinelMission::setup_def(const MissionDef &def, const PackedStringArray &squads, int level, double supply,
	const Dictionary &upgrades) {
	std::vector<std::string> sq;
	for (int64_t i = 0; i < squads.size(); i++) sq.push_back(S_(squads[i]));
	std::unordered_map<std::string, double> up;
	const Array keys = upgrades.keys();
	for (int64_t i = 0; i < keys.size(); i++) up[S_(String(keys[i]))] = double(upgrades[keys[i]]);
	sim = std::make_unique<Sim>();
	sim->init(*g_content, def, sq, level, supply, up);
	view.bake(*sim);
	// Opening camera, as the original's mission screen sets it (on the landing zone, `ls`).
	const IPoint a{sim->map.landing.x, sim->map.landing.y};
	view.cam = {a.x + 0.5, a.y + 0.5 - (sim->map.layout == "gatefield" ? 30 : 0), 0.25};
	if (sim->map.layout == "harbor") view.cam.x += 40;
	ui = ViewUI();
	paused = false;
}

void SentinelMission::advance(double i) {
	if (!sim || paused || !sim->outcome.empty()) {
		last_substeps = 0;
		return;
	}
	const uint64_t t0 = Time::get_singleton()->get_ticks_usec();
	i = std::min(0.05, i);
	const double l = i * speed;
	const int u = std::max(1, int(std::ceil(l / 0.06)));
	sim->flowEvery = std::max(1.5, 0.6 * speed);
	int m = 0;
	for (; m < u; m++) {
		sim->tick(l / u);
		if ((Time::get_singleton()->get_ticks_usec() - t0) / 1000.0 > 14 && m < u - 1) {
			m++;
			break;
		}
	}
	last_substeps = m;
	sim_ms = (Time::get_singleton()->get_ticks_usec() - t0) / 1000.0;
}

String SentinelMission::can_build(const String &type, int x, int y) { return sim ? G_(sim->can_build(S_(type), x, y)) : "no mission"; }
String SentinelMission::build(const String &type, int x, int y) { return sim ? G_(sim->build(S_(type), x, y)) : "no mission"; }
int SentinelMission::build_line(const String &type, int x0, int y0, int x1, int y1) {
	return sim ? sim->build_line(S_(type), x0, y0, x1, y1) : 0;
}
bool SentinelMission::sell(int x, int y) { return sim && sim->sell(x, y); }
String SentinelMission::start() { return sim ? G_(sim->start()) : "no mission"; }
int SentinelMission::move(const PackedInt32Array &ids, double x, double y, bool amove) {
	return sim ? sim->move(ids_of(ids), x, y, amove) : 0;
}
void SentinelMission::attack(const PackedInt32Array &ids, int enemy) {
	if (sim) sim->attack(ids_of(ids), enemy);
}
void SentinelMission::hold(const PackedInt32Array &ids) {
	if (sim) sim->hold(ids_of(ids));
}
String SentinelMission::jump(const PackedInt32Array &ids, double x, double y) { return sim ? G_(sim->jump(ids_of(ids), x, y)) : "no mission"; }
String SentinelMission::airdrop(const PackedInt32Array &ids, double x, double y) {
	return sim ? G_(sim->airdrop(ids_of(ids), x, y)) : "no mission";
}
String SentinelMission::train(int s, const String &type) { return sim ? G_(sim->train(s, S_(type))) : "no mission"; }
String SentinelMission::ability(int u, double x, double y) { return sim ? G_(sim->ability(u, x, y)) : "no mission"; }
String SentinelMission::power(const String &type, double x, double y) { return sim ? G_(sim->power(S_(type), x, y)) : "no mission"; }
String SentinelMission::refit(const PackedInt32Array &ids, const String &type) {
	return sim ? G_(sim->refit(ids_of(ids), S_(type))) : "no mission";
}

Dictionary SentinelMission::state() {
	Dictionary d;
	if (!sim) return d;
	Sim &g = *sim;
	d["t"] = g.t;
	d["supply"] = g.supply;
	d["stage"] = g.stage;
	d["stages"] = int(g.m.stages.size());
	d["phase"] = g.battle ? "battle" : "plan";
	d["outcome"] = G_(g.outcome);
	d["lose_reason"] = G_(g.loseReason);
	d["level"] = g.level;
	d["kills"] = int64_t(g.kills);
	d["stage_kills"] = int64_t(g.stageKills);
	d["evacuated"] = int64_t(g.evacuated);
	d["fractured"] = int64_t(g.fractured);
	d["mutated"] = int64_t(g.mutated);
	d["saved_before"] = int64_t(g.savedBefore);
	d["wave_people"] = int64_t(g.wavePeople);
	d["hive_n"] = g.hiveN;
	d["loot"] = g.loot;
	d["wave_end"] = g.waveEnd;
	d["wave_length"] = g.wave_length();
	d["battle_t"] = g.battleT;
	d["army"] = g.army_size();
	d["jump_cd"] = g.jumpCd;
	d["drop_cd"] = g.dropCd;
	Dictionary air;
	for (auto &kv : g.airCd) air[G_(kv.first)] = kv.second;
	d["air_cd"] = air;
	const Sim::EvacHp e = g.evac_hp();
	d["evac_hp"] = e.hp;
	d["evac_max"] = e.max;
	const Sim::Census c = g.census();
	Dictionary cd;
	cd["total"] = int64_t(c.total);
	cd["idle"] = int64_t(c.idle);
	cd["flee"] = int64_t(c.flee);
	cd["shelter"] = int64_t(c.shelter);
	cd["saved"] = int64_t(c.saved);
	cd["dead"] = int64_t(c.dead);
	cd["saved_all"] = int64_t(c.savedAll);
	d["census"] = cd;
	d["genome"] = strings(g.genome);
	PackedStringArray strains, hc;
	for (auto &id : g.genome) {
		const Combo *c = g.C->mutation(id);
		strains.push_back(G_(c ? c->name : id));
	}
	for (const Combo *c : unlocked_combos(*g.C, g.genome)) hc.push_back(G_(c->name));
	d["strains"] = strains;
	d["hive_combos"] = hc;
	d["apex_in"] = std::max(0.0, std::ceil(80 - g.apexT));
	d["apex_kills"] = int64_t(g.apexKills);
	d["live_evacs"] = int(g.live_evacs().size());
	d["razed"] = int(g.razed.size());
	d["stage_name"] = g.stage < int(g.map.stages.size()) ? G_(g.map.stages[size_t(g.stage)].name) : String();
	PackedStringArray sn;
	for (auto &ms : g.map.stages) sn.push_back(G_(ms.name));
	d["stage_names"] = sn;
	d["map_w"] = g.map.w;
	d["map_h"] = g.map.h;
	d["fractures_open"] = [&] {
		int n = 0;
		for (auto &e : g.enemies) n += e->fracture;
		return n;
	}();
	d["enemies"] = int(g.enemies.size());
	d["civ_groups"] = int(g.civs.size());
	d["fires"] = int(g.fires.snapshot().size());
	d["log_total"] = int64_t(g.log_total);
	Array res;
	for (auto &r : g.results) {
		Dictionary rd;
		rd["civs"] = int64_t(r.civs);
		rd["evacuated"] = int64_t(r.evacuated);
		rd["sheltered"] = int64_t(r.sheltered);
		rd["fractured"] = int64_t(r.fractured);
		rd["kills"] = int64_t(r.kills);
		res.push_back(rd);
	}
	d["results"] = res;
	return d;
}

Array SentinelMission::units() {
	Array a;
	if (!sim) return a;
	for (auto &up : sim->units) {
		const Unit &u = *up;
		const UnitDef &def = sim->X(u.type);
		Dictionary d;
		d["id"] = u.id;
		d["type"] = G_(u.type);
		d["name"] = G_(def.name);
		d["x"] = u.x;
		d["y"] = u.y;
		d["hp"] = u.hp;
		d["max_hp"] = u.maxHp;
		d["hero"] = def.hero;
		d["air"] = !std::isnan(u.air);
		d["hold"] = u.hold;
		d["amove"] = u.amove;
		d["ability_cd"] = u.abilityCd;
		d["has_ability"] = def.has_ability;
		d["ability"] = G_(def.ability.name);
		d["kit_color"] = def.kit ? G_(def.kit->color) : String();
		d["respawn_at"] = num(u.respawnAt);
		a.push_back(d);
	}
	return a;
}

Array SentinelMission::structures() {
	Array a;
	if (!sim) return a;
	for (auto &sp : sim->structs) {
		const Structure &s = *sp;
		Dictionary d;
		d["id"] = s.id;
		d["type"] = G_(s.type);
		d["tx"] = s.tx;
		d["ty"] = s.ty;
		d["w"] = s.w;
		d["h"] = s.h;
		d["hp"] = s.hp;
		d["max_hp"] = s.maxHp;
		d["built"] = s.built;
		d["prog"] = s.prog;
		d["queue"] = strings(s.queue);
		d["preset"] = s.preset;
		d["roof"] = s.roof;
		a.push_back(d);
	}
	return a;
}

Array SentinelMission::log_since(int index) {
	Array a;
	if (!sim) return a;
	const int64_t first = int64_t(sim->log_total) - int64_t(sim->log.size());
	for (int64_t i = std::max<int64_t>(index, first); i < int64_t(sim->log_total); i++) {
		const LogLine &l = sim->log[size_t(i - first)];
		Dictionary d;
		d["index"] = i;
		d["t"] = l.t;
		d["text"] = G_(l.text);
		d["kind"] = G_(l.kind);
		a.push_back(d);
	}
	return a;
}

int SentinelMission::structure_at(int x, int y) {
	if (!sim) return -1;
	for (auto &s : sim->structs)
		if (x >= s->tx && x < s->tx + s->w && y >= s->ty && y < s->ty + s->h) return s->id;
	return -1;
}

Dictionary SentinelMission::pick(Vector2 screen) {
	Dictionary d;
	if (!sim) return d;
	const Vector2 a = screen_to_world(screen);
	const double o = std::max(0.7, 8 / (24 * view.cam.z));
	d["world"] = a;
	std::vector<Unit *> us;
	for (auto &u : sim->units)
		if (u->hp > 0) us.push_back(u.get());
	std::stable_sort(us.begin(), us.end(), [&](Unit *c, Unit *l) { return int(sim->X(c->type).hero) > int(sim->X(l->type).hero); });
	for (Unit *c : us)
		if (std::hypot(c->x - a.x, c->y - a.y) < std::max(o, sim->X(c->type).radius + 0.2)) {
			d["kind"] = "u";
			d["id"] = c->id;
			return d;
		}
	for (auto &c : sim->enemies)
		if (std::hypot(c->x - a.x, c->y - a.y) < g_content->hive.at(c->type).radius + (c->fracture ? 2.5 : 0.35)) {
			d["kind"] = "e";
			d["id"] = c->id;
			return d;
		}
	d["kind"] = "g";
	d["id"] = 0;
	return d;
}

Array SentinelMission::line_tiles(const String &type, int x0, int y0, int x1, int y1) {
	Array a;
	if (!sim) return a;
	const std::string t = S_(type);
	for (const IPoint &p : line_cells(x0, y0, x1, y1)) a.push_back(Vector3i(p.x, p.y, sim->can_build(t, p.x, p.y).empty() ? 1 : 0));
	return a;
}

Dictionary SentinelMission::unit_def(const String &type) {
	if (!sim) return g_content && g_content->units.count(S_(type)) ? unit_dict(g_content->units.at(S_(type))) : Dictionary();
	return unit_dict(sim->X(S_(type)));
}

Dictionary SentinelMission::struct_def(const String &type) {
	Dictionary d;
	if (!sim) return d;
	const StructDef &s = sim->S(S_(type));
	d["id"] = G_(s.id);
	d["name"] = G_(s.name);
	d["group"] = G_(s.group);
	d["kind"] = G_(s.kind);
	d["key"] = G_(s.key);
	d["desc"] = G_(s.desc);
	d["cost"] = s.cost;
	d["hp"] = s.hp;
	d["build_time"] = s.buildTime;
	d["w"] = s.w;
	d["h"] = s.h;
	d["level"] = s.level;
	d["range"] = num(s.range);
	d["dmg"] = num(s.dmg);
	d["trains"] = strings(s.trains);
	return d;
}

Dictionary SentinelMission::map_info() {
	Dictionary d;
	if (!sim) return d;
	d["w"] = sim->map.w;
	d["h"] = sim->map.h;
	d["layout"] = G_(sim->map.layout);
	d["buildings"] = int(sim->map.buildings.size());
	return d;
}

Dictionary SentinelMission::rally() {
	Dictionary d;
	if (!sim) return d;
	const Sim::Zone z = sim->rally();
	d["x"] = z.x;
	d["y"] = z.y;
	d["w"] = z.w;
	d["h"] = z.h;
	d["name"] = G_(z.name);
	return d;
}

int64_t SentinelMission::checksum() { return sim ? int64_t(sim->checksum()) : 0; }

Vector2 SentinelMission::screen_to_world(Vector2 p) const {
	const Pt2 w = view.screen_to_world(p.x, p.y);
	return Vector2(w.x, w.y);
}

Vector2 SentinelMission::world_to_screen(Vector2 p) const {
	const Pt2 s = view.world_to_screen(p.x, p.y);
	return Vector2(s.x, s.y);
}

void SentinelMission::set_selection(const PackedInt32Array &ids) {
	ui.sel.clear();
	for (int64_t i = 0; i < ids.size(); i++) ui.sel.insert(ids[i]);
}

void SentinelMission::set_ghost(const String &type, int tx, int ty, bool ok) {
	ui.has_ghost = true;
	ui.ghost_type = S_(type);
	ui.ghost_tx = tx;
	ui.ghost_ty = ty;
	ui.ghost_ok = ok;
}

void SentinelMission::set_line(const String &type, const Array &tiles) {
	ui.has_line = true;
	ui.line_type = S_(type);
	ui.line.clear();
	for (int64_t i = 0; i < tiles.size(); i++) {
		const Vector3i v = tiles[i];
		ui.line.push_back({v.x, v.y, v.z != 0});
	}
}

void SentinelMission::set_air(const String &type, Vector2 at) {
	ui.has_air = true;
	ui.air_type = S_(type);
	ui.air_x = at.x;
	ui.air_y = at.y;
}

void SentinelMission::set_box(Rect2 r) {
	const Rect2 a = r.abs();
	ui.has_box = true;
	ui.box_x0 = a.position.x;
	ui.box_y0 = a.position.y;
	ui.box_x1 = a.position.x + a.size.x;
	ui.box_y1 = a.position.y + a.size.y;
}

void SentinelMission::set_minimap(Control *node) { minimap_id = node ? ObjectID(node->get_instance_id()) : ObjectID(); }

Dictionary SentinelMission::stats() {
	Dictionary d;
	d["sim_ms"] = sim_ms;
	d["draw_ms"] = draw_ms;
	d["substeps"] = last_substeps;
	d["draw_commands"] = ctx.commands;
	d["canvas_items"] = ctx.items_used();
	d["chunks_baked"] = view.chunks_baked;
	d["chunk_bake_ms"] = view.bake_ms;
	return d;
}

void SentinelMission::_process(double delta) {
	if (!sim) return;
	const uint64_t t0 = Time::get_singleton()->get_ticks_usec();
	const Rect2 vp = get_viewport_rect();
	view.width = vp.size.x;
	view.height = vp.size.y;
	Ref<Font> font = ThemeDB::get_singleton()->get_fallback_font();
	ctx.begin(get_canvas_item(), font);
	view.draw(ctx, *sim, ui, draw_dt > 0 ? draw_dt : std::min(0.05, delta));
	ctx.end();
	if (minimap_id.is_valid()) {
		Control *mm = Object::cast_to<Control>(ObjectDB::get_instance(minimap_id));
		if (mm) {
			mini_ctx.begin(mm->get_canvas_item(), font);
			const Vector2 sz = mm->get_size();
			view.minimap(mini_ctx, *sim, sz.x, sz.y);
			mini_ctx.end();
		}
	}
	draw_ms = (Time::get_singleton()->get_ticks_usec() - t0) / 1000.0;
}

void SentinelMission::_bind_methods() {
	ClassDB::bind_static_method("SentinelMission", D_METHOD("load_content", "path"), &SentinelMission::load_content);
	ClassDB::bind_static_method("SentinelMission", D_METHOD("mission_count"), &SentinelMission::mission_count);
	ClassDB::bind_static_method("SentinelMission", D_METHOD("mission_info", "index"), &SentinelMission::mission_info);

	ClassDB::bind_static_method("SentinelMission", D_METHOD("world_region", "seed", "i", "j"), &SentinelMission::world_region);
	ClassDB::bind_static_method("SentinelMission", D_METHOD("region_preview", "seed", "i", "j", "size"), &SentinelMission::region_preview);
	ClassDB::bind_static_method("SentinelMission", D_METHOD("set_builds", "builds"), &SentinelMission::set_builds);
	ClassDB::bind_static_method("SentinelMission", D_METHOD("forge_preview", "build"), &SentinelMission::forge_preview);
	ClassDB::bind_static_method("SentinelMission", D_METHOD("unit_level", "type"), &SentinelMission::unit_level);
	ClassDB::bind_method(D_METHOD("setup_world", "seed", "i", "j", "squads", "level", "supply", "upgrades"), &SentinelMission::setup_world);
	ClassDB::bind_method(D_METHOD("pick", "screen"), &SentinelMission::pick);
	ClassDB::bind_method(D_METHOD("line_tiles", "type", "x0", "y0", "x1", "y1"), &SentinelMission::line_tiles);
	ClassDB::bind_method(D_METHOD("setup", "mission", "squads", "level", "supply", "upgrades"), &SentinelMission::setup);
	ClassDB::bind_method(D_METHOD("setup_custom", "definition", "squads", "level", "supply", "upgrades"), &SentinelMission::setup_custom);
	ClassDB::bind_method(D_METHOD("advance", "delta"), &SentinelMission::advance);

	ClassDB::bind_method(D_METHOD("can_build", "type", "x", "y"), &SentinelMission::can_build);
	ClassDB::bind_method(D_METHOD("build", "type", "x", "y"), &SentinelMission::build);
	ClassDB::bind_method(D_METHOD("build_line", "type", "x0", "y0", "x1", "y1"), &SentinelMission::build_line);
	ClassDB::bind_method(D_METHOD("sell", "x", "y"), &SentinelMission::sell);
	ClassDB::bind_method(D_METHOD("start"), &SentinelMission::start);
	ClassDB::bind_method(D_METHOD("move", "ids", "x", "y", "amove"), &SentinelMission::move);
	ClassDB::bind_method(D_METHOD("attack", "ids", "enemy"), &SentinelMission::attack);
	ClassDB::bind_method(D_METHOD("hold", "ids"), &SentinelMission::hold);
	ClassDB::bind_method(D_METHOD("jump", "ids", "x", "y"), &SentinelMission::jump);
	ClassDB::bind_method(D_METHOD("airdrop", "ids", "x", "y"), &SentinelMission::airdrop);
	ClassDB::bind_method(D_METHOD("train", "structure", "type"), &SentinelMission::train);
	ClassDB::bind_method(D_METHOD("ability", "unit", "x", "y"), &SentinelMission::ability);
	ClassDB::bind_method(D_METHOD("power", "type", "x", "y"), &SentinelMission::power);
	ClassDB::bind_method(D_METHOD("refit", "ids", "type"), &SentinelMission::refit);

	ClassDB::bind_method(D_METHOD("state"), &SentinelMission::state);
	ClassDB::bind_method(D_METHOD("units"), &SentinelMission::units);
	ClassDB::bind_method(D_METHOD("structures"), &SentinelMission::structures);
	ClassDB::bind_method(D_METHOD("log_since", "index"), &SentinelMission::log_since);
	ClassDB::bind_method(D_METHOD("structure_at", "x", "y"), &SentinelMission::structure_at);
	ClassDB::bind_method(D_METHOD("unit_def", "type"), &SentinelMission::unit_def);
	ClassDB::bind_method(D_METHOD("struct_def", "type"), &SentinelMission::struct_def);
	ClassDB::bind_method(D_METHOD("map_info"), &SentinelMission::map_info);
	ClassDB::bind_method(D_METHOD("rally"), &SentinelMission::rally);
	ClassDB::bind_method(D_METHOD("checksum"), &SentinelMission::checksum);

	ClassDB::bind_method(D_METHOD("set_cam", "cam"), &SentinelMission::set_cam);
	ClassDB::bind_method(D_METHOD("get_cam"), &SentinelMission::get_cam);
	ADD_PROPERTY(PropertyInfo(Variant::VECTOR3, "cam"), "set_cam", "get_cam");
	ClassDB::bind_method(D_METHOD("screen_to_world", "screen"), &SentinelMission::screen_to_world);
	ClassDB::bind_method(D_METHOD("world_to_screen", "world"), &SentinelMission::world_to_screen);

	ClassDB::bind_method(D_METHOD("set_selection", "ids"), &SentinelMission::set_selection);
	ClassDB::bind_method(D_METHOD("set_selected_structure", "id"), &SentinelMission::set_selected_structure);
	ClassDB::bind_method(D_METHOD("set_ghost", "type", "tx", "ty", "ok"), &SentinelMission::set_ghost);
	ClassDB::bind_method(D_METHOD("clear_ghost"), &SentinelMission::clear_ghost);
	ClassDB::bind_method(D_METHOD("set_line", "type", "tiles"), &SentinelMission::set_line);
	ClassDB::bind_method(D_METHOD("clear_line"), &SentinelMission::clear_line);
	ClassDB::bind_method(D_METHOD("set_air", "type", "at"), &SentinelMission::set_air);
	ClassDB::bind_method(D_METHOD("clear_air"), &SentinelMission::clear_air);
	ClassDB::bind_method(D_METHOD("set_box", "screen"), &SentinelMission::set_box);
	ClassDB::bind_method(D_METHOD("clear_box"), &SentinelMission::clear_box);
	ClassDB::bind_method(D_METHOD("set_minimap", "node"), &SentinelMission::set_minimap);

	ClassDB::bind_method(D_METHOD("set_speed", "v"), &SentinelMission::set_speed);
	ClassDB::bind_method(D_METHOD("get_speed"), &SentinelMission::get_speed);
	ADD_PROPERTY(PropertyInfo(Variant::FLOAT, "speed"), "set_speed", "get_speed");
	ClassDB::bind_method(D_METHOD("set_paused", "v"), &SentinelMission::set_paused);
	ClassDB::bind_method(D_METHOD("get_paused"), &SentinelMission::get_paused);
	ADD_PROPERTY(PropertyInfo(Variant::BOOL, "paused"), "set_paused", "get_paused");
	ClassDB::bind_method(D_METHOD("set_draw_dt", "v"), &SentinelMission::set_draw_dt);
	ClassDB::bind_method(D_METHOD("get_draw_dt"), &SentinelMission::get_draw_dt);
	ADD_PROPERTY(PropertyInfo(Variant::FLOAT, "draw_dt"), "set_draw_dt", "get_draw_dt");
	ClassDB::bind_method(D_METHOD("stats"), &SentinelMission::stats);
}

} // namespace sentinel

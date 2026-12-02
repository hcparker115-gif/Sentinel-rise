// Player commands and HUD read-outs.
#include "sim_impl.h"

#include <cstring>
#include <set>

namespace sentinel {

static bool is_roof(const std::string &t) { return t == "roof" || t == "roofmortar"; }

std::string Sim::can_build(const std::string &t, int i, int s) {  // Xe
	const StructDef &a = S(t);
	if (a.level > level) return "Unlocks at account level " + js::num(a.level);
	if (is_roof(t)) {
		const int n = roof_at(i, s);
		if (n < 0) return "Pick a standing city building";
		const Building &o = map.buildings[n];
		if (map.stage_of[size_t(o.y) * map.w + o.x] > stage) return "That district has not opened yet";
		for (auto &r : structs) if (r->roof == n) return "That roof is already armed";
		if (fires.has(n)) return "That building is on fire";
		const Roof d = roof_stats(o, t);
		return supply < d.cost ? "Needs " + js::num(d.cost) + " supply" : "";
	}
	if (supply < a.cost) return "Needs " + js::num(a.cost) + " supply";
	for (int n = s; n < s + a.h; n++)
		for (int o = i; o < i + a.w; o++) {
			if (o >= 0 && n >= 0 && o < map.w && n < map.h && map.stage_of[size_t(n) * map.w + o] > stage)
				return "That district has not opened yet";
			if (!open_at(o, n)) return "Cannot build here";
			const size_t k = size_t(n) * map.w + o;
			auto covers = [&](const Structure &d) { return o >= d.tx && o < d.tx + d.w && n >= d.ty && n < d.ty + d.h; };
			bool occ = evacMask[k] || blocked[k] >= 0;
			if (!occ && t == "evac")
				for (auto &d : structs) if (d->type == "evac" && covers(*d)) { occ = true; break; }
			if (!occ)
				for (auto &d : structs) if ((d->type == "mine" || d->type == "spikes") && covers(*d)) { occ = true; break; }
			if (occ) return "Occupied";
			if (a.blocks && !a.friendly)
				for (auto &d : units)
					if (d->hp > 0 && int(std::floor(d->x)) == o && int(std::floor(d->y)) == n) return "Someone is standing there";
			if (battle && a.blocks) {
				bool d = false;
				eg.each(o + 0.5, n + 0.5, 1, [&](Enemy &r) {
					d = int(std::floor(r.x)) == o && int(std::floor(r.y)) == n;
					return d;
				});
				if (d) return "The Hive is standing there";
			}
		}
	return "";
}

std::string Sim::build(const std::string &t, int i, int s, bool a) {  // ws
	const std::string n = can_build(t, i, s);
	if (!n.empty()) return n;
	const StructDef &o = S(t);
	const bool d = !battle;
	auto u = std::make_shared<Structure>();
	u->id = nextId++;
	u->type = t;
	u->def = &C->structs.at(t);
	u->hp = d ? o.hp : o.hp * 0.25;
	u->maxHp = o.hp;
	u->built = d ? 1 : 0;
	if (is_roof(t)) {
		const int c = roof_at(i, s);
		const Building &l = map.buildings[c];
		supply -= roof_stats(l, t).cost;
		u->tx = l.x;
		u->ty = l.y;
		u->w = l.w;
		u->h = l.h;
		u->roof = c;
		structs.push_back(u);
		structById[u->id] = u;
		return "";
	}
	supply -= o.cost;
	u->tx = i;
	u->ty = s;
	u->w = int(o.w);
	u->h = int(o.h);
	structs.push_back(u);
	if (a) {
		rebuild_masks();
	} else {
		structById[u->id] = u;
		if (o.blocks)
			for (int c = s; c < s + o.h; c++)
				for (int l = i; l < i + o.w; l++) {
					blocked[size_t(c) * map.w + l] = u->id;
					if (o.friendly) friendly[size_t(c) * map.w + l] = 1;
				}
	}
	return "";
}

static std::vector<IPoint> line_cells(int e, int t, int i, int s) {  // xs
	std::vector<IPoint> a = {{e, t}};
	int n = e, o = t, d = 0;
	const int r = (i > e) - (i < e), c = (s > t) - (s < t), l = std::abs(i - e), u = std::abs(s - t);
	if (l >= u) {
		for (int h = 0; h < l; h++) {
			n += r;
			d += u;
			if (d * 2 >= l) { o += c; d -= l; a.push_back({n - r, o}); }
			a.push_back({n, o});
		}
	} else {
		for (int h = 0; h < u; h++) {
			o += c;
			d += l;
			if (d * 2 >= u) { n += r; d -= u; a.push_back({n, o - c}); }
			a.push_back({n, o});
		}
	}
	if (a.size() > 600) a.resize(600);
	return a;
}

int Sim::build_line(const std::string &t, int i, int s, int a, int n) {  // Ri
	int o = 0;
	for (const IPoint &d : line_cells(i, s, a, n)) {
		if (supply < S(t).cost) break;
		if (build(t, d.x, d.y, false).empty()) o++;
	}
	rebuild_masks();
	return o;
}

bool Sim::sell(int t, int i) {  // Wa
	std::shared_ptr<Structure> s;
	for (auto &x : structs)
		if (t >= x->tx && t < x->tx + x->w && i >= x->ty && i < x->ty + x->h) { s = x; break; }
	if (!s || s->type == "gate" || s->preset) return false;
	const double cost = (s->roof >= 0 && is_roof(s->type)) ? roof_stats(map.buildings[s->roof], s->type).cost : S(s->type).cost;
	supply += std::floor(cost * (s->built >= 1 && battle ? 0.5 : 1));
	structs.erase(std::find(structs.begin(), structs.end(), s));
	rebuild_masks();
	return true;
}

std::string Sim::start() {  // Ci
	if (battle) return "";
	if (live_evacs().empty())
		return "Build an evacuation point first (V): people need somewhere to be flown out from";
	waveEnd = t + wave_length();
	battle = true;
	stageKills = 0;
	stageMutated = 0;
	const std::vector<IPoint> s = sites;
	for (const IPoint &x : s) open_fracture(x.x + 0.5, x.y + 0.5, 10 + stage * 3);
	flowDirty = true;
	say("The city fractures in " + std::to_string(sites.size()) + " places across " + std::to_string(stage + 1) + " district" +
		(stage ? "s" : "") + ". Hold for " + js::num(js::round(wave_length() / 60)) +
		" minutes and the fractures burn out; artillery can seal them sooner.", "warn");
	return "";
}

int Sim::move(const std::vector<int> &t, double i, double s, bool a) {  // bs
	const std::set<int> n(t.begin(), t.end());
	std::vector<std::shared_ptr<Unit>> o;
	for (auto &y : units) if (n.count(y->id) && y->hp > 0) o.push_back(y);
	if (o.empty()) return 0;
	const auto d = path_to(o, i, s);
	std::vector<std::shared_ptr<Unit>> r;
	for (auto &y : o) if (d && d->at(int(std::floor(y->x)), int(std::floor(y->y))) < 1e8) r.push_back(y);
	if (r.empty()) return 0;
	const int c = std::max(1, int(std::ceil(std::sqrt(r.size() * 1.6))));
	const double l = 0.85;
	double u = 0, h = 0;
	for (auto &y : r) u += y->x;
	u /= r.size();
	for (auto &y : r) h += y->y;
	h /= r.size();
	const double mm = fdlibm::atan2(s - h, i - u), b = fdlibm::cos(mm), f = fdlibm::sin(mm);
	auto key = [&](const Unit &y) { return (y.x - u) * -f + (y.y - h) * b; };
	std::stable_sort(r.begin(), r.end(), [&](const std::shared_ptr<Unit> &y, const std::shared_ptr<Unit> &g) { return key(*y) - key(*g) < 0; });
	for (size_t g = 0; g < r.size(); g++) {
		Unit &y = *r[g];
		const double v = double(g % c) - (c - 1) / 2.0, M = std::floor(double(g) / c);
		double $ = i + v * l * -f - M * l * b, Ty = s + v * l * b - M * l * f;
		if (!passable($, Ty, true)) { $ = i; Ty = s; }
		y.has_dest = true;
		y.dest = {$, Ty};
		y.field = d;
		y.spread = std::max(2.0, std::sqrt(double(r.size())) * 0.7);
		y.amove = a;
		y.hold = false;
		y.target.reset();
		y.stuck = 0;
	}
	return int(r.size());
}

void Sim::attack(const std::vector<int> &t, int i) {  // $i
	std::shared_ptr<Enemy> s;
	for (auto &n : enemies) if (n->id == i) { s = n; break; }
	if (!s) return;
	move(t, s->x, s->y, true);
	const std::set<int> a(t.begin(), t.end());
	for (auto &n : units) if (a.count(n->id)) n->target = s;
}

void Sim::hold(const std::vector<int> &t) {  // Ba
	const std::set<int> i(t.begin(), t.end());
	for (auto &s : units)
		if (i.count(s->id)) {
			s->hold = true;
			s->field.reset();
			s->has_dest = false;
		}
}

std::string Sim::jump(const std::vector<int> &t, double i, double s) {  // Si
	if (jumpCd > this->t) return "The gates are recharging: " + js::num(std::ceil(jumpCd - this->t)) + " s";
	const auto a = live_evacs();
	if (a.size() < 2) return "You need two evacuation points to jump between";
	const Pt2 p{i, s};
	std::shared_ptr<Structure> n = a[0];
	for (size_t k = 1; k < a.size(); k++)
		if (dist(center(*a[k]), p) < dist(center(*n), p)) n = a[k];
	const std::set<int> o(t.begin(), t.end());
	std::vector<std::shared_ptr<Unit>> d;
	for (auto &c : units) {
		if (!o.count(c->id) || c->hp <= 0) continue;
		for (auto &l : a)
			if (l != n && dist(*c, center(*l)) < 14) { d.push_back(c); break; }
	}
	if (d.empty()) return "Soldiers must stand within 14 tiles of another evacuation point to jump";
	const Pt2 r = center(*n);
	for (size_t l = 0; l < d.size(); l++) {
		const Pt2 u = place_near(r.x, n->ty - 2, int(l));
		d[l]->x = u.x;
		d[l]->y = u.y;
		d[l]->has_dest = false;
		d[l]->field.reset();
		d[l]->target.reset();
	}
	bursts.push_back({r.x, r.y, 6, 0.8, "#ffd27a"});
	if (battle) jumpCd = this->t + 20;
	say(std::to_string(d.size()) + " soldiers step through to the evacuation point.", "radio");
	return "";
}

std::string Sim::airdrop(const std::vector<int> &t, double i, double s) {  // Ai
	std::vector<std::shared_ptr<Structure>> a;
	for (auto &c : structs) if (c->type == "airfield" && c->hp > 0 && c->built >= 1) a.push_back(c);
	if (a.empty()) return "Build an airfield first (Base tab)";
	if (battle && dropCd > this->t) return "The planes are turning round: " + js::num(std::ceil(dropCd - this->t)) + " s";
	const int n = int(std::floor(i)), o = int(std::floor(s));
	if (!open_at(n, o) || map.stage_of[size_t(o) * map.w + n] > stage) return "Drop onto open ground in a district that has opened";
	const std::set<int> d(t.begin(), t.end());
	std::vector<std::shared_ptr<Unit>> r;
	for (auto &c : units) {
		if (!d.count(c->id) || c->hp <= 0 || c->air == c->air) continue;
		const UnitDef &ud = X(c->type);
		if (T(ud.seats) || ud.shell) continue;
		for (auto &l : a) if (dist(*c, center(*l)) < 14) { r.push_back(c); break; }
	}
	if (r.empty()) return "Paratroopers board at an airfield: select soldiers within 14 tiles of one";
	if (r.size() > 30 * a.size()) r.resize(30 * a.size());
	if (battle) {
		const double c = r.size() * 3.0;
		if (supply < c) return "Need " + js::num(c) + " supply to fly " + std::to_string(r.size()) + " soldiers";
		supply -= c;
		dropCd = this->t + 20;
	}
	for (size_t l = 0; l < r.size(); l++) {
		Unit &c = *r[l];
		const Pt2 u = place_near(i, s, int(l));
		const double h = battle ? 2.5 + std::min(6.0, dist(c, u) / 45) + (l % 6) * 0.15 : 0;
		if (h > 0) {
			c.air = this->t + h;
			c.airX = c.x;
			c.airY = c.y;
			c.airT0 = this->t;
		}
		c.x = u.x;
		c.y = u.y;
		c.has_dest = false;
		c.field.reset();
		c.target.reset();
		c.hold = false;
	}
	if (!battle) bursts.push_back({i, s, 5, 0.8, "#c8d6ff"});
	say(std::to_string(r.size()) + " paratroopers " + (battle ? "are in the air" : "drop into position") + ".", "radio");
	return "";
}

int Sim::army_size() const {  // Ms
	int t = 0;
	auto self = const_cast<Sim *>(this);
	for (auto &i : units) if (i->hp > 0 && !self->X(i->type).hero) t++;
	for (auto &i : structs) for (auto &s : i->queue) t += int(OR(self->X(s).squad, 1));
	return t;
}

std::string Sim::train(int t, const std::string &i) {  // Hi
	std::shared_ptr<Structure> s;
	auto it = structById.find(t);
	if (it != structById.end()) s = it->second;
	else for (auto &d : structs) if (d->id == t) { s = d; break; }
	if (!s || s->type == "gate") return "No building";
	const auto &tr = S(s->type).trains;
	if (std::find(tr.begin(), tr.end(), Content::frame_of(i, C)) == tr.end()) return "Not trained here";
	if (s->built < 1) return "Still under construction";
	const int lv = C->unit_level(i);
	if (lv > level) return "Unlocks at account level " + std::to_string(lv);
	const UnitDef &n = X(i);
	if (supply < n.cost) return "Needs " + js::num(n.cost) + " supply";
	if (army_size() + OR(n.squad, 1) > 1500) return "The army is at its 1500-soldier cap";
	if (s->queue.size() >= 10) return "Queue full";
	supply -= n.cost;
	s->queue.push_back(i);
	return "";
}

std::string Sim::ability(int t, double i, double s) {  // Ii
	std::shared_ptr<Unit> ap;
	for (auto &o : units) if (o->id == t) { ap = o; break; }
	if (!ap || ap->hp <= 0) return "Unavailable";
	Unit &a = *ap;
	const UnitDef &n = X(a.type);
	if (!n.has_ability) return "No ability";
	if (a.abilityCd > 0) return n.ability.name + " recharging " + js::num(std::ceil(a.abilityCd)) + "s";
	if (a.type == "harper") {
		has_bastion = true;
		bastion = {a.x, a.y, this->t + 8};
		bursts.push_back({a.x, a.y, 5, 0.6, "#7fc4ff"});
		say("Harper: “On me. Nothing gets through.”", "radio");
	} else if (a.type == "anisia") {
		const double o = fdlibm::atan2(s - a.y, i - a.x), d = std::min(8.0, js::hypot(i - a.x, s - a.y));
		const double r = a.x, c = a.y;
		for (double l = 0; l < d; l += 0.25) step(a, fdlibm::cos(o) * 0.25, fdlibm::sin(o) * 0.25, n.radius, true);
		eg.each((r + a.x) / 2, (c + a.y) / 2, d / 2 + 2, [&](Enemy &l) {
			const double u = std::max(0.0, std::min(1.0, ((l.x - r) * (a.x - r) + (l.y - c) * (a.y - c)) / std::max(0.01, sq(a.x - r) + sq(a.y - c))));
			if (js::hypot(r + (a.x - r) * u - l.x, c + (a.y - c) * u - l.y) < 1.3 + body_r(l)) hurt(l, 90 * dmgMul, std::ceil(l.n * 0.4));
			return false;
		});
		shots.push_back({r, c, a.x, a.y, 0.25, "#ff6a5a", 4});
		a.field.reset();
		a.has_dest = false;
	} else if (a.type == "mia") {
		eg.each(a.x, a.y, 10, [&](Enemy &d) {
			if (dist(d, a) < 10) d.slowUntil = this->t + 6;
			return false;
		});
		int o = 0;
		for (auto &d : civs)
			if (d->state == CState::Idle && d->stage <= stage && std::fabs(d->x - a.x) < 24 && std::fabs(d->y - a.y) < 24 && dist(*d, a) < 24) {
				d->state = CState::Flee;
				d->aware = 0;
				o++;
			}
		bursts.push_back({a.x, a.y, 12, 0.8, "#bfe2ff"});
		say("Mia howls. " + std::to_string(o) + " people hear it and run for safety.", "radio");
	}
	a.abilityCd = n.ability.cd * (1 - std::min(0.3, (level - 1) * 0.05));
	return "";
}

std::string Sim::power(const std::string &t, double i, double s) {  // Pi
	const auto &a = C->powers.at(t);
	if (a.level > level) return "Unlocks at account level " + js::num(a.level);
	if (!battle) return "Air support flies once the outbreak starts";
	if (airCd[t] > this->t) return a.name + " rearming " + js::num(std::ceil(airCd[t] - this->t)) + "s";
	if (supply < a.cost) return "Needs " + js::num(a.cost) + " supply";
	supply -= a.cost;
	airCd[t] = this->t + a.cd;
	const bool bomber = t == "bomber";
	strikes.push_back({t, i, s, this->t + (bomber ? 3 : 1), this->t + (bomber ? 3.6 : 13)});
	say(a.name + " inbound.", "radio");
	return "";
}

std::string Sim::refit(const std::vector<int> &t, const std::string &i) {  // Di
	const UnitDef &s = X(i);
	const int lv = C->unit_level(i);
	if (lv > level) return "Unlocks at account level " + std::to_string(lv);
	std::vector<std::shared_ptr<Unit>> a;
	for (auto &d : units)
		if (std::find(t.begin(), t.end(), d->id) != t.end() && d->hp > 0 && !X(d->type).hero && d->type != i) a.push_back(d);
	if (a.empty()) return "Select soldiers to refit";
	double n = 0;
	if (battle) {
		std::vector<std::shared_ptr<Structure>> d;
		for (auto &c : structs)
			if ((c->type == "barracks" || c->type == "workshop" || c->type == "motorpool") && c->built >= 1) d.push_back(c);
		std::vector<std::shared_ptr<Unit>> r;
		for (auto &c : a)
			for (auto &l : d) if (dist(*c, center(*l)) < 14) { r.push_back(c); break; }
		if (r.empty()) return "In battle, soldiers refit within 14 tiles of a barracks, workshop or motor pool";
		a = r;
		n = std::ceil((s.cost / OR(s.squad, 1)) * 0.5) * a.size();
		if (supply < n) return "Needs " + js::num(n) + " supply";
	}
	supply -= n;
	for (auto &d : a) {
		const double r = d->hp / d->maxHp;
		d->type = i;
		d->maxHp = s.hp;
		d->hp = std::max(1.0, s.hp * r);
		d->target.reset();
		d->shots = 0;
		burst({d->x, d->y, 0.8, 0.3, s.kit ? s.kit->color : s.core});
	}
	say(std::to_string(a.size()) + " soldier" + (a.size() == 1 ? "" : "s") + " refitted as " + s.name +
		(n ? " for " + js::num(n) + " supply" : "") + ".", "good");
	return "";
}

Sim::EvacHp Sim::evac_hp() const {  // Ki
	double t = 0, i = 0;
	for (auto &s : structs)
		if (s->type == "evac" && s->built >= 1) {
			t += std::max(0.0, s->hp);
			i += s->maxHp;
		}
	return {t, std::max(1.0, i)};
}

Sim::Census Sim::census() const {  // Ts
	Census t{wavePeople, 0, 0, 0, 0, waveFractured, savedBefore};
	for (auto &i : civs) {
		switch (i->state) {
			case CState::Idle: t.idle += i->n; break;
			case CState::Flee: t.flee += i->n; break;
			case CState::Shelter: t.shelter += i->n; break;
			case CState::Saved: t.saved += i->n; break;
			default: break;
		}
	}
	t.savedAll += t.saved + t.shelter;
	return t;
}

// FNV-1a over the state that matters, mirrored by the golden harness in JS.
uint64_t Sim::checksum() const {
	uint32_t h = 0x811c9dc5u;
	auto put = [&](double v) {
		uint8_t b[8];
		std::memcpy(b, &v, 8);
		for (uint8_t c : b) { h ^= c; h *= 0x01000193u; }
	};
	put(t);
	put(supply);
	put(stage);
	put(battle ? 1 : 0);
	put(outcome.empty() ? 0 : outcome == "win" ? 1 : 2);
	put(double(kills));
	put(hiveN);
	put(nextId);
	put(double(enemies.size()));
	for (auto &e : enemies) { put(e->id); put(e->x); put(e->y); put(e->hp); put(e->n); }
	put(double(units.size()));
	for (auto &u : units) { put(u->id); put(u->x); put(u->y); put(u->hp); }
	put(double(civs.size()));
	for (auto &c : civs) { put(c->id); put(c->x); put(c->y); put(c->n); put(double(int(c->state))); }
	put(double(structs.size()));
	for (auto &s : structs) { put(s->id); put(s->hp); put(s->built); }
	put(double(fires.size()));
	put(double(razed.size()));
	return h;
}

} // namespace sentinel

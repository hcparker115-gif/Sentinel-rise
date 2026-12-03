// The tick (`qi`) and everything it drives.
#include "sim_impl.h"

namespace sentinel {

void Sim::tick(double t) {
	if (!outcome.empty()) return;
	auto any_dirty = [&] { for (auto &d : dists) if (d.dirty) return true; return false; };
	if (!battle) {
		if (flowDirty || any_dirty()) flow_plan();
	} else {
		if (!flow) {
			const bool n = flowDirty && this->t >= flowT;
			if (n) flowT = this->t + flowEvery;
			if (n || any_dirty()) flow_plan(n);
		}
		if (flow) flow_step();
	}
	ug.build(units, [](const Unit &n) { return n.hp > 0 && !(n.air == n.air); });
	if (!battle) {
		eg.build(enemies, [](const Enemy &n) { return n.hp > 0; });
		update_units(t);
		return;
	}
	this->t += t;
	battleT += t;
	dt = t;
	for (auto &n : structs) if (n->type == "evac") n->taken = 0;
	if (std::floor(this->t * 2) != std::floor((this->t - t) * 2)) check_zone();
	incomeT += t;
	if (incomeT >= 5) {
		incomeT -= 5;
		double inc = 0;
		for (auto &o : structs) if (o->type != "gate" && o->built >= 1) inc += OR(S(o->type).income, 0);
		supply += 20 + inc;
	}
	eg.build(enemies, [](const Enemy &n) { return n.hp > 0; });
	const int st = stage;
	cg.build(civs, [st](const Civ &n) {
		return (n.state == CState::Idle || n.state == CState::Flee || n.state == CState::Shelter) && n.stage == st;
	});
	update_units(t);
	update_civs(t);
	update_hive(t);
	update_structs(t);
	update_strikes(t);
	update_fires(t);
	for (size_t k = 0; k < shells.size(); k++) {
		Shell n = shells[k];
		shells[k].t += t;
		n.t += t;
		if (n.t < n.dur) continue;
		if (n.hostile) {
			ug.each(n.tx, n.ty, n.splash, [&](Unit &r) { if (js::hypot(r.x - n.tx, r.y - n.ty) < n.splash) hurt_unit(r, n.dmg); return false; });
			cg.each(n.tx, n.ty, n.splash, [&](Civ &r) { if (js::hypot(r.x - n.tx, r.y - n.ty) < n.splash) hurt_civ(r, n.dmg); return false; });
			const int fx = int(std::floor(n.tx)), fy = int(std::floor(n.ty));
			if (fx >= 0 && fy >= 0 && fx < map.w && fy < map.h) {
				const int o = blocked[size_t(fy) * map.w + fx];
				if (o >= 0) {
					auto r = structById.find(o);
					if (r != structById.end()) r->second->hp -= n.dmg;
				}
				const int d = map.bldg_at[size_t(fy) * map.w + fx];
				if (d >= 0) for (auto &r : structs) if (r->roof == d) r->hp -= n.dmg;
			}
		} else {
			if (n.kit) {
				if (T(n.kit->bomblets)) {
					for (int o = 0; o < n.kit->bomblets; o++) {
						const double bx = n.tx + (rand() - 0.5) * n.splash * 2.4;
						const double by = n.ty + (rand() - 0.5) * n.splash * 2.4;
						kit_blast(n.by.get(), *n.kit, bx, by, n.splash * 0.7, n.dmg * 0.6);
					}
				} else {
					kit_blast(n.by.get(), *n.kit, n.tx, n.ty, n.splash, n.dmg);
				}
				if (T(n.kit->pull)) pull(n.tx, n.ty, n.splash + n.kit->pull, 1.5);
			} else {
				blast(n.tx, n.ty, n.splash, n.dmg);
			}
			burn_area(n.tx, n.ty, n.splash * 0.8, n.dmg * 1.5, 0.3);
		}
	}
	shells.erase(std::remove_if(shells.begin(), shells.end(), [](const Shell &n) { return !(n.t < n.dur); }), shells.end());
	for (auto &n : shots) n.t -= t;
	shots.erase(std::remove_if(shots.begin(), shots.end(), [](const Shot &n) { return !(n.t > 0); }), shots.end());
	for (auto &n : bursts) n.t -= t;
	bursts.erase(std::remove_if(bursts.begin(), bursts.end(), [](const Burst &n) { return !(n.t > 0); }), bursts.end());
	enemies.erase(std::remove_if(enemies.begin(), enemies.end(), [](const std::shared_ptr<Enemy> &n) { return !(n->hp > 0); }), enemies.end());
	hiveN = 0;
	for (auto &n : enemies) if (!n->fracture) hiveN += n->n;
	std::vector<std::shared_ptr<Structure>> a;
	for (auto &n : structs) if (n->hp <= 0 && n->type != "gate") a.push_back(n);
	for (auto &n : a) if (n->type == "evac") { flowDirty = true; break; }
	if (!a.empty()) {
		structs.erase(std::remove_if(structs.begin(), structs.end(), [&](const std::shared_ptr<Structure> &n) {
			return std::find(a.begin(), a.end(), n) != a.end();
		}), structs.end());
		rebuild_masks();
		bool wall = false;
		for (auto &n : a) {
			if (n->type == "wall") wall = true;
			if (n->type != "mine" && n->type != "wall" && !(n->roof >= 0 && bDead[n->roof]))
				say(S(n->type).name + " destroyed" + (n->type == "zgate" ? ": the zone is breached" : "") + ".", "bad");
		}
		if (wall) say("A zone wall is down: the zone is breached.", "bad");
	}
	trailT += t;
	if (trailT > 0.5) {
		trailT = 0;
		const int n = map.w;
		for (auto &l : civs)
			if (l->state == CState::Flee) civTrail[size_t(std::floor(l->y)) * n + size_t(std::floor(l->x))] += 0.5 * (1 + std::sqrt(l->n) * 0.2);
		for (int l = win.y0; l < win.y0 + win.h; l++)
			for (size_t u = size_t(l) * n + win.x0, h = u + win.w; u < h; u++) {
				if (hiveTrail[u] > 0.001) hiveTrail[u] *= 0.985;
				if (civTrail[u] > 0.001) civTrail[u] *= 0.95;
			}
	}
	if (live_evacs().empty()) {
		bool any = false;
		for (auto &n : structs) if (n->type == "evac" && n->hp > 0) { any = true; break; }
		if (!any) {
			outcome = "lose";
			loseReason = "Every evacuation point fell.";
			return;
		}
	}
	for (auto &n : enemies)
		if (n->fracture || hive_dist(int(std::floor(n->x)), int(std::floor(n->y))) < 1e8) return;
	stage_end();
}

void Sim::check_zone() {  // ji
	const int t = map.w;
	for (auto &i : enemies)
		if (zone[size_t(std::floor(i->y)) * t + size_t(std::floor(i->x))]) {
			flowDirty = true;
			return;
		}
}

void Sim::stage_end() {  // Fi
	const int t = stage;
	StageResult a{wavePeople, 0, 0, waveFractured, stageKills};
	for (auto &c : civs)
		if (c->stage == t) {
			if (c->state == CState::Saved) a.evacuated += c->n;
			if (c->state == CState::Shelter) a.sheltered += c->n;
		}
	savedBefore += a.evacuated + a.sheltered;
	results.push_back(a);
	enemies.clear();
	hiveN = 0;
	mutLogged = 0;
	if (t + 1 >= int(m.stages.size())) {
		outcome = "win";
		say(m.place + " is quiet. Every fracture is sealed.", "good");
		return;
	}
	stage = t + 1;
	supply += m.stages[stage].budget;
	for (auto &n : structs) if (n->type == "evac" && n->hp > 0) n->hp = n->maxHp;
	reveal();
	spawn_civs();
	evolve();
	battle = false;
	flowDirty = true;
	say("District " + std::to_string(t + 1) + " cleared: " + std::to_string(a.evacuated + a.sheltered) + " of " +
		std::to_string(a.civs) + " saved. " + map.stages[stage].name + " opens, and the whole city is re-rolled: " +
		js::locale(double(wavePeople)) + " people and " + std::to_string(sites.size()) + " fracture sites across " +
		std::to_string(stage + 1) + " districts. +" + std::to_string(m.stages[stage].budget) +
		" supply; evacuation points repaired. The clock is stopped again.", "good");
}

void Sim::update_strikes(double t) {  // Ni
	for (auto &i : strikes) {
		if (this->t < i.t || this->t > i.until) continue;
		if (i.type == "gunship") {
			eg.each(i.x, i.y, 7, [&](Enemy &s) {
				if (js::hypot(s.x - i.x, s.y - i.y) < 7) hurt(s, 24 * dmgMul * t, s.n);
				return false;
			});
			if (rand() < t * 16) {
				const double s = rand() * 6.28, a = rand() * 7;
				shot({i.x + fdlibm::cos(this->t) * 8, i.y + fdlibm::sin(this->t) * 8, i.x + fdlibm::cos(s) * a, i.y + fdlibm::sin(s) * a, 0.08, "#ffe29a", 1.5});
			}
		} else if (i.type == "bomber" && !i.done) {
			i.done = true;
			for (double s = i.y - 12; s <= i.y + 12; s += 1.5) {
				blast(i.x, s, 2.4, 160 * dmgMul);
				burn_area(i.x, s, 2.2, 260, 0.45);
			}
			alert(i.x, i.y, 20);
		}
	}
	strikes.erase(std::remove_if(strikes.begin(), strikes.end(), [&](const Strike &i) { return !(this->t <= i.until + 0.5); }), strikes.end());
}

// ------------------------------------------------------------------ soldiers (`za`)

void Sim::update_units(double t) {
	banners.clear();
	for (auto &i : units) {
		if (i->hp <= 0) continue;
		const UnitDef &d = X(i->type);
		if (d.kit && d.kit->aura > 0) banners.push_back(i);
	}
	for (size_t k = 0; k < units.size(); k++) {
		const std::shared_ptr<Unit> ip = units[k];
		Unit &i = *ip;
		if (i.hp <= 0) {
			if (i.respawnAt == i.respawnAt && this->t >= i.respawnAt) {
				const Zone a = rally();
				i.respawnAt = UNDEF;
				i.hp = i.maxHp;
				i.x = a.x + a.w / 2.0;
				i.y = a.y - 1.5;
				i.field.reset();
				i.has_dest = false;
				i.target.reset();
				say(X(i.type).name + " is back at " + a.name + ".", "good");
			}
			continue;
		}
		if (i.air == i.air) {
			if (this->t < i.air) continue;
			i.air = i.airX = i.airY = i.airT0 = UNDEF;
			bursts.push_back({i.x, i.y, 1.2, 0.4, "#c8d6ff"});
		}
		const UnitDef &s = X(i.type);
		i.cd -= t;
		i.abilityCd = std::max(0.0, i.abilityCd - t);
		i.flash = std::max(0.0, i.flash - t);
		i.retarget -= t;
		if (i.hp < i.maxHp) i.hp = std::min(i.maxHp, i.hp + (2 + (s.kit ? s.kit->regen * i.maxHp : 0)) * t);
		if (T(s.heal) && battle)
			ug.each(i.x, i.y, 3, [&](Unit &a) {
				if (a.hp < a.maxHp && dist(i, a) < 3) a.hp = std::min(a.maxHp, a.hp + s.heal * t);
				return false;
			});
		if (s.shell) {
			if (battle && !i.has_dest && i.cd <= 0 && in_window(i.x, i.y)) {
				const auto a = densest(i.x, i.y, s.range, OR(s.minRange, 0));
				if (a) {
					i.cd = s.rate * (0.9 + rand() * 0.2);
					i.facing = fdlibm::atan2(a->y - i.y, a->x - i.x);
					const double tx = a->x + (rand() - 0.5) * 1.5;
					const double ty = a->y + (rand() - 0.5) * 1.5;
					shells.push_back({i.x, i.y, tx, ty, 0, 1 + dist(i, *a) / 18, s.dmg * dmgMul, OR(s.splash, 2), false, s.kit, ip});
					alert(i.x, i.y, 16);
				} else {
					i.cd = 0.5;
				}
			}
		} else {
			if (i.target && i.target->hp <= 0) i.target.reset();
			const bool a = i.has_dest;
			std::shared_ptr<Enemy> n = i.target;
			if (n && dist(i, *n) > s.range + 6 && !a) { i.target.reset(); n.reset(); }
			if (!n && battle && (!a || i.amove || !s.melee) && i.retarget <= 0 && in_window(i.x, i.y)) {
				i.retarget = 0.2 + rand() * 0.15;
				n = nearest(i.x, i.y, s.melee ? (i.hold || a ? s.range + 0.6 : 5) : s.range);
				if (n) i.target = n;
			}
			if (n) {
				const double o = dist(i, *n);
				if (o <= s.range + (n->fracture ? n->def.radius : body_r(*n))) {
					i.facing = fdlibm::atan2(n->y - i.y, n->x - i.x);
					if (i.cd <= 0) {
						i.cd = s.rate * (0.9 + rand() * 0.2);
						const double d = s.dmg * dmgMul;
						if (s.kit) kit_fire(i, s, *s.kit, *n);
						else if (T(s.splash)) blast(n->x, n->y, s.splash, d);
						else hurt(*n, d, OR(s.pierce, 1));
						if (s.kit) {
							if (rand() < 0.2) alert(i.x, i.y, 8);
						} else if (s.melee) {
							burst({n->x, n->y, 0.5, 0.12, s.core});
						} else {
							const bool mk = i.type == "marksman";
							shot({i.x, i.y, n->x, n->y, 0.07, mk ? "#bfffe0" : "#9fe8ff", mk ? 2.0 : 1.0});
							if (rand() < 0.2) alert(i.x, i.y, i.type == "gunner" ? 12 : 8);
						}
					}
					if (!a || (i.amove && (s.melee || o < 3.5))) continue;
				} else if (s.melee && !a && !i.hold && o < 6) {
					step_to(i, n->x, n->y, s.speed * t, s.radius, true);
					continue;
				} else if (!a) {
					i.target.reset();
				}
			}
		}
		if (i.has_dest) {
			const double a = s.speed * t;
			const double n = i.field ? i.field->at(int(std::floor(i.x)), int(std::floor(i.y))) : 0;
			if (i.field && n >= 1e8) {
				i.has_dest = false;
				i.field.reset();
				continue;
			}
			const bool o = i.field && n > i.spread;
			const double d = js::hypot(i.x - i.dest.x, i.y - i.dest.y);
			bool r = false;
			if (o && i.field) {
				const auto c = downhill(*i.field, i.x, i.y);
				if (c) {
					i.facing = fdlibm::atan2(c->y - i.y, c->x - i.x);
					r = step(i, fdlibm::cos(i.facing) * a, fdlibm::sin(i.facing) * a, s.radius * 0.7, true) ||
						step(i, fdlibm::cos(i.facing) * a, fdlibm::sin(i.facing) * a, 0.05, true);
				}
			} else {
				if (d < 0.25) {
					i.has_dest = false;
					i.field.reset();
					i.stuck = 0;
					continue;
				}
				i.facing = fdlibm::atan2(i.dest.y - i.y, i.dest.x - i.x);
				r = step_to(i, i.dest.x, i.dest.y, a, s.radius * 0.7, true);
				if (!r && i.field) {
					const auto c = downhill(*i.field, i.x, i.y);
					if (c) r = step_to(i, c->x, c->y, a, 0.05, true);
				}
			}
			if (!r || (!o && js::hypot(i.x - i.dest.x, i.y - i.dest.y) > d - a * 0.2)) i.stuck += t;
			else i.stuck = std::max(0.0, i.stuck - t);
			if (i.stuck > 1.5) {
				i.stuck = 0;
				if (!o || d < 3) { i.has_dest = false; i.field.reset(); }
			}
		}
	}
	for (auto &ip : units) {
		Unit &i = *ip;
		if (i.hp <= 0 || !in_window(i.x, i.y)) continue;
		const double s = X(i.type).radius;
		ug.each(i.x, i.y, 1.2, [&](Unit &a) {
			if (a.id <= i.id) return false;
			const double n = a.x - i.x, o = a.y - i.y, d = js::hypot(n, o), r = (s + X(a.type).radius) * 0.9;
			if (d > 0.001 && d < r) {
				const double c = (r - d) / 2;
				step(i, (-n / d) * c, (-o / d) * c, 0.2, true);
				step(a, (n / d) * c, (o / d) * c, 0.2, true);
			}
			return false;
		});
	}
}

// ------------------------------------------------------------------ civilians (`Gi`)

void Sim::update_civs(double t) {
	const int i = map.w;
	const auto s = radios();
	const double a = 2.25 * t;
	for (size_t k = 0; k < civs.size(); k++) {
		Civ &n = *civs[k];
		if (n.state == CState::Dead || n.state == CState::Saved || n.stage != stage) continue;
		const int o = int(std::floor(n.x)), d = int(std::floor(n.y));
		const size_t r = size_t(d) * i + o;
		if (n.state == CState::Shelter) {
			if (!zone[r]) {
				n.state = CState::Flee;
				continue;
			}
			if (rand() < t * 0.5) n.facing += (rand() - 0.5) * 3;
			const double h = n.x + fdlibm::cos(n.facing) * t * 0.4, mm = n.y + fdlibm::sin(n.facing) * t * 0.4;
			if (in_zone(h, mm)) step(n, h - n.x, mm - n.y, 0.2, true);
			continue;
		}
		if (evacMask[r] && evac_at(n.x, n.y)) {
			n.state = CState::Saved;
			evacuated += n.n;
			supply += js::round(n.n / 60.0);
			continue;
		}
		if (zone[r]) {
			n.state = CState::Shelter;
			continue;
		}
		Field *c = nullptr;
		if (!s.empty()) {
			double h = 90 * 90;
			for (const auto &mm : s) {
				const double b = mm->tx + mm->w / 2.0 - n.x, f = mm->ty + mm->h / 2.0 - n.y, y = b * b + f * f;
				if (y < h && y > 12) {
					Field *g = radioF.at(mm->id).F.get();
					if (g->at(o, d) < 1e8) { h = y; c = g; }
				}
			}
		}
		if (n.state == CState::Idle) {
			n.aware -= t * (c ? 8 : 1);
			if (n.aware <= 0) n.state = CState::Flee;
			continue;
		}
		Field *l = district_at(o, d).civ.get();
		if (c && l->at(o, d) > 10) l = c;
		const auto u = l->at(o, d) < 1e8 ? downhill(*l, n.x, n.y) : std::nullopt;
		if (u) {
			n.facing = fdlibm::atan2(u->y - n.y, u->x - n.x) + (rand() - 0.5) * 0.3;
			if (!step(n, fdlibm::cos(n.facing) * a, fdlibm::sin(n.facing) * a, 0.2, true))
				step(n, fdlibm::cos(n.facing) * a, fdlibm::sin(n.facing) * a, 0.02, true);
		} else {
			if (rand() < t * 0.3) n.facing += (rand() - 0.5) * 3;
			step(n, fdlibm::cos(n.facing) * t * 0.3, fdlibm::sin(n.facing) * t * 0.3, 0.2, true);
		}
	}
}

// ------------------------------------------------------------------ the Hive (`Yi`, `Xt`, `_i`, `ks`)

void Sim::open_fracture(double t, double i, int s) {  // ks
	spawn("fracture", t, i, EState::March);
	for (auto &a : civs)
		if (a->state == CState::Idle && a->stage == stage && std::fabs(a->x - t) < 26 && std::fabs(a->y - i) < 26 &&
				js::hypot(a->x - t, a->y - i) < 26)
			a->aware = rand() * 1.5;
	for (int a = 0; a < s; a++) {
		const double x = t + (rand() - 0.5) * 3, y = i + (rand() - 0.5) * 3;
		const double n = js::round(50 * (0.6 + rand() * 0.8));
		spawn("grunt", x, y, EState::March, n);
	}
	bursts.push_back({t, i, 6, 1, "#b36cff"});
}

void Sim::split(Enemy &t) {  // _i
	for (int i = 0; i < 40; i++) {
		const double s = rand() * js::PI_ * 2, a = 18 + rand() * 22;
		const int n = int(std::floor(t.x + fdlibm::cos(s) * a)), o = int(std::floor(t.y + fdlibm::sin(s) * a));
		if (!open_at(n, o) || map.stage_of[size_t(o) * map.w + n] > stage || blocked[size_t(o) * map.w + n] >= 0 ||
				zone[size_t(o) * map.w + n] || hive_dist(n, o) >= 1e8)
			continue;
		open_fracture(n + 0.5, o + 0.5, 6);
		splits++;
		int open = 0;
		for (auto &d : enemies) if (d->fracture) open++;
		say("A fracture has split. " + std::to_string(open) + " are open now.", "bad");
		flowDirty = true;
		return;
	}
}

void Sim::update_hive(double t) {
	bool anyf = false;
	for (auto &h : enemies) if (h->fracture) { anyf = true; break; }
	if (waveEnd != 0 && this->t >= waveEnd && anyf) {
		for (auto &h : enemies)
			if (h->fracture) {
				h->hp = 0;
				bursts.push_back({h->x, h->y, 5, 0.8, "#7fc4ff"});
			}
		waveEnd = 0;
		flowDirty = true;
		say("You held. The fractures burn out, and the Hive left behind is coming apart.", "good");
	}
	int i = 0;
	for (auto &h : enemies) if (h->fracture) i++;
	const bool s = i == 0;
	const int a = map.w;
	const int n = int(std::ceil(sites.size() * 1.5));
	if (!s) {
		evoT += t;
		if (evoT >= 120) { evoT = 0; evolve(); }
		if (genome.size() >= 2) {
			apexT += t;
			if (apexT >= 80) { apexT = 0; apex(); }
		}
	}
	for (size_t k = 0; k < enemies.size(); k++) {
		// Enemies are only destroyed at the end of the tick, so a plain reference
		// stays valid even if spawns grow the vector during this loop.
		Enemy &h = *enemies[k];
		if (h.hp <= 0) continue;
		h.cd -= t;
		h.flash = std::max(0.0, h.flash - t);
		if (h.fracture) {
			h.spawnCd -= t;
			if (h.spawnCd <= 0) {
				h.spawnCd = this->m.emit * std::max(0.55, 1 - battleT / 2500) * (h.hp < h.maxHp * 0.5 ? 0.6 : 1);
				double v = 0;
				for (auto &g : this->m.mix) v += g.second;
				const int M = int(this->m.burst) + stage / 2;
				for (int $ = 0; $ < M; $++) {
					double Tt = rand() * v;
					std::string W = "grunt";
					for (auto &[L, F] : this->m.mix) {
						Tt -= F;
						if (Tt <= 0) { W = L; break; }
					}
					const double x = h.x + (rand() - 0.5) * 2.5, y = h.y + (rand() - 0.5) * 2.5;
					const double cnt = js::round(W == "bulwark" || W == "carrier" ? 50 * 0.2 : 50 * (0.6 + rand() * 0.8));
					spawn(W, x, y, EState::March, cnt);
				}
			}
			h.splitT = OR(h.splitT, 240) - t;
			if (h.splitT <= 0) {
				h.splitT = 240;
				if (i < n) split(h);
			}
			continue;
		}
		if (s) {
			hurt(h, h.maxHp * 0.06 * t * std::max(1.0, h.n / 5), h.n);
			if (h.hp <= 0) continue;
		}
		std::optional<HiveDef> premut;
		if (h.mut.empty() && this->t - h.born >= 45) {
			h.mutT -= t;
			if (h.mutT <= 0) {
				h.mutT = 6;
				if (rand() < 0.08) {
					premut = h.def;
					mutate(h);
				}
			}
		}
		// The rest of this tick uses the definition from before any mutation,
		// as the original does (it holds the old object).
		const HiveDef &m = premut ? *premut : h.def;
		if (T(m.regen) && h.hp < h.maxHp) h.hp = std::min(h.maxHp, h.hp + h.maxHp * m.regen * t);
		if (h.burnUntil == h.burnUntil && h.burnUntil > this->t) {
			hurt(h, OR(h.burnDps, 0) * t, std::min(h.n, 25.0));
			if (h.hp <= 0) continue;
			if (h.wild && rand() < t)
				eg.each(h.x, h.y, 2.5, [&](Enemy &g) {
					if (&g != &h && !g.fracture && !(g.tr && T(g.tr->fireproof)) && !(g.burnUntil == g.burnUntil && g.burnUntil > this->t)) {
						g.burnUntil = this->t + 3;
						g.burnDps = OR(h.burnDps, 0) * 0.7;
						g.wild = true;
					}
					return false;
				});
		}
		if (h.frozenUntil == h.frozenUntil && h.frozenUntil > this->t) continue;
		double b = m.speed * (this->t < h.slowUntil ? 0.5 : 1);
		if (T(h.chill)) {
			b *= 1 - std::min(0.6, h.chill * 0.12);
			h.chill = std::max(0.0, h.chill - t * 0.8);
		}
		const size_t f = size_t(std::floor(h.y)) * a + size_t(std::floor(h.x));
		hiveTrail[f] += t * 0.3 * (1 + std::sqrt(h.n) * 0.3);
		if (slow[f]) b *= slow[f] == 2 ? 0.25 : 0.5;
		if (has_bastion && this->t < bastion.until && js::hypot(h.x - bastion.x, h.y - bastion.y) < 5 - 0.2) {
			step_to(h, h.x * 2 - bastion.x, h.y * 2 - bastion.y, 3 * t, m.radius, false);
			continue;
		}
		if (T(m.spawns)) {
			h.spawnCd -= t;
			if (h.spawnCd <= 0) {
				h.spawnCd = h.mut == "brood" ? 6 : 5;
				spawn("brood", h.x, h.y, EState::March, std::max(2.0, js::round(h.n * 0.4)));
			}
		}
		h.think -= t;
		if (h.think <= 0) {
			h.think = 0.35 + rand() * 0.25;
			double g = 144;
			Unit *v = nullptr;
			Civ *M = nullptr;
			const double $ = h.type == "runner" || h.type == "brood" ? 0.5 : 0.8;
			cg.each(h.x, h.y, 12, [&](Civ &Tc) {
				if (Tc.state == CState::Shelter || Tc.state == CState::Saved || Tc.state == CState::Dead) return false;
				const double W = (sq(Tc.x - h.x) + sq(Tc.y - h.y)) * $;
				if (W < g) { g = W; M = &Tc; }
				return false;
			});
			ug.each(h.x, h.y, 12, [&](Unit &Tu) {
				const double W = sq(Tu.x - h.x) + sq(Tu.y - h.y);
				if (W < g) { g = W; v = &Tu; }
				return false;
			});
			h.tu = v ? v->shared_from_this() : nullptr;
			h.tc = v ? nullptr : (M ? M->shared_from_this() : nullptr);
			if (h.tu || h.tc) h.state = EState::Chase;
			else if (h.state == EState::Chase) h.state = EState::March;
		}
		if (h.tu && h.tu->hp <= 0) h.tu.reset();
		if (h.tc && h.tc->state != CState::Flee && h.tc->state != CState::Idle) h.tc.reset();
		if (h.tu || h.tc) {
			const double yx = h.tu ? h.tu->x : h.tc->x, yy = h.tu ? h.tu->y : h.tc->y;
			const double g = h.tu ? X(h.tu->type).radius : 0.2;
			const double v = js::hypot(yx - h.x, yy - h.y);
			const double M = OR(m.range, 0.4) + body_r(h) + g;
			h.facing = fdlibm::atan2(yy - h.y, yx - h.x);
			if (h.tu && h.tr && T(h.tr->leap) && v > M && v < h.tr->leap && OR(h.leapAt, 0) <= this->t) {
				const double $ = yx - fdlibm::cos(h.facing) * M * 0.8, Ty = yy - fdlibm::sin(h.facing) * M * 0.8;
				if (passable($, Ty, false)) {
					h.x = $;
					h.y = Ty;
					h.leapAt = this->t + 5;
					burst({$, Ty, 1.2, 0.3, "#ff4fa0"});
				} else {
					h.leapAt = this->t + 2;
				}
			}
			if (js::hypot(yx - h.x, yy - h.y) <= M) {
				if (h.cd <= 0) {
					h.cd = m.rate;
					const double $ = hits(h);
					if (T(m.ranged)) {
						shells.push_back({h.x, h.y, yx, yy, 0, 0.6, m.dmg * (1 + std::sqrt(h.n) * 0.6), 0.8 + std::sqrt(h.n) * 0.1, true, nullptr, nullptr});
					} else if (h.tu) {
						const std::shared_ptr<Unit> tu = h.tu;
						hurt_unit(*tu, m.dmg * $);
						const UnitDef &ud = X(tu->type);
						const double Tn = ud.kit ? ud.kit->thorns : UNDEF;
						if (T(Tn)) hurt(h, m.dmg * Tn, std::ceil($));
					} else {
						const std::shared_ptr<Civ> tc = h.tc;
						hurt_civ(*tc, m.dmg * bites(h), &h);
					}
				}
				continue;
			}
			if (!step_to(h, yx, yy, b * t, m.radius * 0.8, false)) hive_march(h, b * t);
			continue;
		}
		if (h.state == EState::Investigate && h.has_inv) {
			if (js::hypot(h.inv.x - h.x, h.inv.y - h.y) < 1.5) {
				h.state = EState::March;
				h.has_inv = false;
			} else if (!step_to(h, h.inv.x, h.inv.y, b * t, m.radius * 0.8, false)) {
				hive_march(h, b * t);
			}
			continue;
		}
		hive_march(h, b * t);
	}
	// Merge small swarms and push overlapping ones apart.
	const auto &o = eg;
	for (size_t h = 0; h < o.head.size(); h++) {
		int mm = 0;
		for (int b = o.head[h]; b >= 0 && mm < 24; b = o.next[b], mm++) {
			Enemy &f = *o.items[b];
			if (f.fracture) continue;
			int y = 0;
			for (int g = o.next[b]; g >= 0 && y < 4; g = o.next[g], y++) {
				Enemy &v = *o.items[g];
				if (v.fracture) continue;
				const double M = v.x - f.x, $ = v.y - f.y, Td = js::hypot(M, $), W = body_r(f) + body_r(v);
				const bool same_tr = (!f.tr && !v.tr) || (f.tr && v.tr && f.tr->key == v.tr->key);
				if (Td < W && f.type == v.type && f.mut == v.mut && same_tr && !(f.tr && f.tr->apex) && f.hp > 0 && v.hp > 0 &&
						(f.n < 12 || v.n < 12) && f.n + v.n <= 120) {
					f.n += v.n;
					v.n = 0;
					v.hp = 0;
					continue;
				}
				if (Td > 0.001 && Td < W) {
					const double L = (W - Td) / 2;
					step(f, (-M / Td) * L, (-$ / Td) * L, 0.15, false);
					step(v, (M / Td) * L, ($ / Td) * L, 0.15, false);
				}
			}
		}
	}
}

void Sim::hive_march(Enemy &t, double i) {  // Xt
	const HiveDef &s = t.def;
	const int a = map.w, n = int(std::floor(t.x)), o = int(std::floor(t.y));
	const size_t d = size_t(o) * a + n;
	const Field &r = *district_at(n, o).hive;
	const double c = r.at(n, o);
	if (c < 2) {
		std::shared_ptr<Structure> g = evac_at(t.x, t.y);
		if (!g) g = evac_at(t.x, t.y + 0.7);
		if (!g) g = evac_at(t.x + 0.7, t.y);
		if (!g) g = evac_at(t.x - 0.7, t.y);
		if (!g) g = evac_at(t.x, t.y - 0.7);
		if (g) {
			if (t.cd <= 0) {
				t.cd = s.rate;
				const double v = std::min(s.dmg * hits(t) * OR(s.structDmg, 1), 250 * dt - OR(g->taken, 0));
				if (v > 0) {
					g->hp -= v;
					g->taken = OR(g->taken, 0) + v;
				}
			}
			return;
		}
	}
	if (c <= 0.01 && zone[d]) {
		Civ *g = nullptr;
		cg.each(t.x, t.y, 6, [&](Civ &v) {
			if (v.state == CState::Shelter) { g = &v; return true; }
			return false;
		});
		if (g) {
			if (dist(*g, t) < body_r(t) + 0.6) {
				if (t.cd <= 0) {
					t.cd = s.rate;
					hurt_civ(*g, s.dmg * bites(t), &t);
				}
			} else {
				step_to(t, g->x, g->y, i, s.radius * 0.7, false);
			}
			return;
		}
	}
	const auto l = downhill(r, t.x, t.y);
	if (!l) {
		const double dx = (rand() - 0.5) * i, dy = (rand() - 0.5) * i;
		step(t, dx, dy, s.radius, false);
		return;
	}
	const size_t u = size_t(std::floor(l->y)) * a + size_t(std::floor(l->x));
	std::shared_ptr<Structure> h;
	if (blocked[u] >= 0) {
		auto it = structById.find(blocked[u]);
		if (it != structById.end()) h = it->second;
	}
	if (h && js::hypot(l->x - t.x, l->y - t.y) < 1.2 + body_r(t)) {
		t.facing = fdlibm::atan2(l->y - t.y, l->x - t.x);
		if (t.cd <= 0) {
			t.cd = s.rate;
			h->hp -= s.dmg * hits(t) * OR(s.structDmg, 1);
		}
		return;
	}
	const double mm = l->x - n - 0.5, b = l->y - o - 0.5;
	double f = js::hypot(mm, b);
	if (f == 0 || f != f) f = 1;
	const double y = (js::mod(t.id * 0.618034, 1) - 0.5) * 1.6;
	t.facing = fdlibm::atan2(l->y + (mm / f) * y - t.y, l->x - (b / f) * y - t.x) + (rand() - 0.5) * 0.3;
	if (!step(t, fdlibm::cos(t.facing) * i, fdlibm::sin(t.facing) * i, s.radius * 0.7, false))
		step(t, fdlibm::cos(t.facing) * i, fdlibm::sin(t.facing) * i, 0.05, false);
	if (js::hypot(t.x - t.lx, t.y - t.ly) < i * 0.2) t.stuckT += i / std::max(0.01, s.speed);
	else t.stuckT = 0;
	t.lx = t.x;
	t.ly = t.y;
	if (t.stuckT > 3 && blocked[u] < 0) {
		t.x = l->x;
		t.y = l->y;
		t.stuckT = 0;
	}
}

// ------------------------------------------------------------------ structures (`Xi`, `Vi`)

void Sim::update_structs(double t) {
	std::vector<std::shared_ptr<Structure>> i;
	for (auto &s : structs) if (s->type == "workshop" && s->built >= 1) i.push_back(s);
	for (size_t k = 0; k < structs.size(); k++) {
		const std::shared_ptr<Structure> sp = structs[k];
		Structure &s = *sp;
		const Pt2 a = center(s);
		if (s.type == "gate") continue;
		if (s.type == "evac" && s.built >= 1) {
			if (s.hp <= 0 || !in_window(a.x, a.y)) continue;
			s.cd -= t;
			if (s.cd <= 0) {
				const auto r = nearest(a.x, a.y, 12);
				s.cd = 0.2;
				if (r && !r->fracture) {
					hurt(*r, 22 * dmgMul, 3);
					const double x = a.x + (rand() - 0.5) * s.w;
					shot({x, a.y - 1, r->x, r->y, 0.07, "#ffd27a", 2});
				}
			}
			continue;
		}
		const bool n = in_window(a.x, a.y);
		const StructDef &o = S(s.type);
		double d = 1;
		if ((s.built < 1 || s.hp < s.maxHp) && n)
			ug.each(a.x, a.y, 3 + s.w / 2.0, [&](Unit &r) {
				if (dist(r, a) < 3 + s.w / 2.0) d += OR(X(r.type).builder, 0.5);
				return false;
			});
		if (!i.empty()) {
			for (auto &r : i)
				if (r.get() != &s && dist(center(*r), a) < 6) { d *= 2; break; }
		}
		if (s.built < 1) {
			s.built = std::min(1.0, s.built + (d * t) / o.buildTime);
			s.hp = std::min(s.maxHp, s.hp + (s.maxHp * 0.75 * d * t) / o.buildTime);
			continue;
		}
		if (s.hp < s.maxHp && d > 1) s.hp = std::min(s.maxHp, s.hp + (d - 1) * 8 * t);
		if (!s.queue.empty()) {
			const std::string r = s.queue[0];
			s.prog += t;
			if (s.prog >= OR(X(r).train, 10)) {
				s.prog = 0;
				s.queue.erase(s.queue.begin());
				const int squad = int(OR(X(r).squad, 1));
				for (int c = 0; c < squad; c++) {
					double l = a.x, u = s.ty + s.h + 0.6;
					for (int h = 0; h < 30 && !passable(l, u, true); h++) {
						l = a.x + ((h + c) % 7) - 3;
						u = s.ty + s.h + 0.6 + std::floor(h / 7.0);
					}
					const double x = l + (rand() - 0.5) * 0.6, y = u + (rand() - 0.5) * 0.4;
					add_unit(r, x, y);
				}
				std::string nm = o.name;
				std::transform(nm.begin(), nm.end(), nm.begin(), ::tolower);
				say(X(r).name + " ready at the " + nm + ".", "good");
			}
		}
		if (!n) continue;
		if (s.type == "medtent")
			ug.each(a.x, a.y, 5, [&](Unit &r) {
				if (r.hp < r.maxHp && dist(r, a) < 5) r.hp = std::min(r.maxHp, r.hp + 8 * t);
				return false;
			});
		s.cd -= t;
		if (s.type == "mine") {
			bool r = false;
			eg.each(a.x, a.y, 1, [&](Enemy &c) { r = !c.fracture && dist(c, a) < 0.8; return r; });
			if (r) {
				blast(a.x, a.y, o.range, o.dmg * dmgMul);
				s.hp = 0;
				alert(a.x, a.y, 10);
			}
			continue;
		}
		if (s.roof >= 0 && (s.type == "roof" || s.type == "roofmortar")) {
			if (s.cd > 0) continue;
			const Building &r = map.buildings[s.roof];
			const Roof c = roof_stats(r, s.type);
			const double l = a.x, u = a.y - c.lift;
			if (s.type == "roofmortar") {
				const auto m = densest(a.x, a.y, c.range, c.minRange);
				if (!m) {
					s.cd = 0.5;
					continue;
				}
				for (int b = 0; b < c.guns; b++) {
					const double f = (rand() - 0.5) * 2, y = (rand() - 0.5) * 2;
					shells.push_back({l, u, m->x + f, m->y + y, -b * 0.25, 1 + dist(a, *m) / 18, c.dmg * dmgMul, c.splash, false, nullptr, nullptr});
				}
				s.cd = c.rate * (0.9 + rand() * 0.2);
				alert(a.x, a.y, 14);
				continue;
			}
			struct Cand { Enemy *e; double d; };
			std::vector<Cand> h;
			eg.each(a.x, a.y, c.range, [&](Enemy &m) {
				if (m.hp <= 0) return false;
				const double b = js::hypot(m.x - a.x, m.y - a.y);
				if (b <= c.range) h.push_back({&m, b + (m.fracture ? 3 : 0)});
				return false;
			});
			if (h.empty()) {
				s.cd = 0.25;
				continue;
			}
			std::stable_sort(h.begin(), h.end(), [](const Cand &m, const Cand &b) { return m.d - b.d < 0; });
			for (int mm = 0; mm < c.guns; mm++) {
				Enemy &b = *h[mm % h.size()].e;
				hurt(b, c.dmg * dmgMul, 2);
				shot({l + ((mm % 3) - 1) * std::min(1.0, r.w / 3.0), u, b.x, b.y, 0.07, "#7fe8ff", 1.5});
			}
			s.cd = c.rate * (0.9 + rand() * 0.2);
			if (rand() < 0.2) alert(a.x, a.y, 8);
			continue;
		}
		if (o.fire.empty() || s.cd > 0) continue;
		fire(s, o, a);
	}
}

void Sim::fire(Structure &t, const StructDef &i, Pt2 s) {  // Vi
	const double a = OR(i.dmg, 0) * dmgMul, n = OR(i.range, 0);
	const Pt2 o{s.x, s.y - (t.type == "spire" || t.type == "storm" ? 1.5 : 0)};
	const std::string &f = i.fire;
	if (f == "bullet") {
		std::shared_ptr<Enemy> l;
		if (i.prefer == "heavy") {
			double u = -1;
			Enemy *best = nullptr;
			eg.each(s.x, s.y, n, [&](Enemy &h) {
				if (h.hp <= 0 || dist(h, s) > n) return false;
				const double mm = h.maxHp + (h.mut.empty() ? 0 : 50);
				if (mm > u) { u = mm; best = &h; }
				return false;
			});
			if (best) l = best->shared_from_this();
		} else {
			l = nearest(s.x, s.y, n, OR(i.minRange, 0));
		}
		if (!l) {
			t.cd = 0.25;
			return;
		}
		t.cd = i.rate;
		if (T(i.splash)) blast(l->x, l->y, i.splash, a);
		else hurt(*l, a, OR(i.pierce, 1));
		const std::string col = !i.look_c.empty() ? i.look_c : (t.type == "tower" ? "#bfffe0" : "#7fe8ff");
		shot({o.x, o.y, l->x, l->y, 0.08, col, (t.type == "spire" || t.type == "sniper" || t.type == "cannon") ? 2.5 : 1.5});
		if (rand() < 0.2) alert(s.x, s.y, 7);
		return;
	}
	if (f == "shell") {
		const auto l = densest(s.x, s.y, n, OR(i.minRange, 0));
		if (!l) {
			t.cd = 0.5;
			return;
		}
		t.cd = i.rate * (0.9 + rand() * 0.2);
		const int u = int(OR(i.salvo, 1));
		for (int h = 0; h < u; h++) {
			const double mm = u > 1 ? 3 : 0.8;
			const double tx = l->x + (rand() - 0.5) * mm, ty = l->y + (rand() - 0.5) * mm;
			shells.push_back({s.x, s.y, tx, ty, -h * 0.15, 1 + dist(s, *l) / (t.type == "howitzer" ? 30 : 18), a, i.splash, false, nullptr, nullptr});
		}
		alert(s.x, s.y, 14);
		return;
	}
	if (f == "flame") {
		bool l = false;
		eg.each(s.x, s.y, n + 1.5, [&](Enemy &u) {
			if (!(u.fracture || dist(u, s) > n + body_r(u))) {
				l = true;
				hurt(u, a, u.n);
			}
			return false;
		});
		t.cd = l ? i.rate : 0.3;
		if (l) {
			burst({s.x, s.y, n, 0.25, "#ff7a2a"});
			if (rand() < 0.02) burn_area(s.x, s.y, n, 0, 0.3);
		}
		return;
	}
	if (f == "lance") {
		const auto l = nearest(s.x, s.y, n);
		if (!l) {
			t.cd = 0.3;
			return;
		}
		t.cd = i.rate;
		const double u = fdlibm::atan2(l->y - s.y, l->x - s.x), h = s.x + fdlibm::cos(u) * n, mm = s.y + fdlibm::sin(u) * n;
		eg.each((s.x + h) / 2, (s.y + mm) / 2, n / 2 + 2, [&](Enemy &b) {
			const double fr = std::max(0.0, std::min(1.0, ((b.x - s.x) * (h - s.x) + (b.y - s.y) * (mm - s.y)) / (n * n)));
			if (js::hypot(s.x + (h - s.x) * fr - b.x, s.y + (mm - s.y) * fr - b.y) < 0.8 + (b.fracture ? 0 : body_r(b)))
				hurt(b, a, b.fracture ? 1 : std::ceil(b.n * 0.5));
			return false;
		});
		shot({o.x, o.y, h, mm, 0.18, "#9fd8ff", 4});
		return;
	}
	if (f == "chain") {
		std::shared_ptr<Enemy> lp = nearest(s.x, s.y, n);
		if (!lp) {
			t.cd = 0.3;
			return;
		}
		t.cd = i.rate;
		std::vector<Enemy *> u;
		double h = o.x, mm = o.y;
		Enemy *l = lp.get();
		const double sp = OR(i.splash, 2);
		for (int b = 0; b < OR(i.chain, 5) && l; b++) {
			hurt(*l, a, t.type == "tesla" ? 6 : 3);
			u.push_back(l);
			shot({h, mm, l->x, l->y, 0.12, !i.look_c.empty() ? i.look_c : "#bfe2ff", 3});
			h = l->x;
			mm = l->y;
			Enemy *fn = nullptr;
			double y = sp * sp;
			eg.each(h, mm, sp, [&](Enemy &g) {
				if (std::find(u.begin(), u.end(), &g) != u.end() || g.hp <= 0) return false;
				const double v = sq(g.x - h) + sq(g.y - mm);
				if (v < y) { y = v; fn = &g; }
				return false;
			});
			l = fn;
		}
		return;
	}
	if (f == "storm") {
		std::vector<Enemy *> l;
		eg.each(s.x, s.y, n, [&](Enemy &u) {
			if (!u.fracture && l.size() < 200 && dist(u, s) <= n) l.push_back(&u);
			return false;
		});
		if (l.empty()) {
			t.cd = 0.5;
			return;
		}
		t.cd = i.rate;
		for (int u = 0; u < OR(i.salvo, 4); u++) {
			Enemy &h = *l[size_t(std::floor(rand() * l.size()))];
			blast(h.x, h.y, OR(i.splash, 1.8), a);
			shot({h.x + 0.4, h.y - 8, h.x, h.y, 0.15, "#e8f4ff", 3});
		}
		return;
	}
	if (f == "pulse") {
		t.cd = i.rate;
		const bool l = t.type == "repulsor";
		bool u = false;
		eg.each(s.x, s.y, n + 1, [&](Enemy &h) {
			if (h.fracture || dist(h, s) > n) return false;
			u = true;
			hurt(h, a, h.n);
			if (l) {
				const double mm = fdlibm::atan2(h.y - s.y, h.x - s.x);
				for (int b = 0; b < 8; b++) step(h, fdlibm::cos(mm) * 0.5, fdlibm::sin(mm) * 0.5, h.def.radius * 0.7, false);
			}
			return false;
		});
		if (u) burst({s.x, s.y, n, 0.4, !i.look_c.empty() ? i.look_c : "#9fe0ff"});
		return;
	}
	if (f == "repair") {
		t.cd = i.rate;
		for (auto &l : structs)
			if (l.get() != &t && l->type != "gate" && l->hp > 0 && l->hp < l->maxHp && std::fabs(l->tx - s.x) < n + 3 &&
					std::fabs(l->ty - s.y) < n + 3 && dist(center(*l), s) < n)
				l->hp = std::min(l->maxHp, l->hp + a * i.rate);
		return;
	}
	if (f == "trap") {
		t.cd = i.rate;
		eg.each(s.x, s.y, std::max(t.w, t.h), [&](Enemy &l) {
			if (!l.fracture && l.x >= t.tx && l.x < t.tx + t.w && l.y >= t.ty && l.y < t.ty + t.h) hurt(l, a, l.n);
			return false;
		});
		return;
	}
}

} // namespace sentinel

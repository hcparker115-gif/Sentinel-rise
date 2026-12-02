// Damage: Hive bodies, soldiers, civilians, buildings and fire; gear kit effects.
#include "sim_impl.h"

namespace sentinel {

void Sim::hurt(Enemy &t, double i, double s, bool a) {  // ne
	if (t.hp <= 0) return;
	t.flash = 0.1;
	if (t.fracture) {
		t.hp -= i;
		if (t.hp <= 0) {
			kills++;
			stageKills++;
			supply += 150;
			say("Fracture sealed.", "good");
			bursts.push_back({t.x, t.y, 5, 0.8, "#7fc4ff"});
			flowDirty = true;
			bool any = false;
			for (const auto &d : enemies) if (d->fracture && d->hp > 0) { any = true; break; }
			if (!any) say("Every fracture in this district is sealed. The Hive left behind is coming apart.", "good");
		}
		return;
	}
	const std::shared_ptr<Traits> n = t.tr;
	if (n) {
		if (T(n->dodge) && s <= 1 && rand() < n->dodge) return;
		if (T(n->carapace) && !a) i = std::max(i * 0.15, i - n->carapace);
		if (T(n->resist)) i *= 1 - n->resist;
		if (T(n->adaptCap)) {
			const double d = OR(t.adapt, 0);
			i *= 1 - d;
			t.adapt = std::min(n->adaptCap, d + std::min(0.004, (i / t.maxHp) * 0.02));
		}
	}
	if (t.acidUntil == t.acidUntil && t.acidUntil > this->t) i *= 1 + OR(t.acidAmp, 0);
	int o = 0;
	if (s <= 1) {
		t.hp -= i;
		if (t.hp <= 0) {
			o = 1;
			t.n--;
			t.hp = t.n > 0 ? t.maxHp : 0;
		}
	} else {
		t.hp -= i * std::min(s, t.n);
		while (t.hp <= 0 && t.n > 0) {
			t.n--;
			o++;
			if (t.n > 0) t.hp += t.maxHp;
		}
		if (t.n <= 0) t.hp = 0;
	}
	if (!o) return;
	kills += o;
	stageKills += o;
	hiveN -= o;
	auto w = C->hive_loot.find(t.type);
	loot += (o * (w == C->hive_loot.end() ? 0.5 : w->second)) / 10;
	if (loot >= 1) {
		const double d = std::floor(loot);
		supply += d;
		loot -= d;
	}
	if (T(t.def.volatile_) && (t.n == 0 || rand() < o / 10.0))
		volatile_burst(t.x, t.y, (n && T(n->deathR)) ? n->deathR : 2.5, t.def.volatile_, n && T(n->ignite) ? 1 : 0.2);
	if (n) {
		if (T(n->spore)) {
			t.sporeAcc = OR(t.sporeAcc, 0) + o * n->spore;
			if (t.sporeAcc >= 3) {
				const double d = std::floor(t.sporeAcc);
				t.sporeAcc -= d;
				spawn("brood", t.x, t.y, EState::March, d);
			}
		}
		if (n->apex && t.n <= 0) {
			apexKills++;
			supply += 400;
			say("Apex destroyed! +400 supply.", "good");
			burst({t.x, t.y, 5, 1, "#ffffff"});
		}
	}
}

void Sim::volatile_burst(double t, double i, double s, double a, double n) {  // zi
	ug.each(t, i, s, [&](Unit &r) { if (js::hypot(r.x - t, r.y - i) < s) hurt_unit(r, a); return false; });
	cg.each(t, i, s, [&](Civ &r) { if (js::hypot(r.x - t, r.y - i) < s) hurt_civ(r, a); return false; });
	const int o = map.w;
	std::vector<std::shared_ptr<Structure>> d;
	for (int r = int(std::floor(i - s)); r <= i + s; r++)
		for (int c = int(std::floor(t - s)); c <= t + s; c++) {
			if (c < 0 || r < 0 || c >= o || r >= map.h) continue;
			const int l = blocked[size_t(r) * o + c];
			if (l < 0) continue;
			auto u = structById.find(l);
			if (u != structById.end() && std::find(d.begin(), d.end(), u->second) == d.end()) d.push_back(u->second);
		}
	for (const auto &r : d) r->hp -= a;
	burn_area(t, i, s, a * 3, n);
	burst({t, i, s, 0.4, n > 0.5 ? "#ff7a2a" : "#ff4fa0"});
}

void Sim::hurt_unit(Unit &t, double i) {  // vt
	if (t.hp <= 0) return;
	if (has_bastion && this->t < bastion.until && js::hypot(t.x - bastion.x, t.y - bastion.y) < 5) i *= 0.25;
	const UnitDef &ud = X(t.type);
	const std::shared_ptr<Kit> s = ud.kit;
	if (s && T(s->armor)) i *= 1 - s->armor;
	t.hp -= i;
	t.flash = 0.12;
	if (t.hp > 0) return;
	t.hp = 0;
	t.field.reset();
	t.has_dest = false;
	if (s && T(s->martyr)) kit_blast(nullptr, *s, t.x, t.y, 3.5, ud.dmg * s->martyr * dmgMul);
	if (ud.hero) {
		t.respawnAt = this->t + 40;
		say(ud.name + " is down. Back at " + rally().name + " in 40 s.", "bad");
	}
}

void Sim::hurt_civ(Civ &t, double i, Enemy *s) {  // wt
	if (t.state == CState::Dead || t.state == CState::Saved) return;
	t.hp -= i;
	int a = 0;
	while (t.hp <= 0 && t.n > 0) {
		t.n--;
		a++;
		if (t.n > 0) t.hp += 30;
	}
	if (!a) return;
	fractured += a;
	waveFractured += a;
	int n = 0;
	for (int o = 0; o < a; o++) if (rand() < 0.65) n++;
	if (n) {
		if (s && !s->fracture && s->hp > 0 && s->n + n <= 120 && hiveN + n <= 2e5) {
			s->n += n;
			hiveN += n;
		} else {
			const char *type = rand() < 0.15 ? "runner" : "grunt";
			spawn(type, t.x, t.y, EState::March, n);
		}
	}
	if (t.n <= 0) {
		t.state = CState::Dead;
		t.hp = 0;
	}
	burst({t.x, t.y, 0.9, 0.5, "#b36cff"});
	if (std::floor(fractured / 5e3) != std::floor((fractured - a) / 5e3))
		say("Civilians are being fractured: " + js::locale(double(fractured)) + " so far.", "bad");
}

void Sim::blast(double t, double i, double s, double a) {  // je
	eg.each(t, i, s + 2, [&](Enemy &n) {
		const double o = n.fracture ? 0 : body_r(n);
		if (sq(n.x - t) + sq(n.y - i) < sq(s + o))
			hurt(n, a, n.fracture ? 1 : std::max(1.0, std::ceil(n.n * std::min(1.0, sq(s / std::max(0.3, o))))));
		return false;
	});
	burst({t, i, s, 0.35, "#ffcf6b"});
}

void Sim::afflict(Enemy &t, const Kit &i, double s, double a) {  // oa
	if (t.fracture || t.hp <= 0) return;
	const Traits *n = t.tr.get();
	if (i.burn * s > 0 && !(n && T(n->fireproof))) {
		t.burnUntil = this->t + 4;
		t.burnDps = std::max(OR(t.burnDps, 0), i.burn * s * dmgMul);
		if (T(i.wildfire)) t.wild = true;
	}
	if (i.cryo * a > 0 && !(n && T(n->frostproof))) {
		t.chill = OR(t.chill, 0) + i.cryo * a;
		if (t.chill >= i.freezeAt) {
			t.chill = 0;
			t.frozenUntil = this->t + 1.6;
			burst({t.x, t.y, body_r(t) + 0.4, 0.4, "#bfefff"});
		}
	}
	if (i.acid > 0 && !(n && T(n->acidproof))) {
		t.acidUntil = this->t + 5;
		t.acidAmp = std::max(OR(t.acidAmp, 0), i.acid);
	}
}

void Sim::pull(double t, double i, double s, double a) {  // xa
	eg.each(t, i, s, [&](Enemy &n) {
		if (n.fracture || n.hp <= 0) return false;
		const double o = t - n.x, d = i - n.y, r = js::hypot(o, d);
		if (r < 0.3 || r > s) return false;
		const double c = std::min(r - 0.2, a * ((n.tr && n.tr->apex) ? 0.2 : 1));
		step(n, (o / r) * c, (d / r) * c, 0.1, false);
		return false;
	});
}

void Sim::kit_blast(Unit *t, const Kit &i, double s, double a, double n, double o) {  // bt
	const bool d = i.ap;
	eg.each(s, a, n + 2, [&](Enemy &r) {
		const double c = r.fracture ? 0 : body_r(r);
		if (sq(r.x - s) + sq(r.y - a) >= sq(n + c)) return false;
		double l = o;
		if (i.shatter > 1 && r.frozenUntil == r.frozenUntil && r.frozenUntil > this->t) l *= i.shatter;
		hurt(r, l, r.fracture ? 1 : std::max(1.0, std::ceil(r.n * std::min(1.0, sq(n / std::max(0.3, c))))), d);
		afflict(r, i);
		return false;
	});
	if (t && T(i.leech)) t->hp = std::min(t->maxHp, t->hp + o * i.leech);
	burst({s, a, n, 0.3, i.color});
}

void Sim::kit_hit(Unit *t, const Kit &i, Enemy &s, double a, int n) {  // ra
	if (s.hp <= 0) return;
	double o = a;
	if (rand() < i.crit) o *= i.critMul;
	if (T(i.blessed) && (!s.mut.empty() || s.tr)) o *= 1 + i.blessed;
	if (T(i.execute) && (s.fracture ? s.hp < s.maxHp * i.execute : s.n <= OR(s.n0, s.n) * i.execute)) o *= 3;
	const double d = s.n;
	if (T(i.pull)) pull(s.x, s.y, i.pull + 1, std::min(1.2, i.pull * 0.3));
	if (T(i.splash)) {
		kit_blast(t, i, s.x, s.y, i.splash, o);
	} else {
		if (i.shatter > 1 && s.frozenUntil == s.frozenUntil && s.frozenUntil > this->t) o *= i.shatter;
		hurt(s, o, std::max(1.0, T(i.pierce) ? i.pierce : 1), i.ap);
		afflict(s, i);
		if (T(i.leech)) t->hp = std::min(t->maxHp, t->hp + o * i.leech);
	}
	if (s.tr && T(s.tr->reflect)) hurt_unit(*t, std::min(t->maxHp * 0.12, o * s.tr->reflect));
	if (T(i.killBlast) && s.n < d) blast(s.x, s.y, i.killBlast, o * 0.5);
	if (T(i.chain) && n == 0) {
		Enemy *c = &s;
		std::vector<Enemy *> l = {&s};
		for (int u = 0; u < std::min(40.0, i.chain); u++) {
			Enemy *h = nullptr;
			double mm = i.chainR * i.chainR;
			eg.each(c->x, c->y, i.chainR, [&](Enemy &f) {
				if (std::find(l.begin(), l.end(), &f) != l.end() || f.hp <= 0 || (f.tr && T(f.tr->insulated))) return false;
				const double y = sq(f.x - c->x) + sq(f.y - c->y);
				if (y < mm) { mm = y; h = &f; }
				return false;
			});
			if (!h) break;
			Enemy &b = *h;
			l.push_back(&b);
			hurt(b, o * i.chainDmg, b.fracture ? 1 : std::min(b.n, 3.0));
			afflict(b, i, T(i.chainIgnite) ? 1 : 0, T(i.chainChill) ? 1 : 0);
			shot({c->x, c->y, b.x, b.y, 0.1, T(i.chainIgnite) ? "#ffb070" : "#bcd8ff", 1.5});
			c = &b;
		}
	}
	if (T(i.bounce) && n < i.bounce && n < 30) {
		Enemy *c = nullptr;
		double l = 25;
		eg.each(s.x, s.y, 5, [&](Enemy &u) {
			if (&u == &s || u.hp <= 0) return false;
			const double h = sq(u.x - s.x) + sq(u.y - s.y);
			if (h < l) { l = h; c = &u; }
			return false;
		});
		if (c) {
			shot({s.x, s.y, c->x, c->y, 0.07, i.color, 1});
			kit_hit(t, i, *c, a * 0.8, n + 1);
		}
	}
}

void Sim::kit_fire(Unit &t, const UnitDef &i, const Kit &s, Enemy &a) {  // Oi
	double n = i.dmg * dmgMul;
	for (const auto &d : banners)
		if (d.get() != &t && sq(d->x - t.x) + sq(d->y - t.y) < 25) n *= 1 + X(d->type).kit->aura;
	if (T(s.berserk)) n *= 1 + (1 - t.hp / t.maxHp);
	std::vector<Enemy *> o = {&a};
	if (T(s.split)) {
		const double d = i.range * i.range;
		eg.each(t.x, t.y, i.range, [&](Enemy &r) {
			if (!(o.size() > s.split || &r == &a || r.hp <= 0) && sq(r.x - t.x) + sq(r.y - t.y) < d) o.push_back(&r);
			return false;
		});
	}
	for (Enemy *d : o) {
		kit_hit(&t, s, *d, n);
		if (!i.melee) shot({t.x, t.y, d->x, d->y, 0.08, s.color, s.pierce > 6 ? 2.5 : 1.2});
	}
	if (i.melee) burst({a.x, a.y, 0.6, 0.12, s.color});
	if (T(s.doubleTap) && rand() < s.doubleTap) kit_hit(&t, s, a, n);
	t.shots = OR(t.shots, 0) + 1;
	if (T(s.nova) && js::mod(t.shots, std::max(1.0, js::round(s.novaEvery))) == 0) {
		if (T(s.pull)) pull(t.x, t.y, s.novaR + 3, 2);
		kit_blast(&t, s, t.x, t.y, s.novaR, n * s.nova);
	}
}

std::shared_ptr<Enemy> Sim::nearest(double t, double i, double s, double a) {  // ht
	Enemy *n = nullptr;
	double o = s * s;
	const double d = a * a;
	eg.each(t, i, s, [&](Enemy &r) {
		if (r.hp <= 0) return false;
		const double c = sq(r.x - t) + sq(r.y - i);
		if (c < d) return false;
		const double l = c + (r.fracture ? 9 : 0);
		if (l < o) { o = l; n = &r; }
		return false;
	});
	return n ? n->shared_from_this() : nullptr;
}

std::shared_ptr<Enemy> Sim::densest(double t, double i, double s, double a) {  // Ma
	Enemy *n = nullptr;
	double o = 0;
	int d = 0;
	const double r = a * a;
	eg.each(t, i, s, [&](Enemy &c) {
		if (c.hp <= 0 || d++ > 60) return false;
		const double l = sq(c.x - t) + sq(c.y - i);
		if (l < r || l > s * s) return false;
		double u = 0;
		eg.each(c.x, c.y, 2.5, [&](Enemy &h) {
			if (sq(h.x - c.x) + sq(h.y - c.y) < 6) u += h.n;
			return false;
		});
		if (c.fracture) u += 200;
		if (u > o) { o = u; n = &c; }
		return false;
	});
	return n ? n->shared_from_this() : nullptr;
}

void Sim::alert(double t, double i, double s) {  // Ee
	eg.each(t, i, s, [&](Enemy &a) {
		if (!(a.state == EState::Chase || a.fracture) && sq(a.x - t) + sq(a.y - i) < s * s) {
			a.state = EState::Investigate;
			a.has_inv = true;
			a.inv = {t, i};
		}
		return false;
	});
}

// ------------------------------------------------------------------ buildings and fire

void Sim::burn_area(double t, double i, double s, double a, double n) {  // Nt
	const int o = map.w;
	std::vector<int> d;
	for (int r = int(std::floor(i - s)); r <= i + s; r++)
		for (int c = int(std::floor(t - s)); c <= t + s; c++) {
			if (c < 0 || r < 0 || c >= o || r >= map.h || sq(c + 0.5 - t) + sq(r + 0.5 - i) > s * s) continue;
			const int l = map.bldg_at[size_t(r) * o + c];
			if (l >= 0 && !bDead[l] && std::find(d.begin(), d.end(), l) == d.end()) d.push_back(l);
		}
	for (int r : d) hit_building(r, a, n);
}

void Sim::hit_building(int t, double i, double s) {  // Li
	if (bDead[t]) return;
	bHp[t] -= i;
	for (const auto &a : structs) if (a->roof == t) a->hp -= i * 0.3;
	if (bHp[t] <= 0) {
		raze(t);
		return;
	}
	if (s > 0 && !fires.has(t) && rand() < s) ignite(t);
}

void Sim::ignite(int t) {  // $s
	if (bDead[t] || fires.has(t)) return;
	fires.set(t, 25 + rand() * 30);
	if (fires.size() == 1 || fires.size() % 20 == 0)
		say("Fire in the city: " + std::to_string(fires.size()) + " building" + (fires.size() > 1 ? "s" : "") + " burning.", "warn");
}

void Sim::raze(int t) {  // Ss
	if (bDead[t]) return;
	const Building &i = map.buildings[t];
	const int s = map.w;
	bDead[t] = 1;
	bHp[t] = 0;
	fires.del(t);
	for (int a = i.y; a < i.y + i.h; a++)
		for (int n = i.x; n < i.x + i.w; n++) {
			const size_t o = size_t(a) * s + n;
			map.tiles[o] = RUBBLE;
			if (map.stage_of[o] <= stage) openMask[o] = 1;
		}
	for (const auto &a : structs)
		if (a->roof == t) {
			a->hp = 0;
			say(S(a->type).name + " lost when the building came down.", "bad");
		}
	razed.push_back(t);
	flowDirty = true;
	burst({i.x + i.w / 2.0, i.y + i.h / 2.0, std::max(i.w, i.h) * 0.8, 0.8, "#ff9a4a"});
	if (razed.size() == 1 || razed.size() % 25 == 0)
		say(std::to_string(razed.size()) + " building" + (razed.size() > 1 ? "s" : "") +
			" destroyed. Rubble opens new ways through, for the Hive too.", "warn");
}

void Sim::update_fires(double t) {  // Bi
	if (!fires.size()) return;
	fireT += t;
	const bool i = fireT >= 0.5;
	if (i) fireT = 0;
	const int s = map.w;
	for (const auto &[a, n] : fires.snapshot()) {
		const Building &o = map.buildings[a];
		bHp[a] -= js::round(150 + double(o.w) * o.h * 50 * (1 + o.ht * 0.4)) * 0.03 * t;
		for (const auto &l : structs) if (l->roof == a) l->hp -= 15 * t;
		if (bHp[a] <= 0) {
			raze(a);
			continue;
		}
		if (n - t <= 0) {
			fires.del(a);
			continue;
		}
		fires.set(a, n - t);
		if (!i) continue;
		const double d = o.x + o.w / 2.0, r = o.y + o.h / 2.0, c = std::max(o.w, o.h) / 2.0 + 1.2;
		if (in_window(d, r)) {
			ug.each(d, r, c, [&](Unit &l) {
				if (std::fabs(l.x - d) < o.w / 2.0 + 1.2 && std::fabs(l.y - r) < o.h / 2.0 + 1.2) hurt_unit(l, 4);
				return false;
			});
			cg.each(d, r, c, [&](Civ &l) {
				if (std::fabs(l.x - d) < o.w / 2.0 + 1.2 && std::fabs(l.y - r) < o.h / 2.0 + 1.2) hurt_civ(l, 4);
				return false;
			});
			eg.each(d, r, c, [&](Enemy &l) {
				if (!l.fracture && std::fabs(l.x - d) < o.w / 2.0 + 1.2 && std::fabs(l.y - r) < o.h / 2.0 + 1.2)
					hurt(l, 6, std::ceil(l.n * 0.5));
				return false;
			});
		}
		if (rand() < 0.08) {
			const int l = o.x - 2 + int(std::floor(rand() * (o.w + 4)));
			const int u = o.y - 2 + int(std::floor(rand() * (o.h + 4)));
			if (l >= 0 && u >= 0 && l < s && u < map.h) {
				const int h = map.bldg_at[size_t(u) * s + l];
				if (h >= 0 && h != a) ignite(h);
			}
		}
	}
}

} // namespace sentinel

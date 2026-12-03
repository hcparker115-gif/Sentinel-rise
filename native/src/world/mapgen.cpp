// Port of the original's world generation (`Te`, the ten layout functions,
// `Ue`, `Ne`, `nt`, `ts`, `pa`, `ri`, `li`, `Ks`).
//
// Rules for keeping it identical to the original:
//  * JS evaluates arguments left to right; C++ does not. Every RNG draw that is
//    an argument is pulled into a local first, in the original's order.
//  * Short-circuit && / || decide whether a draw happens at all; keep them.
//  * Numbers are doubles unless the original only ever holds integers there.
#include "mapgen.h"

#include <algorithm>
#include <cmath>
#include <limits>
#include <numeric>

namespace sentinel {

namespace {

using js::Rng;
const double PI = 3.141592653589793;
const double INF = std::numeric_limits<double>::infinity();
const int CIV_GROUP = 50;  // `fa`

// ------------------------------------------------------------------ Te

struct Te {
	int W, H;
	std::vector<uint8_t> tiles;
	std::vector<Building> buildings;
	Rng r;

	Te(int w, int h, double seed) : W(w), H(h), tiles(size_t(w) * h, 0), r(seed) {}

	double rnd() { return r(); }
	int ri(double t) { return int(std::floor(r() * t)); }
	int at(int x, int y) const { return (x < 0 || y < 0 || x >= W || y >= H) ? -1 : tiles[size_t(y) * W + x]; }
	void set(int x, int y, int v) {
		if (x >= 0 && y >= 0 && x < W && y < H) tiles[size_t(y) * W + x] = uint8_t(v);
	}
	// TypedArray.prototype.fill(value, start, end) with JS index rules.
	void typed_fill(int v, long start, long end) {
		const long len = long(tiles.size());
		start = start < 0 ? std::max(len + start, 0L) : std::min(start, len);
		end = end < 0 ? std::max(len + end, 0L) : std::min(end, len);
		for (long k = start; k < end; k++) tiles[k] = uint8_t(v);
	}
	void fill(int x0, int y0, int x1, int y1, int v) {
		x0 = std::max(0, x0);
		y0 = std::max(0, y0);
		x1 = std::min(W, x1);
		y1 = std::min(H, y1);
		for (int o = y0; o < y1; o++) typed_fill(v, long(o) * W + x0, long(o) * W + x1);
	}
	bool house(int x, int y, int w, int h, int ht, int under = GROUND, const char *kind = "") {
		for (int yy = y; yy < y + h; yy++)
			for (int xx = x; xx < x + w; xx++)
				if (at(xx, yy) != under) return false;
		fill(x, y, x + w, y + h, BLDG);
		buildings.push_back({x, y, w, h, ht, kind});
		return true;
	}
	template <typename F>
	void block(int x0, int y0, int x1, int y1, F &&ht, int under = GROUND) {
		int d = y0;
		while (d < y1 - 1) {
			const int rr = std::min(y1 - d, 3 + ri(4));
			int c = x0;
			while (c < x1 - 1) {
				const int l = std::min(x1 - c, 3 + ri(5));
				if (l >= 2 && rr >= 2 && rnd() < 0.9) {
					const int h = ht();
					house(c, d, l, rr, h, under);
				}
				c += l + 1;
			}
			d += rr + 1;
		}
	}
	void rows(int x0, int y0, int x1, int y1, int under = GROUND) {
		for (int o = y0; o + 2 <= y1; o += 3)
			for (int d = x0; d + 3 <= x1; d += 4)
				if (rnd() < 0.86) house(d, o, 3, 2, 1, under, "house");
	}
	void park(int x0, int y0, int x1, int y1) {
		for (int n = y0; n < y1; n++)
			for (int o = x0; o < x1; o++)
				if (at(o, n) == GROUND) set(o, n, rnd() < 0.35 ? TREE : PARK);
	}
	void prune() {
		std::vector<Building> keep;
		keep.reserve(buildings.size());
		for (const Building &b : buildings) {
			bool ok = true;
			for (int y = b.y; y < b.y + b.h && ok; y++)
				for (int x = b.x; x < b.x + b.w; x++)
					if (at(x, y) != BLDG) { ok = false; break; }
			if (ok) {
				keep.push_back(b);
			} else {
				for (int y = b.y; y < b.y + b.h; y++)
					for (int x = b.x; x < b.x + b.w; x++)
						if (at(x, y) == BLDG) set(x, y, GROUND);
			}
		}
		buildings.swap(keep);
	}
	void clear(int x0, int y0, int x1, int y1, int v) {
		// Remove the buildings the rectangle touches, in place and in order
		// (moving, not copying, the survivors).
		size_t keep = 0;
		for (size_t q = 0; q < buildings.size(); q++) {
			Building &o = buildings[q];
			const bool hit = o.x < x1 && o.x + o.w > x0 && o.y < y1 && o.y + o.h > y0;
			if (hit) fill(o.x, o.y, o.x + o.w, o.y + o.h, GROUND);
			else if (keep++ != q) buildings[keep - 1] = std::move(o);
		}
		buildings.resize(keep);
		fill(x0, y0, x1, y1, v);
	}
	void border() {
		for (int s = 0; s < W; s++) {
			if (at(s, 0) != WATER) set(s, 0, CLIFF);
			if (at(s, H - 1) != WATER) set(s, H - 1, CLIFF);
		}
		for (int s = 0; s < H; s++) {
			if (at(0, s) != WATER) set(0, s, CLIFF);
			if (at(W - 1, s) != WATER) set(W - 1, s, CLIFF);
		}
	}
};

struct Layout {
	IPoint start;
	std::vector<Relief> reliefs;
	std::vector<IPoint> presets;
	std::vector<Ship> ships;
	std::vector<std::string> names;
	std::function<bool(int, int)> frac_ok = [](int, int) { return true; };
};

const char *CA[16] = {"North", "South", "East", "West", "Old", "New", "High", "Low", "Upper", "Lower", "Far", "Inner", "Outer", "Grey", "Bell", "Lantern"};
const char *IA[16] = {"Market", "Quarter", "Wharf", "Row", "Green", "Yards", "Steps", "Commons", "Heights", "Mews", "Cross", "Ward", "Reach", "Hollow", "Gate", "Bank"};

// `Ne`: 16 distinct district names.
std::vector<std::string> district_names(Rng &r) {
	std::vector<std::string> t;
	while (t.size() < 16) {
		const int a = int(std::floor(r() * 16));
		const int b = int(std::floor(r() * 16));
		std::string n = std::string(CA[a]) + " " + IA[b];
		if (std::find(t.begin(), t.end(), n) == t.end()) t.push_back(n);
	}
	return t;
}

// `Ue`: preset spire sites on roads.
std::vector<IPoint> preset_sites(Te &e) {
	std::vector<IPoint> t;
	const int i = std::max(2, js::iround(double(e.W) * e.H / 4e4));
	for (int s = 0; s < i * 20 && int(t.size()) < i; s++) {
		const int a = 4 + e.ri(e.W - 8);
		const int n = 4 + e.ri(e.H - 8);
		if (e.at(a, n) == ROAD && e.at(a + 1, n + 1) != WATER) t.push_back({a + 2, n + 2});
	}
	return t;
}

// `nt`: a street grid with blocks between the streets.
template <typename HtFn>
void street_grid(Te &e, HtFn &&ht, int bridge_every = 0, int sx0 = 12, int sx1 = 5, int sy0 = 10, int sy1 = 4) {
	std::vector<int> d, r;
	for (int l = 3; l < e.W - 4; l += sx0 + e.ri(sx1)) d.push_back(l);
	for (int l = 3; l < e.H - 4; l += sy0 + e.ri(sy1)) r.push_back(l);
	auto c = [&](int l, int u, int h) {
		const int m = e.at(l, u);
		if (m == GROUND || m == FIELD || m == PARK || m == TREE) e.set(l, u, ROAD);
		else if (m == WATER && bridge_every && h % bridge_every == 0) e.set(l, u, BRIDGE);
	};
	for (size_t u = 0; u < d.size(); u++)
		for (int h = 1; h < e.H - 1; h++) { c(d[u], h, int(u)); c(d[u] + 1, h, int(u)); }
	for (size_t u = 0; u < r.size(); u++)
		for (int h = 1; h < e.W - 1; h++) { c(h, r[u], int(u)); c(h, r[u] + 1, int(u)); }
	for (size_t l = 0; l < d.size(); l++)
		for (size_t u = 0; u < r.size(); u++) {
			const int h = d[l] + 3;
			const int m = (l + 1 < d.size() ? d[l + 1] : e.W - 2) - 1;
			const int b = r[u] + 3;
			const int f = (u + 1 < r.size() ? r[u + 1] : e.H - 2) - 1;
			if (m - h < 3 || f - b < 3) continue;
			if (e.rnd() < 0.07) {
				e.park(h, b, m, f);
				continue;
			}
			const double cx = (h + m) / 2.0, cy = (b + f) / 2.0;
			e.block(h, b, m, f, [&] { return ht(cx, cy); });
		}
}

// `ts` / `pa`: wavy horizontal / vertical bands (rivers, canals).
void hband(Te &e, double t, double amp, int width, double freq, int v = WATER) {
	for (int o = 0; o < e.W; o++) {
		const int d = js::iround(t + fdlibm::sin(o * freq + t) * amp + fdlibm::sin(o * freq * 3.1) * amp * 0.3);
		for (int r = 0; r < width; r++) e.set(o, d + r, v);
	}
}
void vband(Te &e, double t, double amp, int width, double freq, int v = WATER) {
	for (int o = 0; o < e.H; o++) {
		const int d = js::iround(t + fdlibm::sin(o * freq + t) * amp + fdlibm::sin(o * freq * 2.7) * amp * 0.3);
		for (int r = 0; r < width; r++) e.set(d + r, o, v);
	}
}

// ------------------------------------------------------------------ layouts

// gatefield (`Qs`): a county of bands, embankments with underpasses.
Layout gen_gatefield(const MapDef &m, Te &a) {
	const int t = m.w, i = m.h;
	const double s = std::max(0.3, std::min(1.0, i / 2380.0));
	std::vector<int> n;
	for (int f = 4; f < t - 6; f += 12 + a.ri(5)) n.push_back(f);
	auto o = [](int y) { return y % 5 == 0 ? 3 : 2; };
	for (size_t y = 0; y < n.size(); y++) a.fill(n[y], 2, n[y] + o(int(y)), i - 2, ROAD);
	std::vector<int> d = {1};
	for (size_t y = 0; y < n.size(); y++) d.push_back(n[y] + o(int(y)));
	d.push_back(t - 1);
	auto r = [&](int f, int y, bool suburb, int v) {
		std::vector<int> M;
		for (int L = y - 4; L > f + 2; L -= v + a.ri(3)) M.push_back(L);
		for (int L : M) a.fill(2, L, t - 2, L + 2, ROAD);
		std::vector<int> rev(M.rbegin(), M.rend());
		std::vector<int> T = {f};
		for (int L : rev) T.push_back(L + 2);
		std::vector<int> Wv = rev;
		Wv.push_back(y);
		for (size_t L = 0; L + 1 < d.size(); L++) {
			const int F = d[L] + 1;
			const int w = (L < n.size() ? n[L] : t - 1) - 1;
			if (w - F < 4) continue;
			for (size_t k = 0; k < T.size(); k++) {
				const int A = T[k] + 1, E = Wv[k] - 1;
				if (E - A < 2) continue;
				if (a.rnd() < 0.08) {
					a.park(F, A, w, E);
					continue;
				}
				if (suburb) a.rows(F, A, w, E);
				else a.block(F, A, w, E, [&] { return 2 + a.ri(3) + (f < i * 0.4 ? 1 : 0); });
			}
		}
	};
	const int c = i - std::min(170, js::iround(i * 0.18));
	Layout out;
	std::vector<IPoint> &l = out.presets;
	int u = c, h = 0;
	while (u > 40) {
		const int f = u - 3;
		const int y = std::max(4, f - js::iround(230 * s));
		const int g = y - 7;
		const int v = std::max(4, g - js::iround(300 * s));
		r(y, f, true, 9);
		if (g > 12) r(v, g - 1, false, 11);
		a.fill(0, f, t, f + 3, RAIL);
		for (size_t $ = 0; $ < n.size(); $++) {
			if ((int($) + h) % 4 == 1) {
				const int M = n[$];
				a.fill(M - 1, f, M + 4, f + 3, ROAD);
				l.push_back({M - 4, f + 4});
				l.push_back({M + 5, f + 4});
			}
		}
		if (g > 12) {
			for (int M = 0; M < t; M++) {
				const int $ = g + js::iround(fdlibm::sin(M * 0.021 + h) * 5 + fdlibm::sin(M * 0.007 + h * 2) * 4);
				for (int T = 0; T < 5; T++) {
					const int W = a.at(M, $ + T);
					if (W != -1) a.set(M, $ + T, W == ROAD ? BRIDGE : WATER);
				}
			}
		}
		a.prune();
		u = v - 2;
		h++;
	}
	a.fill(1, c + 3, t - 1, i - 1, FIELD);
	for (int f = 8; f < t; f += 16 + a.ri(8)) {
		const int v = a.rnd() < 0.5 ? TREE : GROUND;
		a.fill(f, c + 3, f + 1, i - 1, v);
	}
	for (int f = c + 14; f < i; f += 12 + a.ri(6)) a.fill(1, f, t - 1, f + 1, GROUND);
	a.buildings.erase(std::remove_if(a.buildings.begin(), a.buildings.end(), [&](const Building &b) { return !(b.y + b.h <= c + 3); }), a.buildings.end());
	for (int f = 0; f < 180; f++) {
		const int y = 3 + a.ri(t - 10);
		const int g = c + 6 + a.ri(i - c - 12);
		const int w = 3 + a.ri(3);
		const int hh = 2 + a.ri(2);
		a.house(y, g, w, hh, 1, FIELD, "barn");
	}
	for (size_t y = 0; y < n.size(); y++)
		if (y % 4 == 1) a.fill(n[y], c + 3, n[y] + 3, i - 2, ROAD);
	for (int f = c + 40; f < i - 20; f += 60) a.fill(2, f, t - 2, f + 3, ROAD);
	a.prune();
	const int mm = t / 2 - 4;  // Math.floor(t / 2) - 4, t > 0
	out.reliefs.push_back({mm, i - 14, 8, 4, 0, "Relief gate", "gate"});
	a.clear(mm - 34, i - 40, mm + 42, i - 2, PLAZA);
	a.clear(mm + 2, c + 40, mm + 6, i - 40, ROAD);
	l.push_back({mm - 8, i - 24});
	l.push_back({mm + 14, i - 24});
	a.border();
	out.start = {mm + 4, i - 60};
	out.names = {"The South Farms", "Railside", "The Low Suburbs", "Millbrook", "The River Wards", "Old Market",
		"The Signal Yards", "Hollow Street", "The North City", "The High Line", "Bellhouse", "Lanterns End"};
	return out;
}

// harbor (`Zs`): terraces down to a coast, piers and ships.
Layout gen_harbor(const MapDef &m, Te &n) {
	const int t = m.w, i = m.h;
	const int s = js::iround(t * 0.126);
	const int a = std::max(60, js::iround(260 * std::min(1.0, t / 2380.0)));
	n.fill(0, 0, t, i, GROUND);
	auto o = [&](int f) { return s + js::iround(fdlibm::sin(f * 0.011) * 26 + fdlibm::sin(f * 0.045) * 5); };
	std::vector<int> d;
	for (int f = s + 130; f < t - 60; f += 80 + n.ri(30)) d.push_back(f);
	auto r = [&](int f, int y) { return d[f] + js::iround(fdlibm::sin(y * 0.02 + f * 2) * 9 + fdlibm::sin(y * 0.09 + f) * 2); };
	std::vector<int> c;
	for (int f = 6; f < i - 6; f += 10 + n.ri(4)) c.push_back(f);
	for (int f : c) n.fill(o(f), f, t - 2, f + 2, ROAD);
	for (int f = s + 30; f < t - 6; f += 13 + n.ri(6)) n.fill(f, 2, f + 2, i - 2, ROAD);
	for (size_t f = 0; f + 1 < c.size(); f++) {
		const int y = c[f] + 3, g = c[f + 1] - 1;
		for (int M = s + 34; M < d[0] - 14; M += 11) {
			const int hh = std::min(4, g - y);
			const int ht = 1 + n.ri(2);
			n.house(M, y, 9, hh, ht, GROUND, "shed");
		}
		int v = d[0] - 4;
		while (v < t - 4) {
			const int M = 6 + n.ri(6);
			if (n.rnd() < 0.08) {
				n.park(v, y, v + M, g);
			} else {
				const int $ = v;
				n.block(v, y, v + M, g, [&] { return 1 + n.ri(3) + int(std::floor((double($) / t) * 3)); });
			}
			v += M + 1;
		}
	}
	Layout out;
	std::vector<IPoint> &l = out.presets;
	for (size_t f = 0; f < d.size(); f++) {
		std::vector<int> y;
		for (int g : c)
			if (y.empty() || g - y.back() > 90 + n.ri(40)) y.push_back(g);
		for (int g = 0; g < i; g++) {
			const int v = r(int(f), g);
			bool M = false;
			for (int $ : y)
				if (g >= $ - 1 && g < $ + 4) { M = true; break; }
			for (int $ = 0; $ < 3; $++) n.set(v + $, g, M ? ROAD : CLIFF);
		}
		n.prune();
		for (int g : y) {
			const int v = r(int(f), g);
			n.clear(v - 6, g - 1, v + 9, g + 3, ROAD);
			l.push_back({v - 5, g - 4});
		}
	}
	for (int f = 0; f < i; f++) {
		const int y = o(f);
		n.fill(0, f, y, f + 1, WATER);
		n.set(y, f, SAND);
	}
	n.prune();
	std::vector<Relief> &u = out.reliefs;
	std::vector<Ship> &h = out.ships;
	int mm = 0;
	for (int f = 60; f < i - 40; f += 140 + n.ri(30), mm++) {
		const int y = o(f);
		n.fill(y - a, f, y + 1, f + 4, PIER);
		n.fill(y - a - 8, f - 3, y - a + 4, f + 7, PIER);
		u.push_back({y - a - 6, f, 6, 4, 0, "Pier " + std::to_string(mm + 1), "pier"});
		n.clear(y + 1, f - 4, y + 12, f + 8, PLAZA);
		h.push_back({y - a + 10, f - 6, 18});
		h.push_back({y - a + 10, f + 9, 14});
		h.push_back({y - js::iround(a * 0.75), f - 7, 22});
		l.push_back({y + 3, f - 3});
	}
	for (int f = 4; f < i - 4; f++) {
		const int y = 6 + js::iround(fdlibm::sin((double(f) / i) * PI * 3) * 6);
		if (f % 37 > 3) n.fill(y, f, y + 2, f + 1, CLIFF);
	}
	n.border();
	const Relief &b = u[u.size() / 2];
	out.start = {o(b.y) + 30, b.y};
	out.names = {"The Middle Docks", "The North Docks", "The South Docks", "Ropewalk Terrace", "Gull Steps", "The Chandlery",
		"Lamp Terrace", "Saltwind", "The Long Stair", "The Heights", "Cape Ward", "Stormwatch"};
	out.frac_ok = [s](int f, int) { return f > s + 30; };
	return out;
}

// anchor (`Js`): a ring city around a spire, spokes and ring roads.
Layout gen_anchor(const MapDef &m, Te &a) {
	const int t = m.w, i = m.h;
	const int s = std::min(t, i) / 2;
	auto n = [](int r) { return (PI * 2) / r; };
	for (int r = 0; r < i; r++)
		for (int c = 0; c < t; c++) {
			const double l = c + 0.5 - s, u = r + 0.5 - s;
			const double h = js::hypot(l, u);
			int mval = GROUND;
			if (h < 18) {
				mval = PLAZA;
			} else {
				const double b = js::mod(h, 32);
				const bool f = int(std::floor(h / 32)) % 4 == 0;
				if (h > 30 && b < (f ? 3 : 2)) {
					mval = ROAD;
				} else {
					const int y = h < 220 ? 12 : h < 520 ? 24 : 48;
					const double g = n(y);
					const double v = fdlibm::atan2(u, l);
					const double M = std::fabs(js::mod(js::mod(v, g) + g, g) - g / 2);
					if (std::fabs(g / 2 - M) * h < 1.6) mval = ROAD;
				}
			}
			a.tiles[size_t(r) * t + c] = uint8_t(mval);
		}
	for (int r = 2; r < i - 6; r += 5)
		for (int c = 2; c < t - 6; c += 5) {
			const double l = js::hypot(c + 2 - s, r + 2 - s);
			if (l < 20) continue;
			if (a.rnd() < 0.06) {
				a.park(c, r, c + 4, r + 4);
				continue;
			}
			const int u = l < 120 ? 5 : l < 300 ? 4 : l < 600 ? 3 : l < 850 ? 2 : 1;
			const int w = 3 + a.ri(2);
			const int h = 3 + a.ri(2);
			const int ht = u + (a.rnd() < 0.2 ? 1 : 0);
			if (!a.house(c, r, w, h, ht)) a.house(c, r, 2, 2, u);
		}
	Layout out;
	out.reliefs.push_back({s - 3, s - 3, 6, 6, 0, "The Anchor", "anchor"});
	for (int rr : {64, 128, 256, 384, 512, 640, 768, 896}) {
		if (!(rr < s - 20)) continue;
		const int c = rr < 300 ? 6 : 12;
		for (int l = 0; l < c; l++) {
			const double u = ((l + 0.5) / c) * PI * 2;
			out.presets.push_back({js::iround(s + fdlibm::cos(u) * (rr - 4)) - 1, js::iround(s + fdlibm::sin(u) * (rr - 4)) - 1});
		}
	}
	a.border();
	out.start = {s, s};
	out.names = {"The Inner Rings", "The North Arc", "The East Arc", "The South Arc", "The West Arc", "Bellward",
		"The Clerks’ Quarter", "Second Answer", "The Long Spokes", "The Outer Wall", "The Rim", "Farside"};
	out.frac_ok = [s](int r, int c) { return js::hypot(r - s, c - s) > 40; };
	return out;
}

Layout finish_generic(Te &s, IPoint start) {
	Layout out;
	out.start = start;
	out.presets = preset_sites(s);
	out.names = district_names(s.r);
	return out;
}

// grid (`ei`)
Layout gen_grid(const MapDef &m, Te &s) {
	const int t = m.w, i = m.h;
	s.fill(0, 0, t, i, GROUND);
	if (i > 600) hband(s, js::iround(i * 0.45), 12, 6, 0.006);
	if (t > 1600) vband(s, js::iround(t * 0.6), 14, 5, 0.005);
	street_grid(s, [&](double a, double n) {
		return 1 + std::min(4, int(std::floor(4 * (1 - js::hypot(a - t / 2.0, n - i / 2.0) / js::hypot(t / 2.0, i / 2.0)) + s.rnd() * 1.5)));
	}, 2);
	s.prune();
	const int plazas = std::max(1, js::iround(double(t) * i / 4e5));
	for (int a = 0; a < plazas; a++) {
		const int n = 20 + s.ri(t - 60);
		const int o = 20 + s.ri(i - 60);
		s.clear(n, o, n + 24, o + 18, PLAZA);
	}
	s.border();
	return finish_generic(s, {js::iround(t / 2.0), i - 25});
}

// delta (`ti`)
Layout gen_delta(const MapDef &m, Te &s) {
	const int t = m.w, i = m.h;
	s.fill(0, 0, t, i, GROUND);
	for (int a = 90 + s.ri(60); a < i - 60; a += 110 + s.ri(80)) {
		const int amp = 18 + s.ri(14);
		const int w = 6 + s.ri(6);
		const double f = 0.004 + s.rnd() * 0.004;
		hband(s, a, amp, w, f);
	}
	for (int a = 120 + s.ri(80); a < t - 60; a += 180 + s.ri(160)) {
		const int w = 5 + s.ri(4);
		const double f = 0.004 + s.rnd() * 0.003;
		vband(s, a, 20, w, f);
	}
	street_grid(s, [&](double, double) { return 1 + s.ri(3); }, 3, 13, 4, 11, 4);
	s.prune();
	s.border();
	return finish_generic(s, {js::iround(t / 2.0), i - 25});
}

// canyon (`ai`)
Layout gen_canyon(const MapDef &m, Te &s) {
	const int t = m.w, i = m.h;
	s.fill(0, 0, t, i, CLIFF);
	auto a = [&](double o) { return t / 2.0 + fdlibm::sin(o * 0.004) * t * 0.18 + fdlibm::sin(o * 0.017) * t * 0.04; };
	auto n = [&](double o) { return t * 0.28 + fdlibm::sin(o * 0.009 + 1) * t * 0.06; };
	for (int o = 0; o < i; o++) {
		const double d = a(o), r = n(o);
		s.fill(js::iround(d - r), o, js::iround(d + r), o + 1, GROUND);
	}
	const int side = js::iround(i / 220.0);
	for (int o = 0; o < side; o++) {
		int d = 60 + s.ri(i - 120);
		double r = a(d);
		const int c = s.rnd() < 0.5 ? -1 : 1;
		for (int l = 0; l < t; l++) {
			r += c;
			d += js::iround((s.rnd() - 0.5) * 2);
			if (r < 2 || r > t - 3 || d < 2 || d > i - 3) break;
			s.fill(js::iround(r), d - 3, js::iround(r) + 1, d + 3, GROUND);
		}
	}
	vband(s, js::iround(t / 2.0) - 2, t * 0.15, 4, 0.004);
	street_grid(s, [&](double, double) { return 1 + s.ri(3); }, 2, 11, 4, 10, 4);
	s.prune();
	s.border();
	return finish_generic(s, {js::iround(a(i - 30)), i - 30});
}

// isles (`si`)
Layout gen_isles(const MapDef &m, Te &s) {
	const int t = m.w, i = m.h;
	s.fill(0, 0, t, i, WATER);
	struct Isle { int x, y, r; };
	const int a = std::max(4, js::iround(double(t) * i / 12e4));
	std::vector<Isle> n;
	for (int r = 0; r < a * 30 && int(n.size()) < a; r++) {
		const int c = 40 + s.ri(js::iround(std::min(t, i) * 0.12));
		const int l = c + 10 + s.ri(std::max(1, t - 2 * c - 20));
		const int u = c + 10 + s.ri(std::max(1, i - 2 * c - 20));
		bool ok = true;
		for (const Isle &h : n)
			if (!(js::hypot(h.x - l, h.y - u) > h.r + c + 25)) { ok = false; break; }
		if (ok) n.push_back({l, u, c});
	}
	for (const Isle &r : n)
		for (int c = r.y - r.r - 10; c < r.y + r.r + 10; c++)
			for (int l = r.x - r.r - 10; l < r.x + r.r + 10; l++) {
				const double u = fdlibm::atan2(c - r.y, l - r.x);
				if (js::hypot(l - r.x, c - r.y) < r.r * (0.85 + 0.15 * fdlibm::sin(u * 5 + r.x))) s.set(l, c, GROUND);
			}
	street_grid(s, [&](double, double) { return 1 + s.ri(3); });
	s.prune();
	std::vector<int> o = {0};
	while (o.size() < n.size()) {
		int r = -1, c = -1;
		double l = INF;
		for (int b : o)
			for (int f = 0; f < int(n.size()); f++) {
				if (std::find(o.begin(), o.end(), f) != o.end()) continue;
				const double y = js::hypot(n[b].x - n[f].x, n[b].y - n[f].y);
				if (y < l) { l = y; r = b; c = f; }
			}
		o.push_back(c);
		const Isle u = n[r], h = n[c];
		const int mm = int(std::ceil(l));
		for (int b = 0; b <= mm; b++) {
			const int f = js::iround(u.x + (double(h.x - u.x) * b) / mm);
			const int y = js::iround(u.y + (double(h.y - u.y) * b) / mm);
			for (int g = -1; g <= 1; g++)
				for (int v = -1; v <= 1; v++) {
					const int M = s.at(f + g, y + v);
					if (M == WATER) s.set(f + g, y + v, BRIDGE);
					else if (M == BLDG) s.clear(f + g, y + v, f + g + 1, y + v + 1, ROAD);
				}
		}
	}
	s.border();
	Isle d = n[0];
	for (const Isle &c : n)
		if (c.y > d.y) d = c;
	return finish_generic(s, {d.x, d.y});
}

// highland (`ii`)
Layout gen_highland(const MapDef &m, Te &s) {
	const int t = m.w, i = m.h;
	s.fill(0, 0, t, i, GROUND);
	street_grid(s, [&](double o, double d) {
		return 1 + int(std::floor(4 * (1 - js::hypot(o - t / 2.0, d - i / 2.0) / js::hypot(t / 2.0, i / 2.0))));
	});
	const double ax = t / 2.0, ay = i / 2.0;
	const double n = std::min(t, i) / 2.0;
	for (int o = 60; o < n - 30; o += 70 + s.ri(30)) {
		std::vector<double> d = {PI / 2};
		const int extra = 2 + s.ri(4);
		for (int k = 0; k < extra; k++) d.push_back(s.rnd() * PI * 2);
		const double r = 0.4 / o;
		for (double c = 0; c < PI * 2; c += r) {
			const double l = o + fdlibm::sin(c * 6 + o) * 6;
			bool u = false;
			for (double h : d)
				if (std::fabs(js::mod(c - h + PI * 3, PI * 2) - PI) * o < 3) { u = true; break; }
			for (double h = -1.5; h <= 1.5; h += 0.5) {
				const int mm = js::iround(ax + fdlibm::cos(c) * (l + h));
				const int b = js::iround(ay + fdlibm::sin(c) * (l + h));
				if (s.at(mm, b) != -1) s.set(mm, b, u ? ROAD : CLIFF);
			}
		}
		s.prune();
	}
	s.clear(js::iround(ax) - 10, js::iround(ay) - 10, js::iround(ax) + 10, js::iround(ay) + 10, PLAZA);
	s.border();
	return finish_generic(s, {js::iround(t / 2.0), i - 25});
}

// sprawl (`ni`)
Layout gen_sprawl(const MapDef &m, Te &s) {
	const int t = m.w, i = m.h;
	s.fill(0, 0, t, i, GROUND);
	const int lakes = js::iround(double(t) * i / 15e4);
	for (int o = 0; o < lakes; o++) {
		const int d = s.ri(t);
		const int r = s.ri(i);
		const int c = 8 + s.ri(25);
		for (int l = r - c; l < r + c; l++)
			for (int u = d - c; u < d + c; u++)
				if (js::hypot(u - d, l - r) < c * (0.8 + 0.2 * fdlibm::sin(u * 0.3))) s.set(u, l, WATER);
	}
	struct Walker { double x, y, a; int life; };
	std::vector<Walker> a;
	const int walkers = std::max(4, js::iround(double(t) * i / 6e4));
	for (int o = 0; o < walkers; o++) {
		const int x = s.ri(t);
		const int y = s.ri(i);
		const double ang = s.rnd() * 6.28;
		const int life = 300 + s.ri(600);
		a.push_back({double(x), double(y), ang, life});
	}
	a.push_back({t / 2.0, double(i - 20), -PI / 2, i});
	int n = 0;
	const double branch_cap = std::max(60.0, double(t) * i / 4e3);
	while (!a.empty()) {
		Walker o = a.back();
		a.pop_back();
		for (; o.life > 0; o.life--) {
			o.a += (s.rnd() - 0.5) * 0.25;
			o.x += fdlibm::cos(o.a);
			o.y += fdlibm::sin(o.a);
			if (o.x < 3 || o.y < 3 || o.x > t - 4 || o.y > i - 4) break;
			const int d = js::iround(o.x), r = js::iround(o.y);
			s.fill(d, r, d + 2, r + 2, s.at(d, r) == WATER ? BRIDGE : ROAD);
			if (s.rnd() < 0.012 && n++ < branch_cap) {
				const double turn = s.rnd() < 0.5 ? 1.4 : -1.4;
				const int life = 100 + s.ri(300);
				a.push_back({o.x, o.y, o.a + turn, life});
			}
		}
	}
	const double tries = double(t) * i / 9;
	for (int o = 0; o < tries; o++) {
		const int d = 2 + s.ri(t - 6);
		const int r = 2 + s.ri(i - 6);
		if (s.at(d - 1, r) == ROAD || s.at(d + 3, r) == ROAD || s.at(d, r - 1) == ROAD || s.at(d, r + 3) == ROAD) {
			const int w = 2 + s.ri(2);
			const int h = 2 + s.ri(2);
			s.house(d, r, w, h, 1, GROUND, "house");
		} else if (s.rnd() < 0.02) {
			s.set(d, r, TREE);
		}
	}
	s.border();
	return finish_generic(s, {js::iround(t / 2.0), i - 25});
}

// fortress (`oi`)
Layout gen_fortress(const MapDef &m, Te &s) {
	const int t = m.w, i = m.h;
	s.fill(0, 0, t, i, GROUND);
	street_grid(s, [&](double d, double r) {
		const int base = 1 + int(std::floor(3 * (1 - js::hypot(d - t / 2.0, r - i / 2.0) / js::hypot(t / 2.0, i / 2.0))));
		return base + (s.rnd() < 0.2 ? 1 : 0);
	});
	const int ax = js::iround(t / 2.0), ay = js::iround(i / 2.0);
	const double n = std::min(t, i) / 2.0 - 20;
	const int o = std::max(2, std::min(7, js::iround(std::min(t, i) / 260.0)));
	for (int d = 1; d <= o; d++) {
		const int r = js::iround((n * d) / o);
		const int c = 4 + 2 * (d % 2);
		for (int l = ay - r - 1; l <= ay + r + 1; l++)
			for (int u = ax - r - 1; u <= ax + r + 1; u++) {
				const int cheb = std::max(std::abs(u - ax), std::abs(l - ay));
				if (cheb != r && cheb != r + 1) continue;
				const double h = fdlibm::atan2(l - ay, u - ax);
				bool gate = false;
				for (int f = 0; f < c; f++) {
					const double b = (double(f) / c) * PI * 2 + d * 0.4;
					if (std::fabs(js::mod(h - b + PI * 3, PI * 2) - PI) * r < 3) { gate = true; break; }
				}
				s.set(u, l, gate ? ROAD : CLIFF);
			}
		s.prune();
	}
	s.clear(ax - 14, ay - 14, ax + 14, ay + 14, PLAZA);
	s.border();
	Layout out = finish_generic(s, {ax, ay});
	out.reliefs.push_back({ax - 3, ay - 3, 6, 6, 0, "The Keep", "anchor"});
	out.frac_ok = [ax, ay](int d, int r) { return js::hypot(d - ax, r - ay) > 30; };
	return out;
}

// ------------------------------------------------------------------ districts (`ri`)

void districts(const Te &e, IPoint start, int count, Rng &s, std::vector<uint8_t> &stage_of, std::vector<IPoint> &centers) {
	const int a = e.W, n = e.H;
	std::vector<int> d;
	for (int f = 0; d.size() < 24000 && f < 400000; f++) {
		const int y = int(std::floor(s() * a * n));
		if (walkable(e.tiles[y])) d.push_back(y);
	}
	std::vector<double> r = {double(start.x)}, c = {double(start.y)};
	while (int(r.size()) < count) {
		int f = 0;
		double y = -1;
		for (int g : d) {
			const int v = g % a, M = g / a;
			double $ = INF;
			for (size_t T = 0; T < r.size(); T++) {
				const double dx = v - r[T], dy = M - c[T];
				$ = std::min($, dx * dx + dy * dy);
			}
			if ($ > y) { y = $; f = g; }
		}
		r.push_back(f % a);
		c.push_back(f / a);
	}
	for (int it = 0; it < 10; it++) {
		std::vector<double> sx(count, 0), sy(count, 0), sn(count, 0);
		for (int M : d) {
			const int $ = M % a, T = M / a;
			int W = 0;
			double L = INF;
			for (int F = 0; F < count; F++) {
				const double dx = $ - r[F], dy = T - c[F];
				const double w = dx * dx + dy * dy;
				if (w < L) { L = w; W = F; }
			}
			sx[W] += $;
			sy[W] += T;
			sn[W]++;
		}
		for (int k = 0; k < count; k++)
			if (sn[k]) { r[k] = sx[k] / sn[k]; c[k] = sy[k] / sn[k]; }
	}
	int l = 0;
	double u = INF;
	for (int f = 0; f < count; f++) {
		const double dx = start.x - r[f], dy = start.y - c[f];
		const double y = dx * dx + dy * dy;
		if (y < u) { u = y; l = f; }
	}
	std::vector<int> h(count);
	std::iota(h.begin(), h.end(), 0);
	auto key = [&](int f) { const double dx = r[f] - r[l], dy = c[f] - c[l]; return dx * dx + dy * dy; };
	std::stable_sort(h.begin(), h.end(), [&](int f, int y) { return key(f) - key(y) < 0; });
	std::vector<uint8_t> rank(count);
	for (int y = 0; y < count; y++) rank[h[y]] = uint8_t(y);
	stage_of.assign(size_t(a) * n, 0);
	std::vector<double> wob(a);  // the column wobble, the same for every row
	for (int y = 0; y < a; y++) wob[y] = fdlibm::sin(y * 0.05) * 6;
	for (int f = 0; f < n; f++) {
		const double sf = fdlibm::sin(f * 0.05) * 6;
		for (int y = 0; y < a; y++) {
			const double g = y + sf;
			const double v = f + wob[y];
			int M = 0;
			double $ = INF;
			for (int T = 0; T < count; T++) {
				const double dx = g - r[T], dy = v - c[T];
				const double W = dx * dx + dy * dy;
				if (W < $) { $ = W; M = T; }
			}
			stage_of[size_t(f) * a + y] = rank[M];
		}
	}
	centers.clear();
	for (int f : h) centers.push_back({js::iround(r[f]), js::iround(c[f])});
}

} // namespace

// ------------------------------------------------------------------ `li` + `Ks`

Map generate(const MapDef &def) {
	Te b(def.w, def.h, def.seed * 7919 + 3);
	Layout t;
	const std::string &L = def.layout;
	if (L == "gatefield") t = gen_gatefield(def, b);
	else if (L == "harbor") t = gen_harbor(def, b);
	else if (L == "anchor") t = gen_anchor(def, b);
	else if (L == "grid") t = gen_grid(def, b);
	else if (L == "delta") t = gen_delta(def, b);
	else if (L == "canyon") t = gen_canyon(def, b);
	else if (L == "isles") t = gen_isles(def, b);
	else if (L == "highland") t = gen_highland(def, b);
	else if (L == "sprawl") t = gen_sprawl(def, b);
	else if (L == "fortress") t = gen_fortress(def, b);

	const int s = b.W, a = b.H;
	const size_t N = size_t(s) * a;
	Rng n(def.seed * 31 + 7);
	const int o = int(def.stages.size());
	Map out;
	std::vector<uint8_t> &d = out.stage_of;
	std::vector<IPoint> centers;
	districts(b, t.start, o, n, d, centers);
	std::vector<Relief> &c = t.reliefs;

	// Piers belong to the district of the land they touch.
	for (Relief &w : c) {
		if (w.kind != "pier") continue;
		const long start = long(w.y) * s + w.x;
		std::vector<uint8_t> seen(N, 0);
		std::vector<long> order = {start}, stack = {start};
		seen[start] = 1;
		int E = -1;
		while (!stack.empty()) {
			const long I = stack.back();
			stack.pop_back();
			for (long U : {I - 1, I + 1, I - s, I + s}) {
				if (U < 0 || U >= long(N) || seen[U]) continue;
				const int z = b.tiles[U];
				if (z == PIER) {
					seen[U] = 1;
					order.push_back(U);
					stack.push_back(U);
				} else if (walkable(z) && z != WATER && E < 0) {
					E = d[U];
				}
			}
		}
		if (E >= 0)
			for (long I : order) d[I] = uint8_t(E);
	}
	for (Relief &w : c) w.stage = d[size_t(w.y) * s + w.x];

	// Airlift pads on a 170-tile lattice, per district.
	const int l = 170;
	auto padable = [](int w) { return w == ROAD || w == GROUND || w == PLAZA || w == BLDG || w == PARK || w == FIELD; };
	for (int w = 0; w < o; w++) {
		std::vector<IPoint> k;
		for (int A = l / 2; A < a; A += l)
			for (int E = l / 2; E < s; E += l) {
				long I = -1;
				int U = INT32_MAX;
				for (int se = -40; se <= 40; se += 2)
					for (int ye = -40; ye <= 40; ye += 2) {
						const int Ae = E + ye, xe = A + se;
						if (Ae < 20 || xe < 20 || Ae >= s - 20 || xe >= a - 20) continue;
						const long Nn = long(xe) * s + Ae;
						if (d[Nn] != w || !padable(b.tiles[Nn])) continue;
						const int p = ye * ye + se * se;
						if (p < U) { U = p; I = Nn; }
					}
				if (I < 0) continue;
				const int z = int(I % s), J = int(I / s);
				bool near = false;
				for (const Relief &q : c) if (js::hypot(q.x - z, q.y - J) < l * 0.6) { near = true; break; }
				if (!near) for (const IPoint &q : k) if (js::hypot(q.x - z, q.y - J) < l * 0.6) { near = true; break; }
				if (!near) k.push_back({z, J});
			}
		bool has = false;
		for (const Relief &q : c) if (q.stage == w) { has = true; break; }
		if (k.empty() && !has) {
			const IPoint A = centers[w];
			k.push_back({std::min(s - 20, std::max(20, A.x)), std::min(a - 20, std::max(20, A.y))});
		}
		const std::string base = w < int(t.names.size()) ? t.names[w] : "District " + std::to_string(w + 1);
		for (size_t E = 0; E < k.size(); E++) {
			const IPoint A = k[E];
			b.clear(A.x - 9, A.y - 7, A.x + 9, A.y + 7, PLAZA);
			c.push_back({A.x - 3, A.y - 2, 6, 4, w, base + " airlift" + (k.size() > 1 ? " " + std::to_string(E + 1) : ""), "pad"});
		}
	}
	for (const IPoint &w : t.presets) b.clear(w.x, w.y, w.x + 2, w.y + 2, PLAZA);

	// Reachability flood, district by district.
	std::vector<uint8_t> &h = b.tiles;
	std::vector<uint8_t> m(N, 0), f(N, 0);
	std::vector<long> stack;
	for (const IPoint &w : t.presets)
		for (int k = w.y; k < w.y + 3; k++)
			for (int A = w.x; A < w.x + 3; A++)
				if (A >= 0 && k >= 0 && A < s && k < a) f[size_t(k) * s + A] = 1;
	auto y = [&](long w) { return walkable(h[w]) && !f[w]; };
	auto g = [&](int w) {
		long k = 0, A = 0;
		for (size_t E = 0; E < N; E++)
			if (d[E] == w && y(long(E))) { A++; if (m[E]) k++; }
		return k < A * 0.3;
	};
	int v = 0;
	{
		long w = -1;
		int k = INT32_MAX;
		const int A = t.start.x, E = t.start.y;
		for (int I = std::max(0, E - 40); I < std::min(a, E + 40); I++)
			for (int U = std::max(0, A - 40); U < std::min(s, A + 40); U++) {
				const long z = long(I) * s + U;
				if (d[z] == 0 && y(z)) {
					const int J = (U - A) * (U - A) + (I - E) * (I - E);
					if (J < k) { k = J; w = z; }
				}
			}
		if (w >= 0) { m[w] = 1; stack.push_back(w); }
	}
	for (int w = 0; w < o; w++) {
		if (w > 0) {
			for (size_t k = 0; k < N; k++)
				if (m[k]) {
					const int A = int(k % s);
					if ((A > 0 && d[k - 1] == w) || (A < s - 1 && d[k + 1] == w) || (k >= size_t(s) && d[k - s] == w) ||
							(k < size_t(s) * (a - 1) && d[k + s] == w))
						stack.push_back(long(k));
				}
		}
		while (!stack.empty()) {
			const long k = stack.back();
			stack.pop_back();
			const int A = int(k % s), E = int(k / s);
			auto visit = [&](long I) {
				if (!m[I] && d[I] <= w && y(I)) { m[I] = uint8_t(w + 1); stack.push_back(I); }
			};
			if (A > 0) visit(k - 1);
			if (A < s - 1) visit(k + 1);
			if (E > 0) visit(k - s);
			if (E < a - 1) visit(k + s);
		}
		if (v < 6 && g(w)) {
			v++;
			for (const Relief &k : c)
				if (k.stage == w) {
					const long A = long(k.y) * s + k.x;
					if (!m[A] && y(A)) { m[A] = uint8_t(w + 1); stack.push_back(A); }
				}
			if (stack.empty()) {
				double k = 0, A = 0, E = 0;
				for (size_t z = 0; z < N; z += 7)
					if (d[z] == w && !m[z] && y(long(z))) { k += z % s; A += z / s; E++; }
				long I = -1;
				double U = INF;
				k /= E ? E : 1;
				A /= E ? E : 1;
				for (size_t z = 0; z < N; z++)
					if (d[z] == w && !m[z] && y(long(z))) {
						const double dx = double(z % s) - k, dy = double(z / s) - A;
						const double J = dx * dx + dy * dy;
						if (J < U) { U = J; I = long(z); }
					}
				if (I >= 0) { m[I] = uint8_t(w + 1); stack.push_back(I); }
			}
			if (!stack.empty()) w--;
		} else {
			v = 0;
		}
	}

	// Is any relief's centre closer than A to (w, k)? Called for millions of
	// tiles, so the centres are bucketed in RB-sized cells and only the buckets
	// that can hold a match are tested. The test itself is the original's, and
	// the answer is a yes or no, so the result is identical to scanning every relief.
	constexpr int RB = 64;
	const int rbw = s / RB + 1, rbh = a / RB + 1;
	std::vector<std::vector<int32_t>> relief_at(size_t(rbw) * rbh);
	for (size_t q = 0; q < c.size(); q++) {
		const double cx = c[q].x + c[q].w / 2.0, cy = c[q].y + c[q].h / 2.0;
		const int bx = std::clamp(int(std::floor(cx / RB)), 0, rbw - 1), by = std::clamp(int(std::floor(cy / RB)), 0, rbh - 1);
		relief_at[size_t(by) * rbw + bx].push_back(int32_t(q));
	}
	auto near_relief = [&](int w, int k, double A) {
		// Centres outside the grid were clamped into the edge buckets, so clamping
		// the search range the same way still visits them.
		const int x0 = std::clamp(int(std::floor((w - A) / RB)), 0, rbw - 1), x1 = std::clamp(int(std::floor((w + A) / RB)), 0, rbw - 1);
		const int y0 = std::clamp(int(std::floor((k - A) / RB)), 0, rbh - 1), y1 = std::clamp(int(std::floor((k + A) / RB)), 0, rbh - 1);
		for (int by = y0; by <= y1; by++)
			for (int bx = x0; bx <= x1; bx++)
				for (int32_t q : relief_at[size_t(by) * rbw + bx]) {
					const Relief &E = c[q];
					const double cx = E.x + E.w / 2.0 - w, cy = E.y + E.h / 2.0 - k;
					if (std::fabs(cx) < A && std::fabs(cy) < A && js::hypot(cx, cy) < A) return true;
				}
		return false;
	};
	auto open_kind = [](int w) { return w == BRIDGE || w == PIER || w == GATE || w == PLAZA; };
	std::vector<std::vector<int32_t>> T(o);
	std::vector<Box> W(o, Box{s, a, 0, 0});
	for (size_t w = 0; w < N; w++) {
		const int k = d[w], A = int(w % s), E = int(w / s);
		Box &I = W[k];
		if (A < I.x0) I.x0 = A;
		if (A > I.x1) I.x1 = A;
		if (E < I.y0) I.y0 = E;
		if (E > I.y1) I.y1 = E;
		if (m[w] == k + 1) T[k].push_back(int32_t(w));
	}
	for (int k = 0; k < o; k++) {
		const StageDef &sd = def.stages[k];
		const std::vector<int32_t> &A = T[k];
		const IPoint E = centers[k];
		Stage st;
		st.focus = E;
		double U = INF;
		for (size_t Nn = 0; Nn < A.size(); Nn += 7) {
			const int p = A[Nn];
			const double dx = p % s - E.x, dy = p / s - E.y;
			const double S = dx * dx + dy * dy;
			if (S < U) { U = S; st.focus = {p % s, p / s}; }
		}
		std::vector<int32_t> z;
		for (int32_t Nn : A)
			if (!open_kind(h[Nn]) && t.frac_ok(Nn % s, Nn / s) && !near_relief(Nn % s, Nn / s, 55)) z.push_back(Nn);
		std::vector<IPoint> &J = st.fractures;
		for (int Nn = 0; Nn < 4000 && int(J.size()) < sd.fractures; Nn++) {
			const size_t pick = size_t(std::floor(n() * z.size()));
			if (pick >= z.size()) break;
			const int p = z[pick];
			const int S = p % s, H = p / s;
			bool ok = true;
			for (const IPoint &D : J) if (!(js::hypot(D.x - S, D.y - H) > (Nn < 2000 ? 60 : 30))) { ok = false; break; }
			if (ok) J.push_back({S, H});
		}
		if (int(J.size()) < sd.fractures) {
			std::vector<int32_t> pool = z;
			if (pool.empty())
				for (int32_t p : A) if (!open_kind(h[p])) pool.push_back(p);
			for (int p = 0; p < 6000 && int(J.size()) < sd.fractures && !pool.empty(); p++) {
				const int S0 = pool[size_t(std::floor(n() * pool.size()))];
				const int H = S0 % s, D0 = S0 / s;
				bool ok = true;
				for (const IPoint &q : J) if (!(js::hypot(q.x - H, q.y - D0) > (p < 3000 ? 12 : 3))) { ok = false; break; }
				if (ok) J.push_back({H, D0});
			}
		}
		auto bldg = [&](long p) { return p >= 0 && p < long(N) && h[p] == BLDG; };
		for (size_t Nn = 0; Nn < A.size(); Nn += 2) {
			const int p = A[Nn];
			if (open_kind(h[p])) continue;
			if (near_relief(p % s, p / s, 14)) continue;
			st.open.push_back(p);
			if (bldg(long(p) - 1) || bldg(long(p) + 1) || bldg(long(p) - s) || bldg(long(p) + s)) st.homes.push_back(p);
		}
		int xe = sd.civs;
		while (xe > 0) {
			const int p = std::min(xe, js::iround(CIV_GROUP * (0.6 + n() * 0.8)));
			xe -= p;
			const bool homes = n() < 0.8 && !st.homes.empty();
			const std::vector<int32_t> &S = homes ? st.homes : st.open;
			const int H = S[size_t(std::floor(n() * S.size()))];
			const double cx = (H % s) + 0.2 + n() * 0.6;
			const double cy = (H / s) + 0.2 + n() * 0.6;
			st.civs.push_back({cx, cy, p});
		}
		for (size_t q = 0; q < z.size(); q += 3) st.far.push_back(z[q]);
		st.name = k < int(t.names.size()) ? t.names[k] : "District " + std::to_string(k + 1);
		st.box = W[k];
		out.stages.push_back(std::move(st));
	}
	out.bldg_at.assign(N, -1);
	for (size_t k = 0; k < b.buildings.size(); k++) {
		const Building &w = b.buildings[k];
		for (int A = w.y; A < w.y + w.h; A++)
			for (int E = w.x; E < w.x + w.w; E++) out.bldg_at[size_t(A) * s + E] = int32_t(k);
	}
	out.w = s;
	out.h = a;
	out.layout = def.layout;
	out.tiles = std::move(b.tiles);
	out.reliefs = std::move(c);
	out.buildings = std::move(b.buildings);
	out.presets = t.presets;
	out.ships = t.ships;
	out.landing = {t.start.x, t.start.y};
	return out;
}

} // namespace sentinel

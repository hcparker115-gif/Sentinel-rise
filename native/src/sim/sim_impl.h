// Shared inline helpers for the sim's translation units.
#pragma once

#include "rules.h"

#include <algorithm>
#include <optional>

namespace sentinel {

inline double sgn(double v) { return v > 0 ? 1 : v < 0 ? -1 : v; }  // Math.sign
inline double sq(double v) { return v * v; }  // x ** 2
template <typename A, typename B> inline double dist(const A &e, const B &t) { return js::hypot(e.x - t.x, e.y - t.y); }  // j
inline Pt2 center(const Structure &e) { return {e.tx + e.w / 2.0, e.ty + e.h / 2.0}; }  // Re
inline double body_r(const Enemy &e) { return e.def.radius * (1 + std::sqrt(e.n) * 0.22); }  // fe
inline double hits(const Enemy &e) { return std::min(e.n, 2 + std::sqrt(e.n) * 1.6); }        // ia
inline double bites(const Enemy &e) { return std::min(e.n, 2 + std::sqrt(e.n) * 3.2); }       // os

// `oe`: try to move along each axis, keeping `r` clear of blocked tiles.
template <typename E>
bool Sim::step(E &t, double i, double s, double a, bool n) {
	bool o = false;
	const double d = t.x + i;
	if (passable(d + sgn(i) * a, t.y, n)) { t.x = d; o = std::fabs(i) > 1e-4; }
	const double r = t.y + s;
	if (passable(t.x, r + sgn(s) * a, n)) { t.y = r; o = o || std::fabs(s) > 1e-4; }
	return o;
}

// `Oe`: move up to `a` toward (i, s).
template <typename E>
bool Sim::step_to(E &t, double i, double s, double a, double n, bool o) {
	const double d = fdlibm::atan2(s - t.y, i - t.x), r = js::hypot(i - t.x, s - t.y);
	return step(t, fdlibm::cos(d) * std::min(a, r), fdlibm::sin(d) * std::min(a, r), n, o);
}

// `Lt`: the downhill neighbour's centre, if any.
inline std::optional<Pt2> downhill(const Field &e, double t, double i) {
	static const int TX[8] = {1, -1, 0, 0, 1, 1, -1, -1}, TY[8] = {0, 0, 1, -1, 1, -1, 1, -1};
	const int s = int(std::floor(t)), a = int(std::floor(i)), n = e.li(s, a);
	if (n < 0) return std::nullopt;
	int32_t o = e.d[n];
	int d = -1, r = -1;
	for (int c = 0; c < 8; c++) {
		const int l = e.li(s + TX[c], a + TY[c]);
		if (l < 0) continue;
		const int32_t u = e.d[l];
		if (u < o) { o = u; d = s + TX[c]; r = a + TY[c]; }
	}
	if (d < 0) return std::nullopt;
	return Pt2{d + 0.5, r + 0.5};
}

} // namespace sentinel

// JavaScript number semantics the port depends on. The original game runs in a
// browser; matching its integer and rounding rules exactly is what lets the
// C++ port reproduce its maps tile for tile.
#pragma once

#include <cmath>
#include <cstdlib>
#include <cstdint>
#include "fdlibm.h"
#include "../current/drandom.h"
#include <cstdio>
#include <string>

namespace sentinel::js {

// Math.round: nearest integer, halves toward +infinity (-2.5 -> -2).
inline double round(double x) {
	if (!std::isfinite(x)) return x;
	const double r = std::floor(x);
	return (x - r >= 0.5) ? r + 1.0 : r;
}
inline int iround(double x) { return int(round(x)); }
// `x | 0` for values well inside int32.
inline int trunc_i(double x) { return int(x); }
// JS `%` on numbers: sign follows the dividend (same as fmod).
inline double mod(double a, double b) { return std::fmod(a, b); }

// Math.hypot(a, b) exactly as V8 computes it.
inline double hypot(double a, double b) { return current::dmath::hypot(a, b); }

const double PI_ = 3.141592653589793;

// Number -> string as JS template literals print it (integers and short decimals).
inline std::string num(double x) {
	char b[32];
	if (x == std::floor(x) && std::fabs(x) < 1e15) snprintf(b, sizeof b, "%.0f", x);
	else {
		for (int p = 1; p <= 17; p++) {
			snprintf(b, sizeof b, "%.*g", p, x);
			if (std::strtod(b, nullptr) == x) break;
		}
	}
	return b;
}
// Number.prototype.toLocaleString() in en-US: thousands separators, at most 3 decimals.
inline std::string locale(double x) {
	char b[48];
	snprintf(b, sizeof b, "%.3f", std::fabs(x));
	std::string s = b;
	size_t dot = s.find('.');
	std::string frac = s.substr(dot + 1);
	while (!frac.empty() && frac.back() == '0') frac.pop_back();
	std::string ip = s.substr(0, dot), o;
	for (size_t i = 0; i < ip.size(); i++) {
		if (i && (ip.size() - i) % 3 == 0) o += ',';
		o += ip[i];
	}
	if (!frac.empty()) o += "." + frac;
	return (x < 0 && o != "0" ? "-" : "") + o;
}

// Mulberry32, the original's seeded RNG (`ua`), from The Current's kit.
using Rng = current::Mulberry32;

} // namespace sentinel::js

// JavaScript number semantics the port depends on. The original game runs in a
// browser; matching its integer and rounding rules exactly is what lets the
// C++ port reproduce its maps tile for tile.
#pragma once

#include <cmath>
#include <cstdint>

namespace sentinel::js {

// Math.round: nearest integer, halves toward +infinity (-2.5 -> -2).
inline double round(double x) {
	if (!std::isfinite(x)) return x;
	const double r = std::floor(x);
	return (x - r >= 0.5) ? r + 1.0 : r;
}
inline int iround(double x) { return int(round(x)); }
inline int ifloor(double x) { return int(std::floor(x)); }
// `x | 0` for values well inside int32.
inline int trunc_i(double x) { return int(x); }
// JS `%` on numbers: sign follows the dividend (same as fmod).
inline double mod(double a, double b) { return std::fmod(a, b); }

// Math.hypot(a, b) exactly as V8 computes it (scale by the max, then sqrt).
inline double hypot(double a, double b) {
	a = std::fabs(a);
	b = std::fabs(b);
	if (std::isinf(a) || std::isinf(b)) return INFINITY;
	const double m = std::fmax(a, b);
	if (std::isnan(m)) return NAN;
	if (m == 0) return 0;
	const double x = a / m, y = b / m;
	return std::sqrt(x * x + y * y) * m;
}

// Mulberry32, the original's seeded RNG (`ua`).
struct Rng {
	uint32_t t;
	explicit Rng(double seed) {
		// `e >>> 0 || 1`
		const double m = std::fmod(std::trunc(seed), 4294967296.0);
		uint32_t s = uint32_t(int64_t(m < 0 ? m + 4294967296.0 : m));
		t = s ? s : 1;
	}
	double operator()() {
		t = t + 1831565813u;
		uint32_t i = t;
		i = uint32_t(int32_t(i ^ (i >> 15)) * int64_t(int32_t(i | 1)));
		i ^= i + uint32_t(int32_t(i ^ (i >> 7)) * int64_t(int32_t(i | 61)));
		return double(i ^ (i >> 14)) / 4294967296.0;
	}
};

} // namespace sentinel::js

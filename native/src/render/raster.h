// A small Canvas2D-like rasterizer over an RGBA8 buffer: anti-aliased rects,
// circles, polygons and radial gradients with source-over blending. Enough to
// bake the original's ground chunks natively, off the main thread if needed.
#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <string>
#include <vector>

namespace sentinel::raster {

struct RGBA {
	float r = 0, g = 0, b = 0, a = 1;  // 0..255 for rgb, 0..1 for alpha
};

// "#rrggbb" or "rgba(r,g,b,a)" / "rgb(r,g,b)".
inline RGBA parse(const std::string &s) {
	RGBA c;
	if (!s.empty() && s[0] == '#') {
		const unsigned v = unsigned(std::strtoul(s.c_str() + 1, nullptr, 16));
		c.r = float((v >> 16) & 255);
		c.g = float((v >> 8) & 255);
		c.b = float(v & 255);
		return c;
	}
	const size_t p = s.find('(');
	if (p == std::string::npos) return c;
	const char *q = s.c_str() + p + 1;
	char *e;
	c.r = std::strtof(q, &e);
	c.g = std::strtof(e + 1, &e);
	c.b = std::strtof(e + 1, &e);
	if (*e == ',') c.a = std::strtof(e + 1, &e);
	return c;
}

// The original's `Da`: scale a hex colour's channels and round.
inline RGBA shade(const std::string &hex, double k) {
	RGBA c = parse(hex);
	auto f = [&](float v) { return float(std::max(0.0, std::min(255.0, std::floor(v * k + 0.5)))); };
	return {f(c.r), f(c.g), f(c.b), 1};
}

// JS ToInt32.
inline int32_t to_int32(double v) {
	if (!std::isfinite(v)) return 0;
	double m = std::fmod(std::trunc(v), 4294967296.0);
	if (m < 0) m += 4294967296.0;
	return int32_t(uint32_t(m));
}

// The original's `re`: a stable hash in [0, 1). Arguments may be fractional.
inline double hash01(double e, double t) {
	uint32_t u = uint32_t(to_int32(e * 374761393.0 + t * 668265263.0));
	u = (u ^ (u >> 13)) * 1274126177u;
	return double(u ^ (u >> 16)) / 4294967296.0;
}

struct Canvas {
	int w = 0, h = 0;
	double ox = 0, oy = 0;  // translation applied to every call
	std::vector<uint8_t> px;

	Canvas(int w_, int h_) : w(w_), h(h_), px(size_t(w_) * h_ * 4, 0) {}

	void blend(int x, int y, const RGBA &c, float cover) {
		if (x < 0 || y < 0 || x >= w || y >= h || cover <= 0) return;
		const float a = c.a * std::min(1.0f, cover);
		if (a <= 0) return;
		uint8_t *p = &px[(size_t(y) * w + x) * 4];
		const float da = p[3] / 255.0f, oa = a + da * (1 - a);
		if (oa <= 0) return;
		auto mix = [&](float s, uint8_t d) { return uint8_t(std::min(255.0f, (s * a + d * da * (1 - a)) / oa + 0.5f)); };
		p[0] = mix(c.r, p[0]);
		p[1] = mix(c.g, p[1]);
		p[2] = mix(c.b, p[2]);
		p[3] = uint8_t(std::min(255.0f, oa * 255 + 0.5f));
	}

	// Axis-aligned rect with exact area coverage on its edges.
	void rect(double x, double y, double rw, double rh, const RGBA &c) {
		x += ox;
		y += oy;
		if (rw < 0) { x += rw; rw = -rw; }
		if (rh < 0) { y += rh; rh = -rh; }
		const double x1 = x + rw, y1 = y + rh;
		const int ix0 = std::max(0, int(std::floor(x))), iy0 = std::max(0, int(std::floor(y)));
		const int ix1 = std::min(w, int(std::ceil(x1))), iy1 = std::min(h, int(std::ceil(y1)));
		for (int py = iy0; py < iy1; py++) {
			const double cy = std::min(y1, py + 1.0) - std::max(y, double(py));
			if (cy <= 0) continue;
			for (int qx = ix0; qx < ix1; qx++) {
				const double cx = std::min(x1, qx + 1.0) - std::max(x, double(qx));
				if (cx > 0) blend(qx, py, c, float(cx * cy));
			}
		}
	}

	void circle(double cx, double cy, double r, const RGBA &c) {
		cx += ox;
		cy += oy;
		const int x0 = std::max(0, int(std::floor(cx - r - 1))), x1 = std::min(w, int(std::ceil(cx + r + 1)));
		const int y0 = std::max(0, int(std::floor(cy - r - 1))), y1 = std::min(h, int(std::ceil(cy + r + 1)));
		for (int y = y0; y < y1; y++)
			for (int x = x0; x < x1; x++) {
				const double d = std::hypot(x + 0.5 - cx, y + 0.5 - cy);
				blend(x, y, c, float(std::max(0.0, std::min(1.0, r - d + 0.5))));
			}
	}

	// Even-odd polygon fill with 4x vertical supersampling.
	void poly(const std::vector<std::pair<double, double>> &pts, const RGBA &c) {
		if (pts.size() < 3) return;
		double minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
		for (auto &p : pts) {
			minx = std::min(minx, p.first + ox);
			maxx = std::max(maxx, p.first + ox);
			miny = std::min(miny, p.second + oy);
			maxy = std::max(maxy, p.second + oy);
		}
		const int y0 = std::max(0, int(std::floor(miny))), y1 = std::min(h, int(std::ceil(maxy)));
		const int x0 = std::max(0, int(std::floor(minx))), x1 = std::min(w, int(std::ceil(maxx)));
		if (x1 <= x0) return;
		std::vector<float> cov(size_t(x1 - x0));
		for (int y = y0; y < y1; y++) {
			std::fill(cov.begin(), cov.end(), 0.0f);
			for (int s = 0; s < 4; s++) {
				const double sy = y + (s + 0.5) / 4;
				std::vector<double> xs;
				for (size_t i = 0; i < pts.size(); i++) {
					const auto &a = pts[i], &b = pts[(i + 1) % pts.size()];
					const double ay = a.second + oy, by = b.second + oy;
					if ((ay <= sy) == (by <= sy)) continue;
					xs.push_back(a.first + ox + (sy - ay) / (by - ay) * (b.first - a.first));
				}
				std::sort(xs.begin(), xs.end());
				for (size_t i = 0; i + 1 < xs.size(); i += 2)
					for (int x = x0; x < x1; x++) {
						const double l = std::max(xs[i], double(x)), r = std::min(xs[i + 1], x + 1.0);
						if (r > l) cov[x - x0] += float((r - l) / 4);
					}
			}
			for (int x = x0; x < x1; x++) blend(x, y, c, cov[x - x0]);
		}
	}

	// Fill a rect with a radial gradient from c0 at the centre to c1 at radius r.
	void radial(double cx, double cy, double r, const RGBA &c0, const RGBA &c1, double x, double y, double rw, double rh) {
		const int ix0 = std::max(0, int(std::floor(x + ox))), iy0 = std::max(0, int(std::floor(y + oy)));
		const int ix1 = std::min(w, int(std::ceil(x + rw + ox))), iy1 = std::min(h, int(std::ceil(y + rh + oy)));
		for (int py = iy0; py < iy1; py++)
			for (int qx = ix0; qx < ix1; qx++) {
				const double t = std::min(1.0, std::hypot(qx + 0.5 - (cx + ox), py + 0.5 - (cy + oy)) / r);
				const RGBA c{float(c0.r + (c1.r - c0.r) * t), float(c0.g + (c1.g - c0.g) * t), float(c0.b + (c1.b - c0.b) * t),
					float(c0.a + (c1.a - c0.a) * t)};
				blend(qx, py, c, 1);
			}
	}
};

} // namespace sentinel::raster

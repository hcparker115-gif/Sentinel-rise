#include "view.h"

#include "../render/raster.h"
#include "../sim/sim_impl.h"

#include <algorithm>
#include <godot_cpp/classes/time.hpp>

#include <cmath>

using namespace godot;

namespace sentinel {

namespace {

const char *TILE_COLOR[15] = {"#121418", "#1e2127", "#2c3036", "#14251a", "#0a1524", "#132116", "#1b2716", "#2a2a2e",
	"#26252a", "#30353c", "#363b43", "#3a2d14", "#252a31", "#2b2922", "#2e2924"};  // Vt
const char *ROOF[6] = {"#565a61", "#60646b", "#6b6f76", "#767a81", "#81858c", "#8c9097"};  // Bt
const double PI = M_PI;
inline bool truthy(double v) { return v != 0 && v == v; }

const char *tile_color(int t) { return t >= 0 && t < 15 ? TILE_COLOR[t] : "#222"; }

void rgb_of(const char *hex, uint8_t *o) {
	const unsigned v = unsigned(std::strtoul(hex + 1, nullptr, 16));
	o[0] = (v >> 16) & 255;
	o[1] = (v >> 8) & 255;
	o[2] = v & 255;
}

// `tn`: one building, baked into a ground chunk.
void bake_building(raster::Canvas &e, const Building &t, int i) {
	using raster::parse;
	const double s = t.x * i, a = t.y * i, n = t.w * i, o = t.h * i, d = std::min(o * 0.8, t.ht * i * 0.55);
	e.rect(s + 2, a + 2, n, o, parse("rgba(0,0,0,0.45)"));
	e.rect(s, a + o - d, n, d, parse(t.kind == "barn" ? "#3a332c" : "#2a2e34"));
	if (t.kind != "barn") {
		const auto lit = parse("rgba(255,205,130,0.75)");
		for (double c = a + o - d + 2; c < a + o - 2; c += 4)
			for (double l = s + 2; l < s + n - 2; l += 3)
				if (raster::hash01(l, c) < 0.18) e.rect(l, c, 1.5, 1.5, lit);
	}
	const char *r = t.kind == "barn" ? "#5a4c40" : t.kind == "shed" ? "#4c535c" : ROOF[std::min(5, t.ht)];
	e.rect(s, a - d, n, o, parse(r));
	e.rect(s, a - d, n, 1, parse("rgba(255,255,255,0.10)"));
	e.rect(s, a - d + o - 1, n, 1, parse("rgba(0,0,0,0.25)"));
	if (t.kind == "shed")
		e.rect(s, a - d + o / 2, n, 1, parse("rgba(0,0,0,0.2)"));
	else if (n > 2.5 * i && o > 2 * i && raster::hash01(t.x, t.y) < 0.5)
		e.rect(s + n * 0.3, a - d + o * 0.3, n * 0.25, o * 0.25, parse("rgba(0,0,0,0.22)"));
}

// Trails are added premultiplied with alpha 255, so "empty" is opaque black.
void clear_opaque_black(PackedByteArray &px) {
	uint8_t *p = px.ptrw();
	for (int64_t i = 0; i < px.size(); i += 4) {
		p[i] = p[i + 1] = p[i + 2] = 0;
		p[i + 3] = 255;
	}
}

Ref<ImageTexture> texture_of(const PackedByteArray &px, int w, int h) {
	Ref<Image> img = Image::create_from_data(w, h, false, Image::FORMAT_RGBA8, px);
	return ImageTexture::create_from_image(img);
}

} // namespace

double tile_hash(double e, double t) { return raster::hash01(e, t); }

Ref<Texture2D> glow_sprite(const std::string &color, const std::string &core) {
	const Color c = css(color), k = css(core);
	struct Stop { double t; Color c; };
	const Stop stops[4] = {{0, k}, {0.12, Color(c.r, c.g, c.b, 1)}, {0.35, Color(c.r, c.g, c.b, 0.35)}, {1, Color(c.r, c.g, c.b, 0)}};
	PackedByteArray px;
	px.resize(64 * 64 * 4);
	for (int y = 0; y < 64; y++)
		for (int x = 0; x < 64; x++) {
			const double t = std::min(1.0, std::hypot(x + 0.5 - 32, y + 0.5 - 32) / 32);
			int i = 0;
			while (i < 2 && t > stops[i + 1].t) i++;
			const double f = (t - stops[i].t) / (stops[i + 1].t - stops[i].t);
			const Color v = stops[i].c.lerp(stops[i + 1].c, float(f));
			uint8_t *p = px.ptrw() + (y * 64 + x) * 4;
			p[0] = uint8_t(v.r * 255 + 0.5);
			p[1] = uint8_t(v.g * 255 + 0.5);
			p[2] = uint8_t(v.b * 255 + 0.5);
			p[3] = uint8_t(v.a * 255 + 0.5);
		}
	return texture_of(px, 64, 64);
}

void hp_bar(Ctx2D &e, double t, double i, double s, double a, const std::string &n) {  // kt
	e.fillStyle("rgba(0,0,0,0.7)");
	e.fillRect(t - s / 2 - 0.05, i - 0.05, s + 0.1, 0.3);
	e.fillStyle(a < 0.3 ? "#e0574b" : n);
	e.fillRect(t - s / 2, i, s * std::max(0.0, a), 0.2);
}

void hp_bar_px(Ctx2D &e, double t, double i, double s, double a, const std::string &n) {  // en
	e.fillStyle("rgba(0,0,0,0.7)");
	e.fillRect(t - s / 2 - 1, i - 1, s + 2, 4);
	e.fillStyle(a < 0.3 ? "#e0574b" : n);
	e.fillRect(t - s / 2, i, s * std::max(0.0, a), 2);
}

void draw_roof(Ctx2D &e, double t, double i, double s, double a, const Sim::Roof &n, const Ref<Texture2D> &o, bool d,
	const std::string &r) {  // qa
	const double c = i - n.lift;
	e.strokeStyle(r);
	e.lineWidth(0.12);
	e.strokeRect(t + 0.1, c + 0.1, s - 0.2, a - 0.2);
	const int guns = int(n.guns);
	const int l = std::min(guns, std::max(1, int(std::floor(s))));
	for (int u = 0; u < guns; u++) {
		const double h = t + ((u % l) + 0.5) * (s / l),
					 m = c + a / 2 + (std::floor(double(u) / l) - (std::ceil(double(guns) / l) - 1) / 2) * 0.8;
		e.fillStyle("#1e242c");
		e.beginPath();
		e.arc(h, m, 0.32, 0, PI * 2);
		e.fill();
		e.strokeStyle("#8fe8ff");
		e.lineWidth(0.08);
		e.stroke();
		e.lighter(true);
		e.drawImage(o, h - 0.7, m - 0.7, 1.4, 1.4);
		e.lighter(false);
	}
	if (d) {
		e.strokeStyle("rgba(127,232,255,0.55)");
		e.lineWidth(0.12);
		e.setLineDash({0.6, 0.4});
		e.beginPath();
		e.arc(t + s / 2, i + a / 2, n.range, 0, PI * 2);
		e.stroke();
		e.setLineDash({});
	}
}

void draw_spire(Ctx2D &e, double t, double i, double s, double a, double n, const Ref<Texture2D> &o) {  // Rs
	e.fillStyle("#20262e");
	e.beginPath();
	for (int c = 0; c < 8; c++) {
		const double l = (c / 8.0) * PI * 2 + PI / 8;
		e.lineTo(t + std::cos(l) * s, i + std::sin(l) * s * 0.8);
	}
	e.closePath();
	e.fill();
	e.strokeStyle("#4fd8ff");
	e.lineWidth(0.12);
	e.stroke();
	const double d = i - n;
	e.fillStyle("#2c3440");
	e.beginPath();
	e.moveTo(t - s * 0.35, i);
	e.lineTo(t, d);
	e.lineTo(t + s * 0.35, i);
	e.closePath();
	e.fill();
	e.strokeStyle("#8fe8ff");
	e.lineWidth(0.1);
	e.beginPath();
	e.moveTo(t, i);
	e.lineTo(t, d);
	e.stroke();
	e.lighter(true);
	const double r = s * (2.4 + 0.2 * std::sin(a * 3));
	e.drawImage(o, t - r, d - r, r * 2, r * 2);
	e.drawImage(o, t - s * 1.5, i - s * 1.5, s * 3, s * 3);
	e.lighter(false);
}

void draw_fracture(Ctx2D &e, double t, double i, int s, double a, bool n, const Ref<Texture2D> &o) {  // an
	const double d = tile_hash(s, 7) * PI;
	e.lighter(true);
	const double r = 6 + std::sin(a * 3 + s) * 0.6;
	e.drawImage(o, t - r, i - r, r * 2, r * 2);
	e.lighter(false);
	auto c = [&](double l, double u, double h, double m, double b) {
		e.save();
		e.translate(t + l, i + u);
		e.rotate(b);
		e.fillStyle(n ? "#ffffff" : "#120820");
		e.strokeStyle("#c58bff");
		e.lineWidth(0.14);
		e.beginPath();
		e.moveTo(-h, 0);
		e.lineTo(-h * 0.2, -m);
		e.lineTo(h, 0);
		e.lineTo(h * 0.1, m);
		e.closePath();
		e.fill();
		e.stroke();
		e.strokeStyle("rgba(230,200,255,0.8)");
		e.lineWidth(0.08);
		e.beginPath();
		e.moveTo(-h * 0.8, 0);
		e.lineTo(h * 0.8, 0);
		e.stroke();
		e.restore();
	};
	c(0, 0, 3, 0.8, d);
	c(1.2, 0.9, 1.6, 0.5, d + 0.5);
	c(-1.1, -0.8, 1.4, 0.45, d - 0.4);
}

void draw_struct(Ctx2D &e, Sim &g, const std::string &t, double i, double s, double a, double n, double o,
	const Ref<Texture2D> &d) {  // Kt
	auto r = [&](const char *l, const char *u, double h = 0.45) {
		e.fillStyle("rgba(0,0,0,0.4)");
		e.fillRect(i + 0.1, s + 0.1, a, n);
		e.fillStyle(u);
		e.fillRect(i, s + n - h, a, h);
		e.fillStyle(l);
		e.fillRect(i, s - h, a, n);
		e.fillStyle("#4fd8ff");
		e.fillRect(i, s + n - h - 0.06, a, 0.1);
	};
	auto c = [&](auto &&l) {
		e.save();
		e.translate(i + a / 2, s + n / 2 - 0.45);
		e.strokeStyle("#e9f6ff");
		e.fillStyle("#e9f6ff");
		e.lineWidth(0.14);
		l();
		e.restore();
	};
	if (t == "barracks") {
		r("#4b5564", "#272d35");
		c([&] {
			e.beginPath();
			e.moveTo(-0.6, 0.1);
			e.lineTo(0, -0.35);
			e.lineTo(0.6, 0.1);
			e.moveTo(-0.6, 0.45);
			e.lineTo(0, 0);
			e.lineTo(0.6, 0.45);
			e.stroke();
		});
	} else if (t == "depot") {
		r("#5a5446", "#2c2a24");
		c([&] {
			e.strokeRect(-0.45, -0.35, 0.9, 0.7);
			e.beginPath();
			e.moveTo(-0.45, -0.35);
			e.lineTo(0.45, 0.35);
			e.moveTo(0.45, -0.35);
			e.lineTo(-0.45, 0.35);
			e.stroke();
		});
	} else if (t == "workshop") {
		r("#545a5e", "#2a2d30");
		c([&] {
			e.beginPath();
			e.arc(0, 0, 0.38, 0, PI * 2);
			e.stroke();
			for (int l = 0; l < 6; l++) {
				const double u = (l / 6.0) * PI * 2;
				e.beginPath();
				e.moveTo(std::cos(u) * 0.38, std::sin(u) * 0.38);
				e.lineTo(std::cos(u) * 0.6, std::sin(u) * 0.6);
				e.stroke();
			}
		});
	} else if (t == "medtent") {
		r("#8a8f96", "#4a4e54");
		c([&] {
			e.fillStyle("#ff6a5a");
			e.fillRect(-0.12, -0.45, 0.24, 0.9);
			e.fillRect(-0.45, -0.12, 0.9, 0.24);
		});
	} else if (t == "radio") {
		r("#3e4a52", "#20272c");
		c([&] {
			e.beginPath();
			e.moveTo(-0.35, 0.5);
			e.lineTo(0, -0.7);
			e.lineTo(0.35, 0.5);
			e.moveTo(-0.2, 0);
			e.lineTo(0.2, 0);
			e.stroke();
			e.strokeStyle("#9fe8c8");
			e.lineWidth(0.08);
			for (int l = 0; l < 3; l++) {
				const double u = std::fmod(o * 0.6 + l / 3.0, 1.0);
				e.globalAlpha((1 - u) * 0.9);
				e.beginPath();
				e.arc(0, -0.7, 0.3 + u * 1.6, -2.4, -0.7);
				e.stroke();
				e.beginPath();
				e.arc(0, -0.7, 0.3 + u * 1.6, -2.44 - 1.7, -0.7 - 1.7 - 0.04);
				e.stroke();
			}
			e.globalAlpha(1);
		});
	} else if (t == "airfield") {
		r("#3a4049", "#1e2329", 0.3);
		e.fillStyle("#23282f");
		e.fillRect(i + 0.3, s + n / 2 - 0.75, a - 0.6, 1);
		e.fillStyle("#eaf2ff");
		for (int l = 0; l < 5; l++) e.fillRect(i + 0.55 + (l * (a - 1.1)) / 5, s + n / 2 - 0.3, 0.35, 0.1);
		e.fillStyle("#c8d6ff");
		e.fontSize = 0.9;
		e.fontBold = true;
		e.textAlign = Ctx2D::CENTER;
		e.textBaseline = Ctx2D::MIDDLE;
		e.fillText("\xe2\x9c\x88", i + a / 2, s + n / 2 - 0.75);
		e.textBaseline = Ctx2D::ALPHABETIC;
	} else if (t == "motorpool") {
		r("#434b55", "#23282e");
		c([&] {
			for (double l : {-0.5, 0.5}) {
				e.beginPath();
				e.arc(l, 0.2, 0.3, 0, PI * 2);
				e.stroke();
			}
			e.beginPath();
			e.moveTo(-0.9, -0.2);
			e.lineTo(0.9, -0.2);
			e.stroke();
		});
	} else if (t == "wall") {
		e.fillStyle("#5e6670");
		e.fillRect(i, s + 0.55, a, 0.45);
		e.fillStyle("#8d96a1");
		e.fillRect(i, s, a, 0.6);
		e.fillStyle("#4fd8ff");
		e.fillRect(i, s, a, 0.08);
	} else if (t == "zgate") {
		e.fillStyle("#2a3442");
		e.fillRect(i, s, a, n);
		e.fillStyle("#4fd8ff");
		e.fillRect(i + 0.15, s + 0.4, a - 0.3, 0.2);
		e.fillStyle("rgba(79,216,255,0.25)");
		e.fillRect(i + 0.1, s + 0.1, a - 0.2, n - 0.2);
	} else if (t == "barricade") {
		e.fillStyle("#6a5038");
		e.fillRect(i + 0.08, s + 0.25, a - 0.16, n - 0.5);
		e.strokeStyle("#2e2218");
		e.lineWidth(0.1);
		e.beginPath();
		e.moveTo(i + 0.15, s + 0.3);
		e.lineTo(i + a - 0.15, s + n - 0.3);
		e.moveTo(i + a - 0.15, s + 0.3);
		e.lineTo(i + 0.15, s + n - 0.3);
		e.stroke();
	} else if (t == "mortar") {
		const double l = i + a / 2, u = s + n / 2;
		e.fillStyle("#2a2720");
		e.beginPath();
		e.arc(l, u, a * 0.48, 0, PI * 2);
		e.fill();
		e.strokeStyle("#7a6a4a");
		e.lineWidth(0.22);
		e.setLineDash({0.3, 0.12});
		e.beginPath();
		e.arc(l, u, a * 0.42, 0, PI * 2);
		e.stroke();
		e.setLineDash({});
		e.fillStyle("#4a4f57");
		e.beginPath();
		e.arc(l, u, 0.42, 0, PI * 2);
		e.fill();
		e.fillStyle("#111");
		e.beginPath();
		e.arc(l + 0.12, u - 0.12, 0.2, 0, PI * 2);
		e.fill();
		e.strokeStyle("#ffcf6b");
		e.lineWidth(0.08);
		e.beginPath();
		e.arc(l, u, a * 0.48, 0, PI * 2);
		e.stroke();
	} else if (t == "evac") {
		e.fillStyle("rgba(58,45,20,0.8)");
		e.fillRect(i, s, a, n);
		e.strokeStyle("#ffcf7a");
		e.lineWidth(0.15);
		e.strokeRect(i + 0.15, s + 0.15, a - 0.3, n - 0.3);
		e.beginPath();
		e.arc(i + a / 2, s + n / 2, std::min(a, n) * 0.4, 0, PI * 2);
		e.stroke();
	} else if (t == "spikes") {
		e.fillStyle("rgba(120,180,230,0.16)");
		e.fillRect(i, s, a, n);
		e.strokeStyle("#9fd0ff");
		e.lineWidth(0.06);
		for (int l = 0; l < a * n * 3; l++) {
			const double u = i + tile_hash(l, 1) * a, h = s + tile_hash(l, 2) * n;
			e.beginPath();
			e.moveTo(u - 0.12, h + 0.15);
			e.lineTo(u, h - 0.18);
			e.lineTo(u + 0.12, h + 0.15);
			e.stroke();
		}
	} else if (t == "nest" || t == "autocannon" || t == "bunker" || t == "sniper" || t == "cannon" || t == "lance" ||
			   t == "flamer" || t == "tesla" || t == "storm" || t == "rockets" || t == "howitzer" || t == "stasis" ||
			   t == "repulsor" || t == "aegis") {
		const StructDef &def = g.S(t);
		const std::string lc = def.look_c.empty() ? "#4fd8ff" : def.look_c, lg = def.look_g.empty() ? "?" : def.look_g;
		const double u = i + a / 2, h = s + n / 2, m = std::min(a, n) * 0.46;
		const bool b = a > 1 || t == "bunker";
		e.fillStyle("rgba(0,0,0,0.4)");
		e.fillRect(i + 0.1, s + 0.1, a, n);
		e.fillStyle("#1e242c");
		if (b) e.fillRect(i + 0.05, s + 0.05, a - 0.1, n - 0.1);
		else {
			e.beginPath();
			e.arc(u, h, m, 0, PI * 2);
			e.fill();
		}
		e.strokeStyle(lc);
		e.lineWidth(0.1);
		if (b) e.strokeRect(i + 0.1, s + 0.1, a - 0.2, n - 0.2);
		else {
			e.beginPath();
			e.arc(u, h, m, 0, PI * 2);
			e.stroke();
		}
		if (t == "stasis") {
			e.fillStyle("rgba(159,224,255,0.07)");
			e.beginPath();
			e.arc(u, h, g.S("stasis").range, 0, PI * 2);
			e.fill();
		}
		if (t == "storm" || t == "tesla") {
			e.strokeStyle(lc);
			e.lineWidth(0.06);
			e.beginPath();
			e.moveTo(u, h - m * 0.9);
			e.lineTo(u - m * 0.3, h);
			e.lineTo(u + m * 0.3, h);
			e.lineTo(u, h + m * 0.9);
			e.stroke();
		}
		e.lighter(true);
		const double f = m * 1.8;
		e.drawImage(d, u - f, h - f, f * 2, f * 2);
		e.lighter(false);
		e.fillStyle("#eaf6ff");
		e.fontSize = std::min(a, n) * 0.55;
		e.fontBold = true;
		e.textAlign = Ctx2D::CENTER;
		e.textBaseline = Ctx2D::MIDDLE;
		e.fillText(lg, u, h + 0.03);
		e.textBaseline = Ctx2D::ALPHABETIC;
	} else if (t == "turret" || t == "tower" || t == "arc" || t == "light") {
		const double l = i + a / 2, u = s + n / 2;
		e.fillStyle("#1e242c");
		e.beginPath();
		e.arc(l, u, 0.45, 0, PI * 2);
		e.fill();
		e.strokeStyle(t == "tower" ? "#bfffe0" : "#4fd8ff");
		e.lineWidth(0.1);
		e.stroke();
		if (t == "tower") {
			e.fillStyle("#2c3440");
			e.fillRect(l - 0.18, u - 1.2, 0.36, 1.2);
		}
		if (t == "light") {
			e.fillStyle("rgba(159,208,255,0.06)");
			e.beginPath();
			e.arc(l, u, g.S("light").range, 0, PI * 2);
			e.fill();
		}
		e.lighter(true);
		const double h = t == "light" ? 2.2 : 1.1;
		e.drawImage(d, l - h, u - (t == "tower" ? 1.2 : 0) - h, h * 2, h * 2);
		e.lighter(false);
	} else if (t == "mine") {
		e.fillStyle("#3a3a2a");
		e.beginPath();
		e.arc(i + 0.5, s + 0.5, 0.22, 0, PI * 2);
		e.fill();
		e.fillStyle(std::sin(o * 6) > 0 ? "#ff6a5a" : "#6a2a2a");
		e.fillRect(i + 0.45, s + 0.45, 0.1, 0.1);
	} else if (t == "spire") {
		draw_spire(e, i + a / 2, s + n / 2, 0.95, o, 3.2, d);
	}
}

// ------------------------------------------------------------------ View

Pt2 View::world_to_screen(double x, double y) const {
	const double s = PX_PER_TILE * cam.z;
	return {(x - cam.x) * s + width / 2, (y - cam.y) * s + height / 2};
}

Pt2 View::screen_to_world(double x, double y) const {
	const double s = PX_PER_TILE * cam.z;
	return {(x - width / 2) / s + cam.x, (y - height / 2) / s + cam.y};
}

void View::upload(Ref<ImageTexture> &tex, const PackedByteArray &px, int w, int h) {
	Ref<Image> img = Image::create_from_data(w, h, false, Image::FORMAT_RGBA8, px);
	if (tex.is_valid() && tex->get_width() == w && tex->get_height() == h) tex->update(img);
	else tex = ImageTexture::create_from_image(img);
}

void View::bake(Sim &t) {
	g = &t;
	const int i = t.map.w, s = t.map.h;
	ncx = (i + CHUNK - 1) / CHUNK;
	ncy = (s + CHUNK - 1) / CHUNK;
	chunks.clear();
	lru.clear();
	razedSeen = 0;
	trailStage = -1;
	byChunk.assign(size_t(ncx) * ncy, {});
	for (size_t r = 0; r < t.map.buildings.size(); r++) {
		const Building &d = t.map.buildings[r];
		const int c = int(std::floor(double(d.x) / CHUNK)), l = int(std::floor(double(d.x + d.w - 1) / CHUNK)),
				  u = int(std::floor(double(d.y - 4) / CHUNK)), h = int(std::floor(double(d.y + d.h) / CHUNK));
		for (int m = std::max(0, u); m <= std::min(ncy - 1, h); m++)
			for (int b = c; b <= l; b++) byChunk[size_t(m) * ncx + b].push_back(int(r));
	}
	const size_t n = size_t(i) * s * 4;
	lockPx.resize(int64_t(n));
	lockPx.fill(0);
	zonePx.resize(int64_t(n));
	zonePx.fill(0);
	trailPx.resize(int64_t(n));
	clear_opaque_black(trailPx);
	miniPx.resize(int64_t(n));
	lockStage = -1;
	zoneVer = -1;
	for (size_t d = 0; d < size_t(i) * s; d++) {
		const int r = t.map.tiles[d], c = t.map.bldg_at[d];
		const char *col = r == BLDG ? ROOF[std::min(5, c >= 0 ? t.map.buildings[c].ht : 1)]
						  : (r == ROAD || r == BRIDGE || r == PIER) ? "#2c3139"
																	: tile_color(r);
		uint8_t *p = miniPx.ptrw() + d * 4;
		rgb_of(col, p);
		p[3] = 255;
	}
	upload(miniBase, miniPx, i, s);
	upload(lockC, lockPx, i, s);
	upload(zoneC, zonePx, i, s);
	upload(trailC, trailPx, i, s);
	if (spr.civ.is_null()) {
		spr.civ = glow_sprite("#ffc861", "#fff6dc");
		spr.shelter = glow_sprite("#cfe6ff", "#ffffff");
		spr.hive = glow_sprite("#b15cff", "#f0d8ff");
		spr.unit = glow_sprite("#3fd8ff", "#e8fcff");
		spr.hero = glow_sprite("#7fc4ff", "#ffffff");
		spr.gold = glow_sprite("#ffb347", "#fff2cc");
		spr.frac = glow_sprite("#9b4dff", "#e6ccff");
		spr.red = glow_sprite("#ff5a4a", "#ffe0dc");
		spr.mut = glow_sprite("#ff3d9a", "#ffe0f0");
		spr.fire = glow_sprite("#ff6a1a", "#fff0b0");
	}
}

Ref<ImageTexture> View::chunk(int t, int i) {
	const int s = i * ncx + t;
	auto it = chunks.find(s);
	if (it != chunks.end()) {
		lru.splice(lru.end(), lru, it->second.second);
		return it->second.first;
	}
	if (chunks.size() >= MAX_CHUNKS) {
		chunks.erase(lru.front());
		lru.pop_front();
	}
	const uint64_t t0 = Time::get_singleton()->get_ticks_usec();
	const Sim &n = *g;
	const int o = n.map.w, d = n.map.h;
	const auto &r = n.map.tiles;
	const int c = t * CHUNK, l = i * CHUNK, u = std::min(o, c + CHUNK), h = std::min(d, l + CHUNK);
	raster::Canvas b((u - c) * TILE_PX, (h - l) * TILE_PX);
	b.ox = -c * TILE_PX;
	b.oy = -l * TILE_PX;
	const int f = TILE_PX;
	using raster::parse;
	const auto field = parse("rgba(70,100,50,0.25)"), water = parse("rgba(90,140,200,0.18)"), rail = parse("#4c4c52"),
			   tie = parse("#35353a"), cliff_hi = parse("rgba(140,140,150,0.18)"), shade = parse("rgba(0,0,0,0.35)"),
			   plank = parse("rgba(0,0,0,0.25)"), gate = parse("rgba(255,190,90,0.25)"), rubble = parse("#3d3630"),
			   rubble_sh = parse("rgba(0,0,0,0.3)"), tree_sh = parse("#0e1a10"), bush = parse("#1e3a24");
	for (int gy = l; gy < h; gy++)
		for (int v = c; v < u; v++) {
			const int M = r[size_t(gy) * o + v];
			const double $ = v * f, T = gy * f, W = raster::hash01(v, gy);
			b.rect($, T, f, f, raster::shade(tile_color(M), 0.93 + W * 0.14));
			if (M == FIELD) {
				for (int L = 1; L < f; L += 3) b.rect($, T + L, f, 1, field);
			} else if (M == TREE) {
				b.circle($ + f / 2.0 + 1, T + f / 2.0 + 1, f * 0.5, tree_sh);
				b.circle($ + f / 2.0, T + f / 2.0, f * 0.45, raster::shade("#1f3a22", 0.8 + W * 0.4));
			} else if (M == PARK && W < 0.15) {
				b.circle($ + f / 2.0, T + f / 2.0, f * 0.4, bush);
			} else if (M == WATER) {
				if (W < 0.25) b.rect($ + W * 20, T + f / 2.0, 4, 1, water);
			} else if (M == RAIL) {
				b.rect($, T + 2, f, 1, rail);
				b.rect($, T + f - 3, f, 1, rail);
				for (int L = 0; L < f; L += 3) b.rect($ + L, T + 1, 1, f - 2, tie);
			} else if (M == CLIFF) {
				b.rect($, T, f, 1, cliff_hi);
				b.rect($, T + f - 3, f, 3, shade);
			} else if (M == PIER || M == BRIDGE) {
				for (int L = 2; L < f; L += 3) b.rect($, T + L, f, 1, plank);
			} else if (M == GATE) {
				b.rect($ + 1, T + 1, f - 2, f - 2, gate);
			} else if (M == RUBBLE) {
				for (int L = 0; L < 3; L++)
					b.rect($ + raster::hash01(v + L, gy) * (f - 3), T + raster::hash01(v, gy + L) * (f - 3), 2 + W * 2, 2, rubble);
				b.rect($ + W * 4, T + f - 3, 3, 2, rubble_sh);
			}
		}
	const auto lamp0 = parse("rgba(255,190,120,0.22)"), lamp1 = parse("rgba(255,190,120,0)"), bulb = parse("rgba(255,226,176,0.6)");
	for (int gy = l; gy < h; gy++)
		for (int v = c; v < u; v++) {
			if (r[size_t(gy) * o + v] != ROAD || raster::hash01(v, gy) >= 0.022) continue;
			const double M = v * f + f / 2.0, $ = gy * f + f / 2.0;
			b.radial(M, $, f * 1.3, lamp0, lamp1, M - f * 1.3, $ - f * 1.3, f * 2.6, f * 2.6);
			b.rect(M - 0.5, $ - 0.5, 1, 1, bulb);
		}
	const auto hull = parse("#3a4048"), deck = parse("#5a616b"), port = parse("rgba(255,210,140,0.8)");
	for (const Ship &sh : n.map.ships) {
		const double v = sh.x * f, M = sh.y * f, $ = sh.len * f;
		b.poly({{v, M}, {v + $ - 12, M}, {v + $, M + 12}, {v + $ - 12, M + 24}, {v, M + 24}}, hull);
		b.rect(v + 12, M + 6, $ * 0.4, 12, deck);
		for (double T = 16; T < $ - 16; T += 9) b.rect(v + T, M + 2, 2, 2, port);
	}
	std::vector<const Building *> y;
	for (int gi : byChunk[s])
		if (!n.bDead[gi]) y.push_back(&n.map.buildings[gi]);
	std::stable_sort(y.begin(), y.end(), [](const Building *a, const Building *bb) { return a->y + a->h < bb->y + bb->h; });
	for (const Building *gb : y) bake_building(b, *gb, f);

	PackedByteArray px;
	px.resize(int64_t(b.px.size()));
	memcpy(px.ptrw(), b.px.data(), b.px.size());
	Ref<ImageTexture> tex = texture_of(px, b.w, b.h);
	lru.push_back(s);
	chunks[s] = {tex, std::prev(lru.end())};
	chunks_baked++;
	bake_ms += (Time::get_singleton()->get_ticks_usec() - t0) / 1000.0;
	return tex;
}

void View::wreckage() {
	Sim &t = *g;
	if (razedSeen >= t.razed.size()) return;
	uint8_t rub[3];
	rgb_of(TILE_COLOR[RUBBLE], rub);
	for (; razedSeen < t.razed.size(); razedSeen++) {
		const Building &s = t.map.buildings[t.razed[razedSeen]];
		for (int y = s.y; y < s.y + s.h; y++)
			for (int x = s.x; x < s.x + s.w; x++) {
				if (x < 0 || y < 0 || x >= t.map.w || y >= t.map.h) continue;
				uint8_t *p = miniPx.ptrw() + (size_t(y) * t.map.w + x) * 4;
				p[0] = rub[0];
				p[1] = rub[1];
				p[2] = rub[2];
				p[3] = 255;
			}
		miniDirty = true;
		for (int a = int(std::floor(double(s.y - 4) / CHUNK)); a <= int(std::floor(double(s.y + s.h) / CHUNK)); a++)
			for (int n = int(std::floor(double(s.x) / CHUNK)); n <= int(std::floor(double(s.x + s.w - 1) / CHUNK)); n++) {
				auto it = chunks.find(a * ncx + n);
				if (it == chunks.end()) continue;
				lru.erase(it->second.second);
				chunks.erase(it);
			}
	}
	if (miniDirty) {
		upload(miniBase, miniPx, t.map.w, t.map.h);
		miniDirty = false;
	}
}

void View::overlays() {
	Sim &t = *g;
	const int i = t.map.w, s = t.map.h;
	wreckage();
	if (lockStage != t.stage) {
		lockStage = t.stage;
		uint8_t *n = lockPx.ptrw();
		const auto &so = t.map.stage_of;
		const int st = t.stage;
		for (int o = 0; o < i * s; o++) {
			uint8_t *p = n + size_t(o) * 4;
			if (so[o] <= st) {
				p[0] = p[1] = p[2] = p[3] = 0;
				continue;
			}
			const bool edge = (o % i > 0 && so[o - 1] <= st) || (o % i < i - 1 && so[o + 1] <= st) ||
							  (o >= i && so[o - i] <= st) || (o < i * (s - 1) && so[o + i] <= st);
			// Premultiplied by alpha (drawn with a premultiplied blend).
			if (edge) {
				p[0] = 170 * 220 / 255;
				p[1] = 90 * 220 / 255;
				p[2] = 255 * 220 / 255;
				p[3] = 220;
			} else {
				p[0] = 3 * 168 / 255;
				p[1] = 4 * 168 / 255;
				p[2] = 8 * 168 / 255;
				p[3] = 168;
			}
		}
		upload(lockC, lockPx, i, s);
	}
	if (zoneVer != t.zoneVer) {
		zoneVer = t.zoneVer;
		const int a = t.zoneRect.x0, n = t.zoneRect.y0, o = t.zoneRect.w, d = t.zoneRect.h;
		if (o <= 0 || d <= 0) return;
		uint8_t *px = zonePx.ptrw();
		for (int l = 0; l < d; l++)
			for (int u = 0; u < o; u++) {
				const int x = u + a, y = l + n;
				if (x < 0 || y < 0 || x >= i || y >= s) continue;
				uint8_t *p = px + (size_t(y) * i + x) * 4;
				if (t.zone[size_t(y) * i + x]) {
					p[0] = 61;
					p[1] = 160;
					p[2] = 255;
					p[3] = 60;
				} else
					p[0] = p[1] = p[2] = p[3] = 0;
			}
		upload(zoneC, zonePx, i, s);
	}
}

void View::trails(double dt) {
	trailT += dt;
	if (trailT < 0.25) return;
	trailT = 0;
	Sim &t = *g;
	const int s = t.map.w;
	const Pt2 a = screen_to_world(0, 0), n = screen_to_world(width, height);
	const int o = std::max(t.win.x0, int(std::floor(a.x)) - 2), d = std::max(t.win.y0, int(std::floor(a.y)) - 2);
	const int r = std::min(t.win.x0 + t.win.w, int(std::ceil(n.x)) + 2) - o,
			  c = std::min(t.win.y0 + t.win.h, int(std::ceil(n.y)) + 2) - d;
	if (r <= 0 || c <= 0) return;
	if (trailStage != t.stage) {
		trailStage = t.stage;
		clear_opaque_black(trailPx);
	}
	uint8_t *u = trailPx.ptrw();
	for (int h = 0; h < c; h++)
		for (int m = 0; m < r; m++) {
			const int x = m + o, y = h + d;
			if (x < 0 || y < 0 || x >= s || y >= t.map.h) continue;
			const size_t b = size_t(y) * s + x;
			uint8_t *f = u + b * 4;
			const double hy = std::min(1.0, double(t.hiveTrail[b]) * 0.18), cg = std::min(1.0, double(t.civTrail[b]) * 0.35);
			// Stored premultiplied with alpha 255: drawn additively, so rgb * a is what lands.
			const double al = std::floor((hy >= cg ? hy * 190 : cg * 150) + 0.5) / 255;
			const double R = hy >= cg ? 170 : 255, G = hy >= cg ? 70 : 196, B = hy >= cg ? 255 : 100;
			f[0] = uint8_t(R * al + 0.5);
			f[1] = uint8_t(G * al + 0.5);
			f[2] = uint8_t(B * al + 0.5);
			f[3] = 255;
		}
	upload(trailC, trailPx, s, t.map.h);
}

void View::draw(Ctx2D &a, Sim &tg, const ViewUI &s, double i) {
	Sim &t = tg;
	if (g != &tg) bake(tg);
	this->t += i;
	const double o = PX_PER_TILE * cam.z, d = width, r = height;
	auto c = [&](double p) { return (p - cam.x) * o + d / 2; };
	auto l = [&](double p) { return (p - cam.y) * o + r / 2; };
	a.setTransform(1, 0, 0, 1, 0, 0);
	a.lighter(false);
	a.fillStyle("#07080b");
	a.fillRect(0, 0, d, r);
	auto u = [&] { a.setTransform(o, 0, 0, o, d / 2 - cam.x * o, r / 2 - cam.y * o); };
	auto h = [&] { a.setTransform(1, 0, 0, 1, 0, 0); };
	const Pt2 m = screen_to_world(0, 0), b = screen_to_world(d, r);
	auto f = [&](double p, double S, double H = 2) { return p > m.x - H && p < b.x + H && S > m.y - H && S < b.y + H; };
	u();
	a.smoothing(true);
	const int y = std::max(0, int(std::floor(m.x / CHUNK))), gx = std::min(ncx - 1, int(std::floor(b.x / CHUNK))),
			  v = std::max(0, int(std::floor((m.y - 4) / CHUNK))), M = std::min(ncy - 1, int(std::floor((b.y + 4) / CHUNK)));
	overlays();
	if (o < MIN_DETAIL) {
		a.smoothing(o < 1.5);
		a.drawImage(miniBase, 0, 0, t.map.w, t.map.h);
		a.smoothing(true);
	} else
		for (int p = v; p <= M; p++)
			for (int S = y; S <= gx; S++) {
				Ref<ImageTexture> H = chunk(S, p);
				a.drawImage(H, S * CHUNK, p * CHUNK, H->get_width() / double(TILE_PX), H->get_height() / double(TILE_PX));
			}
	trails(i);
	const int $ = std::max(0, int(std::floor(m.x)) - 1), T = std::max(0, int(std::floor(m.y)) - 1),
			  W = std::min(t.map.w, int(std::ceil(b.x)) + 2), L = std::min(t.map.h, int(std::ceil(b.y)) + 2), F = W - $, w = L - T;
	auto k = [&](const Ref<ImageTexture> &p) {
		if (F > 0 && w > 0) a.drawImage(p, $, T, F, w, $, T, F, w);
	};
	a.smoothing(false);
	k(zoneC);
	a.smoothing(true);
	a.lighter(true);
	k(trailC);
	a.lighter(false);
	for (const Relief &p : t.map.reliefs)
		if (p.kind == "anchor" && f(p.x, p.y, 12)) draw_spire(a, p.x + 3, p.y + 3, 2.2, this->t, 9, spr.hero);
	for (auto &pp : t.structs) {
		const Structure &p = *pp;
		if (p.type != "evac" || !f(p.tx, p.ty, 12)) continue;
		const bool S = p.hp > 0 && p.built >= 1;
		const double H = p.tx + p.w / 2.0, D = p.ty + p.h / 2.0;
		a.fillStyle("rgba(58,45,20,0.9)");
		a.fillRect(p.tx, p.ty, p.w, p.h);
		a.strokeStyle("#ffcf7a");
		a.lineWidth(0.15);
		a.strokeRect(p.tx + 0.15, p.ty + 0.15, p.w - 0.3, p.h - 0.3);
		const double q = std::max(p.w, p.h) * (1.6 + 0.08 * std::sin(this->t * 2));
		if (S) {
			a.lighter(true);
			a.drawImage(spr.gold, H - q * 1.8, D - q * 1.8, q * 3.6, q * 3.6);
			a.lighter(false);
		}
		a.lineWidth(0.35);
		a.strokeStyle(S ? "#ffcf7a" : "#5a5040");
		a.beginPath();
		a.arc(H, D, std::min(p.w, p.h) * 0.4, 0, PI * 2);
		a.stroke();
		a.fillStyle(S ? "rgba(255,214,140,0.85)" : "rgba(90,80,64,0.8)");
		a.beginPath();
		a.arc(H, D, std::min(p.w, p.h) * 0.18, 0, PI * 2);
		a.fill();
		if (S)
			hp_bar(a, H, p.ty - 1.2, p.w + 1, p.hp / p.maxHp, "#ffd27a");
		else {
			a.fillStyle("#000");
			a.fillRect(p.tx, p.ty + p.h - 0.3, p.w, 0.2);
			a.fillStyle("#f2c46b");
			a.fillRect(p.tx, p.ty + p.h - 0.3, p.w * p.built, 0.2);
		}
		if (s.selStruct == p.id) {
			a.strokeStyle("#ffffff");
			a.lineWidth(0.12);
			a.strokeRect(p.tx - 0.15, p.ty - 0.15, p.w + 0.3, p.h + 0.3);
		}
	}
	const auto fires = t.fires.snapshot();
	if (!fires.empty()) {
		a.lighter(true);
		for (auto &fe : fires) {
			const int p = fe.first;
			const Building &S = t.map.buildings[p];
			if (!f(S.x, S.y, 6)) continue;
			const double H = std::min(S.h * 0.8, S.ht * 0.55), D = S.x + S.w / 2.0, q = S.y + S.h / 2.0 - H,
						 V = std::max(S.w, S.h) * (0.9 + 0.25 * std::sin(this->t * 9 + p)) + 1;
			a.drawImage(spr.fire, D - V, q - V, V * 2, V * 2);
			for (int Q = 0; Q < 3; Q++) {
				const double ee = S.x + tile_hash(p, Q) * S.w, O = S.y - H + tile_hash(Q, p) * S.h,
							 te = 0.8 + 0.4 * std::sin(this->t * 12 + Q * 2 + p);
				a.drawImage(spr.fire, ee - te, O - te, te * 2, te * 2);
			}
		}
		a.lighter(false);
	}
	const bool A = o < 9;
	std::vector<const Structure *> E, I, U;  // walls, zone gates, barricades batched at low zoom
	for (auto &pp : t.structs) {
		const Structure &p = *pp;
		if (p.type == "gate" || p.type == "evac" || !f(p.tx, p.ty, 4)) continue;
		if (A && p.built >= 1 && p.hp >= p.maxHp * 0.6 && s.selStruct != p.id &&
			(p.type == "wall" || p.type == "zgate" || p.type == "barricade")) {
			(p.type == "wall" ? E : p.type == "zgate" ? I : U).push_back(&p);
			continue;
		}
		a.globalAlpha(p.built >= 1 ? 1 : 0.45 + 0.4 * p.built);
		if (p.roof >= 0 && (p.type == "roof" || p.type == "roofmortar")) {
			const Building &S = t.map.buildings[p.roof];
			const Sim::Roof H = Sim::roof_stats(S, p.type);
			draw_roof(a, S.x, S.y, S.w, S.h, H, spr.unit, s.selStruct == p.id, p.type == "roofmortar" ? "#ffcf6b" : "#4fd8ff");
			a.globalAlpha(1);
			if (p.built < 1 || p.hp < p.maxHp)
				hp_bar(a, S.x + S.w / 2.0, S.y - H.lift - 0.5, S.w, p.built < 1 ? p.built : p.hp / p.maxHp,
					p.built < 1 ? "#f2c46b" : "#9fd0ff");
			continue;
		}
		draw_struct(a, t, p.type, p.tx, p.ty, p.w, p.h, this->t, spr.unit);
		a.globalAlpha(1);
		if (s.selStruct == p.id) {
			a.strokeStyle("#ffffff");
			a.lineWidth(0.12);
			a.strokeRect(p.tx - 0.15, p.ty - 0.15, p.w + 0.3, p.h + 0.3);
			const double S = t.S(p.type).range;
			if (truthy(S)) {
				a.strokeStyle("rgba(159,232,200,0.55)");
				a.lineWidth(std::max(0.12, 1.5 / o));
				a.setLineDash({1.2, 0.8});
				a.beginPath();
				a.arc(p.tx + p.w / 2.0, p.ty + p.h / 2.0, S, 0, PI * 2);
				a.stroke();
				a.setLineDash({});
			}
		}
		if (p.built < 1) {
			a.fillStyle("#000");
			a.fillRect(p.tx + 0.05, p.ty + p.h - 0.25, p.w - 0.1, 0.18);
			a.fillStyle("#f2c46b");
			a.fillRect(p.tx + 0.05, p.ty + p.h - 0.25, (p.w - 0.1) * p.built, 0.18);
		} else if (p.hp < p.maxHp && p.w > 1)
			hp_bar(a, p.tx + p.w / 2.0, p.ty - 0.5, p.w, p.hp / p.maxHp, "#9fd0ff");
		else if (p.hp < p.maxHp * 0.6) {
			a.fillStyle("rgba(255,90,74,0.55)");
			a.fillRect(p.tx, p.ty, p.w, 0.2);
		}
		if (!p.queue.empty() && p.built >= 1) {
			a.fillStyle("#000");
			a.fillRect(p.tx + 0.1, p.ty + p.h - 0.3, p.w - 0.2, 0.2);
			a.fillStyle("#7fe0a0");
			a.fillRect(p.tx + 0.1, p.ty + p.h - 0.3, (p.w - 0.2) * std::min(1.0, p.prog / OR(t.X(p.queue[0]).train, 10)), 0.2);
		}
	}
	if (A) {
		a.fillStyle("#8d96a1");
		for (auto *p : E) a.fillRect(p->tx, p->ty, p->w, p->h);
		a.fillStyle("#4fd8ff");
		for (auto *p : I) a.fillRect(p->tx, p->ty, p->w, p->h);
		a.fillStyle("#6a5038");
		for (auto *p : U) a.fillRect(p->tx, p->ty, p->w, p->h);
	}
	for (auto &pp : t.enemies) {
		const Enemy &p = *pp;
		if (!p.fracture || !f(p.x, p.y, 8)) continue;
		draw_fracture(a, p.x, p.y, p.id, this->t, p.flash > 0, spr.frac);
		hp_bar(a, p.x, p.y - 3.2, 4, p.hp / p.maxHp, "#c58bff");
	}
	if (!t.battle)
		for (const IPoint &p : t.sites) {
			const double S = p.x + 0.5, H = p.y + 0.5;
			a.strokeStyle("#d29bff");
			a.lineWidth(0.25);
			a.setLineDash({0.8, 0.6});
			a.beginPath();
			a.arc(S, H, 5, 0, PI * 2);
			a.stroke();
			a.setLineDash({});
			a.lighter(true);
			const double D = 4 + std::sin(this->t * 3) * 0.6;
			a.drawImage(spr.frac, S - D, H - D, D * 2, D * 2);
			a.lighter(false);
		}
	a.premultiplied(true);
	k(lockC);
	a.premultiplied(false);
	h();
	a.lighter(true);
	const double z = std::max(1.1, std::min(4.0, o * 0.16)), J = std::max(1.5, std::min(5.0, o * 0.2));
	if (o < 2.5) {
		struct Sq { double x, y, r; };
		std::vector<Sq> S, H, D, q, V, Q;
		auto ee = [&](std::vector<Sq> &O, double te, double be, double ue) { O.push_back({c(te) - ue, l(be) - ue, ue * 2}); };
		for (auto &op : t.civs) {
			const Civ &O = *op;
			if (!f(O.x, O.y)) continue;
			if ((O.state == CState::Flee || O.state == CState::Idle) && O.stage == t.stage)
				ee(S, O.x, O.y, 0.6 + std::sqrt(double(O.n)) * 0.2);
			else if (O.state == CState::Shelter)
				ee(H, O.x, O.y, 0.6 + std::sqrt(double(O.n)) * 0.2);
		}
		for (auto &op : t.enemies) {
			const Enemy &O = *op;
			if (O.fracture || !f(O.x, O.y)) continue;
			if (O.tr && O.tr->apex) ee(V, O.x, O.y, 4);
			else ee(!O.mut.empty() || O.tr ? q : D, O.x, O.y, 0.8 + std::sqrt(O.n) * 0.25);
		}
		for (auto &op : t.units)
			if (op->hp > 0 && f(op->x, op->y)) ee(Q, op->x, op->y, 1.25);
		auto put = [&](const char *col, const std::vector<Sq> &sq) {
			a.fillStyle(col);
			for (auto &e : sq) a.fillRect(e.x, e.y, e.r, e.r);
		};
		put("#ffc861", S);
		put("#cfe6ff", H);
		put("#b15cff", D);
		put("#ff3d9a", q);
		put("#ff2d7a", V);
		put("#3fd8ff", Q);
	} else {
		for (auto &pp : t.civs) {
			const Civ &p = *pp;
			if (p.state == CState::Saved || p.state == CState::Dead || p.stage > t.stage ||
				(p.stage < t.stage && p.state != CState::Shelter) || !f(p.x, p.y))
				continue;
			const Ref<Texture2D> &S = p.state == CState::Shelter ? spr.shelter : spr.civ;
			if (o >= 8) {
				const double H = z * 3.2, D = 0.25 + std::sqrt(double(p.n)) * 0.13;
				const int q = std::min(p.n, 24);
				for (int V = 0; V < q; V++) {
					const double Q = tile_hash(p.id, V) * 6.283, ee = std::sqrt(tile_hash(V, p.id)) * D;
					a.drawImage(S, c(p.x + std::cos(Q) * ee) - H / 2, l(p.y + std::sin(Q) * ee) - H / 2, H, H);
				}
			} else {
				const double H = std::min(40.0, z * 4.2 * (1 + std::sqrt(double(p.n)) * 0.25));
				a.drawImage(S, c(p.x) - H / 2, l(p.y) - H / 2, H, H);
			}
		}
		for (auto &pp : t.enemies) {
			const Enemy &p = *pp;
			if (p.fracture || !f(p.x, p.y)) continue;
			const Ref<Texture2D> &S = p.flash > 0 ? spr.shelter : !p.mut.empty() ? spr.mut : spr.hive;
			if (o >= 8 && p.n > 1) {
				const double H = std::max(1.3, std::min(8.0, o * p.def.radius * 0.55)) * 3.4, D = body_r(p);
				const int q = int(std::min(p.n, 28.0));
				for (int V = 0; V < q; V++) {
					const double Q = tile_hash(p.id, V) * 6.283 + this->t * (0.4 + tile_hash(V, 3) * 0.6),
								 ee = std::sqrt(tile_hash(V, p.id)) * D;
					a.drawImage(S, c(p.x + std::cos(Q) * ee) - H / 2, l(p.y + std::sin(Q) * ee) - H / 2, H, H);
				}
			} else {
				const double H = std::min(p.tr && p.tr->apex ? 90.0 : 48.0,
					std::max(1.3, std::min(8.0, o * p.def.radius * 0.55)) * (!p.mut.empty() ? 5.6 : 4.4) * (1 + std::sqrt(p.n) * 0.22));
				a.drawImage(S, c(p.x) - H / 2, l(p.y) - H / 2, H, H);
			}
		}
		a.lineWidth(1.5);
		for (auto &pp : t.enemies) {
			const Enemy &p = *pp;
			if (p.fracture || !f(p.x, p.y)) continue;
			const bool S = !std::isnan(p.burnUntil) && p.burnUntil > t.t, H = !std::isnan(p.frozenUntil) && p.frozenUntil > t.t,
					   D = !std::isnan(p.acidUntil) && p.acidUntil > t.t;
			if (!S && !H && !D && !p.tr) continue;
			const double q = std::max(3.0, body_r(p) * o * 1.1);
			if (p.tr && p.tr->apex) {
				a.strokeStyle("#ff2d7a");
				a.lineWidth(3);
				a.beginPath();
				a.arc(c(p.x), l(p.y), q * 1.6 + std::sin(this->t * 6) * 2, 0, 6.283);
				a.stroke();
				a.lineWidth(1.5);
			} else if (p.tr && o >= 3) {
				a.strokeStyle(!p.tr->combos.empty() ? "rgba(255,90,170,0.7)" : "rgba(200,120,255,0.45)");
				a.beginPath();
				a.arc(c(p.x), l(p.y), q * 1.15, 0, 6.283);
				a.stroke();
			}
			if (S) {
				a.fillStyle("rgba(255,120,40,0.35)");
				a.beginPath();
				a.arc(c(p.x), l(p.y), q * (0.9 + std::sin(this->t * 12 + p.id) * 0.1), 0, 6.283);
				a.fill();
			}
			if (H) {
				a.fillStyle("rgba(170,230,255,0.45)");
				a.beginPath();
				a.arc(c(p.x), l(p.y), q, 0, 6.283);
				a.fill();
			}
			if (D) {
				a.strokeStyle("rgba(150,255,90,0.6)");
				a.beginPath();
				a.arc(c(p.x), l(p.y), q * 0.8, 0, 6.283);
				a.stroke();
			}
		}
		for (auto &pp : t.units) {
			const Unit &p = *pp;
			const UnitDef &ud = t.X(p.type);
			const Kit *S = ud.kit.get();
			if (!S || p.hp <= 0 || !std::isnan(p.air) || !f(p.x, p.y) || o < 3) continue;
			a.strokeStyle(S->color);
			a.lineWidth(S->combos.size() > 2 ? 2 : 1);
			a.beginPath();
			a.arc(c(p.x), l(p.y), J * (1.4 + std::min(4.0, double(S->combos.size())) * 0.25), 0, 6.283);
			a.stroke();
		}
		for (auto &pp : t.units) {
			const Unit &p = *pp;
			if (p.hp <= 0 || !f(p.x, p.y)) continue;
			if (!std::isnan(p.air)) {
				const double q = OR(p.airT0, t.t), V = std::min(1.0, (t.t - q) / std::max(0.1, p.air - q)),
							 Q = OR(p.airX, p.x), ee = OR(p.airY, p.y);
				if (V < 0.75) {
					const double O = V / 0.75, te = c(Q + (p.x - Q) * O), be = l(ee + (p.y - ee) * O) - o * 3,
								 ue = std::atan2(p.y - ee, p.x - Q), Ge = std::max(5.0, o * 0.9);
					a.save();
					a.translate(te, be);
					a.rotate(ue);
					a.fillStyle("#c8d6ff");
					a.beginPath();
					a.moveTo(Ge, 0);
					a.lineTo(-Ge, -Ge * 0.8);
					a.lineTo(-Ge * 0.6, 0);
					a.lineTo(-Ge, Ge * 0.8);
					a.closePath();
					a.fill();
					a.restore();
				} else {
					const double O = (1 - V) / 0.25, te = c(p.x), be = l(p.y) - O * o * 3, ue = std::max(4.0, o * 0.55);
					a.strokeStyle("#eaf2ff");
					a.lineWidth(1);
					a.fillStyle("rgba(200,214,255,0.85)");
					a.beginPath();
					a.arc(te, be - ue, ue, PI, 0);
					a.fill();
					a.beginPath();
					a.moveTo(te - ue, be - ue);
					a.lineTo(te, be);
					a.lineTo(te + ue, be - ue);
					a.stroke();
					a.fillStyle("#3fd8ff");
					a.fillRect(te - 1.5, be - 1.5, 3, 3);
				}
				continue;
			}
			const bool S = t.X(p.type).hero, H = p.type == "artillery";
			const double D = (S ? std::max(3.2, std::min(11.0, o * 0.42)) : H ? J * 1.9 : J) * (S ? 3.4 : 4.4);
			a.drawImage(S ? (p.type == "anisia" ? spr.red : spr.hero) : H ? spr.gold : p.flash > 0 ? spr.shelter : spr.unit,
				c(p.x) - D / 2, l(p.y) - D / 2, D, D);
		}
	}
	a.roundCap = true;
	for (const Shot &p : t.shots) {
		if (!f(p.tx, p.ty, 12)) continue;
		a.strokeStyle(p.color);
		a.globalAlpha(std::min(1.0, p.t * 12) * 0.8);
		a.lineWidth(p.width);
		a.beginPath();
		a.moveTo(c(p.x), l(p.y));
		a.lineTo(c(p.tx), l(p.ty));
		a.stroke();
	}
	a.globalAlpha(1);
	for (const Burst &p : t.bursts) {
		if (!f(p.x, p.y, p.r + 2)) continue;
		a.strokeStyle(p.color);
		a.globalAlpha(std::min(1.0, p.t * 3));
		a.lineWidth(2);
		a.beginPath();
		a.arc(c(p.x), l(p.y), std::max(2.0, p.r * o * (1.1 - p.t)), 0, PI * 2);
		a.stroke();
	}
	a.globalAlpha(1);
	for (const Shell &p : t.shells) {
		const double S = p.t / p.dur, H = c(p.x + (p.tx - p.x) * S),
					 D = l(p.y + (p.ty - p.y) * S) - std::sin(S * PI) * o * (p.hostile ? 0.8 : 1.6), q = std::max(5.0, o * 0.6);
		a.drawImage(p.hostile ? spr.hive : spr.gold, H - q / 2, D - q / 2, q, q);
	}
	a.lighter(false);
	a.textAlign = Ctx2D::CENTER;
	a.textBaseline = Ctx2D::MIDDLE;
	for (auto &pp : t.units) {
		const Unit &p = *pp;
		if (p.hp <= 0 || !std::isnan(p.air) || !f(p.x, p.y)) continue;
		const UnitDef &def = t.X(p.type);
		const bool S = def.hero, H = s.sel.count(p.id) != 0;
		if (p.type == "artillery") {
			const double ee = c(p.x), O = l(p.y), te = std::max(4.0, std::min(10.0, o * 0.45));
			a.strokeStyle("#ffcf6b");
			a.lineWidth(1.5);
			a.strokeRect(ee - te, O - te * 0.7, te * 2, te * 1.4);
			a.beginPath();
			a.moveTo(ee, O);
			a.lineTo(ee + std::cos(p.facing) * te * 1.6, O + std::sin(p.facing) * te * 1.6);
			a.stroke();
			if (H) {
				const UnitDef &be = t.X("artillery");
				a.setLineDash({6, 5});
				a.strokeStyle("rgba(255,207,107,0.55)");
				a.beginPath();
				a.arc(ee, O, be.range * o, 0, PI * 2);
				a.stroke();
				a.strokeStyle("rgba(255,106,90,0.45)");
				a.beginPath();
				a.arc(ee, O, OR(be.minRange, 0) * o, 0, PI * 2);
				a.stroke();
				a.setLineDash({});
			}
		}
		if (!S && !H) continue;
		const double q = c(p.x), V = l(p.y), Q = S ? std::max(5.0, std::min(12.0, o * 0.5)) : std::max(3.0, J * 1.7);
		a.strokeStyle(H ? "#ffffff" : "rgba(200,230,255,0.7)");
		a.lineWidth(H ? 1.5 : 1);
		a.beginPath();
		a.arc(q, V, Q, 0, PI * 2);
		a.stroke();
		if (S) {
			a.fillStyle("#ffffff");
			a.fontSize = std::floor(Q * 1.1 + 0.5);
			a.fontBold = true;
			a.fillText(def.name.substr(0, 1), q, V - Q - Q * 0.9);
			hp_bar_px(a, q, V + Q + 3, Q * 2, p.hp / p.maxHp, "#3d8bff");
		}
	}
	a.textBaseline = Ctx2D::ALPHABETIC;
	if (o > 5) {
		a.fontSize = 12;
		a.fontBold = true;
		a.textAlign = Ctx2D::CENTER;
		for (auto &pp : t.structs) {
			const Structure &p = *pp;
			if (p.type != "evac") continue;
			const double S = c(p.tx + p.w / 2.0), H = l(p.ty + p.h + 1.6);
			if (S < -100 || S > d + 100 || H < -40 || H > r + 40) continue;
			a.fillStyle("#ffd9a0");
			a.fillText("Evacuation point", S, H);
		}
	}
	u();
	for (const Strike &p : t.strikes) {
		if (p.type == "gunship") {
			a.strokeStyle("rgba(255,226,154,0.8)");
			a.lineWidth(0.15);
			a.setLineDash({0.6, 0.4});
			a.beginPath();
			a.arc(p.x, p.y, 7, 0, PI * 2);
			a.stroke();
			a.setLineDash({});
			const double S = this->t * 1.2;
			a.fillStyle("#e9edf2");
			a.save();
			a.translate(p.x + std::cos(S) * 8, p.y + std::sin(S) * 8);
			a.rotate(S + PI);
			a.beginPath();
			a.moveTo(1, 0);
			a.lineTo(-0.8, 0.7);
			a.lineTo(-0.4, 0);
			a.lineTo(-0.8, -0.7);
			a.fill();
			a.restore();
		} else {
			a.strokeStyle(t.t < p.t ? "rgba(255,106,90,0.8)" : "rgba(255,207,107,0.9)");
			a.lineWidth(0.3);
			a.setLineDash(t.t < p.t ? std::vector<double>{0.8, 0.6} : std::vector<double>{});
			a.beginPath();
			a.moveTo(p.x, p.y - 12);
			a.lineTo(p.x, p.y + 12);
			a.stroke();
			a.setLineDash({});
		}
	}
	if (t.has_bastion && t.t < t.bastion.until) {
		a.fillStyle("rgba(127,196,255,0.14)");
		a.strokeStyle("#7fc4ff");
		a.lineWidth(0.15);
		a.beginPath();
		a.arc(t.bastion.x, t.bastion.y, 5, 0, PI * 2);
		a.fill();
		a.stroke();
	}
	std::vector<std::pair<double, double>> se;
	for (auto &pp : t.units) {
		const Unit &p = *pp;
		if (!s.sel.count(p.id) || !p.has_dest || p.hp <= 0) continue;
		const std::pair<double, double> k2{js::round(p.dest.x), js::round(p.dest.y)};
		if (std::find(se.begin(), se.end(), k2) == se.end()) se.push_back(k2);
	}
	if (!se.empty()) {
		a.fillStyle("rgba(127,232,255,0.5)");
		for (auto &p : se) a.fillRect(p.first - 0.15, p.second - 0.15, 0.3, 0.3);
	}
	if (s.has_line)
		for (const auto &p : s.line) {
			a.globalAlpha(0.6);
			draw_struct(a, t, s.line_type, p.x, p.y, 1, 1, this->t, spr.unit);
			a.globalAlpha(1);
			a.strokeStyle(p.ok ? "#7fe0a0" : "#ff6a5a");
			a.lineWidth(0.08);
			a.strokeRect(p.x, p.y, 1, 1);
		}
	if (s.has_air) {
		a.strokeStyle("#ffe29a");
		a.lineWidth(0.15);
		a.setLineDash({0.4, 0.4});
		a.beginPath();
		if (s.air_type == "gunship") a.arc(s.air_x, s.air_y, 7, 0, PI * 2);
		else {
			a.moveTo(s.air_x, s.air_y - 12);
			a.lineTo(s.air_x, s.air_y + 12);
		}
		a.stroke();
		a.setLineDash({});
	}
	if (s.has_ghost && (s.ghost_type == "roof" || s.ghost_type == "roofmortar")) {
		const int p = t.roof_at(s.ghost_tx, s.ghost_ty);
		if (p >= 0) {
			const Building &S = t.map.buildings[p];
			a.globalAlpha(0.7);
			draw_roof(a, S.x, S.y, S.w, S.h, Sim::roof_stats(S, s.ghost_type), spr.unit, true, s.ghost_ok ? "#7fe0a0" : "#ff6a5a");
			a.globalAlpha(1);
		} else {
			a.strokeStyle("#ff6a5a");
			a.lineWidth(0.1);
			a.strokeRect(s.ghost_tx, s.ghost_ty, 1, 1);
		}
	} else if (s.has_ghost) {
		const StructDef &p = t.S(s.ghost_type);
		a.globalAlpha(0.6);
		draw_struct(a, t, s.ghost_type, s.ghost_tx, s.ghost_ty, p.w, p.h, this->t, spr.unit);
		a.globalAlpha(1);
		a.strokeStyle(s.ghost_ok ? "#7fe0a0" : "#ff6a5a");
		a.lineWidth(0.1);
		a.strokeRect(s.ghost_tx, s.ghost_ty, p.w, p.h);
		if (truthy(p.range) && s.ghost_type != "mine") {
			a.strokeStyle("rgba(159,208,255,0.5)");
			a.beginPath();
			a.arc(s.ghost_tx + p.w / 2, s.ghost_ty + p.h / 2, p.range, 0, PI * 2);
			a.stroke();
		}
	}
	h();
	if (s.has_box) {
		a.strokeStyle("#9fd0ff");
		a.lineWidth(1);
		a.setLineDash({4, 3});
		a.strokeRect(s.box_x0, s.box_y0, s.box_x1 - s.box_x0, s.box_y1 - s.box_y0);
		a.setLineDash({});
	}
}

void View::minimap(Ctx2D &s, Sim &t, double W, double Hh) {
	if (g != &t) bake(t);
	const double a = t.map.w, n = t.map.h, o = W / a, d = Hh / n;
	s.smoothing(true);
	s.drawImage(miniBase, 0, 0, W, Hh);
	overlays();
	s.drawImage(zoneC, 0, 0, W, Hh);
	s.drawImage(lockC, 0, 0, W, Hh);
	s.fillStyle("#ffc861");
	for (auto &l : t.civs)
		if ((l->state == CState::Flee || l->state == CState::Idle) && l->stage == t.stage) s.fillRect(l->x * o, l->y * d, 1, 1);
	s.fillStyle("#ff7a2a");
	for (auto &fe : t.fires.snapshot()) {
		const Building &u = t.map.buildings[fe.first];
		s.fillRect(u.x * o - 1, u.y * d - 1, 2.5, 2.5);
	}
	s.fillStyle("#cfe6ff");
	for (auto &l : t.civs)
		if (l->state == CState::Shelter) s.fillRect(l->x * o, l->y * d, 1, 1);
	s.fillStyle("#c070ff");
	for (auto &l : t.enemies)
		if (!l->fracture) s.fillRect(l->x * o - 0.5, l->y * d - 0.5, 1.5, 1.5);
	s.fillStyle("#3fd8ff");
	for (auto &l : t.units)
		if (l->hp > 0) s.fillRect(l->x * o - 1, l->y * d - 1, 2, 2);
	for (auto &l : t.structs)
		if (l->type == "evac") {
			s.fillStyle(l->hp > 0 ? "#ffb347" : "#5a5040");
			s.fillRect(l->tx * o - 2, l->ty * d - 2, std::max(4.0, l->w * o), std::max(4.0, l->h * d));
		}
	s.fillStyle("#e060ff");
	for (auto &l : t.enemies)
		if (l->fracture) s.fillRect(l->x * o - 3, l->y * d - 3, 6, 6);
	if (!t.battle) {
		s.strokeStyle("#e060ff");
		s.lineWidth(1);
		for (const IPoint &l : t.sites) s.strokeRect(l.x * o - 3, l.y * d - 3, 6, 6);
	}
	const Pt2 r = screen_to_world(0, 0), c = screen_to_world(width, height);
	s.strokeStyle("#ffffff");
	s.lineWidth(1);
	s.strokeRect(r.x * o, r.y * d, (c.x - r.x) * o, (c.y - r.y) * d);
}

} // namespace sentinel

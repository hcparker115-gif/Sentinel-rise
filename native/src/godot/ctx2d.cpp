#include "ctx2d.h"

#include <algorithm>
#include <godot_cpp/classes/geometry2d.hpp>
#include <godot_cpp/variant/packed_color_array.hpp>
#include <godot_cpp/variant/packed_int32_array.hpp>

#include <cmath>
#include <cstdlib>

using namespace godot;

namespace sentinel {

Color css(const std::string &s) {
	if (!s.empty() && s[0] == '#') {
		const unsigned v = unsigned(std::strtoul(s.c_str() + 1, nullptr, 16));
		return Color(((v >> 16) & 255) / 255.0f, ((v >> 8) & 255) / 255.0f, (v & 255) / 255.0f, 1);
	}
	const size_t p = s.find('(');
	if (p == std::string::npos) return Color(1, 1, 1, 1);
	const char *q = s.c_str() + p + 1;
	char *e;
	const float r = std::strtof(q, &e), g = std::strtof(e + 1, &e), b = std::strtof(e + 1, &e);
	float a = 1;
	if (*e == ',') a = std::strtof(e + 1, &e);
	return Color(r / 255, g / 255, b / 255, a);
}

void Ctx2D::begin(RID parent_, Ref<Font> font_) {
	parent = parent_;
	font = font_;
	if (add_mat.is_null()) {
		add_mat.instantiate();
		add_mat->set_blend_mode(CanvasItemMaterial::BLEND_MODE_ADD);
		mix_mat.instantiate();
		mix_mat->set_blend_mode(CanvasItemMaterial::BLEND_MODE_MIX);
		pre_mat.instantiate();
		pre_mat->set_blend_mode(CanvasItemMaterial::BLEND_MODE_PREMULT_ALPHA);
	}
	used = 0;
	cur = -1;
	commands = 0;
	stack.clear();
	s = State();
	path.clear();
	closed.clear();
	roundCap = false;
	textAlign = LEFT;
	textBaseline = ALPHABETIC;
}

void Ctx2D::end() {
	RenderingServer *rs = RenderingServer::get_singleton();
	for (size_t i = used; i < pool.size(); i++) {
		rs->canvas_item_clear(pool[i].rid);
		rs->canvas_item_set_visible(pool[i].rid, false);
	}
}

void Ctx2D::release() {
	RenderingServer *rs = RenderingServer::get_singleton();
	if (rs)
		for (auto &it : pool) rs->free_rid(it.rid);
	pool.clear();
	used = 0;
	cur = -1;
}

RID Ctx2D::item() {
	if (cur >= 0 && pool[cur].lighter == s.lighter && pool[cur].smooth == s.smooth && pool[cur].premult == s.premult) return pool[cur].rid;
	RenderingServer *rs = RenderingServer::get_singleton();
	if (used == pool.size()) {
		Item it;
		it.rid = rs->canvas_item_create();
		rs->canvas_item_set_parent(it.rid, parent);
		pool.push_back(it);
	}
	Item &it = pool[used];
	rs->canvas_item_clear(it.rid);
	rs->canvas_item_set_visible(it.rid, true);
	rs->canvas_item_set_draw_index(it.rid, int(used));
	it.lighter = s.lighter;
	it.smooth = s.smooth;
	it.premult = s.premult;
	// Premultiplied + lighter: colour is already scaled by alpha, so plain ADD of rgb (alpha stored as 255).
	rs->canvas_item_set_material(it.rid, (s.lighter ? add_mat : s.premult ? pre_mat : mix_mat)->get_rid());
	rs->canvas_item_set_default_texture_filter(it.rid,
		s.smooth ? RenderingServer::CANVAS_ITEM_TEXTURE_FILTER_LINEAR : RenderingServer::CANVAS_ITEM_TEXTURE_FILTER_NEAREST);
	cur = int(used++);
	return it.rid;
}

double Ctx2D::scale() const { return std::sqrt(std::fabs(s.xf.determinant())); }

void Ctx2D::fillRect(double x, double y, double w, double h) {
	RenderingServer *rs = RenderingServer::get_singleton();
	const RID ci = item();
	commands++;
	if (axis_aligned()) {
		const Vector2 a = s.xf.xform(Vector2(x, y)), b = s.xf.xform(Vector2(x + w, y + h));
		rs->canvas_item_add_rect(ci, Rect2(a, b - a).abs(), tint(s.fill));
		return;
	}
	PackedVector2Array pts;
	pts.push_back(s.xf.xform(Vector2(x, y)));
	pts.push_back(s.xf.xform(Vector2(x + w, y)));
	pts.push_back(s.xf.xform(Vector2(x + w, y + h)));
	pts.push_back(s.xf.xform(Vector2(x, y + h)));
	PackedColorArray cols;
	cols.push_back(tint(s.fill));
	rs->canvas_item_add_polygon(ci, pts, cols);
}

void Ctx2D::strokeRect(double x, double y, double w, double h) {
	std::vector<Vector2> pts{s.xf.xform(Vector2(x, y)), s.xf.xform(Vector2(x + w, y)), s.xf.xform(Vector2(x + w, y + h)),
		s.xf.xform(Vector2(x, y + h))};
	emit_polyline(item(), pts, true, tint(s.stroke), s.lineWidth * scale());
}

void Ctx2D::moveTo(double x, double y) {
	path.push_back({s.xf.xform(Vector2(x, y))});
	closed.push_back(false);
}

void Ctx2D::lineTo(double x, double y) {
	if (path.empty()) {
		moveTo(x, y);
		return;
	}
	path.back().push_back(s.xf.xform(Vector2(x, y)));
}

void Ctx2D::closePath() {
	if (!closed.empty()) closed.back() = true;
	// A following lineTo starts at the subpath's first point.
	if (!path.empty() && !path.back().empty()) {
		const Vector2 first = path.back().front();
		path.push_back({first});
		closed.push_back(false);
	}
}

void Ctx2D::rect(double x, double y, double w, double h) {
	moveTo(x, y);
	lineTo(x + w, y);
	lineTo(x + w, y + h);
	lineTo(x, y + h);
	closePath();
}

void Ctx2D::arc(double x, double y, double r, double a0, double a1, bool ccw) {
	double sweep = a1 - a0;
	const double tau = 2 * M_PI;
	if (!ccw) {
		if (sweep >= tau) sweep = tau;
		else if (sweep < 0) sweep = std::fmod(sweep, tau) + tau;
	} else {
		if (-sweep >= tau) sweep = -tau;
		else if (sweep > 0) sweep = std::fmod(sweep, tau) - tau;
	}
	const double px = r * scale();
	const int n = std::max(8, std::min(96, int(std::fabs(sweep) * std::max(2.0, std::sqrt(px) * 2))));
	for (int i = 0; i <= n; i++) {
		const double a = a0 + sweep * i / n;
		lineTo(x + std::cos(a) * r, y + std::sin(a) * r);
	}
}

void Ctx2D::fill() {
	RenderingServer *rs = RenderingServer::get_singleton();
	const RID ci = item();
	const Color c = tint(s.fill);
	for (auto &sp : path) {
		if (sp.size() < 3) continue;
		PackedVector2Array pts;
		for (auto &p : sp) pts.push_back(p);
		// Drop a duplicated closing point; Godot rejects degenerate polygons.
		if (pts.size() > 3 && pts[0].distance_squared_to(pts[pts.size() - 1]) < 1e-12) pts.remove_at(pts.size() - 1);
		const PackedInt32Array tri = Geometry2D::get_singleton()->triangulate_polygon(pts);
		if (tri.is_empty()) continue;
		PackedColorArray cols;
		cols.resize(pts.size());
		cols.fill(c);
		rs->canvas_item_add_triangle_array(ci, tri, pts, cols);
		commands++;
	}
}

void Ctx2D::stroke() {
	const RID ci = item();
	for (size_t i = 0; i < path.size(); i++)
		if (path[i].size() >= 2) emit_polyline(ci, path[i], closed[i], tint(s.stroke), s.lineWidth * scale());
}

void Ctx2D::emit_polyline(RID ci, const std::vector<Vector2> &in, bool close, const Color &c, double w) {
	RenderingServer *rs = RenderingServer::get_singleton();
	std::vector<Vector2> pts = in;
	if (close && pts.size() > 2) pts.push_back(pts.front());
	w = std::max(w, 0.5);
	auto flush = [&](const std::vector<Vector2> &seg) {
		if (seg.size() < 2) return;
		PackedVector2Array p;
		for (auto &v : seg) p.push_back(v);
		PackedColorArray cols;
		cols.push_back(c);
		rs->canvas_item_add_polyline(ci, p, cols, float(w), true);
		commands++;
	};
	if (s.dash.empty()) {
		flush(pts);
		return;
	}
	// Dashes are in user space; convert to device space with the current scale.
	const double k = scale();
	size_t di = 0;
	double left = s.dash[0] * k;
	bool on = true;
	std::vector<Vector2> seg{pts[0]};
	for (size_t i = 1; i < pts.size(); i++) {
		Vector2 a = pts[i - 1];
		const Vector2 b = pts[i];
		double len = a.distance_to(b);
		while (len > 0) {
			if (len <= left) {
				left -= len;
				if (on) seg.push_back(b);
				len = 0;
			} else {
				const Vector2 m = a + (b - a) * float(left / len);
				if (on) {
					seg.push_back(m);
					flush(seg);
					seg.clear();
				} else {
					seg = {m};
				}
				len -= left;
				a = m;
				on = !on;
				di = (di + 1) % s.dash.size();
				left = std::max(1e-6, s.dash[di] * k);
			}
		}
	}
	if (on) flush(seg);
}

void Ctx2D::drawImage(const Ref<Texture2D> &tex, double x, double y, double w, double h) {
	if (tex.is_null()) return;
	RenderingServer *rs = RenderingServer::get_singleton();
	const RID ci = item();
	commands++;
	if (axis_aligned()) {
		const Vector2 a = s.xf.xform(Vector2(x, y)), b = s.xf.xform(Vector2(x + w, y + h));
		rs->canvas_item_add_texture_rect(ci, Rect2(a, b - a), tex->get_rid(), false, Color(1, 1, 1, s.alpha));
		return;
	}
	rs->canvas_item_add_set_transform(ci, s.xf);
	rs->canvas_item_add_texture_rect(ci, Rect2(x, y, w, h), tex->get_rid(), false, Color(1, 1, 1, s.alpha));
	rs->canvas_item_add_set_transform(ci, Transform2D());
}

void Ctx2D::drawImage(const Ref<Texture2D> &tex, double sx, double sy, double sw, double sh, double x, double y, double w,
	double h) {
	if (tex.is_null()) return;
	RenderingServer *rs = RenderingServer::get_singleton();
	const RID ci = item();
	commands++;
	rs->canvas_item_add_set_transform(ci, s.xf);
	rs->canvas_item_add_texture_rect_region(ci, Rect2(x, y, w, h), tex->get_rid(), Rect2(sx, sy, sw, sh),
		Color(1, 1, 1, s.alpha), false, false);
	rs->canvas_item_add_set_transform(ci, Transform2D());
}

void Ctx2D::fillText(const std::string &text, double x, double y) {
	if (font.is_null() || text.empty()) return;
	const RID ci = item();
	commands++;
	// Fonts take integer sizes: draw at a fixed size and scale the transform.
	const int base = 32;
	const double k = fontSize / base;
	const String str = String::utf8(text.c_str());
	const Vector2 sz = font->get_string_size(str, HORIZONTAL_ALIGNMENT_LEFT, -1, base);
	double lx = x / k, ly = y / k;
	if (textAlign == CENTER) lx -= sz.x / 2;
	if (textBaseline == MIDDLE) ly += (font->get_ascent(base) - font->get_descent(base)) / 2;
	RenderingServer *rs = RenderingServer::get_singleton();
	rs->canvas_item_add_set_transform(ci, s.xf * Transform2D(0, Vector2(k, k), 0, Vector2()));
	font->draw_string(ci, Vector2(lx, ly), str, HORIZONTAL_ALIGNMENT_LEFT, -1, base, tint(s.fill));
	if (fontBold) font->draw_string_outline(ci, Vector2(lx, ly), str, HORIZONTAL_ALIGNMENT_LEFT, -1, base, 2, tint(s.fill));
	rs->canvas_item_add_set_transform(ci, Transform2D());
}

} // namespace sentinel

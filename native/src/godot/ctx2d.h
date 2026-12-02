// A Canvas2D-shaped drawing context that records into Godot RenderingServer
// canvas items. The original game draws everything through CanvasRenderingContext2D;
// keeping that API lets the renderer port line by line.
//
// Paths are stored in device space (as Canvas2D does at construction time).
// A change of composite mode ("lighter" = additive) or image smoothing starts
// a new canvas item, so draw order is preserved across blend switches.
#pragma once

#include <godot_cpp/classes/canvas_item_material.hpp>
#include <godot_cpp/classes/font.hpp>
#include <godot_cpp/classes/rendering_server.hpp>
#include <godot_cpp/classes/texture2d.hpp>
#include <godot_cpp/variant/color.hpp>
#include <godot_cpp/variant/packed_vector2_array.hpp>
#include <godot_cpp/variant/rid.hpp>
#include <godot_cpp/variant/transform2d.hpp>

#include <string>
#include <vector>

namespace sentinel {

godot::Color css(const std::string &s);  // "#rrggbb" / "rgb()" / "rgba()"

class Ctx2D {
public:
	struct State {
		godot::Transform2D xf;
		godot::Color fill{1, 1, 1, 1}, stroke{1, 1, 1, 1};
		double lineWidth = 1, alpha = 1;
		bool lighter = false, smooth = true, premult = false;
		std::vector<double> dash;
	};

	void begin(godot::RID parent, godot::Ref<godot::Font> font);
	void end();  // hides pooled items that went unused this frame
	void release();  // frees every pooled canvas item

	State s;
	void save() { stack.push_back(s); }
	void restore() {
		if (stack.empty()) return;
		s = stack.back();
		stack.pop_back();
	}
	void setTransform(double a, double b, double c, double d, double e, double f) {
		s.xf = godot::Transform2D(godot::Vector2(a, b), godot::Vector2(c, d), godot::Vector2(e, f));
	}
	void translate(double x, double y) { s.xf = s.xf * godot::Transform2D(0, godot::Vector2(x, y)); }
	void rotate(double r) { s.xf = s.xf * godot::Transform2D(r, godot::Vector2()); }
	void fillStyle(const std::string &c) { s.fill = css(c); }
	void strokeStyle(const std::string &c) { s.stroke = css(c); }
	void fillStyle(const godot::Color &c) { s.fill = c; }
	void strokeStyle(const godot::Color &c) { s.stroke = c; }
	void lineWidth(double w) { s.lineWidth = w; }
	void globalAlpha(double a) { s.alpha = a; }
	void lighter(bool on) { s.lighter = on; }
	void smoothing(bool on) { s.smooth = on; }
	// Images whose colour is premultiplied by alpha (filtered the way Canvas filters).
	void premultiplied(bool on) { s.premult = on; }
	void setLineDash(std::vector<double> d) { s.dash = std::move(d); }
	bool roundCap = false;

	void fillRect(double x, double y, double w, double h);
	void strokeRect(double x, double y, double w, double h);
	void beginPath() { path.clear(); }
	void moveTo(double x, double y);
	void lineTo(double x, double y);
	void closePath();
	void rect(double x, double y, double w, double h);
	void arc(double x, double y, double r, double a0, double a1, bool ccw = false);
	void fill();
	void stroke();

	void drawImage(const godot::Ref<godot::Texture2D> &tex, double x, double y, double w, double h);
	void drawImage(const godot::Ref<godot::Texture2D> &tex, double sx, double sy, double sw, double sh, double x, double y,
		double w, double h);

	enum Align { LEFT, CENTER };
	enum Baseline { ALPHABETIC, MIDDLE };
	Align textAlign = LEFT;
	Baseline textBaseline = ALPHABETIC;
	double fontSize = 12;
	bool fontBold = false;
	void fillText(const std::string &text, double x, double y);

	// Counters for profiling.
	int items_used() const { return int(used); }
	int commands = 0;

private:
	struct Item { godot::RID rid; bool lighter = false, smooth = true, premult = false; };
	godot::RID parent;
	godot::Ref<godot::Font> font;
	godot::Ref<godot::CanvasItemMaterial> add_mat, mix_mat, pre_mat;
	std::vector<Item> pool;
	size_t used = 0;
	int cur = -1;
	std::vector<State> stack;
	std::vector<std::vector<godot::Vector2>> path;  // device space
	std::vector<bool> closed;

	godot::RID item();
	godot::Color tint(const godot::Color &c) const { return godot::Color(c.r, c.g, c.b, c.a * s.alpha); }
	double scale() const;
	bool axis_aligned() const { return s.xf.columns[0].y == 0 && s.xf.columns[1].x == 0; }
	void emit_polyline(godot::RID ci, const std::vector<godot::Vector2> &pts, bool close, const godot::Color &c, double w);
};

} // namespace sentinel

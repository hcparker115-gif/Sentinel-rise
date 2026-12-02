// The mission renderer, ported from the original's `Ji` class: ground chunks
// baked on the CPU and cached (LRU), lock/zone/trail overlays, and a
// Canvas2D-style immediate draw of every entity each frame.
#pragma once

#include "../sim/sim.h"
#include "ctx2d.h"

#include <godot_cpp/classes/image.hpp>
#include <godot_cpp/classes/image_texture.hpp>

#include <list>
#include <set>
#include <unordered_map>

namespace sentinel {

// Interaction state the renderer shows (the original's `s` argument to draw()).
struct ViewUI {
	int selStruct = -1;
	std::set<int> sel;
	struct LineTile { int x, y; bool ok; };
	bool has_line = false;
	std::string line_type;
	std::vector<LineTile> line;
	bool has_air = false;
	std::string air_type;
	double air_x = 0, air_y = 0;
	bool has_ghost = false;
	std::string ghost_type;
	int ghost_tx = 0, ghost_ty = 0;
	bool ghost_ok = false;
	bool has_box = false;
	double box_x0 = 0, box_y0 = 0, box_x1 = 0, box_y1 = 0;
};

class View {
public:
	static constexpr int TILE_PX = 8;   // We
	static constexpr double MIN_DETAIL = 4;  // Qi
	static constexpr size_t MAX_CHUNKS = 90;  // Zi
	static constexpr int CHUNK = 64;    // ie
	static constexpr double PX_PER_TILE = 24;  // Gt

	struct Cam { double x = 0, y = 0, z = 0.45; } cam;
	double t = 0;
	double width = 1280, height = 720;  // viewport in px

	void bake(Sim &g);
	void draw(Ctx2D &a, Sim &g, const ViewUI &s, double dt);
	void minimap(Ctx2D &a, Sim &g, double w, double h);

	Pt2 world_to_screen(double x, double y) const;
	Pt2 screen_to_world(double x, double y) const;

	int chunks_baked = 0;  // stats
	double bake_ms = 0;

private:
	Sim *g = nullptr;
	int ncx = 0, ncy = 0;
	std::vector<std::vector<int>> byChunk;
	std::list<int> lru;
	std::unordered_map<int, std::pair<godot::Ref<godot::ImageTexture>, std::list<int>::iterator>> chunks;
	size_t razedSeen = 0;
	int trailStage = -1, lockStage = -1, zoneVer = -1;
	double trailT = 1;
	godot::PackedByteArray lockPx, zonePx, trailPx, miniPx;
	godot::Ref<godot::ImageTexture> lockC, zoneC, trailC, miniBase;
	bool miniDirty = false;
	struct Sprites {
		godot::Ref<godot::Texture2D> civ, shelter, hive, unit, hero, gold, frac, red, mut, fire;
	} spr;

	godot::Ref<godot::ImageTexture> chunk(int cx, int cy);
	void wreckage();
	void overlays();
	void trails(double dt);
	void upload(godot::Ref<godot::ImageTexture> &tex, const godot::PackedByteArray &px, int w, int h);
};

// Drawing helpers shared with the build menu previews (`Kt`, `qa`, `Rs`, `an`, `kt`, `en`).
void draw_struct(Ctx2D &e, Sim &g, const std::string &type, double x, double y, double w, double h, double time,
	const godot::Ref<godot::Texture2D> &glow);
void draw_roof(Ctx2D &e, double x, double y, double w, double h, const Sim::Roof &n, const godot::Ref<godot::Texture2D> &glow,
	bool selected, const std::string &color = "#4fd8ff");
void draw_spire(Ctx2D &e, double x, double y, double s, double time, double height, const godot::Ref<godot::Texture2D> &glow);
void draw_fracture(Ctx2D &e, double x, double y, int id, double time, bool flash, const godot::Ref<godot::Texture2D> &glow);
void hp_bar(Ctx2D &e, double x, double y, double w, double f, const std::string &color);
void hp_bar_px(Ctx2D &e, double x, double y, double w, double f, const std::string &color);
double tile_hash(double e, double t);  // re
godot::Ref<godot::Texture2D> glow_sprite(const std::string &color, const std::string &core);  // Me

} // namespace sentinel

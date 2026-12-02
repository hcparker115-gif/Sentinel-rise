// SentinelMission: a Node2D that runs one mission of the ported sim and draws
// it with the ported renderer. GDScript drives input and the HUD through the
// methods bound in mission.cpp.
#pragma once

#include "../sim/sim.h"
#include "ctx2d.h"
#include "view.h"

#include <godot_cpp/classes/control.hpp>
#include <godot_cpp/classes/node2d.hpp>

#include <memory>

namespace sentinel {

class SentinelMission : public godot::Node2D {
	GDCLASS(SentinelMission, godot::Node2D)

public:
	// Content is shared by every mission node; load it once.
	static bool load_content(const godot::String &path);
	static int mission_count();
	static godot::Dictionary mission_info(int index);
	// Endless world (`Ka`): the region's mission, bit-exact with the original.
	static godot::Dictionary world_region(int64_t seed, int i, int j);
	// The region's real generated city as a thumbnail plus its district layout.
	// Slow for big regions (a full map generation): call it from a worker thread.
	static godot::Dictionary region_preview(int64_t seed, int i, int j, int size);
	// Forge: register the player's builds as "forge:<id>" units, preview one.
	static void set_builds(const godot::Array &builds);
	static godot::Dictionary forge_preview(const godot::Dictionary &build);
	static int unit_level(const godot::String &type);

	void setup(int mission, const godot::PackedStringArray &squads, int level, double supply, const godot::Dictionary &upgrades);
	void setup_world(int64_t seed, int i, int j, const godot::PackedStringArray &squads, int level, double supply,
		const godot::Dictionary &upgrades);
	bool is_ready() const { return sim != nullptr; }
	void advance(double dt);  // one frame of the original's loop (`hn.loop`): substeps of <= 0.06 s
	void tick_fixed(double dt);  // exactly one sim tick (tests, replays)

	// Commands. Strings are the original's refusal messages; "" means it worked.
	godot::String can_build(const godot::String &type, int x, int y);
	godot::String build(const godot::String &type, int x, int y);
	int build_line(const godot::String &type, int x0, int y0, int x1, int y1);
	bool sell(int x, int y);
	godot::String start();
	int move(const godot::PackedInt32Array &ids, double x, double y, bool amove);
	void attack(const godot::PackedInt32Array &ids, int enemy);
	void hold(const godot::PackedInt32Array &ids);
	godot::String jump(const godot::PackedInt32Array &ids, double x, double y);
	godot::String airdrop(const godot::PackedInt32Array &ids, double x, double y);
	godot::String train(int structure, const godot::String &type);
	godot::String ability(int unit, double x, double y);
	godot::String power(const godot::String &type, double x, double y);
	godot::String refit(const godot::PackedInt32Array &ids, const godot::String &type);

	// Queries.
	godot::Dictionary state();
	godot::Dictionary pick(godot::Vector2 screen);  // `hn.pick`: {kind: "u"|"e"|"g", id, world}
	godot::Array line_tiles(const godot::String &type, int x0, int y0, int x1, int y1);  // [Vector3i(x, y, ok)]
	godot::Array units();
	godot::Array structures();
	godot::Array log_since(int index);
	godot::PackedInt32Array units_in_rect(godot::Rect2 world);
	int unit_at(godot::Vector2 world, double radius);
	int enemy_at(godot::Vector2 world, double radius);
	int structure_at(int x, int y);
	int roof_at(int x, int y);
	godot::Dictionary unit_def(const godot::String &type);
	godot::Dictionary struct_def(const godot::String &type);
	godot::Array buildable();
	godot::Dictionary map_info();
	godot::Dictionary rally();
	int64_t checksum();

	// Camera (the original's r.cam; z = zoom, 24 px per tile at z = 1).
	void set_cam(godot::Vector3 c) { view.cam = {c.x, c.y, c.z}; }
	godot::Vector3 get_cam() const { return godot::Vector3(view.cam.x, view.cam.y, view.cam.z); }
	godot::Vector2 screen_to_world(godot::Vector2 p) const;
	godot::Vector2 world_to_screen(godot::Vector2 p) const;

	// What the renderer overlays for the player's interaction.
	void set_selection(const godot::PackedInt32Array &ids);
	void set_selected_structure(int id) { ui.selStruct = id; }
	void set_ghost(const godot::String &type, int tx, int ty, bool ok);
	void clear_ghost() { ui.has_ghost = false; }
	void set_line(const godot::String &type, const godot::Array &tiles);  // [Vector3i(x, y, ok)]
	void clear_line() { ui.has_line = false; }
	void set_air(const godot::String &type, godot::Vector2 at);
	void clear_air() { ui.has_air = false; }
	void set_box(godot::Rect2 screen);
	void clear_box() { ui.has_box = false; }
	void set_minimap(godot::Control *node);

	void set_speed(double v) { speed = v; }
	double get_speed() const { return speed; }
	void set_draw_dt(double v) { draw_dt = v; }
	double get_draw_dt() const { return draw_dt; }
	void set_paused(bool v) { paused = v; }
	bool get_paused() const { return paused; }
	godot::Dictionary stats();

	void _process(double delta) override;
	SentinelMission();
	~SentinelMission();

protected:
	static void _bind_methods();

private:
	std::unique_ptr<Sim> sim;
	View view;
	ViewUI ui;
	Ctx2D ctx, mini_ctx;
	godot::ObjectID minimap_id;
	double speed = 1, draw_dt = 0;  // draw_dt > 0 fixes the renderer's clock (tests)
	bool paused = false;
	double sim_ms = 0, draw_ms = 0;
	int last_substeps = 0;
	void setup_def(const MissionDef &def, const godot::PackedStringArray &squads, int level, double supply,
		const godot::Dictionary &upgrades);
};

} // namespace sentinel

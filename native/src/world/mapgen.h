// Sentinel Rise world generation: the 10 layout generators and the district /
// fracture / civilian placement pass, ported from the original web build.
// Engine-free. Verified tile-for-tile against the original (tests/golden).
#pragma once

#include "js.h"

#include <functional>
#include <string>
#include <vector>

namespace sentinel {

enum Tile : uint8_t {
	GROUND = 0, ROAD = 1, BLDG = 2, PARK = 3, WATER = 4, TREE = 5, FIELD = 6, RAIL = 7,
	CLIFF = 8, PIER = 9, BRIDGE = 10, GATE = 11, PLAZA = 12, SAND = 13, RUBBLE = 14,
};

// Walkable in the original's sense (`mt`).
inline bool walkable(int t) { return t != BLDG && t != WATER && t != RAIL && t != CLIFF; }

struct Building { int x, y, w, h, ht; std::string kind; };
struct Relief { int x, y, w, h, stage; std::string name, kind; };
struct IPoint { int x, y; };
struct Ship { int x, y, len; };
struct CivGroup { double x, y; int n; };
struct Box { int x0, y0, x1, y1; };

struct StageDef { int civs, fractures, budget; };
struct MapDef {
	std::string id, layout;
	double seed;
	int w, h;
	std::vector<StageDef> stages;
};

struct Stage {
	std::vector<IPoint> fractures;
	std::vector<CivGroup> civs;
	IPoint focus;
	std::string name;
	Box box;
	std::vector<int32_t> homes, open, far;
};

struct Map {
	int w = 0, h = 0;
	std::string layout;
	std::vector<uint8_t> tiles;
	std::vector<uint8_t> stage_of;
	std::vector<int32_t> bldg_at;
	std::vector<Relief> reliefs;
	std::vector<Building> buildings;
	std::vector<Stage> stages;
	std::vector<IPoint> presets;
	std::vector<Ship> ships;
	IPoint landing;
};

// The original's `Ks`: generate a whole map from its definition.
Map generate(const MapDef &def);

} // namespace sentinel

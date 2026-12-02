// Prints endless-world regions in the same layout as the reference dump.
#include "../src/sim/sim.h"
#include <cstdio>
#include <fstream>
#include <sstream>
using namespace sentinel;
int main(int argc, char **argv) {
	std::ifstream f(argv[1]);
	std::stringstream ss;
	ss << f.rdbuf();
	Content c;
	c.load(json::parse(ss.str()));
	for (double seed : {0.0, 12345.0, 987654321.0})
		for (int i = -6; i <= 6; i += 3)
			for (int j = -5; j <= 5; j += 5) {
				const MissionDef m = c.world_region(seed, i, j);
				std::printf("%.17g|%d|%d|%s|%s|%s|%s|%.17g|%d|%d|%s|%.17g|%.17g|", seed, i, j, m.id.c_str(), m.name.c_str(), m.place.c_str(),
					m.layout.c_str(), m.seed, m.w, m.h, m.brief.c_str(), m.burst, m.diff);
				for (auto &kv : m.mix) std::printf("%s=%.17g;", kv.first.c_str(), kv.second);
				std::printf("|");
				for (size_t k = 0; k < m.stages.size(); k++)
					std::printf("%s%d/%d/%d", k ? "," : "", m.stages[k].civs, m.stages[k].fractures, m.stages[k].budget);
				std::printf("|%d|%.17g\n", m.slots, m.emit);
			}
}

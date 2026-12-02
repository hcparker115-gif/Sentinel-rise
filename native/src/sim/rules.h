// Rules the original keeps as code beside its data tables.
#pragma once

#include "sim.h"

namespace sentinel {

struct BuildStats { double dmg, rate, range, hp, speed; };  // `Ja`'s `n`
struct HiveStats {  // `fs`'s `s`
	double hp, speed, dmg, rate, radius, regen, structDmg;
	bool spawns;
	double range;
};

void apply_synergy(const std::string &id, Kit &kit, BuildStats &stats);
void apply_mutation(const std::string &id, HiveStats &stats, Traits &traits);
void apply_hive_combo(const std::string &id, HiveStats &stats, Traits &traits);
Traits apply_genes(const Content &c, HiveStats &stats, const std::vector<std::string> &genes);  // Vs
std::vector<const Combo *> unlocked_combos(const Content &c, const std::vector<std::string> &genome);  // pt

} // namespace sentinel

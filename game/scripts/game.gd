# Game: the campaign state and meta rules (the original's save `R`, XP and
# levels, research, loadouts, forge builds) plus screen routing and sound.
# Autoloaded as "Game".
extends Node

const SAVE_PATH := "user://save.json"
const RANKS := 70            # _e
const ARMY_CAP := 1500       # Zt
const GATE_CD := 20          # ya
const DROP_PER_FIELD := 30   # gs
const DROP_CD := 20          # vs
const HIVE_CAP := 200000     # ut
const STATS := ["dmg", "range", "rate", "hp", "cost"]  # rt
const STAT_NAMES := {"dmg": "Damage", "range": "Range", "rate": "Rate of fire", "hp": "Health", "cost": "Cost"}
const SLOT_NAMES := {"weapon": "Weapon", "ammo": "Ammo", "mod": "Mods", "gear": "Gear"}
const SLOT_PICKS := {"weapon": 1, "ammo": 2, "mod": 3, "gear": 1}
# Supply lines (new in this remake): each secured neighbour of a region adds this much convoy supply there.
const SUPPLY_LINE := 150

signal toast_requested(text: String)

var C := {}           # content.json tables
var R := {}           # the save
var forge_defs := {}  # "forge:<id>" -> compiled unit dictionary
var mission_index := 0
var synth: Synth

func _ready() -> void:
	var f := FileAccess.open("res://data/content.json", FileAccess.READ)
	C = JSON.parse_string(f.get_as_text())
	SentinelMission.load_content("res://data/content.json")
	R = load_save()
	if R.is_empty():
		R = fresh_save()
	register_builds()
	synth = Synth.new()
	add_child(synth)
	load_settings()

# ---------------------------------------------------------------- save

## Quits cleanly: stops the synth and gives the audio thread a couple of mix
## buffers to drop its playback first, so nothing outlives the audio server.
func quit(code := 0) -> void:
	synth.stop()
	synth.gen = null
	await get_tree().create_timer(0.1, true, false, true).timeout
	get_tree().quit(code)

## Save format version. Bump it when the shape of `R` changes, and add a step
## to `_save_file` that upgrades the previous version.
##   4: the format the remake first shipped with (numbers as JSON floats).
##   5: counts stored as ints; every held region is {"saved", "cleared"}.
const SAVE_VERSION := 5

## The save on disk: atomic writes, a backup, corrupt and newer files kept
## aside, migrations (Current Kit's SaveFile).
var _file := _save_file(SAVE_PATH)

## Tests point this somewhere else.
var save_path := SAVE_PATH:
	set(p):
		save_path = p
		_file = _save_file(p)

func _save_file(path: String) -> SaveFile:
	var f := SaveFile.new(path, SAVE_VERSION)
	f.unversioned = 4
	f.defaults = fresh_save
	f.add_migration(4, _v4_to_v5)
	return f

func backup_path() -> String:
	return _file.backup_path()

func has_save() -> bool:
	return _file.exists()

## Loads the save, upgrading old versions; {} if there is none.
func load_save() -> Dictionary:
	var d := _file.load()
	return {} if _file.status == SaveFile.Status.NEW else d

static func _v4_to_v5(d: Dictionary) -> Dictionary:
	for k in ["xp", "rp"]:
		if d.has(k):
			d[k] = int(d[k])
	if d.get("world") is Dictionary:
		var w: Dictionary = d.world
		if w.has("seed"):
			w.seed = int(w.seed)
		var held := {}
		if w.get("held") is Dictionary:
			for key in w.held:
				var h = w.held[key]
				held[key] = {"saved": int(h.get("saved", 0)), "cleared": int(h.get("cleared", 0))} if h is Dictionary else {"saved": 0, "cleared": 0}
		w.held = held
	return d

func save() -> void:
	_file.store(R)
	R.v = maxi(int(R.get("v", SAVE_VERSION)), SAVE_VERSION)

func fresh_save() -> Dictionary:
	var builds := []
	for b in C.heroes:
		builds.append(b.duplicate(true))
	return {
		"v": SAVE_VERSION, "xp": 0, "done": {}, "squad": ["rifle", "rifle", "rifle", "rifle"], "loadout": {},
		"research": {}, "rp": 0, "world": {"seed": randi() % 1000000000, "held": {}},
		"builds": builds, "seen": [],
	}

func new_campaign() -> void:
	R = fresh_save()
	register_builds()
	save()

# ---------------------------------------------------------------- rules

static func xp_for(level: int) -> int:  # Qe
	return 0 if level <= 1 else int(round(200 * pow(level - 1, 1.7)))

func level() -> int:  # ge / Ds
	var t := 1
	while R.xp >= xp_for(t + 1):
		t += 1
	return t

static func supply_for(level: int) -> int:  # ca
	return 2400 + (level - 1) * 200

static func research_cost(rank: int) -> int:  # _t
	return int(round(15 * pow(1.07, rank)))

static func upgrade_mul(stat: String, n: int) -> float:  # me
	match stat:
		"dmg": return 1 + 0.02 * n
		"range": return 1 + 0.01 * n
		"rate": return 1 / (1 + 0.015 * n)
		"hp": return 1 + 0.03 * n
	return max(0.3, 1 - 0.008 * n)

func squad_types() -> Array:  # ka
	return C.squad_order + ["apc"]

func research_lines() -> Array:  # ea
	var out := []
	for k in C.structures:
		if C.structures[k].level < 50:
			out.append(k)
	return out + C.squad_order + ["harper", "anisia", "mia", "apc"]

func line_name(k: String) -> String:  # Ea
	if C.structures.has(k):
		return C.structures[k].name
	return unit(k).get("name", k)

func upgrades_total() -> int:  # Ps
	var n := 0
	for k in R.research:
		n += int(R.research[k])
	return n

func upgrades_max() -> int:  # Qa
	return research_lines().size() * STATS.size() * RANKS

func unit(type: String) -> Dictionary:  # B[type]
	if type.begins_with("forge:"):
		return forge_defs.get(type, {})
	return C.units.get(type, {})

func unit_level(type: String) -> int:  # ce
	if type.begins_with("forge:"):
		return int(forge_defs.get(type, {}).get("level", 1))
	var p := type.split(".")
	if p.size() != 3:
		return int(C.unit_levels.get(type, 1))
	return max(int(C.unit_levels.get(p[0], 1)), int(p[1]) + int(p[2]) / 2)

func field_type(t: String) -> String:  # De: what the loadout fields for an archetype
	if t.begins_with("forge:"):
		return t
	var v: String = R.loadout.get(t, "")
	return v if v != "" and unit_level(v) <= level() else t

func available_squads() -> Array:  # Cs
	var out := []
	for t in squad_types():
		if int(C.unit_levels.get(t, 99)) <= level():
			out.append(t)
	for b in R.builds:
		var id := "forge:%s" % b.id
		if forge_defs.has(id) and unit_level(id) <= level():
			out.append(id)
	return out

func unlocks_at(lv: int) -> Array:  # Is
	var out := []
	for k in C.structures:
		if int(C.structures[k].level) == lv:
			out.append(C.structures[k].name)
	for t in squad_types():
		if int(C.unit_levels.get(t, -1)) == lv:
			out.append(C.units[t].name)
	var n := 0
	for k in C.units:
		if k.count(".") == 2 and unit_level(k) == lv:
			n += 1
	if n:
		out.append("%d unit types" % n)
	return out

func register_builds() -> void:  # es
	SentinelMission.set_builds(R.builds)
	forge_defs.clear()
	for b in R.builds:
		forge_defs["forge:%s" % b.id] = SentinelMission.forge_preview(b)

func deploy_squads() -> PackedStringArray:
	var out := PackedStringArray()
	for s in R.squad:
		out.append(field_type(s))
	return out

func supply_bonus(ctx: Dictionary) -> int:
	if ctx.kind != "world":
		return 0
	var n := 0
	for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
		if R.world.held.has("%d,%d" % [ctx.i + d.x, ctx.j + d.y]):
			n += 1
	return n * SUPPLY_LINE

func mission_def(ctx: Dictionary) -> Dictionary:  # $a
	if ctx.kind == "map":
		return SentinelMission.mission_info(ctx.idx)
	if ctx.kind == "mode":
		return mode_def(ctx.mode, int(ctx.seed))
	return SentinelMission.world_region(R.world.seed, ctx.i, ctx.j)

# ---------------------------------------------------------------- modes (new in this remake)

## Campaign maps that load quickly enough for a replayable mode.
const MODE_MAPS := ["lantern", "thornfield", "millbrook", "veilfen", "cinder", "shattered", "highcairn", "wolfsgate", "second", "gorge"]
## Each stage is a district carved out of the map, so a siege is capped at the
## 16 districts `setup_custom` accepts; the map grows to fit them.
const ENDLESS_STAGES := 16

## Chaos mutators: [id, name, description]. Three are drawn per run.
const MUTATORS := [
	["swarm", "Swarm", "Twice as many Hive per burst."],
	["brutes", "Brutes", "Bulwarks are common."],
	["sprinters", "Sprinters", "Runners lead every wave."],
	["acid", "Acid rain", "Spitters everywhere."],
	["carriers", "Brood", "Carriers spread the Hive further."],
	["crowds", "Rush hour", "Half as many people again in every district."],
	["cracks", "Deep cracks", "Two more fractures per district."],
	["lean", "Lean supply", "Convoys bring 40% less."],
	["rich", "Windfall", "Convoys bring 60% more."],
	["tough", "Hardened Hive", "The Hive is half as tough again."],
]

## A mission for a mode, built from a campaign map. The same mode and seed
## always give the same mission, so a run can be retried or shared.
func mode_def(mode: String, seed: int) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var base_id: String = MODE_MAPS[rng.randi_range(0, MODE_MAPS.size() - 1)]
	var base := {}
	for i in SentinelMission.mission_count():
		var mi := SentinelMission.mission_info(i)
		if mi.id == base_id:
			base = mi.duplicate(true)
	var d := base
	d.seed = rng.randi_range(1, 999999999)
	d.mix = d.mix.duplicate()
	if mode == "endless":
		var first: Dictionary = base.stages[0]
		var last: Dictionary = base.stages[-1]
		d.w = mini(roundi(float(d.w) * 1.6), 3200)
		d.h = mini(roundi(float(d.h) * 1.6), 3200)
		var stages := []
		for k in ENDLESS_STAGES:
			stages.append({
				"civs": mini(roundi(float(first.civs) * (1.0 + k * 0.3)), 200000),
				"fractures": mini(int(first.fractures) + k, 120),
				"budget": 0 if k == 0 else int(last.budget) + k * 150,
			})
		d.stages = stages
		d.diff = (1.0 if d.get("diff") == null else float(d.diff)) * 1.2
		d.id = "endless.%d" % seed
		d.name = "Endless siege"
		d.brief = "Sixteen districts on an outsized city, each with more people and more fractures than the last. How far can you hold?"
		d.line = "They don't stop. Neither do we."
		d.mutators = []
	else:
		var pool := range(MUTATORS.size())
		var picked := []
		while picked.size() < 3:
			var k: int = pool.pop_at(rng.randi_range(0, pool.size() - 1))
			if (k == 7 and picked.has(8)) or (k == 8 and picked.has(7)):
				continue  # lean and windfall cancel out
			picked.append(k)
		picked.sort()
		var names := []
		for k in picked:
			var id: String = MUTATORS[k][0]
			names.append(MUTATORS[k][1])
			match id:
				"swarm": d.burst = minf(float(d.burst) * 2.0, 40.0)
				"brutes": d.mix.bulwark = float(d.mix.get("bulwark", 0)) + 0.4
				"sprinters": d.mix.runner = float(d.mix.get("runner", 0)) + 1.2
				"acid": d.mix.spitter = float(d.mix.get("spitter", 0)) + 0.8
				"carriers": d.mix.carrier = float(d.mix.get("carrier", 0)) + 0.3
				"crowds", "cracks", "lean", "rich":
					for st in d.stages:
						match id:
							"crowds": st.civs = mini(roundi(st.civs * 1.5), 200000)
							"cracks": st.fractures = int(st.fractures) + 2
							"lean": st.budget = roundi(st.budget * 0.6)
							"rich": st.budget = roundi(st.budget * 1.6)
				"tough": d.diff = (1.0 if d.get("diff") == null else float(d.diff)) * 1.5
		d.id = "chaos.%d" % seed
		d.name = "Chaos: " + ", ".join(names)
		d.brief = "A city under strange rules: " + " ".join(picked.map(func(k): return MUTATORS[k][2]))
		d.line = "Nothing about this one is normal."
		d.mutators = picked.map(func(k): return MUTATORS[k][0])
	d.mode = mode
	return d

## Best runs per mode: {"endless": {"cleared", "saved", "seed"}, "chaos": {...}}
func record_mode(mode: String, seed: int, cleared: int, saved: int, win: bool) -> bool:
	if not R.has("modes"):
		R.modes = {}
	var b: Dictionary = R.modes.get(mode, {})
	var better := cleared > int(b.get("cleared", -1)) or (cleared == int(b.get("cleared", -1)) and saved > int(b.get("saved", 0)))
	if better:
		R.modes[mode] = {"cleared": int(cleared), "saved": int(saved), "seed": int(seed), "won": win}
	var runs: Dictionary = R.get("mode_runs", {})
	runs[mode] = int(runs.get(mode, 0)) + 1
	R.mode_runs = runs
	return better

# ---------------------------------------------------------------- settings (new in this remake)

const SETTINGS_PATH := "user://settings.json"
var settings := {}
var _settings_file := SaveFile.new(SETTINGS_PATH, 1)

static func default_settings() -> Dictionary:
	return {"volume": 0.8, "sound": true, "fullscreen": false, "vsync": true, "ui_scale": 1.0, "speed": 1}

func load_settings() -> void:
	_settings_file.defaults = default_settings
	settings = default_settings()
	settings.merge(_settings_file.load(), true)
	apply_settings()

func set_setting(key: String, value: Variant) -> void:
	settings[key] = value
	apply_settings()
	_settings_file.store(settings)

func apply_settings() -> void:
	var vol: float = clampf(float(settings.volume), 0.0, 1.0)
	var bus := AudioServer.get_bus_index("Master")
	AudioServer.set_bus_volume_db(bus, linear_to_db(maxf(vol, 0.0001)))
	AudioServer.set_bus_mute(bus, not settings.sound or vol <= 0.0)
	if DisplayServer.get_name() != "headless" and not OS.has_feature("web"):
		var fs: bool = settings.fullscreen
		var want := DisplayServer.WINDOW_MODE_FULLSCREEN if fs else DisplayServer.WINDOW_MODE_WINDOWED
		if (DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_FULLSCREEN) != fs:
			DisplayServer.window_set_mode(want)
		DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_ENABLED if settings.vsync else DisplayServer.VSYNC_DISABLED)
	if is_inside_tree():
		get_tree().root.content_scale_factor = clampf(float(settings.ui_scale), 0.75, 1.5)

static func held_key(i: int, j: int) -> String:
	return "%d,%d" % [i, j]

func is_held(i: int, j: int) -> bool:
	return R.world.held.has(held_key(i, j))

func is_open(i: int, j: int) -> bool:  # Fa
	return (i == 0 and j == 0) or is_held(i, j) or is_held(i + 1, j) or is_held(i - 1, j) or is_held(i, j + 1) or is_held(i, j - 1)

static func fmt(n) -> String:  # toLocaleString (en-US)
	var neg: bool = n < 0
	var s := str(abs(int(n)))
	var out := ""
	while s.length() > 3:
		out = "," + s.substr(s.length() - 3) + out
		s = s.substr(0, s.length() - 3)
	return ("-" if neg else "") + s + out

func toast(text: String) -> void:
	toast_requested.emit(text)

func sfx(name: String, arg = null) -> void:
	if synth:
		synth.sound(name, arg)

# ---------------------------------------------------------------- screens

var main: Node

## Where "back" leads from a mission or its results.
static func home_of(ctx: Dictionary) -> String:
	return {"world": "world", "mode": "modes"}.get(ctx.kind, "hub")

func go(screen: String, args := {}) -> void:
	main.show_screen(screen, args)

# The original's `K` sounds, synthesised the same way (oscillator + exponential gain decay).
class Synth extends AudioStreamPlayer:
	var gen: AudioStreamGeneratorPlayback
	var voices := []
	var t := 0.0
	const RATE := 22050.0
	const CHORD := [659.25, 554.37, 440.0, 329.63]

	func _ready() -> void:
		# Headless runs (tests, CI, servers) have no one listening, and a playback
		# started there can outlive the audio server's dummy mixer at exit.
		if DisplayServer.get_name() == "headless":
			return
		var s := AudioStreamGenerator.new()
		s.mix_rate = RATE
		s.buffer_length = 0.15
		stream = s
		# The web build defaults to sample playback, which a generated stream cannot use.
		playback_type = AudioServer.PLAYBACK_TYPE_STREAM
		volume_db = -4
		play()
		gen = get_stream_playback()

	func _exit_tree() -> void:
		stop()
		gen = null  # release the playback so nothing outlives the audio server at exit
		stream = null

	func tone(f: float, dur: float, wave: String, gain: float, delay := 0.0, f2 := 0.0) -> void:
		if gen == null:
			return
		voices.append({"f": f, "f2": f2, "dur": dur, "w": wave, "g": gain, "t0": t + delay, "ph": 0.0})

	func sound(name: String, arg = null) -> void:
		match name:
			"ui": tone(1200, 0.06, "sine", 0.04)
			"build":
				tone(180, 0.12, "square", 0.05)
				tone(240, 0.1, "square", 0.04, 0.08)
			"bell":
				for i in 4:
					tone(CHORD[i], 1.6, "sine", 0.12, i * 0.45)
					tone(CHORD[i] * 2.76, 0.6, "sine", 0.03, i * 0.45)
			"wave":
				tone(110, 1.4, "sawtooth", 0.06, 0, 70)
				tone(165, 1.4, "sawtooth", 0.04, 0.2, 90)
			"horn":
				tone(98, 1.8, "sawtooth", 0.08)
				tone(147, 1.8, "sawtooth", 0.05, 0.1)
			"good": tone(880, 0.25, "sine", 0.06, 0, 1320)
			"bad": tone(220, 0.35, "triangle", 0.08, 0, 110)
			"ability":
				tone(520, 0.3, "sine", 0.08, 0, 1040)
				tone(780, 0.4, "sine", 0.05, 0.05)
			"end":
				if arg:
					for i in 4:
						tone(CHORD[i] * 1.25, 1.8, "sine", 0.1, i * 0.3)
				else:
					tone(110, 2, "sawtooth", 0.08, 0, 55)

	func _process(_d: float) -> void:
		if gen == null:
			return
		var n := gen.get_frames_available()
		if n <= 0:
			return
		var dt := 1.0 / RATE
		if voices.is_empty():
			var z := PackedVector2Array()
			z.resize(n)
			gen.push_buffer(z)
			t += n * dt
			return
		for k in n:
			var v := 0.0
			var i := 0
			while i < voices.size():
				var o: Dictionary = voices[i]
				var lt: float = t - o.t0
				if lt > o.dur + 0.05:
					voices.remove_at(i)
					continue
				if lt >= 0:
					var f: float = o.f if o.f2 == 0 else o.f * pow(o.f2 / o.f, min(1.0, lt / o.dur))
					o.ph = fmod(o.ph + f * dt, 1.0)
					var p: float = o.ph
					var w := 0.0
					match o.w:
						"sine": w = sin(TAU * p)
						"square": w = 1.0 if p < 0.5 else -1.0
						"sawtooth": w = 2 * p - 1
						"triangle": w = 1 - 4 * abs(p - 0.5)
					v += w * o.g * pow(0.001, min(1.0, lt / o.dur))
				i += 1
			gen.push_frame(Vector2(v, v))
			t += dt

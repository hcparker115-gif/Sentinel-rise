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

# ---------------------------------------------------------------- save

## Quits cleanly: stops the synth and gives the audio thread a couple of mix
## buffers to drop its playback first, so nothing outlives the audio server.
func quit(code := 0) -> void:
	synth.stop()
	synth.gen = null
	await get_tree().create_timer(0.1, true, false, true).timeout
	get_tree().quit(code)

## Save format version. Bump it when the shape of `R` changes, and add a step
## to `migrate_save` that upgrades the previous version.
##   4: the format the remake first shipped with (numbers as JSON floats).
##   5: counts stored as ints; every held region is {"saved", "cleared"}.
const SAVE_VERSION := 5

var save_path := SAVE_PATH   # tests point this somewhere else

func backup_path() -> String:
	return save_path.get_basename() + ".bak.json"

func has_save() -> bool:
	return FileAccess.file_exists(save_path) or FileAccess.file_exists(backup_path())

## Loads the save, upgrading old versions. A corrupt file is kept aside (never
## overwritten) and the previous good save is used instead.
func load_save() -> Dictionary:
	for path in [save_path, backup_path()]:
		if not FileAccess.file_exists(path):
			continue
		var text := FileAccess.get_file_as_string(path)
		var d = JSON.parse_string(text)
		if typeof(d) != TYPE_DICTIONARY:
			_keep_copy(text, "corrupt")
			push_warning("Save %s is unreadable; kept a copy and tried the backup." % path)
			continue
		var v := int(d.get("v", 4))
		if v > SAVE_VERSION:
			_keep_copy(text, "from-v%d" % v)
			push_warning("Save %s is from a newer version (v%d); kept a copy before loading it." % [path, v])
		var base := fresh_save()
		base.merge(migrate_save(d), true)
		base.v = maxi(v, SAVE_VERSION)
		return base
	return {}

## Upgrades a save dictionary one version at a time to SAVE_VERSION.
static func migrate_save(d: Dictionary) -> Dictionary:
	var v := int(d.get("v", 4))
	while v < SAVE_VERSION:
		match v:
			4:
				d = _v4_to_v5(d)
		v += 1
		d.v = v
	return d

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

## Writes atomically: the new save goes to a temp file first, the previous
## good save becomes the backup, then the temp file is moved into place.
func save() -> void:
	R.v = maxi(int(R.get("v", SAVE_VERSION)), SAVE_VERSION)
	var tmp := save_path + ".tmp"
	var f := FileAccess.open(tmp, FileAccess.WRITE)
	if f == null:
		push_error("Could not write the save (%s)." % error_string(FileAccess.get_open_error()))
		return
	f.store_string(JSON.stringify(R))
	f.close()
	if FileAccess.file_exists(save_path):
		DirAccess.copy_absolute(save_path, backup_path())
		DirAccess.remove_absolute(save_path)
	var err := DirAccess.rename_absolute(tmp, save_path)
	if err != OK:
		push_error("Could not replace the save (%s); the previous save is in %s." % [error_string(err), backup_path()])

func _keep_copy(text: String, why: String) -> void:
	var path := "%s.%s-%d.json" % [save_path.get_basename(), why, int(Time.get_unix_time_from_system())]
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f:
		f.store_string(text)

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
	return SentinelMission.world_region(R.world.seed, ctx.i, ctx.j)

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

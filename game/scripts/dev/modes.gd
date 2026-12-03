# Dev: visit the new screens and play both modes through to results.
#   --dev=modes [--out=<dir>] [--frames=300]
extends RefCounted

var main
var out: String
var fails := 0

func check(ok: bool, what: String) -> void:
	if not ok:
		fails += 1
	printerr("ok   " if ok else "FAIL ", what)

func shot(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	await RenderingServer.frame_post_draw
	main.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [out, name])

func frames(n: int) -> void:
	for i in n:
		await main.get_tree().process_frame

func run(m, args: Dictionary) -> void:
	main = m
	out = args.get("out", "user://modes")
	DirAccess.make_dir_recursive_absolute(out)
	Game.new_campaign()
	# same mode + seed -> same mission; different seeds differ
	for mode in ["endless", "chaos"]:
		var a: Dictionary = Game.mode_def(mode, 42)
		check(a == Game.mode_def(mode, 42), mode + " def is deterministic")
		check(a.id == "%s.42" % mode and a.mode == mode, mode + " id")
	var e: Dictionary = Game.mode_def("endless", 7)
	check(e.stages.size() == Game.ENDLESS_STAGES, "endless has %d stages" % Game.ENDLESS_STAGES)
	check(e.stages[-1].civs > e.stages[0].civs, "endless escalates")
	for sd in 40:
		var sm0 := SentinelMission.new()
		if not sm0.setup_custom(Game.mode_def("endless", sd), PackedStringArray(), 1, 0, {}):
			check(false, "setup_custom endless.%d" % sd)
		sm0.free()
	var seen := {}
	for sd in 200:
		var c: Dictionary = Game.mode_def("chaos", sd)
		if c.mutators.size() != 3 or (c.mutators.has("lean") and c.mutators.has("rich")):
			check(false, "chaos.%d rules %s" % [sd, c.mutators])
		for k in c.mutators:
			seen[k] = true
		var sm := SentinelMission.new()
		var ok := sm.setup_custom(c, PackedStringArray(), 1, 0, {})
		if not ok:
			check(false, "setup_custom chaos.%d" % sd)
		sm.free()
	check(seen.size() == Game.MUTATORS.size(), "every mutator turns up (%d)" % seen.size())
	# setup_custom rejects bad input
	var bad: Dictionary = Game.mode_def("chaos", 1)
	bad.layout = "nowhere"
	var sm2 := SentinelMission.new()
	check(not sm2.setup_custom(bad, PackedStringArray(), 1, 0, {}), "unknown layout rejected")
	bad = Game.mode_def("chaos", 1)
	bad.stages = []
	check(not sm2.setup_custom(bad, PackedStringArray(), 1, 0, {}), "no stages rejected")
	bad.stages = Game.mode_def("endless", 1).stages + [{"civs": 100, "fractures": 1, "budget": 0}]
	check(not sm2.setup_custom(bad, PackedStringArray(), 1, 0, {}), "17 stages rejected")
	sm2.free()
	# screens
	for s in ["title", "modes", "settings", "credits", "hub"]:
		Game.go(s, {"back": "title"})
		await frames(3)
		check(main.current != null and main.current.get_child_count() > 0, "screen " + s)
		await shot("screen_" + s)
	# settings persist apart from the campaign
	Game.set_setting("volume", 0.3)
	Game.set_setting("speed", 4)
	Game.settings = {}
	Game.load_settings()
	check(is_equal_approx(Game.settings.volume, 0.3) and int(Game.settings.speed) == 4, "settings round-trip")
	# both modes through to results
	for mode in ["endless", "chaos"]:
		Game.go("mission", {"ctx": {"kind": "mode", "mode": mode, "seed": 99}})
		await frames(5)
		var s = main.current
		check(s.m != null and s.m.speed == 4, mode + " mission up at the saved speed")
		await shot(mode + "_plan")
		s._start()
		await frames(int(args.get("frames", "120")))
		await shot(mode + "_battle")
		s._results(false)
		await frames(3)
		check(Game.R.get("mode_runs", {}).get(mode, 0) == 1, mode + " run counted")
		check(Game.R.get("modes", {}).has(mode), mode + " best recorded")
		await shot(mode + "_results")
	# save round-trip keeps mode bests
	var before: Dictionary = Game.R.modes.duplicate(true)
	Game.save()
	Game.R = Game.load_save()
	check(Game.R.get("modes", {}).recursive_equal(before, 4), "modes survive save/load")
	Game.set_setting("volume", 0.8)
	Game.set_setting("speed", 1)
	printerr("modes flow: %d failures" % fails)
	main.get_tree().quit(1 if fails else 0)

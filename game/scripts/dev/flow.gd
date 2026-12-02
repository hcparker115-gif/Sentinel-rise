# Dev: drive the real screens through a full loop and screenshot each step.
#   --dev=flow --out=<dir> [--map=3]
extends RefCounted

var main
var out: String

func shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	main.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [out, name])
	printerr("shot ", name)

func frames(n: int) -> void:
	for i in n:
		await main.get_tree().process_frame

func run(m, args: Dictionary) -> void:
	main = m
	out = args.get("out", "user://flow")
	DirAccess.make_dir_recursive_absolute(out)
	printerr("flow start")
	Game.new_campaign()
	printerr("campaign")
	Game.go("mission", {"ctx": {"kind": "map", "idx": int(args.get("map", "3"))}})
	printerr("went")
	await frames(5)
	printerr("mission up")
	var s = main.current
	var sm: SentinelMission = s.m
	# evacuation point near the landing zone, then a barracks
	var r: Dictionary = sm.rally()
	var placed := 0
	for type in ["evac", "barracks", "turret", "turret"]:
		var ok := false
		for rad in range(2, 40, 2):
			for a in 16:
				var x := int(r.x + r.w / 2.0 + cos(a * TAU / 16) * rad)
				var y := int(r.y + r.h / 2.0 + sin(a * TAU / 16) * rad)
				if sm.can_build(type, x, y) == "":
					sm.build(type, x, y)
					ok = true
					break
			if ok:
				break
		placed += int(ok)
	printerr("placed ", placed)
	s._select_army(false)
	s._pick_build("wall")
	s.mouse = main.get_viewport_rect().size / 2
	await frames(20)
	await shot("1_plan")
	s.build_type = ""
	s._start()
	s._set_speed(8)
	await frames(150)
	await shot("2_battle")
	s._menu()
	await frames(5)
	await shot("3_menu")
	s._results(true)
	await frames(10)
	await shot("4_results")
	printerr("xp ", Game.R.xp, " done ", Game.R.done)
	Game.go("world")
	await frames(80)
	await shot("5_world")
	Game.go("forge")
	await frames(5)
	Game.go("research")
	await frames(5)
	await shot("6_research")
	main.get_tree().quit()

# Smoke test for the native mission: plays a scripted plan + battle on one map
# and saves screenshots at several zoom levels.
#   godot --path game res://scenes/smoke.tscn -- --map=3 --out=/tmp/shots --seconds=60
extends Node

var mission: SentinelMission
var args := {}
var frame := 0
var shots := []
var out_dir := "user://shots"
var t0 := 0
var cmds := []

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var kv: PackedStringArray = a.trim_prefix("--").split("=", true, 1)
		args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	out_dir = args.get("out", out_dir)
	DirAccess.make_dir_recursive_absolute(out_dir)
	t0 = Time.get_ticks_msec()
	if not SentinelMission.load_content("res://data/content.json"):
		get_tree().quit(1)
		return
	print("content loaded in %d ms, %d missions" % [Time.get_ticks_msec() - t0, SentinelMission.mission_count()])
	mission = SentinelMission.new()
	add_child(mission)
	var mi := int(args.get("map", "3"))
	var squads := PackedStringArray(["rifle", "gunner", "grenadier", "flametrooper", "artillery", "medic", "engineer"])
	t0 = Time.get_ticks_msec()
	mission.setup(mi, squads, 12, 2400 + 11 * 200, {})
	print("mission %s ready in %d ms: %s" % [mi, Time.get_ticks_msec() - t0, mission.map_info()])
	_plan()
	mission.draw_dt = 0.05
	var cam: Vector3 = mission.cam
	var r: Dictionary = mission.rally()
	var c := Vector2(r.x + r.w / 2.0, r.y + r.h / 2.0)
	var secs := float(args.get("seconds", "60"))
	# [frame, camera, label]
	shots = [
		[2, Vector3(cam.x, cam.y, 0.25), "plan_overview"],
		[4, Vector3(c.x, c.y, 0.6), "plan_close"],
		[6, Vector3(c.x, c.y, 0.12), "plan_far"],
	]
	var battle_frames := int(secs * 20)
	shots.append([10 + battle_frames / 2, Vector3(c.x, c.y, 0.45), "battle_mid"])
	shots.append([10 + battle_frames, Vector3(c.x, c.y, 0.35), "battle_end"])
	shots.append([12 + battle_frames, Vector3(c.x, c.y, 1.2), "battle_detail"])
	for sh in shots:
		cmds.append("shot %d %s %s %s %s" % [sh[0], sh[1].x, sh[1].y, sh[1].z, sh[2]])
	var f := FileAccess.open(out_dir.path_join("cmds.txt"), FileAccess.WRITE)
	f.store_string("map %d\n%s\n" % [mi, "\n".join(cmds)])
	f.close()

func _plan() -> void:
	var r: Dictionary = mission.rally()
	var cx := int(r.x + r.w / 2)
	var cy := int(r.y + r.h / 2)
	var built := []
	for spec in [["evac", 0], ["barracks", 0], ["workshop", 0], ["turret", 4], ["flamer", 3], ["mortar", 1], ["light", 2], ["autocannon", 2]]:
		var n: int = spec[1] if spec[1] > 0 else 1
		var placed := 0
		for k in range(400):
			if placed >= n:
				break
			var ang := k * 2.399
			var rad := 3.0 + k * 0.08
			var x := cx + int(cos(ang) * rad)
			var y := cy + int(sin(ang) * rad)
			if mission.can_build(spec[0], x, y) == "":
				if mission.build(spec[0], x, y) == "":
					placed += 1
					cmds.append("build %s %d %d" % [spec[0], x, y])
		built.append("%s x%d" % [spec[0], placed])
	print("plan: ", ", ".join(built))

func _process(_delta: float) -> void:
	frame += 1
	if frame == 8:
		print("start: '%s'" % mission.start())
	if frame > 8:
		mission.advance(0.05)
		if frame % 100 == 0:
			var u: Array = mission.units()
			var ids := PackedInt32Array()
			for d in u:
				ids.append(d.id)
			var s: Dictionary = mission.state()
			print("t=%.1f stage=%d kills=%d evac=%d enemies=%d army=%d sim=%.2fms draw=%.2fms items=%d cmds=%d" % [s.t, s.stage, s.kills, s.evacuated, s.enemies, s.army, mission.stats().sim_ms, mission.stats().draw_ms, mission.stats().canvas_items, mission.stats().draw_commands])
	for sh in shots:
		if sh[0] == frame:
			mission.cam = sh[1]
		if sh[0] + 1 == frame:
			await RenderingServer.frame_post_draw
			var img := get_viewport().get_texture().get_image()
			var path: String = out_dir.path_join("%s.png" % sh[2])
			img.save_png(path)
			print("saved ", path, " ", mission.stats())
	if shots.size() and frame > shots[-1][0] + 3:
		print("done; checksum ", mission.checksum())
		shots.clear()
		Game.quit()

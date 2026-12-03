# Save-format tests: migration from v4, corrupt-file recovery, newer-version
# protection and atomic writes. Run:
#   godot --headless --path game -s tests/save_test.gd
extends SceneTree

var fails := 0

func check(ok: bool, what: String) -> void:
	print(("  ok   " if ok else "  FAIL ") + what)
	if not ok:
		fails += 1

func write(path: String, text: String) -> void:
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string(text)
	f.close()

func _initialize() -> void:
	await process_frame
	var G = root.get_node("Game")
	var dir := "user://save_test"
	DirAccess.make_dir_recursive_absolute(dir)
	for f in DirAccess.get_files_at(dir):
		DirAccess.remove_absolute(dir + "/" + f)
	G.save_path = dir + "/save.json"

	# 1. A v4 save (floats, a bare held entry) upgrades to the current version.
	write(G.save_path, JSON.stringify({"v": 4, "xp": 1234.0, "rp": 7.0, "done": {"0": true},
		"world": {"seed": 42.0, "held": {"1,2": {"saved": 3.0, "cleared": 1.0}, "3,4": true}}}))
	var d: Dictionary = G.load_save()
	check(int(d.v) == G.SAVE_VERSION, "v4 save upgraded to v%d" % G.SAVE_VERSION)
	check(typeof(d.xp) == TYPE_INT and d.xp == 1234, "xp kept and stored as int")
	check(d.world.held["1,2"] == {"saved": 3, "cleared": 1}, "held region kept")
	check(d.world.held["3,4"] == {"saved": 0, "cleared": 0}, "malformed held region repaired")
	check(d.has("builds") and d.has("loadout"), "missing fields filled from a fresh save")

	# 2. Saving keeps the previous file as a backup and leaves no temp file.
	G.R = d
	G.save()
	G.R.xp = 2000
	G.save()
	check(int(JSON.parse_string(FileAccess.get_file_as_string(G.save_path)).xp) == 2000, "save written")
	check(int(JSON.parse_string(FileAccess.get_file_as_string(G.backup_path())).xp) == 1234, "previous save kept as backup")
	check(not FileAccess.file_exists(G.save_path + ".tmp"), "no temp file left")

	# 3. A corrupt save is kept aside and the backup is loaded instead.
	write(G.save_path, "{ this is not json")
	d = G.load_save()
	check(int(d.get("xp", -1)) == 1234, "corrupt save falls back to the backup")
	var kept := Array(DirAccess.get_files_at(dir)).filter(func(n): return n.begins_with("save.corrupt-"))
	check(kept.size() == 1, "corrupt save kept as save.corrupt-*.json")

	# 4. A save from a newer version is copied aside before it is touched.
	write(G.save_path, JSON.stringify({"v": 99, "xp": 5, "future_field": "x"}))
	d = G.load_save()
	check(int(d.v) == 99 and d.get("future_field") == "x", "newer save loaded without losing fields")
	kept = Array(DirAccess.get_files_at(dir)).filter(func(n): return n.begins_with("save.from-v99-"))
	check(kept.size() == 1, "newer save copied aside")

	print("SAVE TESTS %s (%d failed)" % ["OK" if fails == 0 else "FAILED", fails])
	G.quit(1 if fails else 0)  # stops the synth first, so nothing leaks at exit

# The "Starting army" section (`Ls` + `Bs`), shared by the hub and the world map.
class_name SquadPanel
extends RefCounted

static func make(slots: int, deploy_text: String, on_deploy: Callable, refresh: Callable) -> VBoxContainer:
	var R: Dictionary = Game.R
	var box := UI.vbox(10)
	var soldiers := 0
	for s in R.squad:
		var d := Game.unit(Game.field_type(s))
		soldiers += int(d.get("squad", 1) if d.get("squad") != null else 1)
	box.add_child(UI.rich("[font_size=20][b]Starting army[/b][/font_size]  [color=#9aa7b6][font_size=12]%d/%d squads • %d soldiers • the Armoury sets which version of each you field[/font_size][/color]" % [R.squad.size(), slots, soldiers]))
	var slots_row := UI.flow(6)
	for i in R.squad.size():
		var t: String = R.squad[i]
		var d := Game.unit(Game.field_type(t))
		var idx: int = i
		slots_row.add_child(UI.button("%s ×%d ✕" % [d.get("name", t), int(Game.unit(t).get("squad", 1) if Game.unit(t).get("squad") != null else 1)], func():
			R.squad.remove_at(idx)
			Game.save()
			refresh.call(), "Slot", "Remove"))
	if R.squad.is_empty():
		slots_row.add_child(UI.muted("Empty: add squads below."))
	box.add_child(slots_row)
	var pool := GridContainer.new()
	pool.columns = 2
	pool.add_theme_constant_override("h_separation", 6)
	pool.add_theme_constant_override("v_separation", 6)
	var avail := Game.available_squads()
	var all: Array = Game.squad_types().duplicate()
	for b in R.builds:
		if Game.forge_defs.has("forge:%s" % b.id):
			all.append("forge:%s" % b.id)
	for t in all:
		var ok: bool = avail.has(t)
		var d := Game.unit(Game.field_type(t))
		var sub: String
		if not ok:
			sub = "Unlocks at level %d" % Game.unit_level(t)
		elif t.begins_with("forge:"):
			sub = "Forge build • %s" % Game.unit(t).get("role", "")
		else:
			sub = Game.unit(t).get("desc", "")
		var tt: String = t
		var b := UI.tile(d.get("name", t), sub, func():
			R.squad.append(tt)
			Game.save()
			refresh.call(), false, not (ok and R.squad.size() < slots))
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pool.add_child(b)
	box.add_child(pool)
	var dep := UI.button(deploy_text, on_deploy, "Primary")
	dep.add_theme_font_size_override("font_size", 17)
	dep.disabled = R.squad.is_empty()
	box.add_child(dep)
	return box

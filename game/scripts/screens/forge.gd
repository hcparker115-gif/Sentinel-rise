# The Forge (`ft`): build your own squad from a frame, a weapon, ammo, mods and gear.
# Parts carry tags; tags and parts combine into synergies.
extends Control

const KIT_LABELS := [
	["splash", "Blast", "%.1f tiles", 1.0], ["pierce", "Pierce", "%d bodies", 1.0], ["split", "Extra targets", "+%d", 1.0],
	["bounce", "Bounces", "%d", 1.0], ["chain", "Chain jumps", "%d", 1.0], ["burn", "Burn", "%.1f/s a body", 1.0],
	["cryo", "Chill a hit", "%.1f", 1.0], ["acid", "Acid", "+%d%% damage taken", 100.0], ["crit", "Crit chance", "%d%%", 100.0],
	["critMul", "Crit damage", "×%.1f", 1.0], ["leech", "Leech", "%d%%", 100.0], ["pull", "Drag", "%.1f", 1.0],
	["nova", "Nova", "×%.1f", 1.0], ["armor", "Armour", "%d%%", 100.0], ["regen", "Regen", "%.1f%%/s", 100.0],
	["aura", "Banner", "+%d%%", 100.0], ["thorns", "Thorns", "%d%%", 100.0], ["martyr", "Martyr blast", "×%.0f", 1.0],
	["execute", "Execute below", "%d%%", 100.0], ["shatter", "Vs frozen", "×%.1f", 1.0], ["killBlast", "Kill blasts", "%.1f tiles", 1.0],
]
const KIT_BASE := {"crit": 0.05, "critMul": 2.0, "shatter": 1.0}

static var current := 0

func _gear(id: String) -> Dictionary:
	for g in Game.C.gear:
		if g.id == id:
			return g
	return {}

func _syn(id: String) -> Dictionary:
	for g in Game.C.synergies:
		if g.id == id:
			return g
	return {}

func _uid() -> String:
	return "%07x" % (randi() & 0xfffffff)

func _new_build() -> Dictionary:  # Na
	return {"id": _uid(), "name": "Build %d" % (Game.R.builds.size() + 1), "frame": "rifle", "tier": 1, "weapon": "carbine",
		"ammo": ["hollow", "incendiary"], "mods": ["quickload", "barrel", "heavy"], "gear": "belt"}

func _chaos() -> Dictionary:  # dn
	var lv := Game.level()
	var pick := func(slot: String, n: int) -> Array:
		var pool := []
		for g in Game.C.gear:
			if g.slot == slot and int(g.level) <= lv:
				pool.append(g.id)
		pool.shuffle()
		return pool.slice(0, n)
	var frames := []
	for f in Game.C.squad_order:
		if int(Game.C.unit_levels.get(f, 1)) <= lv:
			frames.append(f)
	return {"id": _uid(), "name": "Chaos %d" % randi_range(100, 999), "frame": frames.pick_random(), "tier": min(50, lv),
		"weapon": pick.call("weapon", 1)[0], "ammo": pick.call("ammo", 2), "mods": pick.call("mod", 3), "gear": pick.call("gear", 1)[0]}

func _possible() -> float:  # _s
	var n := func(slot: String) -> int:
		var c := 0
		for g in Game.C.gear:
			if g.slot == slot:
				c += 1
		return c
	var choose := func(a: int, k: int) -> float:
		var r := 1.0
		for i in k:
			r = r * (a - i) / (i + 1)
		return r
	return Game.C.squad_order.size() * 50.0 * n.call("weapon") * choose.call(n.call("ammo"), 2) * choose.call(n.call("mod"), 3) * n.call("gear")

func build(_args: Dictionary) -> void:
	for c in get_children():
		c.queue_free()
	var R: Dictionary = Game.R
	if R.builds.is_empty():
		R.builds.append(_new_build())
	current = clamp(current, 0, R.builds.size() - 1)
	var e: Dictionary = R.builds[current]
	var lv := Game.level()
	var u := SentinelMission.forge_preview(e)
	var kit: Dictionary = u.get("kit", {})
	var active: Array = kit.get("combos", [])
	var before: int = R.seen.size()
	for id in active:
		if not R.seen.has(id):
			R.seen.append(id)
	Game.register_builds()
	Game.save()
	if R.seen.size() > before and _args.get("announce", false):
		Game.sfx("good")
		Game.toast("New combo discovered: %s!" % _syn(R.seen[-1]).get("name", "?"))

	var have := {}
	for p in [e.weapon] + e.ammo + e.mods + [e.gear]:
		have[p] = true
		for t in _gear(p).get("tags", []):
			have[t] = true
	for id in active:
		have[id] = true
	var near := []
	for s in Game.C.synergies:
		if have.has(s.id):
			continue
		var miss := []
		for n in s.needs:
			if not have.has(n):
				miss.append(n)
		if miss.size() == 1:
			near.append([s, miss[0]])
		if near.size() >= 8:
			break

	var root := UI.vbox(12)
	var outer := MarginContainer.new()
	outer.set_anchors_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "right", "top", "bottom"]:
		outer.add_theme_constant_override("margin_" + side, 24)
	add_child(outer)
	outer.add_child(root)
	var head := UI.hbox(8)
	var ht := UI.vbox(2)
	var pv := _possible()
	var ex := floori(log(pv) / log(10.0))
	var poss := "%.2f × 10^%d" % [pv / pow(10.0, ex), ex]
	ht.add_child(UI.eyebrow("The Forge • %s possible builds • %d/%d combos found" % [poss, R.seen.size(), Game.C.synergies.size()]))
	ht.add_child(UI.h1(e.name, 34))
	head.add_child(ht)
	head.add_child(UI.spacer())
	head.add_child(UI.button("Hive codex", func(): Game.go("codex")))
	head.add_child(UI.button("Command", func(): Game.go("hub")))
	root.add_child(head)
	var split := HBoxContainer.new()
	split.size_flags_vertical = Control.SIZE_EXPAND_FILL
	split.add_theme_constant_override("separation", 18)
	root.add_child(split)

	# build list
	var fam := UI.vbox(4)
	fam.custom_minimum_size.x = 220
	for i in R.builds.size():
		var b: Dictionary = R.builds[i]
		var n: int = Game.forge_defs.get("forge:%s" % b.id, {}).get("kit", {}).get("combos", []).size()
		var idx: int = i
		fam.add_child(UI.button("%s  %d✦" % [b.name, n], func(): current = idx; build({}), "SmOn" if i == current else "Sm"))
	fam.add_child(UI.button("+ New build", func(): R.builds.append(_new_build()); current = R.builds.size() - 1; build({}), "SmPrimary"))
	fam.add_child(UI.button("🎲 Chaos roll", func(): R.builds.append(_chaos()); current = R.builds.size() - 1; build({"announce": true}), "Sm"))
	fam.add_child(UI.button("Duplicate", func():
		var d := e.duplicate(true)
		d.id = _uid()
		d.name = "%s II" % e.name
		R.builds.append(d)
		current = R.builds.size() - 1
		build({}), "Sm"))
	fam.add_child(UI.confirm_button("Delete", "Delete? Press again", func():
		var f := "forge:%s" % e.id
		R.builds.remove_at(current)
		R.squad = R.squad.filter(func(y): return y != f)
		current = 0
		build({}), "Sm"))
	split.add_child(UI.scroll(fam))

	# editor
	var ed := UI.vbox(8)
	ed.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var nrow := UI.hbox(8)
	nrow.add_child(UI.label("Name"))
	var name_edit := LineEdit.new()
	name_edit.text = e.name
	name_edit.max_length = 28
	name_edit.custom_minimum_size.x = 260
	name_edit.text_submitted.connect(func(v): e.name = v.strip_edges() if v.strip_edges() != "" else "Custom build"; build({}))
	name_edit.focus_exited.connect(func():
		var v := name_edit.text.strip_edges()
		if v != e.name:
			e.name = v if v != "" else "Custom build"
			build.call_deferred({}))
	nrow.add_child(name_edit)
	ed.add_child(nrow)
	var frames := UI.flow(4)
	for f in Game.C.squad_order:
		var ff: String = f
		var b := UI.button(Game.C.units[f].name, func(): e.frame = ff; build({}), "SmOn" if e.frame == f else "Sm")
		b.disabled = int(Game.C.unit_levels.get(f, 1)) > lv
		frames.add_child(b)
	ed.add_child(frames)
	var trow := UI.hbox(8)
	trow.add_child(UI.label("Frame Mk"))
	var tier := SpinBox.new()
	tier.min_value = 1
	tier.max_value = min(50, lv)
	tier.value = min(int(e.tier), min(50, lv))
	tier.value_changed.connect(func(v): e.tier = int(v); build.call_deferred({}))
	trow.add_child(tier)
	trow.add_child(UI.muted("up to Mk %d at your level" % min(50, lv), 13))
	ed.add_child(trow)
	for slot in ["weapon", "ammo", "mod", "gear"]:
		ed.add_child(UI.rich("[b]%s[/b] [color=#9aa7b6][font_size=12]pick %d[/font_size][/color]" % [Game.SLOT_NAMES[slot], Game.SLOT_PICKS[slot]], 16))
		var parts := GridContainer.new()
		parts.columns = 3
		parts.add_theme_constant_override("h_separation", 5)
		parts.add_theme_constant_override("v_separation", 5)
		for g in Game.C.gear:
			if g.slot != slot:
				continue
			var on: bool
			match slot:
				"weapon": on = e.weapon == g.id
				"gear": on = e.gear == g.id
				"ammo": on = e.ammo.has(g.id)
				_: on = e.mods.has(g.id)
			var locked := int(g.level) > lv
			var gid: String = g.id
			var t := UI.tile(g.name, "level %d" % g.level if locked else g.desc, func(): _toggle(e, gid), on, locked)
			t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			t.tooltip_text = g.desc + (" [%s]" % ", ".join(g.tags) if g.tags.size() else "")
			parts.add_child(t)
		ed.add_child(parts)
	split.add_child(_expand(UI.scroll(ed), 1.6))

	# output
	var out := UI.vbox(8)
	var dps: float = float(u.dmg) / float(u.rate) * (1 + float(kit.get("split", 0))) * (3 if float(kit.get("splash", 0)) else 1)
	var pairs := ["Soldiers", "×%d • %d supply • level %d" % [int(u.squad) if u.squad != null else 1, int(u.cost), int(u.level) if u.level != null else 1],
		"Health", int(u.hp), "Damage", "%s every %.2f s" % [str(snapped(u.dmg, 0.01)), u.rate], "Rough damage a second", roundi(dps),
		"Range", "%s%s" % [str(snapped(u.range, 0.01)), " (shells)" if u.shell else (" (melee)" if u.melee else "")], "Speed", "%.1f" % u.speed]
	for l in KIT_LABELS:
		var v: float = float(kit.get(l[0], 0))
		if v > KIT_BASE.get(l[0], 0.0):
			var shown = v * l[3]
			pairs += [l[1], l[2] % (roundi(shown) if l[2].contains("%d") else shown)]
	out.add_child(UI.dl(pairs))
	out.add_child(UI.rich("[b]Combos active[/b]%s" % (" [font_size=12](%d)[/font_size]" % active.size() if active.size() else ""), 16))
	if active.is_empty():
		out.add_child(UI.muted("None yet. Tags combine: try cryo with explosive, burn with shock, void with explosive…", 13))
	for id in active:
		var s := _syn(id)
		out.add_child(UI.combo_block(s.name, " + ".join(s.needs.map(_part_name)), s.desc, _tier_color(int(s.tier))))
	if near.size():
		out.add_child(UI.rich("[b]One part away[/b]", 16))
		for p in near:
			var s: Dictionary = p[0]
			var mn: String = _part_name(p[1])
			out.add_child(UI.combo_block(s.name if R.seen.has(s.id) else "???", "needs %s" % (mn if mn != p[1] else "any “%s” part" % p[1]), "", UI.MUTED))
	out.add_child(UI.rich("[b]Combo codex[/b]", 16))
	var cx := UI.flow(4)
	for s in Game.C.synergies:
		var got: bool = R.seen.has(s.id)
		cx.add_child(UI.chip(s.name if got else "???", _tier_color(int(s.tier)), got,
			"%s — %s" % [s.desc, " + ".join(s.needs)] if got else "Tier %d combo: %d ingredients" % [s.tier, s.needs.size()]))
	out.add_child(cx)
	split.add_child(_expand(UI.scroll(out), 1.2))

func _expand(c: Control, ratio: float) -> Control:
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.size_flags_stretch_ratio = ratio
	return c

func _part_name(id: String) -> String:
	var g := _gear(id)
	if g.size():
		return g.name
	var s := _syn(id)
	return s.get("name", id)

func _tier_color(t: int) -> Color:
	return [UI.BLUE2, Color("#9fe8c8"), UI.GOLD, Color("#ff7ab8"), Color("#c58bff")][clamp(t - 1, 0, 4)]

func _toggle(e: Dictionary, id: String) -> void:
	var y := _gear(id)
	match y.slot:
		"weapon": e.weapon = id
		"gear": e.gear = id
		_:
			var v: Array = e.ammo if y.slot == "ammo" else e.mods
			var i := v.find(id)
			if i >= 0:
				v.remove_at(i)
			else:
				v.append(id)
				while v.size() > Game.SLOT_PICKS[y.slot]:
					v.remove_at(0)
	build({"announce": true})

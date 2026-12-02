# Armoury (`la`): 50 tiers × 10 patterns of every archetype; pick what you field.
extends Control

static var arch := "rifle"

func build(_args: Dictionary) -> void:
	for c in get_children():
		c.queue_free()
	var C: Dictionary = Game.C
	var lv := Game.level()
	var t := arch
	var fielded := Game.field_type(t)
	var a: Dictionary = C.units[fielded]
	var outer := MarginContainer.new()
	outer.set_anchors_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "right", "top", "bottom"]:
		outer.add_theme_constant_override("margin_" + side, 24)
	add_child(outer)
	var box := UI.vbox(10)
	outer.add_child(box)
	var head := UI.hbox(8)
	var ht := UI.vbox(2)
	ht.add_child(UI.eyebrow("Armoury • %s unit types" % Game.fmt(C.units.size())))
	ht.add_child(UI.h1(C.units[t].name, 34))
	head.add_child(ht)
	head.add_child(UI.spacer())
	head.add_child(UI.button("Command", func(): Game.go("hub")))
	box.add_child(head)
	var row := UI.flow(4)
	for n in C.squad_order:
		var nn: String = n
		row.add_child(UI.button(C.units[n].name, func(): arch = nn; build({}), "SmOn" if n == t else "Sm"))
	box.add_child(row)
	box.add_child(UI.muted("Fifty tiers (unlocked by account level) in ten patterns. Pick the one your barracks and starting squads field. You are level %d." % lv, 13))
	var split := HBoxContainer.new()
	split.size_flags_vertical = Control.SIZE_EXPAND_FILL
	split.add_theme_constant_override("separation", 24)
	box.add_child(split)
	var grid := GridContainer.new()
	grid.columns = C.variants.size() + 1
	grid.add_theme_constant_override("h_separation", 2)
	grid.add_theme_constant_override("v_separation", 2)
	grid.add_child(Control.new())
	for v in C.variants:
		var l := UI.label(v.name, UI.MUTED, 11)
		l.custom_minimum_size.x = 62
		l.clip_text = true
		grid.add_child(l)
	for mk in range(1, 51):
		grid.add_child(UI.label("Mk %d" % mk, UI.MUTED, 11, UI.mono_font))
		for r in C.variants.size():
			var id := "%s.%d.%d" % [t, mk, r]
			var have := Game.unit_level(id) <= lv
			var b := UI.button(str(mk), Callable(), "SmOn" if id == fielded else "Sm",
				"%s • level %d" % [C.units.get(id, {}).get("name", id), Game.unit_level(id)])
			b.custom_minimum_size = Vector2(62, 22)
			b.add_theme_font_size_override("font_size", 11)
			b.modulate.a = 1.0 if have else 0.35
			var ii := id
			b.pressed.connect(func():
				if Game.unit_level(ii) > Game.level():
					Game.toast("Unlocks at account level %d" % Game.unit_level(ii))
					return
				Game.R.loadout[t] = ii
				Game.save()
				build({}))
			grid.add_child(b)
	var sc := UI.scroll(grid, true)
	sc.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sc.size_flags_stretch_ratio = 2
	split.add_child(sc)
	var dmg := str(a.dmg)
	if a.get("pierce"):
		dmg += " (through %s)" % a.pierce
	if a.get("splash"):
		dmg += " (%s-tile blast)" % a.splash
	var stats := UI.dl(["Fielding", a.name, "Health", a.hp, "Damage", dmg, "Range", a.range,
		"Shots a second", "%.2f" % (1.0 / float(a.rate)), "Speed", a.speed, "Squad / cost", "×%d • %d" % [int(a.get("squad", 1) if a.get("squad") != null else 1), int(a.cost)]])
	stats.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	split.add_child(stats)

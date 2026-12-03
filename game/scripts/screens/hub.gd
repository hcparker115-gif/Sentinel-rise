# Command hub (`ve`): account level, mission list, briefing, starting army.
extends Control

func build(_args: Dictionary) -> void:
	for c in get_children():
		c.queue_free()
	var R: Dictionary = Game.R
	var mi: int = Game.mission_index
	var e := SentinelMission.mission_info(mi)
	var lv := Game.level()
	var slots: int = e.slots
	var avail := Game.available_squads()
	var kept := []
	for s in R.squad:
		if avail.has(s) and kept.size() < slots:
			kept.append(s)
	R.squad = kept

	var root := UI.vbox(0)
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(root)
	# header
	var head := UI.hbox(8)
	head.add_child(UI.eyebrow("Sentinel Rise • command"))
	head.add_child(UI.spacer())
	head.add_child(UI.button("Endless world", func(): Game.go("world"), "Primary"))
	head.add_child(UI.button("Forge", func(): Game.go("forge"), "Primary"))
	head.add_child(UI.button("Armoury", func(): Game.go("armoury")))
	head.add_child(UI.button("Research • %s pts" % Game.fmt(R.rp), func(): Game.go("research")))
	head.add_child(UI.button("Modes", func(): Game.go("modes")))
	head.add_child(UI.button("How to play", func(): Game.go("howto", {"back": "hub"})))
	head.add_child(UI.button("Settings", func(): Game.go("settings", {"back": "hub"})))
	head.add_child(UI.button("Main menu", func(): Game.go("title")))
	root.add_child(UI.panel(head, "Bar"))
	var sep := ColorRect.new()
	sep.color = UI.LINE
	sep.custom_minimum_size.y = 1
	root.add_child(sep)

	var cols := HBoxContainer.new()
	cols.size_flags_vertical = Control.SIZE_EXPAND_FILL
	cols.add_theme_constant_override("separation", 1)
	root.add_child(cols)

	# ---- missions column
	var mis := UI.vbox(6)
	var acct := UI.vbox(5)
	acct.add_child(UI.label("Level %d" % lv, UI.BLUE2, 24, UI.display_font))
	var bar := ProgressBar.new()
	bar.show_percentage = false
	bar.custom_minimum_size.y = 6
	bar.min_value = 0
	bar.max_value = 1
	bar.value = float(R.xp - Game.xp_for(lv)) / float(Game.xp_for(lv + 1) - Game.xp_for(lv))
	bar.add_theme_stylebox_override("background", UI.box(Color("#252c37"), Color("#252c37"), 3, Vector2.ZERO, 0))
	bar.add_theme_stylebox_override("fill", UI.box(UI.BLUE, UI.BLUE, 3, Vector2.ZERO, 0))
	acct.add_child(bar)
	acct.add_child(UI.muted("%s XP • %s to level %d • %s of %s upgrades" % [Game.fmt(R.xp), Game.fmt(Game.xp_for(lv + 1) - R.xp), lv + 1, Game.fmt(Game.upgrades_total()), Game.fmt(Game.upgrades_max())], 12))
	var ladder := ""
	for o in [lv + 1, lv + 2, lv + 3]:
		var u := Game.unlocks_at(o)
		ladder += "[b]Level %d[/b] %s\n" % [o, UI.esc(", ".join(u) if u.size() else "more convoy supply")]
	acct.add_child(UI.rich("[color=#9aa7b6][font_size=12]%s[/font_size][/color]" % ladder.strip_edges()))
	mis.add_child(UI.panel(acct, "Card"))
	var held: int = R.world.held.size()
	var endless := UI.tile("Endless world", "A seeded world that never ends: pick any region, hold it, push outward. %d regions held." % held,
		func(): Game.go("world"), false, false, "∞", UI.GOLD)
	endless.theme_type_variation = "Endless"
	mis.add_child(endless)
	for d in SentinelMission.mission_count():
		var o := SentinelMission.mission_info(d)
		var done: Dictionary = R.done.get(o.id, {})
		var note := ""
		if done.get("won", false):
			note = " • ✓ held"
		elif not done.is_empty():
			note = " • %d cleared" % done.waves
		var idx: int = d
		mis.add_child(UI.tile(o.place, "%s • %d×%d • %d districts%s" % [Game.C.layout_names[o.layout], o.w, o.h, o.stages.size(), note],
			func(): Game.mission_index = idx; build({}), d == mi, false, str(d + 1)))
	cols.add_child(_column(mis, 1.0))

	# ---- briefing column
	var br := UI.vbox(10)
	br.add_child(UI.h1(e.place.to_upper(), 40))
	br.add_child(UI.label(e.name, UI.BLUE2))
	var q := UI.rich("[i]“%s”[/i]\n[color=#9aa7b6][font_size=13]— %s[/font_size][/color]" % [UI.esc(e.line), UI.esc(e.who)], 17)
	var qp := PanelContainer.new()
	var qs := UI.box(Color(0, 0, 0, 0), UI.AMBER, 0, Vector2(12, 2))
	qs.border_width_top = 0
	qs.border_width_right = 0
	qs.border_width_bottom = 0
	qs.border_width_left = 3
	qp.add_theme_stylebox_override("panel", qs)
	qp.add_child(q)
	br.add_child(qp)
	br.add_child(UI.label(e.brief))
	var civs := 0
	for s in e.stages:
		civs += int(s.civs)
	var mix := []
	for k in e.mix:
		mix.append(Game.C.hive[k].name)
	var pairs := ["Layout", "%s, %d×%d tiles" % [Game.C.layout_names[e.layout], e.w, e.h], "Districts", e.stages.size(),
		"Civilians", Game.fmt(civs), "Hive at its height", "up to %s bodies" % Game.fmt(Game.HIVE_CAP),
		"Fractures per district", "%d–%d" % [e.stages[0].fractures, e.stages[-1].fractures], "Hive", ", ".join(mix),
		"Convoy supply", Game.supply_for(lv)]
	if R.done.has(e.id):
		pairs += ["Best saved", Game.fmt(R.done[e.id].rescued)]
	br.add_child(UI.dl(pairs))
	cols.add_child(_column(br, 1.4))

	# ---- squad column
	var sq := SquadPanel.make(slots, "Deploy to %s" % e.place, func():
		Game.sfx("bell")
		Game.go("mission", {"ctx": {"kind": "map", "idx": mi}}), func(): build({}))
	cols.add_child(_column(sq, 1.4))

func _column(content: Control, ratio: float) -> Control:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", UI.box(UI.BG, UI.BG, 0, Vector2(18, 16), 0))
	p.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	p.size_flags_stretch_ratio = ratio
	p.add_child(UI.scroll(content))
	return p

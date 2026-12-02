# Research (`Ot`): every line × five stats × 70 ranks, paid with research points.
extends Control

static var line := "autocannon"

func build(_args: Dictionary) -> void:
	for c in get_children():
		c.queue_free()
	var R: Dictionary = Game.R
	var e := line
	var outer := MarginContainer.new()
	outer.set_anchors_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "right", "top", "bottom"]:
		outer.add_theme_constant_override("margin_" + side, 24)
	add_child(outer)
	var box := UI.vbox(10)
	outer.add_child(box)
	var head := UI.hbox(8)
	var ht := UI.vbox(2)
	ht.add_child(UI.eyebrow("Research • %s of %s upgrades" % [Game.fmt(Game.upgrades_total()), Game.fmt(Game.upgrades_max())]))
	ht.add_child(UI.h1(Game.line_name(e), 34))
	head.add_child(ht)
	head.add_child(UI.spacer())
	head.add_child(UI.label("%s research points" % Game.fmt(R.rp), UI.TEXT, 16, UI.base_bold()))
	head.add_child(UI.button("Command", func(): Game.go("hub")))
	box.add_child(head)
	var lines := Game.research_lines()
	box.add_child(UI.muted("%d lines (every defence, building and soldier archetype) × %d stats × %d ranks. Every mission's XP is also paid in research points." % [lines.size(), Game.STATS.size(), Game.RANKS], 13))
	var split := HBoxContainer.new()
	split.size_flags_vertical = Control.SIZE_EXPAND_FILL
	split.add_theme_constant_override("separation", 24)
	box.add_child(split)
	var fam := UI.vbox(3)
	for s in lines:
		var n := 0
		for st in Game.STATS:
			n += int(R.research.get("%s.%s" % [s, st], 0))
		var ss: String = s
		var b := UI.button("%s  %d/%d" % [Game.line_name(s), n, Game.STATS.size() * Game.RANKS], func(): line = ss; build({}), "SmOn" if s == e else "Sm")
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		fam.add_child(b)
	var fs := UI.scroll(fam)
	fs.custom_minimum_size.x = 280
	split.add_child(fs)
	var g := GridContainer.new()
	g.columns = 4
	g.add_theme_constant_override("h_separation", 24)
	g.add_theme_constant_override("v_separation", 8)
	g.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for h in ["Stat", "Rank", "Effect", ""]:
		g.add_child(UI.label(h, UI.MUTED, 13))
	for st in Game.STATS:
		var key := "%s.%s" % [e, st]
		var n := int(R.research.get(key, 0))
		var o := Game.research_cost(n)
		var mul := Game.upgrade_mul(st, n)
		var eff: String
		if st == "rate":
			eff = "%d%% faster" % roundi((1 / mul - 1) * 100)
		elif st == "cost":
			eff = "%d%% cheaper" % roundi((1 - mul) * 100)
		else:
			eff = "+%d%%" % roundi((mul - 1) * 100)
		g.add_child(UI.label(Game.STAT_NAMES[st]))
		g.add_child(UI.label("%d / %d" % [n, Game.RANKS], UI.TEXT, 14, UI.mono_font))
		g.add_child(UI.label(eff, UI.TEXT, 14, UI.mono_font))
		if n >= Game.RANKS:
			g.add_child(UI.muted("complete"))
		else:
			var acts := UI.hbox(4)
			for c in [[1, "Buy • %d" % o], [10, "×10"], [70, "Max"]]:
				var count: int = c[0]
				var b := UI.button(c[1], func(): _buy(key, count), "Sm")
				b.disabled = R.rp < o
				acts.add_child(b)
			g.add_child(acts)
	split.add_child(g)

func _buy(key: String, n: int) -> void:
	var R: Dictionary = Game.R
	while n > 0:
		n -= 1
		var o := int(R.research.get(key, 0))
		if o >= Game.RANKS or R.rp < Game.research_cost(o):
			break
		R.rp -= Game.research_cost(o)
		R.research[key] = o + 1
	Game.save()
	build({})

# Replayable modes (new in this remake): Endless siege and Chaos. Each run is a
# seeded mission built from a campaign map by `Game.mode_def`, so the same seed
# always gives the same city.
extends Control

var chaos_seed := 0

func build(_args: Dictionary) -> void:
	chaos_seed = _seed()
	var outer := MarginContainer.new()
	outer.set_anchors_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "right", "top", "bottom"]:
		outer.add_theme_constant_override("margin_" + side, 24)
	add_child(outer)
	var box := UI.vbox(14)
	outer.add_child(UI.scroll(box))
	var head := UI.hbox(8)
	var ht := UI.vbox(2)
	ht.add_child(UI.eyebrow("Modes • replayable runs"))
	ht.add_child(UI.h1("Beyond the campaign", 34))
	head.add_child(ht)
	head.add_child(UI.spacer())
	if Game.has_save():
		head.add_child(UI.button("Command", func(): Game.go("hub")))
	head.add_child(UI.button("Main menu", func(): Game.go("title")))
	box.add_child(head)
	var cards := UI.flow(14)
	cards.add_child(_card("endless", "Endless siege",
		"An outsized city of %d districts, each with more people, more fractures and more supply than the last, against a tougher Hive. The run ends when the city falls; your best is the most districts held. Your army and research come with you." % Game.ENDLESS_STAGES,
		null))
	var chaos := UI.vbox(6)
	var preview := UI.flow(4)
	chaos.add_child(preview)
	_fill_chaos(preview)
	var reroll := UI.button("Reroll the rules", func():
		chaos_seed = _seed()
		_fill_chaos(preview), "Sm")
	reroll.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	chaos.add_child(reroll)
	cards.add_child(_card("chaos", "Chaos",
		"A short campaign city with three random rules bent out of shape. Reroll until you like the look of it.",
		chaos))
	box.add_child(cards)

func _card(mode: String, title: String, desc: String, extra: Control) -> PanelContainer:
	var v := UI.vbox(8)
	v.custom_minimum_size.x = 380
	v.add_child(UI.rich("[b]%s[/b]" % title, 20))
	var d := UI.muted(desc)
	d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(d)
	if extra:
		v.add_child(extra)
	var R: Dictionary = Game.R
	var best: Dictionary = R.get("modes", {}).get(mode, {})
	var runs := int(R.get("mode_runs", {}).get(mode, 0))
	if best.is_empty():
		v.add_child(UI.muted("No runs yet."))
	else:
		v.add_child(UI.dl([
			["Best", "%d districts held%s" % [best.cleared, " • won" if best.get("won", false) else ""]],
			["Saved", Game.fmt(best.saved)],
			["Seed", str(int(best.seed))],
			["Runs", str(runs)],
		]))
	var go := UI.button("Start", func(): start(mode, chaos_seed if mode == "chaos" else _seed()), "Primary")
	go.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	v.add_child(go)
	if not best.is_empty():
		var again := UI.button("Replay best seed", func(): start(mode, int(best.seed)), "Sm")
		again.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		v.add_child(again)
	return UI.panel(v, "Card")

func _fill_chaos(f: Control) -> void:
	for c in f.get_children():
		c.queue_free()
	var d := Game.mode_def("chaos", chaos_seed)
	for id in d.mutators:
		for m in Game.MUTATORS:
			if m[0] == id:
				f.add_child(UI.chip(m[1], UI.HIVE, true, m[2]))

static func _seed() -> int:
	return randi_range(1, 999999)

static func start(mode: String, seed: int) -> void:
	if not Game.has_save():
		Game.new_campaign()  # a run needs a company to deploy
	Game.sfx("bell")
	Game.go("mission", {"ctx": {"kind": "mode", "mode": mode, "seed": seed}})

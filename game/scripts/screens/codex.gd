# Hive codex (`cn`): every strain the Hive can evolve and the combos they form.
extends Control

func build(_args: Dictionary) -> void:
	var C: Dictionary = Game.C
	var outer := MarginContainer.new()
	outer.set_anchors_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "right", "top", "bottom"]:
		outer.add_theme_constant_override("margin_" + side, 24)
	add_child(outer)
	var box := UI.vbox(10)
	outer.add_child(UI.scroll(box))
	var head := UI.hbox(8)
	var ht := UI.vbox(2)
	ht.add_child(UI.eyebrow("Hive codex • %d strains • %d combos" % [C.mutations.size(), C.combos.size()]))
	ht.add_child(UI.h1("What the Hive becomes", 34))
	head.add_child(ht)
	head.add_child(UI.spacer())
	head.add_child(UI.button("Forge", func(): Game.go("forge")))
	head.add_child(UI.button("Command", func(): Game.go("hub")))
	box.add_child(head)
	var p := UI.muted("During an outbreak the Hive evolves a new strain every 2 minutes and whenever a district opens, and leans toward strains that counter your army: burn builds breed fireproof Hive, cryo breeds frostproof, lightning breeds insulated. Up to 70% of new swarms carry a random stack of up to four of its strains. Once it has two, an Apex carrying every strain tears free every 80 s. Strains combine into Hive combos, and combos into bigger ones. Refit your soldiers to answer it.")
	p.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	box.add_child(p)
	box.add_child(UI.rich("[b]Strains[/b]", 17))
	var names := {}
	var f := UI.flow(4)
	for e in C.mutations:
		names[e.id] = e.name
		f.add_child(UI.chip(e.name, UI.HIVE, true, e.desc))
	box.add_child(f)
	box.add_child(UI.rich("[b]Hive combos[/b]", 17))
	for e in C.combos:
		names[e.id] = e.name
	for e in C.combos:
		box.add_child(UI.combo_block(e.name, " + ".join(e.needs.map(func(t): return names.get(t, t))), e.desc, Color("#ff7ab8"), Color("#1a1220")))

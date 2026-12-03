# After-action report (`_a`): XP and research points, mission records,
# and whether an endless-world region is now held.
extends Control

func build(args: Dictionary) -> void:
	var ctx: Dictionary = args.ctx
	var e: Dictionary = args.state
	var withdrawn: bool = args.get("withdrawn", false)
	var s := Game.mission_def(ctx)
	var R: Dictionary = Game.R
	var win: bool = e.outcome == "win"
	var total := 0
	for r in e.results:
		total += int(r.civs)
	if not win:
		total += int(e.wave_people)
	var saved: int = int(e.saved_before) if win else int(e.census.saved_all)
	var pct := roundi(float(saved) / total * 100) if total else 0
	var rank := ("S" if pct >= 90 else "A" if pct >= 75 else "B" if pct >= 60 else "C") if win else "—"
	var cleared: int = e.results.size()
	var diff: float = 1.0 if s.get("diff") == null else float(s.diff)
	var xp := roundi(((saved / 50.0) * 0.4 + (float(e.kills) / 50.0) * 0.05 + cleared * 60 + (200 + s.stages.size() * 40 if win else 0)) * diff)
	var lv0 := Game.level()
	R.xp += xp
	R.rp += xp
	var lv1 := Game.level()
	var best_run := false
	if ctx.kind == "mode":
		best_run = Game.record_mode(ctx.mode, int(ctx.seed), cleared, saved, win)
	else:
		var b: Dictionary = R.done.get(s.id, {})
		R.done[s.id] = {
			"rescued": max(int(b.get("rescued", 0)), saved), "lost": int(e.fractured),
			"won": win or b.get("won", false), "waves": max(int(b.get("waves", 0)), cleared),
		}
	var secured := false
	if ctx.kind == "world" and (win or cleared >= min(3, s.stages.size())):
		var k := Game.held_key(ctx.i, ctx.j)
		var m: Dictionary = R.world.held.get(k, {})
		R.world.held[k] = {"saved": max(int(m.get("saved", 0)), saved), "cleared": max(int(m.get("cleared", 0)), cleared)}
		secured = true
	Game.save()
	var unlocked := []
	for v in range(lv0 + 1, lv1 + 1):
		unlocked += Game.unlocks_at(v)

	var c := CenterContainer.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(c)
	var box := UI.vbox(12)
	box.custom_minimum_size.x = 720
	box.add_child(UI.eyebrow(s.place))
	box.add_child(UI.h1("Every fracture sealed" if win else ("Withdrawn" if withdrawn else "The city is lost"), 40))
	var p: String
	if win:
		p = "Rank %s: %d%% of the people are safe." % [rank, pct]
	elif withdrawn:
		p = "You pulled out after %d district%s." % [cleared, "" if cleared == 1 else "s"]
	else:
		p = e.get("lose_reason", "")
	if secured:
		p += " [b]Region secured[/b]: its neighbours are open."
	if ctx.kind == "mode":
		p += " [b]New best for %s[/b]." % ("the endless siege" if ctx.mode == "endless" else "chaos") if best_run else ""
	box.add_child(UI.rich(p, 17))
	box.add_child(UI.dl(["Saved (sheltered + evacuated)", "%s of %s" % [Game.fmt(saved), Game.fmt(total)],
		"Fractured by the Hive", Game.fmt(e.fractured), "Hive destroyed", Game.fmt(e.kills),
		"Districts cleared", "%d of %d" % [cleared, s.stages.size()], "Account XP and research points", "+%s" % Game.fmt(xp)]))
	if cleared:
		var g := GridContainer.new()
		g.columns = 4
		g.add_theme_constant_override("h_separation", 24)
		for h in ["District", "Saved", "Fractured", "Hive killed"]:
			g.add_child(UI.label(h, UI.MUTED, 13))
		for i in cleared:
			var r: Dictionary = e.results[i]
			g.add_child(UI.label(e.stage_names[i] if i < e.stage_names.size() else str(i + 1)))
			g.add_child(UI.label("%s/%s" % [Game.fmt(int(r.evacuated) + int(r.sheltered)), Game.fmt(r.civs)]))
			g.add_child(UI.label(Game.fmt(r.fractured)))
			g.add_child(UI.label(Game.fmt(r.kills)))
		box.add_child(g)
	if lv1 > lv0:
		box.add_child(UI.label("Account level %d! Unlocked: %s. Convoy supply is now %d." % [lv1, ", ".join(unlocked.slice(0, 12)), Game.supply_for(lv1)], UI.GOLD))
	var row := UI.hbox(8)
	var back: String = {"world": "Back to the world", "mode": "Back to modes"}.get(ctx.kind, "Back to command")
	row.add_child(UI.button(back, func(): Game.go(Game.home_of(ctx)), "Primary"))
	row.add_child(UI.button("Retry", func(): Game.go("mission", {"ctx": ctx})))
	if ctx.kind == "mode":
		row.add_child(UI.button("New run", func(): Game.go("mission", {"ctx": {"kind": "mode", "mode": ctx.mode, "seed": randi() % 1000000000}})))
	row.add_child(UI.button("Research", func(): Game.go("research")))
	box.add_child(row)
	c.add_child(UI.panel(box, "Card"))

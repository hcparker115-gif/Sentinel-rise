# How to play (`on`).
extends Control

const ITEMS := [
	"[b]Plan with the clock stopped.[/b] Each stage opens paused. Dashed violet rings show where the city will fracture. Drag to draw [b]zone walls[/b]; anything you fully enclose turns blue and becomes a safe zone. Add [b]zone gates[/b] (G): civilians only get in through gates, and the Hive has to break them. Place turrets, towers and buildings, move your company, then press [b]Start the outbreak[/b].",
	"[b]The outbreak.[/b] Fractures open and pour out the Hive. Civilians run for your gates and the relief gate. Anyone the Hive catches is fractured and can rise as Hive, so every person you lose makes the horde bigger.",
	"[b]Clearing a stage.[/b] Seal every fracture. The Hive left behind then comes apart. The next district opens with a new planning phase and more supply, and sometimes a new evacuation point. Clear the last stage to win. If every relief point falls, you lose.",
	"[b]Score.[/b] Everyone sheltering in a zone or evacuated through a relief point counts as saved.",
	"[b]Crowds and swarms:[/b] each gold dot is a crowd of about 50 people and each violet dot a swarm of about 50 Hive bodies (zoom in to see every one). A city holds well over a million people; the Hive can reach 200,000. Rifle rounds pass through two bodies, gunner bursts three; mortars, bombs, spires and fire tear through whole swarms. A swarm that reaches a crowd kills several people a strike, and most of them rise into it.",
	"[b]Build and defend:[/b] there are no ready-made evacuation points. Build them (V, in Base) where you want people to run; you need one before the outbreak starts, and the city is lost if every one falls. Hold each district until the timer runs out and its fractures burn out; mortars, howitzers and artillery can seal them sooner from behind your walls.",
	"[b]Defences:[/b] five tabs: walls and traps, guns (sentry nests, autocannons, gatling bunkers, sniper posts, heavy cannons, Beacon lances, flame bastions, arc pylons, tesla coils, storm spires), artillery (mortar pits reaching 102 tiles, rocket batteries, howitzers reaching 150), and control (lamps, stasis pylons, repulsors, Aegis repair beacons).",
	"[b]Districts and gates:[/b] each city is about two thousand tiles across and opens one district at a time; each district has its own airlift pad. Relief points are Sentinel gates: select soldiers standing near one and press [b]J[/b] to step them through to the relief point nearest the cursor (free while planning, every 20 s in battle).",
	"[b]Mortars (M, T):[/b] mortar pits (34 tiles) and rooftop mortars (18 + 4 a storey) lob shells at the thickest knot of Hive in range, but can’t hit anything within 6 tiles. Their shells smash buildings and can set them on fire.",
	"[b]Mobile artillery:[/b] motor pools (level 1) build tracked guns. They halt to throw shells 8–40 tiles into the thickest Hive and stop firing while they move; select one to see its reach and blind zone.",
	"[b]Every district reopens the city:[/b] when a district opens, every civilian and fracture across all the opened districts is re-rolled to fresh spots. The walls, guns and mortars you left behind matter again.",
	"[b]Fire and ruin:[/b] explosions (mortars, bombers, volatile Hive) damage buildings and can set them alight. Fire spreads to neighbours and burns anyone beside it. A building that falls becomes rubble anyone can cross, the Hive included, and takes any guns on its roof with it.",
	"[b]Pressure:[/b] a fracture left open for 240 s splits and a new one tears open nearby, up to half as many again as the district started with. Fractures pour out faster the longer the outbreak runs.",
	"[b]Rooftop guns (R):[/b] click any city building to mount guns on its roof. Taller buildings shoot farther, bigger roofs carry more guns, and the cost grows with both. The Hive can’t climb to them, but spitter glass and volatile bursts can knock them out.",
	"[b]Mutation:[/b] any Hive body that survives 45 s of the outbreak can mutate at random: armoured, swift, frenzied, regenerating, volatile, brood-bearing, or into another Hive type. Mutated bodies glow hot pink. Kill the Hive fast and it never gets the chance.",
	"[b]Air support:[/b] Z for a gunship orbit, C for a bomber run, then click a target.",
	"[b]Army:[/b] left-click or drag to select, [b]E[/b] selects every soldier, right-click moves or attacks. Barracks train whole squads. [b]A[/b] + click attack-moves, [b]H[/b] holds, [b]Q[/b] fires the hero ability at the cursor. Harper raises a Bastion dome, Anisia does a hard-light dash, and Mia howls, sending everyone nearby running for your gates.",
	"[b]Base:[/b] barracks, depots, workshops, med tents and motor pools train units and add income. Click a building to train.",
	"[b]Account level:[/b] every mission earns XP and unlocks new buildings, units and air support.",
	"[b]Paratroopers:[/b] build an [b]Airfield[/b] (Base tab) at your central base. Select soldiers near it, press [b]Paradrop[/b] (Shift+D) and click anywhere in the open city: they fly out and parachute in, 30 per airfield every 20 s.",
	"[b]Radio tower:[/b] broadcasts 90 tiles across district lines. People in range stop hiding and stream to the tower, then into the safe zone or evacuation point beside it. Build one inside your main base.",
	"[b]Endless world:[/b] on the title screen, or the gold ∞ card at the top of the mission list. Every region on the map is drawn from its real city. Each secured neighbour of a region adds %d convoy supply when you deploy there (supply lines), so a connected front pays off.",
	"[b]Camera and time:[/b] [b]Space[/b] pauses, [b]F[/b] cycles 1×/2×/4×/8×, [b]WASD[/b] or the arrows pan, the wheel zooms, and clicking the minimap jumps there.",
]

func build(args: Dictionary) -> void:
	var back: String = args.get("back", "title")
	var box := UI.vbox(12)
	box.add_child(UI.h1("How to play", 34))
	for t in ITEMS:
		var text: String = t
		if text.find("%d") >= 0:
			text = text % Game.SUPPLY_LINE
		box.add_child(UI.rich("•  " + text, 15))
	var b := UI.button("Back", func(): Game.go(back), "Primary")
	b.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	box.add_child(b)
	var p := UI.panel(box)
	p.custom_minimum_size.x = 820
	var c := CenterContainer.new()
	c.add_child(p)
	var s := UI.scroll(c)
	s.set_anchors_preset(Control.PRESET_FULL_RECT)
	s.offset_top = 24
	s.offset_bottom = -24
	add_child(s)

# The mission screen (`hn`): the native SentinelMission view plus the HUD,
# the build bar, unit control and the pause menu.
extends Control

const TABS := [["base", "Base"], ["walls", "Walls"], ["guns", "Guns"], ["artillery", "Artillery"], ["special", "Control"]]
const LOG_COLOR := {"warn": UI.HIVE, "bad": UI.RED, "good": UI.AMBER, "radio": UI.BLUE2}

var m: SentinelMission
var ctx: Dictionary
var st := {}
var sel := {}               # unit id -> true
var sel_struct := -1
var build_type := ""
var line_start = null       # Vector2i
var air := ""
var amove := false
var drop := false
var tab := "base"
var mouse := Vector2.ZERO
var drag = null
var hud_t := 0.0
var log_seen := 0
var last_stage := 0
var last_phase := "plan"
var ended := false
var menu_box: Control
var units_cache := []

var input_layer: Control
var stats_label: RichTextLabel
var start_btn: Button
var speed_btns := {}
var log_box: VBoxContainer
var cards: VBoxContainer
var sel_panel: VBoxContainer
var builds_box: VBoxContainer
var mini: Control
var hint: Label
var sigs := {}

func build(args: Dictionary) -> void:
	ctx = args.get("ctx", {"kind": "map", "idx": Game.mission_index})
	Game.register_builds()
	m = SentinelMission.new()
	var lv := Game.level()
	var supply := Game.supply_for(lv) + Game.supply_bonus(ctx)
	if ctx.kind == "world":
		m.setup_world(int(Game.R.world.seed), ctx.i, ctx.j, Game.deploy_squads(), lv, supply, Game.R.research)
	elif ctx.kind == "mode":
		if not m.setup_custom(Game.mission_def(ctx), Game.deploy_squads(), lv, supply, Game.R.research):
			m.free()
			m = null
			set_process(false)
			set_process_input(false)
			set_process_unhandled_input(false)
			Game.toast("That run could not be built. Try another seed.")
			Game.go.call_deferred(Game.home_of(ctx))
			return
	else:
		m.setup(ctx.idx, Game.deploy_squads(), lv, supply, Game.R.research)
	add_child(m)
	m.speed = clampi(int(Game.settings.get("speed", 1)), 1, 8)
	input_layer = Control.new()
	input_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	input_layer.mouse_default_cursor_shape = Control.CURSOR_CROSS
	input_layer.gui_input.connect(_view_input)
	add_child(input_layer)
	_build_hud()
	st = m.state()
	last_stage = st.stage
	_hud()

# ---------------------------------------------------------------- layout

func _bar_button(text: String, cb: Callable, v := "Sm") -> Button:
	var b := UI.button(text, cb, v)
	b.focus_mode = Control.FOCUS_NONE
	return b

func _build_hud() -> void:
	var top := PanelContainer.new()
	top.add_theme_stylebox_override("panel", UI.box(Color(UI.BG, 0.94), UI.LINE, 0, Vector2(16, 6), 0))
	top.set_anchors_preset(Control.PRESET_TOP_WIDE)
	var row := UI.hbox(10)
	var place: String = Game.mission_def(ctx).place
	var nm := UI.label(place.to_upper(), UI.TEXT, 19, UI.display_font)
	row.add_child(nm)
	stats_label = UI.rich("", 14)
	stats_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stats_label.fit_content = true
	stats_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(stats_label)
	start_btn = _bar_button("Start the outbreak", _start, "Primary")
	row.add_child(start_btn)
	var sp := UI.hbox(3)
	for v in [0, 1, 2, 4, 8]:
		var vv: int = v
		var b := _bar_button("❚❚" if v == 0 else "%d×" % v, func(): _set_speed(vv))
		speed_btns[v] = b
		sp.add_child(b)
	row.add_child(sp)
	row.add_child(_bar_button("Menu", _menu))
	top.add_child(row)
	add_child(top)

	log_box = UI.vbox(3)
	log_box.position = Vector2(16, 64)
	log_box.custom_minimum_size.x = 420
	log_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(log_box)

	cards = UI.vbox(4)
	cards.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	cards.grow_vertical = Control.GROW_DIRECTION_BEGIN
	add_child(cards)

	# bottom row: selection panel (left) + build bar (right), minimap in the corner
	mini = Control.new()
	mini.custom_minimum_size = Vector2(210, 150)
	mini.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	mini.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	mini.grow_vertical = Control.GROW_DIRECTION_BEGIN
	mini.offset_right = -16
	mini.offset_bottom = -12
	mini.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	mini.gui_input.connect(_mini_input)
	add_child(mini)
	var frame := Panel.new()
	frame.add_theme_stylebox_override("panel", UI.box(Color(0, 0, 0, 0), UI.LINE, 4, Vector2.ZERO))
	frame.set_anchors_preset(Control.PRESET_FULL_RECT)
	frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mini.add_child(frame)
	m.set_minimap(mini)

	var bottom := HBoxContainer.new()
	bottom.add_theme_constant_override("separation", 10)
	bottom.alignment = BoxContainer.ALIGNMENT_END
	bottom.anchor_left = 0
	bottom.anchor_right = 1
	bottom.anchor_top = 1
	bottom.anchor_bottom = 1
	bottom.offset_left = 16
	bottom.offset_right = -(210 + 32)
	bottom.offset_bottom = -12
	bottom.grow_vertical = Control.GROW_DIRECTION_BEGIN
	bottom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bottom)
	var sp_panel := PanelContainer.new()
	sp_panel.add_theme_stylebox_override("panel", UI.box(Color(UI.PANEL, 0.95), UI.LINE, 4, Vector2(11, 8)))
	sp_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sp_panel.size_flags_vertical = Control.SIZE_SHRINK_END
	sp_panel.custom_minimum_size.y = 74
	sel_panel = UI.vbox(5)
	sp_panel.add_child(sel_panel)
	bottom.add_child(sp_panel)
	builds_box = UI.vbox(4)
	builds_box.size_flags_vertical = Control.SIZE_SHRINK_END
	builds_box.custom_minimum_size.x = 740
	bottom.add_child(builds_box)
	# keep the cards above the bottom row
	bottom.resized.connect(func(): cards.position = Vector2(16, bottom.position.y - cards.size.y - 10))
	cards.resized.connect(func(): cards.position = Vector2(16, bottom.position.y - cards.size.y - 10))

	hint = Label.new()
	hint.add_theme_stylebox_override("normal", UI.box(Color(UI.BG, 0.92), UI.LINE, 3, Vector2(8, 2)))
	hint.add_theme_font_size_override("font_size", 13)
	hint.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hint.visible = false
	add_child(hint)

# ---------------------------------------------------------------- loop

func _process(delta: float) -> void:
	if m == null or ended:
		return
	var dt: float = min(0.05, delta)
	var c: Vector3 = m.cam
	var a: float = 16 * dt / max(0.15, c.z)
	if menu_box == null:
		if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP): c.y -= a
		if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN): c.y += a
		if (Input.is_key_pressed(KEY_A) and not amove and sel.is_empty()) or Input.is_key_pressed(KEY_LEFT): c.x -= a
		if (Input.is_key_pressed(KEY_D) and not Input.is_key_pressed(KEY_SHIFT)) or Input.is_key_pressed(KEY_RIGHT): c.x += a
		m.cam = c
	m.advance(dt)
	st = m.state()
	if st.phase != last_phase or st.stage != last_stage:
		if st.phase == "battle":
			Game.sfx("wave")
		elif st.stage != last_stage:
			Game.sfx("bell")
			var r: Dictionary = m.rally()
			var cc: Vector3 = m.cam
			m.cam = Vector3(r.x + r.w / 2.0, r.y + r.h / 2.0, min(cc.z, 0.25))
		last_phase = st.phase
		last_stage = st.stage
	units_cache = m.units()
	if not sel.is_empty():
		var alive := {}
		for u in units_cache:
			if u.hp > 0:
				alive[u.id] = true
		for id in sel.keys():
			if not alive.has(id):
				sel.erase(id)
	_overlays()
	hud_t += dt
	if hud_t > 0.2:
		hud_t = 0
		_hud()
	if st.outcome != "":
		ended = true
		var win: bool = st.outcome == "win"
		Game.sfx("end", win)
		get_tree().create_timer(0.9).timeout.connect(func(): _results(false))

func _overlays() -> void:
	var w := m.screen_to_world(mouse)
	var tx := floori(w.x)
	var ty := floori(w.y)
	m.set_selection(PackedInt32Array(sel.keys()))
	m.set_selected_structure(sel_struct)
	if line_start != null and build_type != "":
		m.set_line(build_type, m.line_tiles(build_type, line_start.x, line_start.y, tx, ty))
		m.clear_ghost()
	else:
		m.clear_line()
		if build_type != "":
			m.set_ghost(build_type, tx, ty, m.can_build(build_type, tx, ty) == "")
		else:
			m.clear_ghost()
	if drag != null and drag.moved and not drag.pan and drag.btn == MOUSE_BUTTON_LEFT and line_start == null:
		m.set_box(Rect2(drag.p0, drag.p1 - drag.p0).abs())
	else:
		m.clear_box()
	if air != "":
		m.set_air(air, w)
	else:
		m.clear_air()

# ---------------------------------------------------------------- HUD

func _clock(n: int) -> String:
	return "%d:%02d" % [n / 60, n % 60]

func _hud() -> void:
	var t := st
	var cen: Dictionary = t.census
	var evacs: int = t.live_evacs
	var ph := ""
	if t.phase == "plan":
		ph = "[b][color=#f2b347]PLANNING • clock stopped[/color][/b]"
		if evacs == 0:
			ph += " • [b][color=#f2b347]build an evacuation point (V)[/color][/b]"
	else:
		ph = "[b][color=#7fc4ff]OUTBREAK[/color][/b] • fractures [b]%d[/b]" % t.fractures_open
		if t.wave_end:
			ph += " burn out in [b]%s[/b]" % _clock(max(0, ceili(t.wave_end - t.t)))
	var s := "[b]%s[/b] (district %d/%d) • %s • Saved [b]%s[/b] • In the city [b]%s[/b] • Fractured [b]%s[/b]" % [
		UI.esc(t.stage_name), t.stage + 1, t.stages, ph, Game.fmt(cen.saved_all), Game.fmt(cen.flee + cen.idle), Game.fmt(t.fractured)]
	if t.mutated:
		s += " • Mutated [b][color=#ff7ab8]%s[/color][/b]" % Game.fmt(t.mutated)
	s += " • Hive [b]%s[/b] • Supply [b]%d[/b] • Army %d/%d • Evac %s" % [Game.fmt(t.hive_n), int(t.supply), t.army, Game.ARMY_CAP,
		("%d at %d%%" % [evacs, ceili(t.evac_hp / max(1.0, t.evac_max) * 100)]) if evacs else "none"]
	if t.fires:
		s += " • [b][color=#ff9a4a]Fires %d[/color][/b]" % t.fires
	if t.razed:
		s += " • Ruins %d" % t.razed
	if t.jump_cd > t.t:
		s += " • Gates %ds" % ceili(t.jump_cd - t.t)
	if t.drop_cd > t.t:
		s += " • Planes %ds" % ceili(t.drop_cd - t.t)
	if drop:
		s += " • [b][color=#c8d6ff]PARADROP: click a landing spot[/color][/b]"
	if m.paused:
		s += " • [b]PAUSED[/b]"
	if t.genome.size():
		s += "\n[color=#e0b0ff]Hive strains: [b]%s[/b]" % UI.esc(", ".join(t.strains))
		if t.hive_combos.size():
			s += " • combos [b][color=#ff7ab8]%s[/color][/b]" % UI.esc(", ".join(t.hive_combos))
		if t.genome.size() >= 2:
			s += " • next Apex in %ds" % int(t.apex_in)
		if t.apex_kills:
			s += " • Apexes slain %d" % t.apex_kills
		s += "[/color]"
	stats_label.text = s
	start_btn.visible = t.phase == "plan"
	var cur: int = 0 if m.paused else int(m.speed)
	for v in speed_btns:
		speed_btns[v].theme_type_variation = "SmOn" if v == cur else "Sm"
	# log
	var lines := m.log_since(max(0, int(t.log_total) - 6))
	if _changed("log", str(t.log_total)):
		for c in log_box.get_children():
			c.queue_free()
		for l in lines:
			var p := PanelContainer.new()
			var bx := UI.box(Color(UI.BG, 0.88), LOG_COLOR.get(l.kind, UI.LINE), 0, Vector2(9, 3), 0)
			bx.border_width_left = 3
			p.add_theme_stylebox_override("panel", bx)
			p.mouse_filter = Control.MOUSE_FILTER_IGNORE
			var lb := UI.label(l.text, UI.TEXT, 13)
			lb.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			p.add_child(lb)
			log_box.add_child(p)
		if lines.size() and log_seen != int(t.log_total):
			var k: String = lines[-1].kind
			if k == "bad":
				Game.sfx("bad")
			elif k == "good":
				Game.sfx("good")
			log_seen = int(t.log_total)
	_cards()
	_selection()
	_builds()
	_hint()

func _changed(k: String, sig: String) -> bool:
	if sigs.get(k) == sig:
		return false
	sigs[k] = sig
	return true

func _cards() -> void:
	var army := []
	var counts := {}
	var heroes := []
	for u in units_cache:
		if u.hero:
			heroes.append(u)
		elif u.hp > 0:
			army.append(u)
			counts[u.name] = counts.get(u.name, 0) + 1
	var all_sel := army.size() > 0
	for u in army:
		if not sel.has(u.id):
			all_sel = false
	var parts := []
	for k in counts:
		parts.append("%s %d" % [k, counts[k]])
	var sig := "%d|%s|%s" % [army.size(), all_sel, parts]
	for h in heroes:
		sig += "|%d,%d,%d,%s" % [h.id, int(h.hp * 20 / max(1.0, h.max_hp)), ceili(h.ability_cd), sel.has(h.id)]
	if not _changed("cards", sig):
		return
	for c in cards.get_children():
		c.queue_free()
	cards.add_child(_card(Color("#3fd8ff"), "Army • %d soldiers (E)" % army.size(), " • ".join(parts) if parts.size() else "Train squads at a barracks",
		-1.0, all_sel, false, false, func(): _select_army(Input.is_key_pressed(KEY_SHIFT)), 15))
	var i := 0
	for h in heroes:
		i += 1
		var d := Game.unit(h.type)
		var ab := ""
		if h.has_ability:
			ab = "%s %ds" % [h.ability, ceili(h.ability_cd)] if h.ability_cd > 0 else "%s • Q" % h.ability
		var id: int = h.id
		cards.add_child(_card(Color(d.get("core", "#3fd8ff")), "%d %s" % [i, h.name], ab, h.hp / max(1.0, h.max_hp), sel.has(id), h.hp <= 0, h.ability_cd > 0,
			func():
				if not Input.is_key_pressed(KEY_SHIFT):
					sel.clear()
				sel[id] = true
				sel_struct = -1
				Game.sfx("ui")
				_hud(), 13))

func _card(dot: Color, title: String, sub: String, hp: float, on: bool, down: bool, cd: bool, cb: Callable, width: float) -> Control:
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	b.theme_type_variation = "TileOn" if on else "Tile"
	b.custom_minimum_size.x = width * 16
	b.modulate.a = 0.45 if down else 1.0
	b.pressed.connect(cb)
	var v := UI.vbox(2)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.offset_left = 8
	v.offset_right = -8
	v.offset_top = 4
	v.offset_bottom = -4
	var r := UI.hbox(6)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var dt := ColorRect.new()
	dt.color = dot
	dt.custom_minimum_size = Vector2(9, 9)
	dt.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	dt.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.add_child(dt)
	var nl := UI.label(title, UI.TEXT, 13)
	nl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.add_child(nl)
	v.add_child(r)
	var hgt := 22.0
	if hp >= 0:
		var bar := ColorRect.new()
		bar.color = Color("#2a2f38")
		bar.custom_minimum_size.y = 4
		bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var fill := ColorRect.new()
		fill.color = UI.BLUE
		fill.anchor_bottom = 1
		fill.anchor_right = clamp(hp, 0, 1)
		fill.mouse_filter = Control.MOUSE_FILTER_IGNORE
		bar.add_child(fill)
		v.add_child(bar)
		hgt += 7
	if sub != "":
		var sl := UI.label(sub, UI.MUTED if (cd or hp < 0) else UI.BLUE2, 12)
		sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		sl.clip_text = true
		v.add_child(sl)
		hgt += 17
	b.custom_minimum_size.y = hgt + 6
	b.add_child(v)
	return b

func _selection() -> void:
	var t := st
	var chosen := []
	for u in units_cache:
		if sel.has(u.id):
			chosen.append(u)
	var s_struct := {}
	if sel_struct >= 0:
		for s in m.structures():
			if s.id == sel_struct:
				s_struct = s
		if s_struct.is_empty():
			sel_struct = -1
	var sig := ""
	if not s_struct.is_empty():
		sig = "s%d|%d|%d|%s|%d" % [s_struct.id, ceili(s_struct.hp), int(s_struct.built * 100), s_struct.queue, int(t.supply)]
	elif chosen.size():
		var ab := 0
		for u in chosen:
			ab += ceili(u.ability_cd)
		sig = "u%s|%s|%s|%d|%s" % [sel.keys(), amove, drop, ab, t.phase]
	else:
		sig = "n%s|%s" % [build_type, t.phase]
	if not _changed("sel", sig):
		return
	for c in sel_panel.get_children():
		c.queue_free()
	if not s_struct.is_empty():
		_struct_panel(s_struct)
	elif chosen.size():
		_unit_panel(chosen)
	else:
		var txt: String
		if build_type != "":
			var d: Dictionary = Game.C.structures[build_type]
			if build_type == "wall" or build_type == "barricade":
				txt = "Drawing %s • drag a line, %d supply per tile" % [d.name, d.cost]
			else:
				txt = "Placing %s • left-click to place, Shift to keep placing" % d.name
			txt += ", Esc to stop"
		elif t.phase == "plan":
			txt = "Planning: drag with Zone wall (2) to draw walls, add Zone gates (G), place defences, then Start the outbreak."
		else:
			txt = "Select soldiers (click, drag, or E for the whole army); right-click moves. Z gunship, C bomber. Click a barracks to train squads."
		var l := UI.muted(txt, 13)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		sel_panel.add_child(l)

func _struct_panel(v: Dictionary) -> void:
	var t := st
	var gate: bool = v.type == "gate"
	var def: Dictionary = m.struct_def(v.type) if not gate else {}
	var name: String = "Relief point" if gate else def.name
	var note: String
	if v.built < 1:
		note = "building %d%%" % roundi(v.built * 100)
	elif v.queue.size():
		var q := []
		for e in v.queue:
			q.append(Game.unit(e).get("name", e))
		note = "training %s" % ", ".join(q)
	elif gate:
		note = "Civilians who reach it are evacuated. If every relief point falls, the mission is lost."
	elif v.preset:
		note = "A standing Sentinel defence."
	else:
		note = def.desc
	var l := UI.rich("[b]%s[/b] [color=#9aa7b6][font_size=12]%d/%d • %s[/font_size][/color]" % [UI.esc(name), ceili(v.hp), int(v.max_hp), UI.esc(note)], 14)
	sel_panel.add_child(l)
	var acts := UI.flow(4)
	var trains: Array = [] if gate else Array(def.trains)
	var list := trains.duplicate()
	for b in Game.R.builds:
		var id := "forge:%s" % b.id
		if Game.forge_defs.has(id) and trains.has(Game.forge_defs[id].get("frame", "")):
			list.append(id)
	for e in list:
		var ty := Game.field_type(e)
		var locked := Game.unit_level(ty) > int(t.level)
		var z := Game.unit(ty)
		var cost := int(z.get("cost", 0))
		var txt := "%s • level %d" % [z.get("name", ty), Game.unit_level(ty)] if locked else "Train %s ×%d • %d" % [z.get("name", ty), int(z.get("squad", 1) if z.get("squad") != null else 1), cost]
		var sid: int = v.id
		var b := _bar_button(txt, func():
			var err := m.train(sid, ty)
			if err != "":
				Game.toast(err)
			else:
				Game.sfx("build")
			sigs.erase("sel"))
		b.disabled = locked or t.supply < cost or v.built < 1
		acts.add_child(b)
	if not gate and not v.preset:
		var tx: int = v.tx
		var ty2: int = v.ty
		acts.add_child(_bar_button("Sell (X)", func():
			if m.sell(tx, ty2):
				Game.sfx("ui")
				sel_struct = -1))
	sel_panel.add_child(acts)

func _unit_panel(y: Array) -> void:
	var t := st
	var first: Dictionary = y[0]
	var d0: Dictionary = m.unit_def(first.type)
	var title := "%s • %s" % [first.name, d0.get("role", "")] if y.size() == 1 else "%d selected" % y.size()
	sel_panel.add_child(UI.label(title, UI.TEXT, 14, UI.base_bold()))
	var acts := UI.flow(4)
	acts.add_child(_bar_button("Attack-move (A)", func(): amove = true; sigs.erase("sel"), "SmPrimary" if amove else "Sm"))
	acts.add_child(_bar_button("Hold (H)", _hold))
	var pd := _bar_button("Paradrop (Shift+D)", _toggle_drop, "SmPrimary" if drop else "Sm")
	pd.tooltip_text = "Soldiers within 14 tiles of an airfield fly out and parachute onto the spot you click: %d per airfield a lift, every %d s in battle" % [Game.DROP_PER_FIELD, Game.DROP_CD]
	acts.add_child(pd)
	var gj := _bar_button("Gate jump (J)", _jump)
	gj.tooltip_text = "Soldiers near a relief point step through to the relief point nearest the cursor (every %d s in battle)" % Game.GATE_CD
	acts.add_child(gj)
	var w = null
	for u in y:
		if u.has_ability:
			w = u
			break
	if w != null:
		var ab := _bar_button("%s (Q)" % w.ability, _ability)
		ab.disabled = w.ability_cd > 0
		acts.add_child(ab)
	sel_panel.add_child(acts)
	var troops := []
	for u in y:
		if not u.hero:
			troops.append(u)
	if troops.size():
		var refit := UI.flow(4)
		refit.add_child(UI.muted("Refit%s:" % (" (half price, near a barracks)" if t.phase == "battle" else " (free while planning)"), 12))
		var opts := []
		for b in Game.R.builds:
			var id := "forge:%s" % b.id
			if Game.forge_defs.has(id):
				opts.append(id)
		for u in troops:
			var arch := _arch(u.type)
			var f := Game.field_type(arch)
			if not opts.has(f):
				opts.append(f)
		for k in opts:
			var kk: String = k
			var b := _bar_button(Game.unit(kk).get("name", kk), func():
				var ids := PackedInt32Array()
				for u in troops:
					ids.append(u.id)
				var err := m.refit(ids, kk)
				if err != "":
					Game.toast(err)
				else:
					Game.sfx("build"))
			b.tooltip_text = Game.unit(kk).get("desc", "")
			refit.add_child(b)
		sel_panel.add_child(refit)
	var kit = d0.get("kit")
	if kit is Dictionary and kit.get("combos", []).size():
		var names := []
		for c in kit.combos:
			names.append(_combo_name(c))
		sel_panel.add_child(UI.label(" • ".join(names), Color("#ffd27a"), 12))
	if y.size() == 1 and first.has_ability:
		var l := UI.muted(d0.get("ability_desc", ""), 12)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		sel_panel.add_child(l)

func _combo_name(id: String) -> String:
	for c in Game.C.synergies:
		if c.id == id:
			return c.name
	return id

func _arch(type: String) -> String:  # da
	if type.begins_with("forge:"):
		return Game.unit(type).get("frame", "rifle")
	var i := type.find(".")
	return type if i < 0 else type.substr(0, i)

func _builds() -> void:
	var t := st
	var keys := []
	for k in Game.C.structures:
		if Game.C.structures[k].level < 50 and Game.C.structures[k].group == tab:
			keys.append(k)
	var cds := []
	if tab == "artillery":
		for k in Game.C.powers:
			cds.append(max(0, ceili(t.air_cd.get(k, 0.0) - t.t)))
	var sig := "%s|%s|%s|%d|%s|%s" % [tab, build_type, air, int(t.supply), t.phase, cds]
	if not _changed("builds", sig):
		return
	for c in builds_box.get_children():
		c.queue_free()
	var tabs := HFlowContainer.new()
	tabs.alignment = FlowContainer.ALIGNMENT_END
	tabs.add_theme_constant_override("h_separation", 3)
	for p in TABS:
		var id: String = p[0]
		tabs.add_child(_bar_button(p[1], func(): tab = id; sigs.erase("builds"), "TabOn" if tab == id else "Sm"))
	builds_box.add_child(tabs)
	var grp := HFlowContainer.new()
	grp.alignment = FlowContainer.ALIGNMENT_END
	grp.add_theme_constant_override("h_separation", 4)
	grp.add_theme_constant_override("v_separation", 4)
	if tab == "artillery":
		for k in Game.C.powers:
			var r: Dictionary = Game.C.powers[k]
			var lock := int(r.level) > int(t.level)
			var cd: int = max(0, ceili(t.air_cd.get(k, 0.0) - t.t))
			var kk: String = k
			grp.add_child(_bld(r.key, r.name, "Level %d" % r.level if lock else ("%ds" % cd if cd > 0 else str(int(r.cost))), air == k,
				lock or t.phase != "battle" or cd > 0 or t.supply < r.cost, r.desc, Color("#ffe29a"),
				func(): air = "" if air == kk else kk; build_type = ""; sigs.erase("builds")))
	for k in keys:
		var r: Dictionary = Game.C.structures[k]
		var lock := int(r.level) > int(t.level)
		var kk: String = k
		var cost_txt := "Level %d" % r.level if lock else ("by building" if k == "roof" or k == "roofmortar" else str(int(r.cost)))
		grp.add_child(_bld(r.key, r.name, cost_txt, build_type == k, lock or t.supply < r.cost, r.desc,
			UI.BLUE if r.kind == "base" else UI.AMBER, func(): _pick_build(kk)))
	builds_box.add_child(grp)

func _bld(key: String, name: String, cost: String, on: bool, disabled: bool, desc: String, accent: Color, cb: Callable) -> Button:
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	b.theme_type_variation = "TileOn" if on else "Tile"
	b.custom_minimum_size = Vector2(116, 44)
	b.disabled = disabled
	b.tooltip_text = desc
	b.pressed.connect(cb)
	var top := ColorRect.new()
	top.color = accent
	top.anchor_right = 1
	top.custom_minimum_size.y = 2
	top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(top)
	var v := UI.vbox(0)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.position = Vector2(7, 4)
	var n := UI.label(name, UI.TEXT, 12, UI.base_bold())
	n.custom_minimum_size.x = 92
	n.clip_text = true
	n.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(n)
	var c := UI.label(cost, UI.AMBER, 11, UI.mono_font)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(c)
	b.add_child(v)
	if key != "":
		var k := UI.label(key.to_upper(), UI.MUTED, 11, UI.mono_font)
		k.position = Vector2(102, 3)
		k.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(k)
	return b

func _hint() -> void:
	var txt := ""
	if build_type != "":
		var w := m.screen_to_world(mouse)
		var err := m.can_build(build_type, floori(w.x), floori(w.y))
		var d: Dictionary = Game.C.structures[build_type]
		if err != "":
			txt = err
		elif build_type == "roof" or build_type == "roofmortar":
			txt = d.name
		else:
			txt = "%s • %d supply" % [d.name, d.cost]
	hint.text = txt
	hint.visible = txt != ""
	hint.reset_size()
	hint.position = mouse + Vector2(14, 14)

# ---------------------------------------------------------------- commands

func _start() -> void:
	var err := m.start()
	if err != "":
		Game.toast(err)

func _set_speed(v: int) -> void:
	if v == 0:
		m.paused = true
	else:
		m.paused = false
		m.speed = v
	_hud()

func _ids() -> PackedInt32Array:
	return PackedInt32Array(sel.keys())

func _hold() -> void:
	m.hold(_ids())

func _toggle_drop() -> void:
	drop = not drop
	if drop:
		Game.toast("Paradrop: click where the paratroopers should land")
	sigs.erase("sel")

func _select_army(add: bool) -> void:
	if not add:
		sel.clear()
	for u in units_cache:
		if u.hp > 0 and not u.hero:
			sel[u.id] = true
	sel_struct = -1
	Game.sfx("ui")

func _jump() -> void:
	var w := m.screen_to_world(mouse)
	var err := m.jump(_ids(), w.x, w.y)
	if err != "":
		Game.toast(err)
	else:
		Game.sfx("horn")

func _ability() -> void:
	for u in units_cache:
		if sel.has(u.id) and u.has_ability and u.hp > 0:
			var w := m.screen_to_world(mouse)
			var err := m.ability(u.id, w.x, w.y)
			if err != "":
				Game.toast(err)
			else:
				Game.sfx("ability")
			return

func _pick_build(k: String) -> void:
	build_type = "" if build_type == k else k
	air = ""
	tab = Game.C.structures[k].group
	sigs.erase("builds")
	sigs.erase("sel")

func _command(p: Vector2, force_amove := false) -> void:
	var pk: Dictionary = m.pick(p)
	var ids := _ids()
	if ids.size():
		if pk.kind == "e":
			m.attack(ids, pk.id)
		elif m.move(ids, pk.world.x, pk.world.y, force_amove or amove) == 0:
			Game.toast("No way through from here")
		Game.sfx("ui")
	amove = false

func _click(p: Vector2, shift: bool) -> void:
	var w := m.screen_to_world(p)
	if drop:
		var err := m.airdrop(_ids(), w.x, w.y)
		if err != "":
			Game.toast(err)
		else:
			Game.sfx("horn")
			drop = false
		return
	if air != "":
		var err := m.power(air, w.x, w.y)
		if err != "":
			Game.toast(err)
		else:
			Game.sfx("horn")
			air = ""
		return
	if build_type != "":
		var err := m.build(build_type, floori(w.x), floori(w.y))
		if err != "":
			Game.toast(err)
		else:
			Game.sfx("build")
			if not shift:
				build_type = ""
		return
	if amove:
		_command(p, true)
		return
	var pk: Dictionary = m.pick(p)
	sel_struct = -1
	if pk.kind == "g":
		var s := m.structure_at(floori(w.x), floori(w.y))
		if s >= 0:
			sel.clear()
			sel_struct = s
			Game.sfx("ui")
			return
	if pk.kind == "u":
		if not shift:
			sel.clear()
		if sel.has(pk.id) and shift:
			sel.erase(pk.id)
		else:
			sel[pk.id] = true
		Game.sfx("ui")
	elif not shift:
		sel.clear()

# ---------------------------------------------------------------- input

func _view_input(ev: InputEvent) -> void:
	if ended or menu_box:
		return
	if ev is InputEventMouseMotion:
		mouse = ev.position
		if drag != null:
			var c: Vector3 = m.cam
			if drag.btn == MOUSE_BUTTON_MIDDLE or drag.btn == MOUSE_BUTTON_RIGHT:
				c.x -= ev.relative.x / (24 * c.z)
				c.y -= ev.relative.y / (24 * c.z)
				m.cam = c
				if ev.position.distance_to(drag.p0) > 6:
					drag.moved = true
					drag.pan = true
				return
			drag.p1 = ev.position
			if drag.p1.distance_to(drag.p0) > 6:
				drag.moved = true
	elif ev is InputEventMouseButton:
		mouse = ev.position
		if ev.button_index == MOUSE_BUTTON_WHEEL_UP or ev.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			if ev.pressed:
				var before := m.screen_to_world(ev.position)
				var c: Vector3 = m.cam
				c.z = clamp(c.z * exp(0.15 if ev.button_index == MOUSE_BUTTON_WHEEL_UP else -0.15), 0.012, 1.1)
				m.cam = c
				var after := m.screen_to_world(ev.position)
				m.cam = Vector3(c.x + before.x - after.x, c.y + before.y - after.y, c.z)
			return
		if ev.pressed:
			drag = {"p0": ev.position, "p1": ev.position, "btn": ev.button_index, "moved": false, "pan": false}
			if ev.button_index == MOUSE_BUTTON_LEFT and (build_type == "wall" or build_type == "barricade"):
				var w := m.screen_to_world(ev.position)
				line_start = Vector2i(floori(w.x), floori(w.y))
			return
		var n = drag
		drag = null
		if line_start != null and build_type != "" and ev.button_index == MOUSE_BUTTON_LEFT:
			var w := m.screen_to_world(ev.position)
			var placed := m.build_line(build_type, line_start.x, line_start.y, floori(w.x), floori(w.y))
			line_start = null
			if placed:
				Game.sfx("build")
			else:
				var err := m.can_build(build_type, floori(w.x), floori(w.y))
				Game.toast(err if err != "" else "Nothing placed")
			if not ev.shift_pressed and build_type == "barricade":
				build_type = ""
			return
		if n == null:
			return
		if n.btn == MOUSE_BUTTON_RIGHT:
			if not n.moved:
				if build_type != "":
					build_type = ""
				else:
					_command(ev.position)
			return
		if n.btn == MOUSE_BUTTON_LEFT:
			if n.moved and not n.pan:
				var a: Vector2 = m.screen_to_world(Vector2(min(n.p0.x, n.p1.x), min(n.p0.y, n.p1.y)))
				var b: Vector2 = m.screen_to_world(Vector2(max(n.p0.x, n.p1.x), max(n.p0.y, n.p1.y)))
				if not ev.shift_pressed:
					sel.clear()
				for u in units_cache:
					if u.hp > 0 and u.x >= a.x and u.x <= b.x and u.y >= a.y and u.y <= b.y:
						sel[u.id] = true
				sel_struct = -1
				return
			_click(ev.position, ev.shift_pressed)

func _mini_input(ev: InputEvent) -> void:
	if (ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT) or \
			(ev is InputEventMouseMotion and ev.button_mask & MOUSE_BUTTON_MASK_LEFT):
		var c: Vector3 = m.cam
		m.cam = Vector3(ev.position.x / mini.size.x * st.map_w, ev.position.y / mini.size.y * st.map_h, c.z)

func _unhandled_key_input(ev: InputEvent) -> void:
	if ended or not ev.pressed or ev.echo:
		return
	var k: InputEventKey = ev
	if menu_box:
		if k.keycode == KEY_ESCAPE:
			_close_menu()
		return
	var ch := OS.get_keycode_string(k.keycode).to_lower()
	if k.keycode == KEY_MINUS:
		ch = "-"
	elif k.keycode == KEY_EQUAL:
		ch = "="
	accept_event()
	match k.keycode:
		KEY_SPACE:
			m.paused = not m.paused
			return
		KEY_ESCAPE:
			if drop: drop = false
			elif air != "": air = ""
			elif build_type != "": build_type = ""
			elif sel_struct >= 0: sel_struct = -1
			elif amove: amove = false
			elif sel.size(): sel.clear()
			else: _menu()
			return
	if ch == "d" and k.shift_pressed:
		_toggle_drop()
		return
	if ch == "f":
		m.paused = false
		m.speed = 1 if m.speed >= 8 else m.speed * 2
		return
	for p in Game.C.powers:
		if Game.C.powers[p].key == ch:
			air = "" if air == p else p
			build_type = ""
			return
	for s in Game.C.structures:
		var d: Dictionary = Game.C.structures[s]
		if d.key == ch and ch != "" and d.level < 50:
			build_type = "" if build_type == s else s
			tab = d.group
			air = ""
			return
	match ch:
		"a":
			if sel.size():
				amove = true
		"h": _hold()
		"e": _select_army(k.shift_pressed)
		"j": _jump()
		"q": _ability()
		"x":
			var w := m.screen_to_world(mouse)
			if m.sell(floori(w.x), floori(w.y)):
				Game.sfx("ui")

# ---------------------------------------------------------------- menu & end

func _menu() -> void:
	if menu_box:
		return
	m.paused = true
	var shade := ColorRect.new()
	shade.color = Color(0, 0, 0, 0.55)
	shade.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(shade)
	menu_box = shade
	var c := CenterContainer.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	shade.add_child(c)
	var box := UI.vbox(12)
	box.custom_minimum_size.x = 560
	box.add_child(UI.h1("Paused", 34))
	var row := UI.flow(6)
	row.add_child(UI.button("Resume", _close_menu, "Primary"))
	var help := UI.muted("", 13)
	help.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	row.add_child(UI.button("Controls", func(): help.text = "Right-click move • A attack-move • H hold • Shift+D paradrop • Q ability • G zone gate • Z gunship • C bomber • drag to draw walls • X sell • Space pause • F speed • WASD pan • wheel zoom • right/middle drag pan"))
	row.add_child(UI.button("Withdraw (bank what you cleared)", func(): _results(true)))
	row.add_child(UI.confirm_button("Abandon mission", "Press again to abandon", func():
		ended = true
		Game.go(Game.home_of(ctx))))
	box.add_child(row)
	box.add_child(help)
	c.add_child(UI.panel(box, "Card"))

func _close_menu() -> void:
	if menu_box:
		menu_box.queue_free()
		menu_box = null
	m.paused = false

func _results(withdrawn: bool) -> void:
	ended = true
	Game.go("results", {"ctx": ctx, "state": m.state(), "withdrawn": withdrawn})

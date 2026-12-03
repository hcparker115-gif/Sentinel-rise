# Settings (new in this remake). Stored apart from the campaign in
# user://settings.json, so starting a new campaign keeps them.
extends Control

var back := "title"

func build(args: Dictionary) -> void:
	back = args.get("back", "title")
	var s: Dictionary = Game.settings
	var box := UI.vbox(14)
	box.add_child(UI.h1("Settings", 34))
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 18)
	grid.add_theme_constant_override("v_separation", 12)
	box.add_child(grid)
	_row(grid, "Volume", _slider(float(s.volume), 0.0, 1.0, 0.05, func(v): Game.set_setting("volume", v), func(v): return "%d%%" % roundi(v * 100)))
	_row(grid, "Sound", _toggle(bool(s.sound), func(on): Game.set_setting("sound", on)))
	if not OS.has_feature("web"):
		_row(grid, "Fullscreen", _toggle(bool(s.fullscreen), func(on): Game.set_setting("fullscreen", on)))
		_row(grid, "Vertical sync", _toggle(bool(s.vsync), func(on): Game.set_setting("vsync", on)))
	_row(grid, "Interface size", _slider(float(s.ui_scale), 0.75, 1.5, 0.05, func(v): Game.set_setting("ui_scale", v), func(v): return "%d%%" % roundi(v * 100)))
	var speeds := UI.hbox(4)
	for k in [1, 2, 4, 8]:
		var b := UI.button("%d×" % k, Callable(), "SmOn" if int(s.speed) == k else "Sm")
		b.pressed.connect(func():
			Game.set_setting("speed", k)
			for c in speeds.get_children():
				c.theme_type_variation = "SmOn" if c == b else "Sm")
		speeds.add_child(b)
	_row(grid, "Starting speed", speeds)
	var foot := UI.hbox(8)
	var done := UI.button("Back", func(): Game.go(back), "Primary")
	foot.add_child(done)
	foot.add_child(UI.button("Reset to defaults", func():
		for k in Game.default_settings():
			Game.settings[k] = Game.default_settings()[k]
		Game.set_setting("volume", Game.settings.volume)
		Game.go("settings", {"back": back})))
	box.add_child(foot)
	var p := UI.panel(box)
	p.custom_minimum_size.x = 560
	var c := CenterContainer.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.add_child(p)
	add_child(c)

func _row(grid: GridContainer, name: String, control: Control) -> void:
	grid.add_child(UI.label(name))
	grid.add_child(control)

func _slider(value: float, lo: float, hi: float, step: float, cb: Callable, text: Callable) -> Control:
	var h := UI.hbox(10)
	var sl := HSlider.new()
	sl.min_value = lo
	sl.max_value = hi
	sl.step = step
	sl.value = value
	sl.custom_minimum_size.x = 240
	sl.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var l := UI.muted(text.call(value))
	l.custom_minimum_size.x = 48
	# Apply when the drag ends, so the interface doesn't rescale under the cursor.
	sl.value_changed.connect(func(v): l.text = text.call(v))
	sl.drag_ended.connect(func(changed): if changed: cb.call(sl.value))
	sl.gui_input.connect(func(e):
		if e is InputEventKey and e.pressed: cb.call.call_deferred(sl.value))
	h.add_child(sl)
	h.add_child(l)
	return h

func _toggle(on: bool, cb: Callable) -> CheckButton:
	var t := CheckButton.new()
	t.button_pressed = on
	t.flat = true
	t.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	t.toggled.connect(cb)
	return t

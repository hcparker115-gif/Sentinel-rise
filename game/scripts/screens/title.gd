# Title screen (`Ut`) with the animated city-and-streams background (`nn`).
extends Control

var bg: Control

func build(_args: Dictionary) -> void:
	bg = TitleBackground.new()
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(bg)
	var has := Game.has_save()
	var box := UI.vbox(14)
	box.position = Vector2(max(16, get_viewport_rect().size.x * 0.07), get_viewport_rect().size.y * 0.14)
	box.custom_minimum_size.x = 620
	box.add_child(UI.eyebrow("Sentinel Verse"))
	var t := UI.h1("SENTINEL\nRISE", 96)
	t.add_theme_constant_override("line_spacing", -18)
	t.add_theme_color_override("font_shadow_color", Color(0.24, 0.55, 1, 0.35))
	t.add_theme_constant_override("shadow_offset_y", 4)
	t.add_theme_constant_override("shadow_outline_size", 18)
	box.add_child(t)
	var tag := UI.muted("Whole cities are fracturing. Thousands are running. Wall in safe zones, hold the crossings with an army, and seal every crack.", 18)
	tag.custom_minimum_size.x = 560
	box.add_child(tag)
	var menu := UI.vbox(8)
	menu.custom_minimum_size.x = 290
	menu.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	if has:
		menu.add_child(_menu_button("Continue campaign", func(): Game.sfx("bell"); Game.go("hub"), "Primary"))
		menu.add_child(_menu_button("Endless world ∞", func(): Game.sfx("bell"); Game.go("world"), "Primary"))
	var start := func():
		Game.new_campaign()
		Game.sfx("bell")
		Game.go("hub")
	var nb: Button = UI.confirm_button("New campaign", "Erase the current campaign? Press again", start) if has \
		else UI.button("New campaign", start, "Primary")
	nb.alignment = HORIZONTAL_ALIGNMENT_LEFT
	nb.add_theme_font_size_override("font_size", 17)
	menu.add_child(nb)
	menu.add_child(_menu_button("Modes: endless siege, chaos", func(): Game.go("modes")))
	menu.add_child(_menu_button("How to play", func(): Game.go("howto", {"back": "title"})))
	menu.add_child(_menu_button("Settings", func(): Game.go("settings", {"back": "title"})))
	menu.add_child(_menu_button("Credits", func(): Game.go("credits", {"back": "title"})))
	if not OS.has_feature("web"):
		menu.add_child(_menu_button("Quit", func(): Game.quit()))
	box.add_child(menu)
	add_child(box)

func _menu_button(text: String, cb: Callable, v := "") -> Button:
	var b := UI.button(text, cb, v)
	b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	b.add_theme_font_size_override("font_size", 17)
	return b

class TitleBackground extends Control:
	var city: ImageTexture
	var streams := []
	var parts := []
	var add_layer: Control
	var glow: GradientTexture2D

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		resized.connect(_bake)
		add_layer = Control.new()
		add_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
		add_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var m := CanvasItemMaterial.new()
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		add_layer.material = m
		add_layer.draw.connect(_draw_streams)
		add_child(add_layer)
		var g := Gradient.new()
		g.set_color(0, Color(1, 0.706, 0.314, 0.55))
		g.set_color(1, Color(1, 0.706, 0.314, 0))
		glow = GradientTexture2D.new()
		glow.gradient = g
		glow.fill = GradientTexture2D.FILL_RADIAL
		glow.fill_from = Vector2(0.5, 0.5)
		glow.fill_to = Vector2(1, 0.5)
		glow.width = 256
		glow.height = 256
		_bake.call_deferred()

	func _bake() -> void:
		var w := int(size.x)
		var h := int(size.y)
		if w <= 0 or h <= 0:
			return
		var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
		img.fill(Color("#0b0d11"))
		for u in range(0, h, 14):
			var x0 := 0 if (u / 14) % 2 else 7
			for x in range(x0, w, 14):
				if randf() < 0.15:
					continue
				var m := 6 + randf() * 6
				var b := 6 + randf() * 5
				var f := 2 + randf() * 4
				img.fill_rect(Rect2i(x, int(u + b - f), int(m), int(f)), Color("#23262c"))
				img.fill_rect(Rect2i(x, int(u - f), int(m), int(b)), Color.from_hsv(220.0 / 360, 0.06, (26 + randf() * 12) / 100.0 * 1.06))
		city = ImageTexture.create_from_image(img)
		var o := Vector2(w * 0.72, h * 0.86)
		streams.clear()
		for i in 9:
			var a := PI * (1.05 + randf() * 0.9)
			var r: float = max(w, h) * 0.9
			streams.append({"s": o + Vector2(cos(a), sin(a)) * r, "bend": (randf() - 0.5) * 300})
		parts.clear()
		for i in 900:
			parts.append({"p": streams[i % streams.size()], "t": randf(), "v": 0.02 + randf() * 0.04, "hive": randf() < 0.4, "j": (randf() - 0.5) * 14})
		queue_redraw()

	func _process(_d: float) -> void:
		for h in parts:
			h.t += h.v / 60 * (0.8 if h.hive else 1.0)
			if h.t > 1:
				h.t -= 1
		add_layer.queue_redraw()

	func _draw() -> void:
		if city:
			draw_texture(city, Vector2.ZERO)

	func _draw_streams() -> void:
		var o := Vector2(size.x * 0.72, size.y * 0.86)
		var r := size.x * 0.3
		add_layer.draw_texture_rect(glow, Rect2(o - Vector2(r, r), Vector2(r, r) * 2), false)
		var gold := Color(1, 0.84, 0.55, 0.9)
		var hive := Color(0.7, 0.39, 1, 0.85)
		for h in parts:
			var m: float = h.t * 0.75 if h.hive else h.t
			var s: Vector2 = h.p.s
			var b := Vector2((s.x + o.x) / 2 + h.p.bend, (s.y + o.y) / 2)
			var p := (1 - m) * (1 - m) * s + 2 * (1 - m) * m * b + m * m * o + Vector2(h.j, h.j * 0.5)
			add_layer.draw_rect(Rect2(p - Vector2.ONE, Vector2(2, 2)), hive if h.hive else gold)

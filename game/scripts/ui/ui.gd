# Small UI kit: the original stylesheet's look as a Godot Theme, plus builders
# so screens read like the original's HTML templates.
class_name UI
extends RefCounted

const BG := Color("#0c0f14")
const PANEL := Color("#151a22")
const PANEL2 := Color("#1d2430")
const LINE := Color("#2f3946")
const TEXT := Color("#e7ecf2")
const MUTED := Color("#9aa7b6")
const BLUE := Color("#3d8bff")
const BLUE2 := Color("#7fc4ff")
const AMBER := Color("#f2b347")
const HIVE := Color("#b36cff")
const RED := Color("#e0574b")
const GREEN := Color("#6fd39a")
const GOLD := Color("#ffcf6b")

static var display_font: Font
static var mono_font: Font

static func box(bg: Color, border: Color, radius := 4, pad := Vector2(10, 6), width := 1) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.border_color = border
	s.set_border_width_all(width)
	s.set_corner_radius_all(radius)
	s.content_margin_left = pad.x
	s.content_margin_right = pad.x
	s.content_margin_top = pad.y
	s.content_margin_bottom = pad.y
	s.anti_aliasing = false
	return s

static func button_styles(t: Theme, name: String, bg: Color, border: Color, pad := Vector2(14, 7), size := 15) -> void:
	if name != "Button":
		t.set_type_variation(name, "Button")
	t.set_stylebox("normal", name, box(bg, border, 4, pad))
	t.set_stylebox("hover", name, box(bg.lightened(0.05), BLUE2, 4, pad))
	t.set_stylebox("pressed", name, box(bg.darkened(0.1), BLUE2, 4, pad))
	t.set_stylebox("focus", name, box(Color(0, 0, 0, 0), BLUE2, 4, pad, 2))
	var dis := box(bg, border, 4, pad)
	dis.bg_color.a = 0.5
	dis.border_color.a = 0.5
	t.set_stylebox("disabled", name, dis)
	t.set_color("font_color", name, TEXT)
	t.set_color("font_hover_color", name, TEXT)
	t.set_color("font_pressed_color", name, TEXT)
	t.set_color("font_focus_color", name, TEXT)
	t.set_color("font_disabled_color", name, Color(TEXT, 0.45))
	t.set_font_size("font_size", name, size)

static func make_theme() -> Theme:
	var t := Theme.new()
	var base := SystemFont.new()
	base.font_names = PackedStringArray(["Inter", "Segoe UI", "Roboto", "Noto Sans", "DejaVu Sans", "sans-serif"])
	t.default_font = base
	t.default_font_size = 15
	var disp := SystemFont.new()
	disp.font_names = PackedStringArray(["Rajdhani", "Bahnschrift", "DIN Alternate", "Arial Narrow", "Noto Sans", "DejaVu Sans"])
	disp.font_weight = 700
	display_font = disp
	var mono := SystemFont.new()
	mono.font_names = PackedStringArray(["SF Mono", "Consolas", "DejaVu Sans Mono", "monospace"])
	mono_font = mono
	t.set_color("font_color", "Label", TEXT)
	button_styles(t, "Button", PANEL2, LINE)
	button_styles(t, "Primary", Color("#1d3557"), BLUE)
	button_styles(t, "On", Color("#1d3557"), BLUE2)
	button_styles(t, "Sm", PANEL2, LINE, Vector2(8, 4), 13)
	button_styles(t, "SmOn", Color("#1d3557"), BLUE2, Vector2(8, 4), 13)
	button_styles(t, "SmPrimary", Color("#1d3557"), BLUE, Vector2(8, 4), 13)
	button_styles(t, "TabOn", Color("#3a2d14"), AMBER, Vector2(8, 4), 13)
	button_styles(t, "Tile", PANEL, LINE, Vector2(9, 7), 14)
	button_styles(t, "TileOn", Color("#16324a"), BLUE2, Vector2(9, 7), 14)
	button_styles(t, "Slot", Color("#1d3557"), BLUE, Vector2(10, 3), 14)
	button_styles(t, "Endless", Color("#2a2618"), GOLD, Vector2(9, 7), 14)
	for n in ["Tile", "TileOn", "Endless", "Slot"]:
		t.set_constant("h_separation", n, 8)
	t.set_stylebox("panel", "PanelContainer", box(PANEL, LINE, 6, Vector2(20, 16)))
	t.set_type_variation("Card", "PanelContainer")
	t.set_stylebox("panel", "Card", box(Color(PANEL, 0.95), LINE, 4, Vector2(9, 6)))
	t.set_type_variation("Bar", "PanelContainer")
	t.set_stylebox("panel", "Bar", box(Color(BG, 0.94), Color(0, 0, 0, 0), 0, Vector2(14, 6)))
	t.set_type_variation("Plain", "PanelContainer")
	t.set_stylebox("panel", "Plain", StyleBoxEmpty.new())
	t.set_stylebox("normal", "LineEdit", box(BG, LINE, 4, Vector2(8, 4)))
	t.set_stylebox("focus", "LineEdit", box(BG, BLUE2, 4, Vector2(8, 4)))
	t.set_color("font_color", "LineEdit", TEXT)
	t.set_stylebox("normal", "RichTextLabel", StyleBoxEmpty.new())
	t.set_color("default_color", "RichTextLabel", TEXT)
	t.set_font("bold_font", "RichTextLabel", base_bold())
	t.set_stylebox("panel", "TooltipPanel", box(Color(BG, 0.95), LINE, 3, Vector2(8, 4)))
	t.set_color("font_color", "TooltipLabel", TEXT)
	t.set_stylebox("scroll", "VScrollBar", box(Color(0, 0, 0, 0), Color(0, 0, 0, 0), 3, Vector2(3, 3), 0))
	t.set_stylebox("grabber", "VScrollBar", box(LINE, LINE, 3, Vector2(3, 3), 0))
	t.set_stylebox("grabber_highlight", "VScrollBar", box(MUTED, MUTED, 3, Vector2(3, 3), 0))
	return t

static var _bold: Font

static func base_bold() -> Font:
	if _bold:
		return _bold
	var f := SystemFont.new()
	f.font_names = PackedStringArray(["Inter", "Segoe UI", "Roboto", "Noto Sans", "DejaVu Sans", "sans-serif"])
	f.font_weight = 700
	_bold = f
	return f

# ---------------------------------------------------------------- builders

static func label(text: String, color := TEXT, size := 0, font: Font = null) -> Label:
	var l := Label.new()
	l.text = text
	if color != TEXT:
		l.add_theme_color_override("font_color", color)
	if size:
		l.add_theme_font_size_override("font_size", size)
	if font:
		l.add_theme_font_override("font", font)
	# Only prose wraps: a wrapping Label has no minimum width, so short labels
	# inside rows would collapse to one character per line.
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if text.length() > 60 else TextServer.AUTOWRAP_OFF
	if text.length() > 60:
		l.custom_minimum_size.x = 160
	return l

static func eyebrow(text: String) -> Label:
	var l := label(text.to_upper(), BLUE2, 12, display_font)
	l.add_theme_constant_override("outline_size", 0)
	return l

static func h1(text: String, size := 34) -> Label:
	return label(text, TEXT, size, display_font)

static func muted(text: String, size := 0) -> Label:
	return label(text, MUTED, size)

static func rich(bbcode: String, size := 0) -> RichTextLabel:
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.fit_content = true
	r.scroll_active = false
	r.text = bbcode
	r.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	if size:
		r.add_theme_font_size_override("normal_font_size", size)
		r.add_theme_font_size_override("bold_font_size", size)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r

static func button(text: String, cb: Callable = Callable(), variation := "", tip := "") -> Button:
	var b := Button.new()
	b.text = text
	if variation != "":
		b.theme_type_variation = variation
	if cb.is_valid():
		b.pressed.connect(cb)
	if tip != "":
		b.tooltip_text = tip
	b.focus_mode = Control.FOCUS_NONE
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	return b

# A two-line tile button: bold title over muted small text (`.mis`, `.unitbtn`, `.part`).
static func tile(title: String, sub: String, cb: Callable, on := false, disabled := false, lead := "", lead_color := BLUE2) -> Button:
	var b := button("", cb, "TileOn" if on else "Tile")
	b.disabled = disabled
	var h := HBoxContainer.new()
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_theme_constant_override("separation", 10)
	if lead != "":
		var n := label(lead, lead_color, 24, display_font)
		n.custom_minimum_size.x = 28
		n.autowrap_mode = TextServer.AUTOWRAP_OFF
		n.mouse_filter = Control.MOUSE_FILTER_IGNORE
		h.add_child(n)
	var v := VBoxContainer.new()
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_theme_constant_override("separation", 1)
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var t := label(title, TEXT, 14, base_bold())
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(t)
	if sub != "":
		var s := label(sub, MUTED, 12)
		s.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		s.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.add_child(s)
	h.add_child(v)
	b.add_child(h)
	h.set_anchors_preset(Control.PRESET_FULL_RECT)
	h.offset_left = 9
	h.offset_top = 6
	h.offset_right = -9
	h.offset_bottom = -6
	var fit := func(): b.custom_minimum_size.y = h.get_combined_minimum_size().y + 12
	h.minimum_size_changed.connect(fit)
	h.resized.connect(fit)
	fit.call()
	return b

static func vbox(sep := 10, children := []) -> VBoxContainer:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", sep)
	for c in children:
		if c:
			v.add_child(c)
	return v

static func hbox(sep := 8, children := []) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", sep)
	for c in children:
		if c:
			h.add_child(c)
	return h

static func flow(sep := 6, children := []) -> HFlowContainer:
	var f := HFlowContainer.new()
	f.add_theme_constant_override("h_separation", sep)
	f.add_theme_constant_override("v_separation", sep)
	for c in children:
		if c:
			f.add_child(c)
	return f

static func panel(child: Control, variation := "") -> PanelContainer:
	var p := PanelContainer.new()
	if variation != "":
		p.theme_type_variation = variation
	p.add_child(child)
	return p

static func scroll(child: Control, horizontal := false) -> ScrollContainer:
	var s := ScrollContainer.new()
	s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO if horizontal else ScrollContainer.SCROLL_MODE_DISABLED
	child.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	s.add_child(child)
	return s

# `<dl>`: muted terms left, monospace values right.
static func dl(pairs: Array) -> GridContainer:
	var g := GridContainer.new()
	g.columns = 2
	g.add_theme_constant_override("h_separation", 28)
	g.add_theme_constant_override("v_separation", 4)
	for i in range(0, pairs.size(), 2):
		var dt := muted(str(pairs[i]))
		dt.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		g.add_child(dt)
		var dd := label(str(pairs[i + 1]), TEXT, 14, mono_font)
		dd.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		dd.autowrap_mode = TextServer.AUTOWRAP_OFF
		g.add_child(dd)
	return g

static func spacer() -> Control:
	var c := Control.new()
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return c

# A button that needs a second press to confirm (`data-armed`).
static func confirm_button(text: String, armed_text: String, cb: Callable, variation := "") -> Button:
	var b := button(text, Callable(), variation)
	b.pressed.connect(func():
		if not b.has_meta("armed"):
			b.set_meta("armed", true)
			b.text = armed_text
			return
		cb.call())
	return b

# Coloured left-border block (`.combo`).
static func combo_block(title: String, sub: String, desc: String, color: Color, bg := Color("#121a24")) -> PanelContainer:
	var s := box(bg, color, 0, Vector2(10, 5))
	s.border_width_top = 0
	s.border_width_right = 0
	s.border_width_bottom = 0
	s.border_width_left = 3
	s.corner_radius_top_right = 4
	s.corner_radius_bottom_right = 4
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", s)
	var t := "[b]%s[/b] [color=#9aa7b6][font_size=12]%s[/font_size][/color]" % [esc(title), esc(sub)]
	if desc != "":
		t += "\n[color=#9aa7b6][font_size=12]%s[/font_size][/color]" % esc(desc)
	p.add_child(rich(t, 14))
	return p

static func chip(text: String, color: Color, on: bool, tip := "", bg := Color(0, 0, 0, 0)) -> PanelContainer:
	var s := box(bg, color if on else LINE, 999, Vector2(8, 2))
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", s)
	p.add_child(label(text, Color("#ccffee") if on else Color("#556"), 12))
	p.tooltip_text = tip
	return p

static func esc(s: String) -> String:
	return s.replace("[", "[lb]")

# Credits and licences (new in this remake).
extends Control

const LINES := [
	"[b]Sentinel Rise[/b] — a remake of the Sentinel Rise web game: same rules, rebuilt on Godot with the mission simulation in native C++.",
	"[b]Built on The Current[/b] — an MIT-licensed, AI-integrated engine on Godot. Current Native supplies the deterministic maths and crowd systems, Current Kit the saves, and Current AI drove development and playtesting.",
	"[b]Godot Engine[/b] — MIT licence. © Juan Linietsky, Ariel Manzur and the Godot contributors. godotengine.org/license",
	"[b]Fonts[/b] — Inter (SIL Open Font Licence 1.1) and DejaVu (Bitstream Vera licence with DejaVu changes). Full texts ship in fonts/LICENSE-Inter.txt and fonts/LICENSE-DejaVu.txt.",
	"[b]Sound[/b] — every sound is synthesised in the game at run time. No recorded audio is used.",
	"[b]Maps[/b] — city layouts are generated from seeds; the endless world draws each region procedurally.",
]

func build(args: Dictionary) -> void:
	var back: String = args.get("back", "title")
	var box := UI.vbox(12)
	box.add_child(UI.eyebrow("Sentinel Verse"))
	box.add_child(UI.h1("Credits", 34))
	for t in LINES:
		var r := UI.rich(t, 15)
		box.add_child(r)
	box.add_child(UI.muted("Version %s" % ProjectSettings.get_setting("application/config/version", "dev")))
	var b := UI.button("Back", func(): Game.go(back), "Primary")
	b.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	box.add_child(b)
	var p := UI.panel(box)
	p.custom_minimum_size.x = 760
	var c := CenterContainer.new()
	c.add_child(p)
	var s := UI.scroll(c)
	s.set_anchors_preset(Control.PRESET_FULL_RECT)
	s.offset_top = 24
	s.offset_bottom = -24
	add_child(s)

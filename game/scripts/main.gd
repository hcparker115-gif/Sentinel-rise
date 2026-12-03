# Root of the game: owns the theme, swaps screens, shows toasts.
extends Control

const SCREENS := {
	"title": preload("res://scripts/screens/title.gd"),
	"howto": preload("res://scripts/screens/howto.gd"),
	"hub": preload("res://scripts/screens/hub.gd"),
	"world": preload("res://scripts/screens/world.gd"),
	"forge": preload("res://scripts/screens/forge.gd"),
	"codex": preload("res://scripts/screens/codex.gd"),
	"armoury": preload("res://scripts/screens/armoury.gd"),
	"research": preload("res://scripts/screens/research.gd"),
	"results": preload("res://scripts/screens/results.gd"),
	"mission": preload("res://scripts/screens/mission.gd"),
	"modes": preload("res://scripts/screens/modes.gd"),
	"settings": preload("res://scripts/screens/settings.gd"),
	"credits": preload("res://scripts/screens/credits.gd"),
}

var current: Control
var dev: RefCounted
var toast_label: Label
var toast_t := 0.0

func _ready() -> void:
	theme = UI.make_theme()
	set_anchors_preset(Control.PRESET_FULL_RECT)
	var bg := ColorRect.new()
	bg.color = UI.BG
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bg)
	toast_label = Label.new()
	toast_label.add_theme_stylebox_override("normal", UI.box(Color(UI.BG, 0.95), UI.BLUE, 4, Vector2(14, 6)))
	toast_label.modulate.a = 0
	toast_label.z_index = 100
	toast_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(toast_label)
	Game.main = self
	Game.toast_requested.connect(_toast)
	var args := {}
	for a in OS.get_cmdline_user_args():
		var kv: PackedStringArray = a.trim_prefix("--").split("=", true, 1)
		args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	show_screen(args.get("screen", "title"), args)
	if args.has("dev"):  # dev: scripted flows under scripts/dev/
		dev = load("res://scripts/dev/%s.gd" % args.dev).new()  # keep a reference: it awaits frames
		dev.run(self, args)
		return
	if args.has("shot"):  # dev: --shot=path.png [--frames=N] renders, saves and quits
		for i in int(args.get("frames", "30")):
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(args.shot)
		Game.quit()

func show_screen(name: String, args := {}) -> void:
	if current:
		current.queue_free()
	current = SCREENS[name].new()
	current.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(current)
	move_child(current, 1)
	current.build(args)

func _toast(text: String) -> void:
	toast_label.text = text
	toast_t = 1.8

func _process(delta: float) -> void:
	if toast_t > 0:
		toast_t -= delta
		toast_label.modulate.a = clamp(toast_t / 0.2, 0, 1)
		toast_label.reset_size()
		toast_label.position = Vector2((size.x - toast_label.size.x) / 2, size.y - 150)

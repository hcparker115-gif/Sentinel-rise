# The endless world (`it`), upgraded for this engine:
#  * every region shows a thumbnail of its real generated city (native map
#    generation on worker threads, cached on disk);
#  * smooth zoom and pan instead of fixed 46 px squares;
#  * the selected region's districts, landing zone and fracture sites are previewed;
#  * secured regions link into supply lines that add convoy supply to their neighbours.
# Region missions themselves are bit-exact with the original (`Ka`).
class_name WorldScreen
extends Control

const LAYOUT_COLOR := {
	"gatefield": "#5f7a43", "harbor": "#24485c", "anchor": "#7a6a9a", "grid": "#5a5e66", "delta": "#2f5a6a",
	"canyon": "#8a5a3a", "isles": "#1e5a7a", "highland": "#6a6a4a", "sprawl": "#4a6a3a", "fortress": "#6a4a4a",
}
const THUMB := 112
# Worker tasks run inline on the no-threads web build, so take one a frame there.
var WORKERS := 1 if OS.has_feature("web") else 3
const BRIGHT := 1.9  # averaged tile colours are dark at thumbnail scale

static var G := {"x": 0.0, "y": 0.0, "i": 0, "j": 0, "cell": 64.0}

var map: Control
var aside: VBoxContainer
var infos := {}       # "i,j" -> region mission dictionary
var thumbs := {}      # "i,j" -> {tex, data}
var pending := {}     # "i,j" -> task id
var results := []     # finished previews from workers (guarded by mutex)
var mutex := Mutex.new()
var preview_tex: Texture2D
var seed: int

func build(_args: Dictionary) -> void:
	seed = int(Game.R.world.seed)
	Game.save()  # keep this world's seed even before the first mission
	DirAccess.make_dir_recursive_absolute(_cache_dir())
	var held: Dictionary = Game.R.world.held
	var far := 0
	for k in held:
		var p: PackedStringArray = k.split(",")
		far = max(far, max(abs(int(p[0])), abs(int(p[1]))))
	var root := UI.vbox(0)
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(root)
	var head := UI.hbox(8)
	head.add_child(UI.eyebrow("The endless world • seed %d" % seed))
	head.add_child(UI.spacer())
	var info_l := UI.muted("%d region%s secured • farthest %d out • drag, wheel or arrows to travel; there is no edge" % [held.size(), "" if held.size() == 1 else "s", far], 13)
	info_l.autowrap_mode = TextServer.AUTOWRAP_OFF
	info_l.custom_minimum_size.x = 0
	head.add_child(info_l)
	head.add_child(UI.button("Home", func(): WorldScreen.G.x = 0.0; WorldScreen.G.y = 0.0; WorldScreen.G.i = 0; WorldScreen.G.j = 0; _brief()))
	head.add_child(UI.confirm_button("New world", "Start a new world? Press again", func():
		Game.R.world = {"seed": randi() % 1000000000, "held": {}}
		Game.save()
		Game.go("world")))
	head.add_child(UI.button("Command", func(): Game.go("hub")))
	root.add_child(UI.panel(head, "Bar"))
	var body := HBoxContainer.new()
	body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation", 1)
	root.add_child(body)
	map = WorldMap.new()
	map.screen = self
	map.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	map.clip_contents = true
	body.add_child(map)
	var ap := PanelContainer.new()
	ap.add_theme_stylebox_override("panel", UI.box(UI.BG, UI.LINE, 0, Vector2(18, 16), 0))
	ap.custom_minimum_size.x = 430
	aside = UI.vbox(10)
	ap.add_child(UI.scroll(aside))
	body.add_child(ap)
	_brief()

func _cache_dir() -> String:
	return "user://thumbs/%d" % seed

func key(i: int, j: int) -> String:
	return "%d,%d" % [i, j]

func info(i: int, j: int) -> Dictionary:
	var k := key(i, j)
	if not infos.has(k):
		infos[k] = SentinelMission.world_region(seed, i, j)
	return infos[k]

# ---------------------------------------------------------------- thumbnails

func thumb(i: int, j: int) -> Dictionary:
	var k := key(i, j)
	if thumbs.has(k):
		return thumbs[k]
	if pending.has(k) or pending.size() >= WORKERS:
		return {}
	var base := "%s/%d_%d" % [_cache_dir(), i, j]
	if FileAccess.file_exists(base + ".png") and FileAccess.file_exists(base + ".json"):
		var img := Image.load_from_file(base + ".png")
		var data = JSON.parse_string(FileAccess.get_file_as_string(base + ".json"))
		if img and data is Dictionary:
			_store(k, img, _decode(data))
			return thumbs[k]
	pending[k] = WorkerThreadPool.add_task(_work.bind(i, j))
	return {}

func _work(i: int, j: int) -> void:
	var d := SentinelMission.region_preview(seed, i, j, THUMB)
	mutex.lock()
	results.append([i, j, d])
	mutex.unlock()

func _process(_delta: float) -> void:
	mutex.lock()
	var done := results
	results = []
	mutex.unlock()
	for r in done:
		var k := key(r[0], r[1])
		WorkerThreadPool.wait_for_task_completion(pending[k])
		pending.erase(k)
		var d: Dictionary = r[2]
		var img: Image = d.image
		var data := {"w": d.w, "h": d.h, "landing": [d.landing.x, d.landing.y], "buildings": d.buildings, "stages": []}
		for s in d.stages:
			var fr := []
			for f in s.fractures:
				fr.append([f.x, f.y])
			data.stages.append({"name": s.name, "box": [s.box.position.x, s.box.position.y, s.box.size.x, s.box.size.y], "fractures": fr, "civs": s.civs})
		var base := "%s/%d_%d" % [_cache_dir(), r[0], r[1]]
		img.save_png(base + ".png")
		FileAccess.open(base + ".json", FileAccess.WRITE).store_string(JSON.stringify(data))
		_store(k, img, _decode(data))
		if r[0] == WorldScreen.G.i and r[1] == WorldScreen.G.j:
			_brief()
	if done.size():
		map.queue_redraw()

func _decode(data: Dictionary) -> Dictionary:
	var stages := []
	for s in data.stages:
		var fr := PackedVector2Array()
		for f in s.fractures:
			fr.append(Vector2(f[0], f[1]))
		stages.append({"name": s.name, "box": Rect2(s.box[0], s.box[1], s.box[2], s.box[3]), "fractures": fr, "civs": s.civs})
	return {"w": data.w, "h": data.h, "landing": Vector2(data.landing[0], data.landing[1]), "buildings": data.buildings, "stages": stages}

func _store(k: String, img: Image, data: Dictionary) -> void:
	data["tex"] = ImageTexture.create_from_image(img)
	thumbs[k] = data

func _exit_tree() -> void:
	for k in pending:
		WorkerThreadPool.wait_for_task_completion(pending[k])

# ---------------------------------------------------------------- briefing

func _brief() -> void:
	for c in aside.get_children():
		c.queue_free()
	var i: int = WorldScreen.G.i
	var j: int = WorldScreen.G.j
	var u := info(i, j)
	var h: Dictionary = Game.R.world.held.get(key(i, j), {})
	var open := Game.is_open(i, j)
	aside.add_child(UI.eyebrow("Region %d, %d" % [i, j]))
	aside.add_child(UI.h1(u.place.to_upper(), 34))
	aside.add_child(UI.label(u.name, UI.BLUE2))
	aside.add_child(DistrictPreview.make(self, i, j))
	aside.add_child(UI.label(u.brief))
	var civs := 0
	for s in u.stages:
		civs += int(s.civs)
	var pairs := ["Districts", u.stages.size(), "Civilians", Game.fmt(civs), "Hive toughness", "×%.2f" % float(u.diff), "Swarms a burst", int(u.burst)]
	var t := thumb(i, j)
	if t.has("buildings"):
		pairs += ["Buildings", Game.fmt(t.buildings)]
	var bonus := Game.supply_bonus({"kind": "world", "i": i, "j": j})
	pairs += ["Convoy supply", "%s%s" % [Game.fmt(Game.supply_for(Game.level()) + bonus), " (+%d supply lines)" % bonus if bonus else ""]]
	if not h.is_empty():
		pairs += ["Secured", "%d districts, %s saved" % [h.cleared, Game.fmt(h.saved)]]
	aside.add_child(UI.dl(pairs))
	aside.add_child(UI.muted("Clear three districts here (or all of them in a small region) to secure it and open the roads to its neighbours. Each secured neighbour adds %d convoy supply." % Game.SUPPLY_LINE
		if open else "Secure a neighbouring region first.", 13))
	if open:
		aside.add_child(SquadPanel.make(int(u.slots), "Deploy to %s" % u.place, func():
			Game.sfx("bell")
			Game.go("mission", {"ctx": {"kind": "world", "i": i, "j": j}}), _brief))
	map.queue_redraw()

func select(i: int, j: int) -> void:
	WorldScreen.G.i = i
	WorldScreen.G.j = j
	Game.sfx("ui")
	_brief()

# The selected region drawn large: real city, districts, landing, fracture sites.
class DistrictPreview extends Control:
	var screen
	var ri: int
	var rj: int

	static func make(s, i: int, j: int) -> Control:
		var p := DistrictPreview.new()
		p.screen = s
		p.ri = i
		p.rj = j
		p.custom_minimum_size = Vector2(0, 260)
		return p

	func _process(_d: float) -> void:
		queue_redraw()

	func _draw() -> void:
		draw_rect(Rect2(Vector2.ZERO, size), Color("#07080b"))
		var t: Dictionary = screen.thumb(ri, rj)
		if t.is_empty():
			var f := get_theme_default_font()
			draw_string(f, Vector2(12, size.y / 2), "Surveying the city…", HORIZONTAL_ALIGNMENT_LEFT, -1, 14, UI.MUTED)
			return
		var k: float = min(size.x / t.w, size.y / t.h)
		var o := (size - Vector2(t.w, t.h) * k) / 2
		draw_texture_rect(t.tex, Rect2(o, Vector2(t.w, t.h) * k), false, Color(BRIGHT, BRIGHT, BRIGHT))
		var pal := [Color("#3fd8ff"), Color("#ffd27a"), Color("#ff7ab8"), Color("#9fe8c8"), Color("#c58bff"), Color("#ff9a4a")]
		var font := get_theme_default_font()
		for n in t.stages.size():
			var s: Dictionary = t.stages[n]
			var r := Rect2(o + s.box.position * k, s.box.size * k)
			var c: Color = pal[n % pal.size()]
			draw_rect(r, Color(c, 0.08))
			draw_rect(r, Color(c, 0.7), false, 1.0)
			if r.size.x > 26 and r.size.y > 14:
				draw_string(font, r.position + Vector2(3, 12), str(n + 1), HORIZONTAL_ALIGNMENT_LEFT, -1, 11, c)
			for fp in s.fractures:
				draw_circle(o + fp * k, 2.2, Color("#b15cff"))
		var l: Vector2 = o + t.landing * k
		draw_circle(l, 4, Color("#3fd8ff"))
		draw_arc(l, 7, 0, TAU, 24, Color("#e8fcff"), 1.0)

class WorldMap extends Control:
	var screen
	var drag := {}
	var keys := {}

	func _ready() -> void:
		focus_mode = Control.FOCUS_ALL
		mouse_default_cursor_shape = Control.CURSOR_DRAG

	func _process(delta: float) -> void:
		var v := Vector2.ZERO
		if Input.is_key_pressed(KEY_LEFT) or Input.is_key_pressed(KEY_A): v.x -= 1
		if Input.is_key_pressed(KEY_RIGHT) or Input.is_key_pressed(KEY_D): v.x += 1
		if Input.is_key_pressed(KEY_UP) or Input.is_key_pressed(KEY_W): v.y -= 1
		if Input.is_key_pressed(KEY_DOWN) or Input.is_key_pressed(KEY_S): v.y += 1
		if v != Vector2.ZERO:
			WorldScreen.G.x += v.x * delta * 6
			WorldScreen.G.y += v.y * delta * 6
			queue_redraw()

	func _gui_input(ev: InputEvent) -> void:
		var s: float = WorldScreen.G.cell
		if ev is InputEventMouseButton:
			if ev.button_index == MOUSE_BUTTON_WHEEL_UP or ev.button_index == MOUSE_BUTTON_WHEEL_DOWN:
				var before := _to_world(ev.position)
				WorldScreen.G.cell = clamp(WorldScreen.G.cell * (1.15 if ev.button_index == MOUSE_BUTTON_WHEEL_UP else 1 / 1.15), 20.0, 260.0)
				var after := _to_world(ev.position)
				WorldScreen.G.x += before.x - after.x
				WorldScreen.G.y += before.y - after.y
				queue_redraw()
			elif ev.button_index == MOUSE_BUTTON_LEFT:
				if ev.pressed:
					drag = {"p": ev.position, "moved": false}
				else:
					if not drag.is_empty() and not drag.moved:
						var w := _to_world(ev.position)
						screen.select(roundi(w.x), roundi(w.y))
					drag = {}
		elif ev is InputEventMouseMotion and not drag.is_empty():
			var d: Vector2 = ev.position - drag.p
			if drag.moved or d.length() > 4:
				drag.moved = true
				WorldScreen.G.x -= d.x / s
				WorldScreen.G.y -= d.y / s
				drag.p = ev.position
				queue_redraw()

	func _to_world(p: Vector2) -> Vector2:
		return Vector2(WorldScreen.G.x + (p.x - size.x / 2) / WorldScreen.G.cell, WorldScreen.G.y + (p.y - size.y / 2) / WorldScreen.G.cell)

	func _center(i: int, j: int) -> Vector2:
		return Vector2(size.x / 2 + (i - WorldScreen.G.x) * WorldScreen.G.cell, size.y / 2 + (j - WorldScreen.G.y) * WorldScreen.G.cell)

	func _draw() -> void:
		var s: float = WorldScreen.G.cell
		draw_rect(Rect2(Vector2.ZERO, size), Color("#07080b"))
		var hx := int(size.x / s / 2) + 2
		var hy := int(size.y / s / 2) + 2
		var ci := roundi(WorldScreen.G.x)
		var cj := roundi(WorldScreen.G.y)
		var font := get_theme_default_font()
		# nearest cells first, so thumbnails fill in from the middle
		var cells := []
		for b in range(-hy, hy + 1):
			for f in range(-hx, hx + 1):
				cells.append(Vector2i(ci + f, cj + b))
		cells.sort_custom(func(a, b): return Vector2(a - Vector2i(ci, cj)).length_squared() < Vector2(b - Vector2i(ci, cj)).length_squared())
		for c in cells:
			var y: int = c.x
			var g: int = c.y
			var p := _center(y, g) - Vector2(s, s) / 2
			var u: Dictionary = screen.info(y, g)
			var held := Game.is_held(y, g)
			var open := Game.is_open(y, g)
			var a := 1.0 if held else (0.85 if open else 0.35)
			var t: Dictionary = screen.thumb(y, g) if s >= 34 else {}
			var inner := Rect2(p + Vector2(2, 2), Vector2(s - 4, s - 4))
			draw_rect(inner, Color(Color(LAYOUT_COLOR[u.layout]), a * (0.35 if t.size() else 1.0)))
			if t.size():
				var k: float = min(inner.size.x / t.w, inner.size.y / t.h)
				var sz := Vector2(t.w, t.h) * k
				draw_texture_rect(t.tex, Rect2(inner.position + (inner.size - sz) / 2, sz), false, Color(BRIGHT, BRIGHT, BRIGHT, a))
			else:
				var L: float = min(1.0, float(u.w) * u.h / (3200.0 * 3200.0))
				var F: float = 6 + L * (s - 18)
				draw_rect(Rect2(p + Vector2(s - F, s - F) / 2, Vector2(F, F)), Color(1, 1, 1, 0.35 * a))
			if held:
				draw_rect(inner, Color("#3fd8ff"), false, 2)
			elif open:
				draw_rect(Rect2(p + Vector2(3, 3), Vector2(s - 6, s - 6)), Color("#ffd27a"), false, 2)
			if y == WorldScreen.G.i and g == WorldScreen.G.j:
				draw_rect(Rect2(p, Vector2(s, s)), Color.WHITE, false, 3)
			if y == 0 and g == 0:
				draw_string(font, p + Vector2(6, 15), "home", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color.WHITE)
			if s >= 120:
				draw_string(font, p + Vector2(6, s - 8), u.place, HORIZONTAL_ALIGNMENT_LEFT, s - 12, 12, Color(1, 1, 1, 0.9 * a))
		# supply lines between secured neighbours
		for k in Game.R.world.held:
			var q: PackedStringArray = k.split(",")
			var i := int(q[0])
			var j := int(q[1])
			for d in [Vector2i(1, 0), Vector2i(0, 1)]:
				if Game.is_held(i + d.x, j + d.y):
					draw_line(_center(i, j), _center(i + d.x, j + d.y), Color(0.25, 0.85, 1, 0.8), max(2.0, s * 0.06))
			draw_circle(_center(i, j), max(2.5, s * 0.06), Color("#e8fcff"))

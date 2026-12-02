# Web build

Playable in the browser: Godot 4.7.1 web export (single-threaded, GDExtension support) with the
native module compiled to WebAssembly.

1. Native module: `source <emsdk>/emsdk_env.sh` (Emscripten 4.0.11), then in `native/`:
   `scons platform=web threads=no target=template_release`
2. Export template `web_dlink_nothreads_release.zip` for 4.7.1 in Godot's export_templates folder.
3. Export: `godot --headless --path game --export-release Web ../build/web/index.html`
4. Hosting where files must stay under 15 MB and `.pck` is not served: split
   `index.side.wasm` into `side.0.wasm`..`side.3.wasm` (`split -b 11500000 -d -a 1`), rename
   `index.pck` to `index.pck.wasm`, and serve `shell.html` (it downloads and joins the chunks,
   maps the pack name, and starts the engine). Any normal static host can serve the plain
   export in `build/web/` as it is.

No threads means no cross-origin isolation headers are needed.

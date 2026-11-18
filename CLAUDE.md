# Hollowroot — working notes for Claude

Hollowroot is a browser game: a sword-and-sorcery extraction game with RTS base-building. It's plain JavaScript on a 2D canvas, with no framework, no npm and no bundler. A small Python script concatenates `src/` into one HTML page.

## Build and run

```bash
python3 src/build.py            # writes index.html (main) and index_test.html (test) at the repo root
python3 -m http.server 8765     # then open http://localhost:8765/index_test.html
```

- **`index.html`** is the main build. It has `const NO3D=1`, so the third-person 3D view is off. **The main game always ships without 3D.**
- **`index_test.html`** is the same game with 3D on, plus a "TEST BUILD" corner badge.
- Both are generated and git-ignored. Never edit them by hand; edit `src/` and rebuild.
- The page must be served over HTTP, not opened as `file://`, because assets load by relative URL.
- Handy URL flag: `?noguide=1` skips the first-run guide.

## Source layout (`src/`)

- `build.py` concatenates the files **in the order listed inside it**. The order matters: later files use globals from earlier ones.
- A new file has to be added to that list or it won't be in the game.
- `00_head.html` holds the page head, all the CSS and the static DOM. `sp_manifest.json` holds sprite-height metadata that the build inlines as `const SP`.

| Files | What's in them |
|---|---|
| `10_core.js` | Helpers, save system (`localStorage['hollowroot_v1']`, `loadSave` and `writeSave`), the `PASS` passives, `AREA()` |
| `12–15` | Art rigs and the painted frame sets (`FRAMESETS`, `UFRAMES`, `WFRAMES`/`FATLAS`) |
| `20_items.js`, `21_gear.js` | Items, gear, `calcStats` (passives get applied here) |
| `22_campaign.js`, `22b_sections.js`, `23_territory.js`, `23b_watch.js` | `ZONES`, missions, campaign map, territory, watchtowers |
| `25_lore.js` | World, zone and boss lore |
| `30_world.js`, `30b_oaks.js`, `30c_hollowroot.js`, `31_terrain.js` | Seeded world generation, trees, Hollowroot biomes, terrain collision |
| `40_game.js` | Main loop, rendering setup, `WEAPONS`, `FIRE[id]`, `wstat`, `wcap` |
| `41_fusion.js`, `41b_shards.js`, `41c_forge.js` | Weapon fusions, Shard Forge pair fusions (15) and the Grand Forge (48). Lesser and Greater both level to 6. |
| `45_levelup.js` | Level-up cards (`genOptions`, `optInfo`) and rolled upgrades past the level cap |
| `46*.js` | Enemies and zones: threat/traps, Bulwark shields, Hollow AI, `Wilds` rosters and AI, Beaconward camps (`BCAMP`) and delves (`BDT`/`BDelve`), Veilfen Mire (`46h`), Cinderforge (`46i`), Shattered Concord (`46j`, the final zone) |
| `47_abilities.js`, `47b_dodge.js`, `48_champ.js`, `48b_melee.js` | Hero abilities (`aoeHit`), dodge (Alt / Option / 💨 button), champion talents, melee rework (`Melee`: close-hit life steal, Frontline damage resist) |
| `50_draw.js` | All 2D drawing: delve lighting and landmarks |
| `51_r3d.js` | Third-person 3D view (test build only) |
| `52–54*.js` | Ops, missions/towers, squad, economy, base building, ages, units, research |
| `55_party.js`, `57_netsim.js`, `57b_partyxp.js`, `57c_sharedtel.js`, `57d_rescue.js`, `57e_assist.js` | Multiplayer party and its shared simulation (the test harness lives at the end of `57_netsim.js`), shared party XP and synchronized level-ups, shared attack warnings, finding downed teammates in other delves, warning-time assist (`Lag`) |
| `56_roster.js` | Squad roster, ranks and perks |
| `58_hub.js` | The hub (Sentinel Rise) UI, including the Shard Forge |
| `58b_audio.js` | Music: per-zone and boss playlists, skip, "play all music everywhere", single-tab playback through a BroadcastChannel |
| `59_tutorial.js`, `59a_admin.js`, `59b_libatlas.js`, `60_ui.js`, `60b_hudedit.js` | Tutorial and hub tour, owner admin panel, Library art atlas, run-end UI, HUD layout editor (`HudL`, `HudEd`) |

### Key globals

- **`G`** is the current run. `G.state` is one of `play`, `levelup`, `paused`, `smith` or `ended`, and `G.campZone` is the zone index.
- **`save`** is the persistent save data.
- **`WEAPONS` and `FIRE`** hold ability definitions and their firing code.
- **`ZONES`, `ROSTERS` and `Wilds.AI`** define the zones, their enemies and the enemy AI.
- **Zones:** 0 Beaconward Fields, 1 Veilfen Mire, 2 Hollowroot Wilds, 3 Cinderforge Approach, 4 Shattered Concord.
- **Test hooks:** `__game.startRun({...})`, `__game.chooseOption(i)`, `__game.render()`. Set `QA={god:true}` for invulnerability (see `tools/qa/god.js`).

## Rules that must hold

- **Lore:** the game is set *before the Sundering*. No post-Sundering characters, places or events.
- **Main ships without 3D:** always build and publish `index.html` (NO3D=1) to main. 3D stays in the test build.
- **512-file limit per artifact:** the hosted game must stay under 512 files. It's at **375** (`deploy/files.txt`).
  - To stay under the limit, pack new art into atlases instead of adding loose files. Existing atlases include `sc_lib_port/sc_lib_art`, `scr_atlas`, `scm_atlas`, `scg_atlas.jpg` plus `scg_height.webp`, `cfp_atlas`, `vp_atlas`, `cfg_atlas` and `lib_art/lib_port`.
  - `scSlice(im,[x,y,w,h])` turns an atlas region into a drawable canvas.
- **Fused abilities behave like every other ability:** same level cap (6), same level-up card text, and level perks unlock by level, never by quality. Lesser differs only in flat numbers (×0.8 damage, slightly smaller baselines).
- **Audio:** only one track may play at a time. The current track pauses all others every tick. Boss themes can't be skipped. Default volume is 50%.
- **Asset loading:** use `Load.get(key, src, cb, now)`. `ok(im)` checks `complete && naturalWidth`.
- **Party levels together:** in a party run, XP goes through `Party.addXp` into one shared pool (`57b_partyxp.js`), and the level-up pause holds until every teammate has picked. Don't level a party player with `G.level++` directly; use `addXp`.
- **Low-spec graphics:** `LowFx.on()` (`save.lowfx`) means enemies draw as one still frame with no glows or cast shadows, fewer particles, no full-screen mood layers, and 0.8× pixel density. New enemy art paths should respect it.
- **Warning-time assist:** `Lag.mul()` (1 to 1.5) lengthens enemy attack wind-ups when the frame rate is low or a teammate's round trip is high. It's a setting (`save.lagAssist`, on by default; Settings, the pause menu and the party screen). In a party run the host's choice (presence `la`) applies to everyone. New enemy attacks should time their wind-ups through `Wilds.tel` (scaled automatically) or multiply by `Lag.mul()`.
- **Movable HUD:** each HUD piece draws through `HudL.begin(c,id)`/`HudL.end(c)` or `HudL.draw(c,id,fn)`, which apply the player's offset and size (`save.hud`). Canvas buttons must pass their tap area through `HudL.mapBtn`. A new HUD piece needs an entry in `HUD_ITEMS` and a measure function in `HudEd.measure` (`60b_hudedit.js`).
- **Cleared delves stay enterable and empty:** a revisit has `D.revisit` set, with no enemies, chests, traps or boss.

## Workflow the owner uses

1. Every change goes to the **test build** first.
2. When the owner says **"push"** or **"live"**, it goes to the **main** game.
3. Log every change in `PENDING.md`, the running changelog. Each entry says what changed, which files, and whether it's test-only or promoted, with version ids.

The game is hosted as two Claude artifacts (multi-file: `index.html` plus `assets/`):

| Build | Artifact slug | Publish |
|---|---|---|
| Test | `ca10d17f-516d-4b7b-a2a7-c3ea03533393` | `index_test.html` **as** `index.html`, plus any new or changed assets |
| Main | `1c1d86c9-7627-4627-8033-bc89475569df` | `index.html` plus any new or changed assets |

- Publishing uses the Claude artifact tools (`get_artifact` for the live `base_version`, then `publish_files`). Those tools exist in Claude chat sessions; they may not be in every Claude Code setup.
- Without them, the owner can publish from a Claude chat. Or use `python3 deploy/stage.py` to make a `dist/` folder with exactly the shipped files, for any static host.

## Public website

- `site/` is the **Sentinel Verse** site (the 2026-11 redesign plus the illustrated pages):
  - `index.html` home, `hollowroot/index.html` the Hollowroot page, `archive.html` the art archive, and `art/*.html`, one page per artwork (41). They share `assets/site.css` and use no script.
  - The illustrated pages: `gate/` (Beacon Gate), `codex/` (Illustrated Codex, one page per entry) and `map/` (Expedition Map, one page per zone). They use `assets/illustrated.css` and are generated by `python3 tools/site/build_illustrated.py`. Edit the text there and rerun; don't hand-edit those pages.
  - Art lives in `img/`: hand-painted champions (`pt`, `ch`), bestiary (`gal`), zone banners (`zs`), lore icons (`lore`), the capital paintings, and the illustrated paintings (`ill/`). These are the game's own characters, repainted. `tools/site/make_img.py` won't overwrite them unless run with `--force`.
  - Every Play link is relative (`play/`, `../play/`), so each deployment opens its own game.
- `python3 deploy/site.py` builds the game and writes `dist/`: the site at `/`, the **main** build (NO3D=1) at `/play/`.
- It is live at **https://sentinel-verse.hcparker115.workers.dev**: a Cloudflare Worker (static assets) connected to this repo. Build command `python3 deploy/site.py`; deploy command `npx wrangler deploy --assets=dist --name=sentinel-verse --compatibility-date=2025-09-01` (plain `npx wrangler deploy` also works; both read `wrangler.jsonc`). **A push to `main` redeploys the public site.** Only push to `main` when the owner says so. The `og:image` tags use that absolute address; update them if the domain changes. Cloudflare serves `/page.html` at `/page` (a short redirect).
- The site copy (zones, champions, mission types, lore) is taken from the game. If those change, update the site pages (and `build_illustrated.py`) to match. Keep the artistic presentation: the owner wants the painted, illustrated look, not a simplified one.

## Host-dependent features

- **Party mode** (`55_party.js`) and the **admin panel** (`59a_admin.js`) use the artifact runtime: `window.claude.use('room')` and `claude.use('user')`.
- **On the public site, party mode works too.** `deploy/site.py` adds `site/play/party-net.js` to the site's copy of the game. That shim provides the same `claude.use('room')` interface over a WebSocket to `/party/<room>`, which `worker/index.js` serves: a Cloudflare Worker with one Durable Object (`Room`) per party room, configured in `wrangler.jsonc`. The game source is unchanged, and the shim does nothing when `window.claude` already exists (the artifact host, `mp_test.html`). The admin panel stays artifact-only.
- Anywhere else (plain localhost, GitHub Pages and so on) both quietly switch off; everything else works. Multiplayer presence is held to the room's limits: 4 KiB per snapshot, 1 KiB per string. The relay enforces the same limits.
- To test the site with party rooms locally: `python3 deploy/site.py`, then `npx wrangler dev` (serves `dist/` plus the relay on :8787).

## Testing

- The tests in `tools/qa/` are Playwright scripts (Python, Chrome channel). They load `http://localhost:8765/index_test.html`.
- Run any of them with the server up:

```bash
python3 src/build.py
tools/qa/srv.sh python3 tools/qa/first.py      # first-run flow + hub tour, prints errors []
tools/qa/srv.sh python3 tools/qa/bfs.py        # Beaconward camps
tools/qa/srv.sh python3 tools/qa/fused.py      # every fused ability deals damage
tools/qa/srv.sh python3 tools/qa/fused2.py     # level-up card text and caps
tools/qa/srv.sh python3 tools/qa/perf4.py      # frame timing
tools/qa/srv.sh python3 tools/qa/sweep.py      # every requested file exists (no 404s)
```

- Screenshots and JSON go to `tools/qa/out/` (git-ignored).
- A clean run prints `errors []`.
- `fused.py` can report 2–4 abilities that dealt no damage in its 8 s window. Which ones changes from run to run (enemy spawns), so a different set each time is expected.
- The headless test server has no HTTP Range support, so the music tests dispatch `ended` instead of seeking.
- `mp_test.html` runs 2–3 copies of the game in iframes with simulated lag and packet loss, for party testing.

## Other tools

- `tools/difficulty/`: Monte-Carlo difficulty tuning (`mc*.py`, `fit.py`, `paths.py`, plus JS hooks that `runner.py` and `pwsim.py` inject into the game). The scripts read their data from their own folder.
- `tools/pipeline/`: the original art-cutting and atlas-packing scripts, kept for reference. They point at an old scratch workspace and are **not runnable as-is**.

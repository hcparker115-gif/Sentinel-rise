# Pending for main

**Promoted to main 2026-11-17 (main 1794917869-dbe3, test 1794917829-6393), and pushed to git `main` (public site):** HUD layout editor, dodge on Alt, the attack warning assist toggle, updated info screens and training, finding downed teammates, re-enterable cleared delves, dodge, warning-time assist, low-spec pass 2, and the take-over camp crash fix. Every entry below down to the party/melee update is now live.

HUD layout editor (2026-11-17, promoted: main 1794917869-dbe3, test 1794917829-6393), new `60b_hudedit.js`; sections in `50_draw.js` drawHUD and `55_party.js` drawPartyHUD; ability/dodge wrapper in `47b_dodge.js`; guide line in `00_head.html`.
- Esc → **Edit HUD**: every HUD piece gets a dashed outline you can drag. A panel lists each piece with a size slider (50–200%) and a reset, plus Reset all and Done. The panel can be dragged out of the way.
- Pieces: health/XP/skills, run timer, gold and backpack, operation bar, delve map, party panel, base resources, radar, ability button, dodge button, talent buttons, and the Command and Track buttons (as CSS transforms). Pieces appear in the editor when they're on screen: the party panel in a party, the delve map in a delve, talent buttons once unlocked.
- Saved per player (`save.hud`) as screen fractions. Button tap areas follow their pieces. Settings has "Reset HUD layout".
- Checked: drag, resize, tap at a moved and enlarged ability button, saved across reload, reset, party and delve pieces. QA: first, fused2 and sweep clean; multiplayer scenarios clean.

Dodge on Alt, first-run training fix (2026-11-17, promoted to main 1794917869-dbe3, test 1794916984-83c1).
- **Dodge is on Alt** (Option on a Mac), replacing Ctrl (`47b_dodge.js`, guide in `00_head.html`, training text in `59_tutorial.js`, `tools/qa/first.py`). During a run, a lone Alt tap no longer moves focus to the browser menu on Windows (blocked on keyup), and Alt+arrow / Alt+letter don't reach the browser, so Alt+Left can't go Back. Alt+F4 is left alone. The Ctrl+letter blocking is gone. Checked: Alt dodges, the game stays in play, and Alt+Left with a page in history stays on the game.
- **Fixed: first-run training** (`59_tutorial.js`). The First Watch picks hero steps by position. Inserting Dodge had shifted them, so test 1794916035-47c3 dropped "Grab the loot" and ended on "Your squad" instead of "Extract". The order is restored, with Dodge after "Use your ability". first.py passes.

Controls, assist toggle and info screens (2026-11-17, promoted to main 1794917869-dbe3, test 1794916035-47c3).
- **Dodge moved to Ctrl** (`47b_dodge.js`; since replaced by Alt, see above). The 💨 button label now says Ctrl. While a run is on, Ctrl+letter browser shortcuts (Ctrl+D, S, A, F, P, R…) are blocked so a dodge doesn't trigger them. Ctrl+W, Ctrl+T and Ctrl+N can't be blocked by any web page; the guide suggests arrow keys for players who dodge a lot.
- **Attack warning assist is a toggle** (`57e_assist.js` LagUI; `58_hub.js` party screen button). The setting `save.lagAssist` (on by default) appears in Settings, in the pause menu, and on the party screen. In a party run the host's choice applies to everyone. Joiners' checkboxes are greyed out with "Set by the party host, Name: on/off for everyone." Checked with 2 browsers: with the host off, a joiner at 18 fps stayed at ×1.0. With the host on, the host's enemies used the joiner's numbers (×1.3 for both).
- **Info screens and tutorials**:
  - Party screen: "How a party plays" replaces the old scaling text. It shows the live numbers for the current party size and covers scaling, one XP pool, synced level-ups, shared warnings, revives and red markers, re-entering cleared delves, per-hero loot, and the assist (with a toggle for the host).
  - Controls & Guide: dodge line; pause menu note; new Party play, Melee champions, Delves and Settings paragraphs.
  - Hero screen: melee champions show a "Frontline fighter" card.
  - Hero training: new "Dodge" step after "Use your ability" (`59_tutorial.js`; `tools/qa/first.py` presses Ctrl there).
  - Settings: the low-spec description now matches the lower resolution.
  - Website Hollowroot page: Party mode chip and a party line in "Between runs".
- QA: first.py (with the dodge step), fused2.py, sweep.py all clean; multiplayer recheck (z0, three players, lag, delve, host ends run) clean.

Rescue, dodge, warning assist and low-spec pass (2026-11-17, promoted to main 1794917869-dbe3, test 1794890707-44bc). QA: first.py, fused2.py, sweep.py (no 404s), fused.py (1 no-damage, within the usual range) and perf4.py all clean.
- **Find downed teammates** (new `57d_rescue.js`, hook in `40_game.js` enterDungeon, red arrows in `55_party.js`/`50_draw.js`). When a teammate goes down, everyone gets "Name is down in Place!". In the world, that delve's entrance gets a pulsing red marker ("✚ Name is down inside") and a red edge arrow, which replaces the usual delve arrow. Inside another delve, a red arrow points to the exit. Walking into the delve puts you beside them in the room where they fell. Checked with 2 browsers: the rescuer landed 44 px away and the downed player was revived.
- **Cleared delves stay enterable** (`40_game.js`): a cleared delve can be entered again and stays empty (no enemies, chests, traps or boss, `D.revisit`). Leaving says "You slip back out…".
- **Dodge** (new `47b_dodge.js`, hook in `40_game.js` update, guide line in `00_head.html`): Shift, or the 💨 button above the ability button. A 150 px dash in the direction you're moving (or facing), 0.3 s invulnerable, 2.5 s cooldown. Space was already the ability key, so dodge uses Shift.
- **Warning-time assist** (new `57e_assist.js`; warlord kit timer in `46_threat.js`; teammate copies shortened by the delay in `57c_sharedtel.js`). Automatic. Below 45 fps, enemy and boss attack wind-ups grow up to +30% at 20 fps. On a bad connection, measured by an echoed time stamp to each teammate plus update gaps, they grow from 250 ms round trip, to +30% at 500 ms and up to +50% at 900 ms. The zone owner uses the worst of itself and its teammates. Covers every Wilds.tel warning, warlord kits, and the Bulwark, Drifter and Thornbow wind-ups. The HUD shows "Attack warnings +X% (performance/connection)" while active.
- **Low-spec pass 2** (`50_draw.js` drawWorldTone, `40_game.js` resize): low-spec skips the full-screen mood layers (keeping the late-run danger tint) and renders at 0.8× resolution. A crowded scene went from about 11.5 ms to about 8.5 ms per frame.
- **Multiplayer error hunt**: 16 bot-party scenarios (every zone, 3 players, 500 ms lag with 15% loss, delves in 3 zones, horde, search and destroy, tower defense, strategist, no god mode, host ending the run), plus two-browser runs over the real relay in 3 zones with delves. One error found and fixed: when the joiner took over the world (for example, the host ended the run), Beaconward camps were respawned with the generic camp spawner and crashed in `makeEnemy` (`57_netsim.js` syncRole now uses `BCamps.spawn`). This was an existing bug. Harness note: `mp_test.html`'s iframes share one save, so `roleA=strat` makes both copies strategists. That's a harness artifact, not a game bug.

Party, melee and graphics update (2026-11-17), **promoted to main**: main 1794885256-5a98, test 1794885079-da0f, and pushed to git `main` (public site).
- **Shared party XP, Spell Brigade style** (new `57b_partyxp.js`; hooks in `40_game.js` addXp/orbs, `45_levelup.js` chooseOption, `57_netsim.js` presence, `60_ui.js` frame loop). The party has one XP pool and one level. When anyone collects an orb, the other copies vanish. Everyone levels at the same moment, and the whole party freezes on the level-up screen. After picking, a player sees "Waiting for … to choose" until all teammates have picked, or 30 s pass. Strategists are not waited on. Solo is unchanged. Checked with 2 browsers on the real relay, and with 3 bot players at 120 ms lag and 8% packet loss: levels stayed identical (1 → 9), no errors.
- **Party scaling** (`55_party.js` partyScale): ramps up to the full bonus at 4 players (2 players = ⅓, 3 = ⅔): foes +20% HP, +10% damage, +30% spawns, XP +30%. It replaces +60% HP, +12% damage, +50% spawns and +12% XP per extra player. The extra +40 s of difficulty time per player is gone. The gear-score factor (solo too) and the loot bonus are unchanged. The party HUD line shows the new numbers.
- **Shared attack warnings** (new `57c_sharedtel.js`; drawer in `46d_wilds.js` takes a shape ratio `q`). The zone owner sends each new ground warning once and teammates draw a copy: every Wilds.tel warning (Wilds, Veilfen, Cinderforge, Concord kits), warlord fan/ring/charge/mortar, Bulwark bash/mace, Hollow Drifter swings and Thornbow aim lines. Damage is still decided by the owner. Trap warnings were already local to everyone.
- **Melee rework** (new `48b_melee.js`; reach in `40_game.js` FIRE.blade/slam/lance). Blade arc about 20% longer and wider, Earthshatter +18% radius, Piercing Lance longer and wider, for every wielder. Melee champions (signature blade, slam, lance, Flame Nova or Returning Axe: Aldric, Brakka, Ser Orrin, Caelen, Maerith, Aurelian, Gorrak, Dorin) get life steal: 5% of damage from hits within 170 px, at most 3% of max HP a second, and the Vampiric gear effect is doubled on those hits. They also get Frontline: −20% damage taken while enemies are close, −3% more per extra enemy, up to −35%, shown by a gold ring under the hero.
- **Low-spec graphics** (Settings checkbox, `save.lowfx`; `40_game.js`, `50_draw.js`, `46b`/`46c`/`46d`, `00_head.html`, `58_hub.js`). Enemies are drawn as one still image (idle frame, no walk bob or attack frames), with no glows or cast shadows, no ambient particles, sparks cut to 30%, the low-detail mode always on, and rendering at 1× pixel density. In a crowded Concord scene, render time per frame went from 49 ms to 13 ms.
- **Music volume in the pause menu** (`58b_audio.js`). A slider in the in-run pause menu shares the Settings value (`save.musicVol`).
- QA: first.py, fused2.py, sweep.py (no 404s), fused.py (4 no-damage, within the usual 2–4) and perf4.py all clean.

Public website (2026-11-16, not deployed yet). New `site/` landing page (hero, how a run works, Sentinel Rise, four champions, five zones with real screenshots, lore quote) and `deploy/site.py`, which writes `dist/` with the landing page at `/` and the main game at `/play/`. `netlify.toml` and `site/_headers` set up Netlify or Cloudflare Pages. `deploy/stage.py` gained `--out DIR`. The game itself is unchanged. Checked: the game loads from `/play/` with no errors and no 404s; the page fits phones from 320 px wide.

Website redesign (2026-11-17, `website` branch, not deployed). The site now follows the owner's Sentinel Verse mockup and has two pages. `/` is **Sentinel Verse**: nav with Universe, Characters, Art & Lore and a Games dropdown; hero; "Explore the universe" and "Hollowroot" cards; six lore tiles from the WORLD entries in 25_lore.js; all 17 champions; Hollow Codex boss art; a Hollowroot panel. `/hollowroot/` is the game page: breadcrumb, banner with the four starting champions, sticky tabs (Overview, Characters, Zones, How to Play, Lore, Gallery), three features, a clickable five-zone strip with screenshots, the starting champions full-length plus 13 recruits, how a run works, lore and a gallery. The mockup's placeholder characters are replaced with the game's own champions and bosses. New files: site/style.css, site/site.js, site/hollowroot/index.html, and tools/site/make_img.py, which cuts site/img/ch, pt, zs and gal from assets/. The old site/img/{knight,druid,paladin,gem}.webp were removed. The game itself is unchanged. Checked at 1440 and 375 px: no errors, no 404s, no sideways scroll.

Website live 2026-11-17 at https://sentinel-verse.hcparker115.workers.dev (Cloudflare Worker with static assets, built from `main`; first deploy version 43825d4d). The share-preview tags (`og:image`, `og:url`) now use absolute URLs on that address.

Party play on the public site (2026-11-17, pushed to main as ffaff62, with the absolute share-preview tags). The site's game now has working party rooms: new `worker/index.js` (Worker plus a `Room` Durable Object per party, relaying presence with the same 4 KiB / 1 KiB limits as the artifact room), `wrangler.jsonc`, and `site/play/party-net.js`, which `deploy/site.py` loads into `dist/play/index.html` to give the game the `claude.use('room')` interface. Game source (`src/`) unchanged; the artifact builds are unaffected. Checked with `wrangler dev` and two separate browsers: both join, agree on the host, the host's Start launches both into the same seed, each sees the other ("Party of 2"), the host's enemy snapshot reaches the follower, leaving drops the count to 1, no errors.

Promoted to main 2026-11-12 as v1794519291-ff81: v80 QA fixes, Library, painted villagers, Beaconward oaks, optimization pass.
Held back (test build only): third-person 3D view (main builds with NO3D=1).

Promoted to main 2026-11-15 (main 1794781161-bc52, test 1794781059-3ae7): **Fused abilities level like every other ability.** All 63 Shard Forge fusions, Lesser or Greater, now level to 6 and keep growing past it with rolled upgrades. Every level-up card shows the same per-level note. Level perks unlock by level for both qualities. Lesser keeps only a flat penalty: 20% less damage and slightly smaller or shorter baselines. Updated the Lesser descriptions, the Forge preview and the guide text, and lined up the orbit/mine/wave notes with level 3, where those upgrades arrive. Files: 40_game.js wcap, 45_levelup.js, 41b_shards.js, 41c_forge.js, 58_hub.js, 00_head.html.

Party fixes pushed to main and test 2026-11-12 (main 1794536577-8ef4): presence kept under the room's 4 KiB / 1 KiB-per-string limits (snapshot budgeted + split, bulky fields trimmed), crash on zone takeover with mirrored squad fixed, clearer access messages.

Enemy shots synced to teammates (main 1794537274-9e74): zone owner sends each new shot once in presence ('es' batches); teammates fly their own copies and take their own hits; copies stop on mirrored squad/structures.

Hollowroot Wilds kit promoted to main 2026-11-12 (main 1794542854-0b47).

Grand Forge + stress-test fixes promoted to main 2026-11-13 (main 1794608700-85f1).

Uncapped skill levels + forge scroll fix promoted to main 2026-11-13 (main 1794628517-f45f).

The First Watch + tour update promoted to main 2026-11-14 (main 1794660395-74c4).

Cinderforge rework promoted to main 2026-11-14 (main 1794705992-2ab0).

Shattered Concord (roster, world, camps, delves, Fractured Heart, blended ground) promoted to main 2026-11-15 (main 1794753816-912d). Both builds are now at 504 of 512 files.

Asset condensing promoted to main 2026-11-15 (main 1794771337-78bd). Both builds are now at 360 of 512 files.

Zone music, live on main 2026-11-15 (main 1794772788-c9b7, test 1794772764-d507). Every zone has two fight tracks that alternate through a run, plus a looping boss track: Beaconward bw_*, Veilfen vf_*, Hollowroot hr_*, Cinderforge cf_*, Concord sc_*. All are -18 LUFS, 128 kbps MP3. Boss music plays while any awake boss (world, delve, gate or Council) is within 950 px (1300 in delves). It holds 4 s after the boss leaves range, then crossfades back to the fight music. Both builds are at 371 of 512 files.

- (promoted) Asset condensing (test 1794771224-f70c). The test build went from 509 to 360 files.
  - Packed into atlases: Cinderforge props (37 → assets/sp/cfp_atlas.webp), Veilfen props (6 → vp_atlas.webp), Cinderforge textures (9 → assets/w/cfg_atlas.jpg), and Library art and portraits for Hollowroot, Beaconward, Veilfen, Cinderforge and the Hollow (78 → lib_art.webp and lib_port.webp, new 59b_libatlas.js). The Library pictures are cut into data URLs once loaded.
  - Removed unused files: 4 PNG hero portraits (the game uses the WebP copies), board_spr.png and camp_spr.png (WebP used), g2_00–08 (never loaded), e_* entrance sprites (never referenced), hub.jpg, p_rock1, p_wall, cfp_cache.
  - Checked with a full sweep (every hub tab, every hero and Library entry, every frame set, all five zones with every delve type, every mission type): no removed file is requested, there are no 404s, and every regression check passes.
  - Removed originals are kept locally in /tmp/removed.
- Concord fight music (test 1794769883-fcd1, not on main yet). assets/music/sc_fight1.mp3 and sc_fight2.mp3 (about 3:00 each, -18 LUFS) added to MUSIC.z4. They play the same way as Cinderforge's. Test build is at 509 of 512 files.
- Cinderforge fight music (test 1794769762-36f5, not on main yet). assets/music/cf_fight1.mp3 and cf_fight2.mp3. They play through every Cinderforge run, including delves, level-ups and pauses: a random one starts, then they alternate. The menu music crossfades out first. All tracks, including menu.mp3, are loudness-matched to -18 LUFS. The MUSIC table in 58b_audio.js maps a context (menu, z0..z4) to tracks. Test build is at 507 of 512 files.
- Menu music (test 1794760734-5a70, not on main yet). New file 58b_audio.js and assets/music/menu.mp3 (the Menu.wav track, 3:43, 128 kbps MP3, 3.4 MB). The track loops while the hub is open and fades out when a run starts. It starts on the first click or key press, which browsers require. There is a Music volume slider in Settings; the default is 50% and the choice is saved (save.musicVol).
- (promoted) Shattered Concord build (test 1794752030-e950). New file 46j_concord.js.
  - Roster: 31 frame-animated units from the sheets (amalgams, hive castes, new horrors, the Manyfaced Council). Every unit has walk, run and attack frames and a Library entry. The Council's Library pictures come from the Council sheet. No other units walk the zone.
  - World: the void with floating islands replaces the mountains; codex cores (five, plus the great Beacon Wound core); nine memory fractures (era panes over time pockets that slow you); relic landmarks; Concord stone ground. The ground textures are temporary until the real ones arrive.
  - Camps: six breach strongholds (19–24) built from the relic sheet, with destroyable garrisons.
  - Delves: Palace of the Unlived Crown (12 rooms), the City That Walks (8, its entrance is Unborn Avenue walking a loop), the Drowned Tomorrow (7), the Hourless Station (5, pendulum blade) and the Hourless Platform (3, every small delve).
  - The gate: the Sealed Gateway is the Fractured Heart (10 rooms). In the Chorus Threshold the four Council members wake one after another. The World Mind heals while its pylons stand.
  - Asset atlases keep the artifact under its 512-file limit (Library art, relics, panes and textures are each one file).
  - Ground (test 1794753601-3758): the 12 textures from the ground-texture sheet (assets/w/scg_atlas.jpg) plus per-stone height maps (scg_height.webp). Masks are weight + stone height cut sharp, so joints open first and whole stones break away at edges, with ash showing in the joints. One material leads at each spot. Rubble chips sit on boundaries; twisted roots and glowing cyan, violet and gold fractures run across materials. The textures share one world-aligned scale. The void has a single glowing lip, with a margin so chunk edges join. 'Ash to Stone' and 'Stone to Glass' are in the atlas but are not tiled.
  - Engine: delve darkness per delve (def.amb, def.glowE in 50_draw.js); the zone-3 exceptions in 30/31/50/51 now include zone 4.
- (promoted) Cinderforge rework (test 1794705797-94b5). New file 46i_cinder.js.
  - Units: the eight units from the sheets (Laborer, Pikeman, Kiln Hound, Arbalist, Slagbearer elite, Weaver elite, Foreman boss, Magistrate gate boss) with walk, run and attack frames. All eight have Library entries.
  - Roster: these are the only units outside the gate. Inside the gate, PNG mobs are remapped to frame-animated foes. The gate boss is the Magistrate; the world boss is the Foreman.
  - Terrain: ground uses the sheet textures only (ash, gravel, clay, basalt, cobble, embers, lava). The mountains are replaced by lava flows, and the hero cannot walk into them. Scorched trees, burnt-city districts and new resource-node art (with a depleted look).
  - Camps: six camps 13–18; the Slag Bastion has two destroyable garrisons.
  - Delves: The Court That Never Fell (10 rooms), The Last Shift (5 rooms) and the Kiln Passage (small delves). They have lava with basalt bridges.
  - QA: 12 honest runs, co-op, the First Watch, Beaconward/Hollowroot/Veilfen regressions and the perf check all ran without errors.
- (promoted) The First Watch (test 1794655500-da9f): first-open intro (Tut.intro) offers a 16-step gentle mission covering hero + command mode (Tab), Drifter encounter, extract; +300 gold; skippable (intro Skip or ✕); tour follows. Tour text updated (Shard Forge, difficulty, Library, party invites). New saves only (existing players with tourDone don't see the intro); in 🎓 menu.
- (promoted) Uncapped skill levels (test 1794628297-5cce): 45_levelup.js rewritten; levels past 6 (3 for Lesser fusions) roll Damage/Haste/Echo at Common/Rare/Epic/Legendary, luck-weighted, Mastery every 5th; wstat caps behaviour level and applies w.up; echo recasts via G.timers
- Shard Forge: single scroll bar (rf-col hidden when it holds the list; phone lets the page scroll)
- (promoted) Grand Forge (test 1794580390-32c7): new 41c_forge.js, 48 new fusions (6 Pure, 20 Triads, 15 Quartets, 6 Quintets, Sunderheart) = 63 total; crucible takes 2-6 shards; balanced in a sim against the original pairs
- Fixes from fair-play stress runs: leaveDungeon guard during transitions; Tab/Space could press the pause menu's Abandon button mid-run (lost backpack); trap fusions crashed if cast first
- (promoted) Hollowroot Wilds kit (test 1794542480-54d5): new 30c_hollowroot.js; ground f3g_earth/moss/litter/stone.jpg with soft wide blends and one earth trail lined with foliage; 15 painted trees + roots/logs/rocks/undergrowth from hw_a.webp; 8 landmarks from hw_b.webp; ridges are hyper-dense small-tree woods (impassable, same collision as the mountains); no 3D peaks in this zone. Ship hw_a.webp, hw_b.webp, f3g_*.jpg with main.
- Third-person camera prototype (51_r3d.js)

---
## History
# Changes in the Test Build not yet on the main game

Main game: slug 1c1d86c9-7627-4627-8033-bc89475569df, last pushed v79 (1794454490-f336).
Test build: slug ca10d17f-516d-4b7b-a2a7-c3ea03533393.

To promote: main must be private (or updated from claude.ai). Publish index.html (the unbadged build)
plus every asset listed below, then the user can make main public again.

## Pending
- v80 QA fixes: memory-glass cap and grouped spoils, scrap → iron rate, HP bars only on bosses/elites/Bulwark,
  edge-marker declutter and radar clearance, results-screen toasts at the bottom, no failing icon requests.
- Library: Hollow Codex moved out of Campaign into Town → Library (beside Archives). Only the Hollow
  (Drifter, Thornbow, Bulwark) are recorded, grouped by zone. Unrecorded → Sighted → Researched
  (kills + Lore + gold); research opens the full entry and gives +10% damage against that foe.
  Old early-zone foes left out on purpose. Badge on the Library tab when research is ready.

## Assets changed since main's last push
- (none yet; index.html only)

## Third-person camera prototype (test v4, 1794492682-96c3)
- New 51_r3d.js: WebGL third-person view over the existing 2D art (ground baked to a texture, units/structures as billboards, low-poly mountain ring, fog, sky)
- Toggle button (3D/2D) beside the ability button, or V. Q/E or right-drag (touch: drag right half) to turn, wheel zoom, R resets to north
- Movement is camera-relative; delves, Command mode and strategist role stay top-down
- fps readout on the test badge (test build only)
- Edge-arrow labels kept clear of the top HUD panels (both views)

## Painted villagers (test v5, 1794494742-0e69)
- Workers use painted art by job: farmer (food), logger (timber), miner (iron), lore gatherer (lore)
- Walk cycle to the node, work loop synced to each gather tick, a pick-up beat when a load is full, then a carry walk home; reading pose when idle
- Builders keep their last trade's look and use its work swing
- New assets to ship with main: assets/sp/v_lore_sheet.webp, v_miner_sheet.webp, v_farm_sheet.webp, v_log_sheet.webp
- Old coloured "carry blob" only shows if the art hasn't loaded

## Beaconward oaks (test v6, 1794496394-94c1)
- New 30b_oaks.js: every oak in Beaconward Fields is now one of 8 painted oaks (Broadleaf, Young, Spreading, Twin-Trunk, Tall Woodland, Meadow, Wind-Shaped, Old Guardian; Old Guardian is rare)
- Broadleaf and Young use the 24-view sheets: each tree has its own facing; 2D shows the high view from the south, 3D picks the compass view the camera is looking from (level view when close/low, high view when looking down) so oaks turn as you walk round them
- Trees anchor on the trunk, so collision and shadows line up
- New assets to ship with main: assets/w/f1o_bl_sheet.webp, f1o_yo_sheet.webp, f1o_fam_sheet.webp

## Optimization pass (test v7, 1794501067-0e5a)
- Hub-first loading (Load queue in 10_core.js): world art streams in behind the hub; other heroes, squad units and old single sprites load when first drawn; startRun flushes the queue and asks for hero + squad sheets
- 38 unused props dropped from PROPN; hub.jpg removed from CSS
- PNG -> WebP: 4 starter portraits (assets/<id>_portrait.webp), board_spr.webp, camp_spr.webp (ship these with main)
- Measured at 40 Mbit/s: hub 4.1 s / 12.1 MB -> 0.9 s / 1.8 MB; session total 6.3 MB; image memory 189 -> 107 MB
- Asset audit doc: https://claude.ai/artifact/UjpSTBMMKa9J2trFZ9LqWW (Cut/Keep/Reuse decisions pending; delete Cut files at promotion)

## Hollowroot Wilds enemy roster (test 1794668543-ae31, LIVE 1794668649-d8e0)
- New 46d_wilds.js: 10 new Hollow enemies from the attached sheets, with their own abilities and Library entries
  - Field: Skulk, Thornbow, Huskward, Sporekeeper, Hound. Elites: Briarknight, Vesper. Bosses: Oakrend (world boss), Widow (delves), Choir (capital)
- Every Hollowroot spawn (field, camps, ordinary delves, capital) swaps old models for the new ones; the Sealed Gateway keeps its original line-up
- Drifter / Thornbow / Bulwark now first appear in Cinderforge (Library text updated)
- Old art files still ship (used in the gate and later zones); none deleted
- New assets: assets/sp/hw_*_{sheet,art,portrait}.webp (30 files, 4.3 MB) — shipped to main

## Beaconward Fields roster (test 1794672050-08b6, LIVE 1794672198-ce8b)
- New 46e_frontier.js: 10 pre-Sundering frontier foes from the attached sheets, each using its own walk/run/action frames
  - Grunts: Hedgerow Cutpurse, Red Sash Poacher, Tollroad Thug, Bristleback Boar, Greymane Prowler
  - Mini-bosses: Mara Reed (crossbow, rope snares, whistles prowlers), Bram Kettle (tower shield, slow mace, bash, brace+counter)
  - Bosses: Old Tusk (world boss), Ashmaw (every Fields delve), Captain Aldric Vane (capital section)
- Every Beaconward spawn incl. the First Watch tutorial uses them; the Sealed Gateway and Hollow from the faults (e.g. the tutorial Drifter) keep their models
- Frontier foes hurt with their attacks, not by touch (still hit soldiers/towers by touch); warm glow instead of Hollow violet
- Roster system generalised (ROSTERS in 46d): zone 2 = Hollowroot, zone 0 = Beaconward; action frame + run state now synced to teammates
- Knockbacks/pulls now stop at walls and delve edges (also fixes Hollowroot Briarhook)
- Library: 10 new entries under Beaconward Fields; section renamed "Foes of the March"
- Camps "Red Sash Camp"; tutorial text says Cutpurses/Outlaws instead of Goblins
- New assets: assets/sp/bf_*_{sheet,art,portrait}.webp (30 files, ~3.4 MB) — ship with main
- Known: Hollowroot foes are drawn ~1.7x too tall vs the hero (h set in wrong units); Beaconward ones are correct

## Beaconward camps & delves (test 1794681237-dc5e, LIVE 1794681818-38b4)
- New 46f_bfcamps.js: every Fields camp is one of the six painted Red Sash sites (minor: Hedgerow Hideout, Poacher's Lodge,
  Tollroad Blockade, Ruined Mill Redoubt; major: Quarry Stronghold, Vane's War Camp); each map gets a spread of all of them
  - painting laid on the ground; tall parts redrawn in depth order so units walk behind; solid parts block movement
  - guards stand on the painted posts; leaders per site (Mara at the Lodge, Bram at the Blockade/War Camp)
  - GARRISONS: buildings with archers (lodge watchtower, both blockade towers, mill loft, quarry tower, both war-camp towers)
    are enemy structures 'bf_tower' — shoot arrows, have HP bars, can be destroyed, leave a burnt ruin; synced in co-op
- New 46g_bfdelves.js: three floor plans become real layouts
  - Briar Snare Den (3 rooms) = every small Fields delve; rope snares on the workshop floor, cut by standing beside one
  - Broken Sail Cellars (5 rooms, branching, side shortcut) x2 per map, windmill entrance art from the sheet
  - Vane's Underhill Hold (10 rooms, two side doors) x1 per map, boss Captain Vane
  - Greymane Den keeps the generated layout (prowlers/boars, Ashmaw)
  - room names announced on entry; floor-plan props (barricades, cages, mill wheel, beds, racks, sacks, benches, banners, rugs, dais)
  - foes path round solid set pieces; side doors count as part of the nearer room
- Fixes found while testing (all zones): world guards no longer spawn into delves (wakeGuards ran with delve coords);
  boss exit ring and reward chests are kept on the floor; Mara/Ashmaw summons only on walkable floor; knockback stops at set pieces
- New assets: assets/sp/bc_camp{1..6}.webp, bc_camp{2,3,4,5,6}_g*.webp (8 garrisons), bd_mill.webp — ship with main (~480 KB)

## Admin: Roll back campaign (test 1794681750-3b1a, LIVE 1794681818-38b4)
- Progress section: "Roll back campaign" (click twice within 4 s to confirm; blocked during a run)
- Resets only the campaign map: zone, open zones, sections/war effort, liberated zones, watchtowers, territory, outposts,
  depots, Hollow tide, victories, mission choice → same state as a new campaign
- Keeps heroes, gold, town buildings and stores, research, forge, gear/blueprints, champions, age and difficulty

## Veilfen Mire overhaul (test 1794699329-203c, LIVE 1794701272-34f8)
- New 46h_mire.js: 8 fen creatures from the sheets (walk/run + 4 attack A, 4 attack B, 4 hit-reaction frames each)
  - Reedstalker (spear thrust, leap strike), Gloomspitter (lobbed bile -> slowing pool, body slam, swims),
    Mudclaw (pincer snap, shell charge, sidesteps), Fen Leech (travels submerged & unhittable, surfaces to bite/slow, tail sweep)
  - Elites: Lantern Hag (homing lantern hex, dread pulse slow), Rootback (rootfist slam roots you, arm sweep, bark guard),
    Brood Gloomspitter (giant tinted spitter: triple bile, hatches spitters)
  - Bosses: Mother of the Mire (world boss; bite, tail sweep, amber lure pull, swims), Bellkeeper (capital; anchor cleave, 3-ring toll, calls reedstalkers)
  - every creature flinches with its hit-reaction frames; Library entries for all
- Camps: six painted lairs (minor Reedfang Roost, Spitter Pools, Mudclaw Midden, Lantern Hollow; major Drowned Watch, Broodroot Nest)
  - watchposts (destructible, shoot): Reedfang watchtower; Drowned Watch bell tower + watch gate
  - camp system made per-zone (BCZ); leaders are Hag / Rootback / Brood Gloomspitter
- Delves: The Gullet (3 rooms, every small delve), The Drowned Belfry (5, optional Reliquary), Broodroot Depths (10, branching + optional Sunken Cache)
  - water blocks walking; bridges, boardwalks, raised walkways and islands are walkable; swimmers cross water
  - solid set pieces: reed gates, egg clusters, egg sac, fallen bell, sluice wheel, pillars, roots, rocks, logs
  - painted props cut from the sheets (vp_*); walk-grid navigation so foes/allies find bridges and doors
- Assets: vf_*_{sheet,art,portrait} (24), vp_* (6), bc_camp7-12 + 3 watchpost sprites (~4.7 MB)

## Optimization pass (test 1794701164-e058, LIVE 1794701272-34f8)
- Sheet sprites (hero, squad, all new rosters, Hollow, Bulwark) drawn from frames baked at their on-screen size, with
  hit flash / elite-boss glow / tint baked in; no per-draw canvas filter, shadowBlur or large downscale (LRU cache, ~7% size steps)
- Delve backdrop (walls, wall faces, floors, AO) painted once into 512-unit chunks and copied each frame
- Delve light map at half resolution; torch glows from a cached sprite
- Veilfen mood: darkening gradients baked per screen size, one pre-scaled fog layer, no duplicate vignette
- Measured (software canvas, 1280x800): 150-foe stress fight render Veilfen 141 -> 35 ms, Hollowroot 243 -> 54 ms;
  Broodroot Depths room 19.5 -> 14.5 ms; normal bot-played runs median ~13-15 ms, p99 ~25-30 ms, no frames over 60 ms

## Beaconward collision + speed pass (test 1794702630-3141, LIVE 1794702644-993b)
- Delve set pieces now solid by default (all painted delves): crates, barrels, sacks, weapon racks, benches, pillars, rocks, logs, stumps
  (BSOL table in 46g); chests that land on a set piece are nudged clear; every room still reachable (checked all six layouts)
- Effects: shadowBlur glows on exit/recall rings, portal, supply post, lance beam, lightning bolt, thrown axes/knives, sun arcs
  replaced by cheap halo strokes
- World tone (Beaconward and other non-Mire zones) baked per screen size + biome, vignette folded into it (was 3 full-screen passes)
- Cleared delve entrances, resting waystations, uncaptured watchtowers: cached grey copies instead of a per-frame filter
- Villagers use baked frames (no per-draw filter on hit)
- Measured (software canvas): Beaconward stress fight 26.6 -> 18.8 ms; Vane's Hold 12.7 -> 10.6 ms; Broken Sail Cellars 12.2 -> 8.9 ms

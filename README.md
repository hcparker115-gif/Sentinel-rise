# Hollowroot — Sword & Sorcery Extraction

A browser game. Fight through five zones, extract with loot, and build your base between runs. It's made in plain JavaScript on a 2D canvas, with music, painted art and an optional third-person 3D view (test build only).

## Quick start

```bash
python3 src/build.py           # needs only Python 3
python3 -m http.server 8765
# open http://localhost:8765/index.html        (main build)
#   or http://localhost:8765/index_test.html   (test build, 3D on)
```

Serve the page over HTTP; opening it as a file won't load the art and music.

## What's where

```
src/            game source; build.py joins it into one page
assets/         art, sprites, atlases and music the game loads, plus raw frames kept for re-packing
deploy/         files.txt (the 375 files the live game ships), stage.py, and site.py (builds the website)
site/           the website: Sentinel Verse home, Hollowroot page, art archive (archive.html, art/),
                illustrated Beacon Gate / Codex / Map (gate/, codex/, map/), painted art (img/),
                play/party-net.js (party rooms for the site's game)
worker/         Cloudflare Worker for the site: static files plus the party-room relay (wrangler.jsonc)
tools/qa/       Playwright test scripts
tools/difficulty/  difficulty-tuning simulations
tools/pipeline/ original art-cutting and atlas-packing scripts (reference only)
mp_test.html    runs several copies of the game side by side for party testing
PENDING.md      changelog: what's on the test build and what's been pushed live
CLAUDE.md       working notes and rules for Claude Code
```

## Website

`site/` is the public website: the Sentinel Verse home page at `/`, the Hollowroot game page at `/hollowroot/`, and shared `style.css` and `site.js`. `python3 deploy/site.py` builds the game and writes the whole website to `dist/`, with the main game at `/play/`. The character, zone and bestiary images in `site/img/` are cut from the game's assets by `python3 tools/site/make_img.py` (needs Pillow).

Hosting on Netlify or Cloudflare Pages (both free and both work with this private repo):

- **Netlify:** Add new site → Import from GitHub → pick this repo. `netlify.toml` fills in the settings.
- **Cloudflare Pages:** Workers & Pages → Create → Pages → Connect to Git → pick this repo. Build command `python3 deploy/site.py`, output directory `dist`.

After that, every push to `main` redeploys the site.

## Shipping

The game runs as two hosted Claude artifacts, a test build and a main build. `CLAUDE.md` covers the workflow.

To host it anywhere else:

```bash
python3 src/build.py
python3 deploy/stage.py        # copies index.html + the shipped assets into dist/
```

Party mode and the admin panel only work on the Claude artifact host. Everywhere else they switch off and the rest of the game plays normally.

## Tests

The scripts need Python with Playwright and Chrome installed (`pip install playwright && playwright install chrome`).

```bash
python3 src/build.py
tools/qa/srv.sh python3 tools/qa/first.py
```

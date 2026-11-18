"""Cut the website's art out of the game's own assets into site/img/.

    python3 tools/site/make_img.py

Needs Pillow. Run it again whenever character or zone art changes in assets/.
Writes:
  img/ch/<id>.webp   full-body champion art (from assets/sp/<id>_stage.webp)
  img/pt/<id>.webp   champion portraits
  img/zs/z0..z4.webp painted zone banners (from assets/w/camp_zart.webp)
  img/gal/*.webp     bestiary art for the gallery (from the Library atlases)
The gameplay screenshots (z0..z4, hub, map, og) are real captures and are not made here.

Since the 2026-11 redesign the site uses hand-painted versions of these pictures (same characters, painted
backgrounds), so existing files are left alone. Pass --force to overwrite them with fresh cut-outs from assets/.
"""
import os, sys
from PIL import Image
FORCE = '--force' in sys.argv

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = lambda *p: os.path.join(ROOT, 'assets', *p)
OUT = os.path.join(ROOT, 'site', 'img')
FREE = ['knight', 'druid', 'paladin', 'gem']
HEROES = FREE + ['orc', 'troll', 'r_knight', 'r_archer', 'r_rogue', 'r_mage', 'r_warden',
                 'b_archer', 'b_rogue', 'b_mage', 'b_knight', 'b_queen', 'b_dwarf']


def save(im, *p, q=86):
    path = os.path.join(OUT, *p)
    if os.path.exists(path) and not FORCE:
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=6)


def fit_h(im, h):
    return im if im.height <= h else im.resize((round(im.width * h / im.height), h), Image.LANCZOS)


for i in HEROES:
    save(fit_h(Image.open(A('sp', f'{i}_stage.webp')).convert('RGBA'), 640), 'ch', f'{i}.webp')
    p = A(f'{i}_portrait.webp') if i in FREE else A('sp', f'{i}_portrait.webp')
    save(Image.open(p).convert('RGBA'), 'pt', f'{i}.webp')

# camp_zart is five 706x258 painted panels, one per zone, top to bottom.
zart = Image.open(A('w', 'camp_zart.webp')).convert('RGB')
for z in range(5):
    save(zart.crop((0, z * 258, 706, z * 258 + 258)), 'zs', f'z{z}.webp')

GAL = {  # name: (atlas, [x, y, w, h]) — rects from src/59b_libatlas.js and src/46j_concord.js
    'tusk': ('lib_art', [2049, 530, 420, 364]),
    'mother': ('lib_art', [1911, 1265, 420, 251]),
    'oak': ('lib_art', [1066, 1265, 269, 262]),
    'mag': ('lib_art', [1069, 912, 373, 346]),
    'queen': ('sc_lib_art', [2189, 244, 306, 400]),
    'drifter': ('lib_art', [0, 0, 932, 528]),
}
for n, (at, (x, y, w, h)) in GAL.items():
    save(Image.open(A('sp', f'{at}.webp')).convert('RGBA').crop((x, y, x + w, y + h)), 'gal', f'{n}.webp')

print('site/img ready')

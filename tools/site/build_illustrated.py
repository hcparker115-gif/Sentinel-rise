"""Write the illustrated pages of the site: Beacon Gate, Illustrated Codex and Expedition Map.

    python3 tools/site/build_illustrated.py      # writes site/gate/, site/codex/, site/map/

Static pages (no script), styled by site/assets/illustrated.css. Edit the text and links below and run again.
Art: site/img/ill/ (gate, codex book, expedition map, crest) plus the site's existing portraits, bestiary and
zone banners. Every page links back to the rest of the site and plays the game from this site's /play/.
"""
import html, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(ROOT, 'site')
E = html.escape

ZONES = [  # id, numeral, name, text, pin x %, pin y %, banner
    ('fields', 'I', 'Beaconward Fields', 'The old beacon road crosses golden farmland. Hollow raiders have begun to reach the hamlets.', 18, 75, 'zs/z0.webp'),
    ('mire', 'II', 'Veilfen Mire', 'Drowned watchtowers rise above the boardwalks. Something breathes beneath the lantern-lit water.', 61, 77, 'zs/z1.webp'),
    ('wilds', 'III', 'Hollowroot Wilds', 'Abandoned elven waystations stand among the giants. Their roots have begun to move.', 36, 40, 'zs/z2.webp'),
    ('forge', 'IV', 'Cinderforge Approach', 'The old crucible burns above the slag-fields. Fragments of earlier landscapes hang in the furnace smoke.', 64, 24, 'zs/z3.webp'),
    ('concord', 'V', 'Shattered Concord', 'Violet faults converge at the broken seat of the Concord. The Last Gate marks the end of the march.', 89, 16, 'zs/z4.webp'),
]
CODEX = [  # id, category, title, subtitle, text, plate art (None = the painted codex book)
    ('oak', 'Hollow Codex · Hollowroot Wilds', 'Oakrend', 'The First Husk', 'An oak canopy still grows from its shoulders. Beneath it, the heartwood has split around a violet shard. Roots close over the opening like fingers around a lantern.', None),
    ('sylra', 'Champions · Thornwarden', 'Sylra', 'The Thornwarden', 'A moonlit druid walks the beacon road. Her armor follows the grain of living wood, and her thorns seek out the living.', 'pt/druid.webp'),
    ('mother', 'Hollow Codex · Veilfen Mire', 'Mother of the Mire', 'Veilfen Mire', 'The light beneath her jaw sways just above the marsh. At a distance the moss along her back looks like another stretch of bank.', 'gal/mother.webp'),
    ('glass', 'Universe · Materials', 'Memory-glass', 'Shard Forge record', 'Where a temporal fault has passed, violet crystal pushes through the stone. At Sentinel Rise, the Shard Forge fuses recovered fragments into new powers.', 'lore/memory-glass.webp'),
]


def page(area, title, main, full, up='../'):
    nav = [('gate', 'Beacon Gate', 'gate/'), ('codex', 'Illustrated Codex', 'codex/'), ('map', 'Expedition Map', 'map/')]
    links = ''.join(f'<a href="{up}{h}"{" aria-current=\"page\"" if k == area else ""}>{t}</a>' for k, t, h in nav)
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)} · Sentinel Verse</title>
<meta name="description" content="Sentinel Verse: the world of Hollowroot, before the Sundering.">
<meta property="og:title" content="{E(title)} · Sentinel Verse">
<meta property="og:image" content="https://sentinel-verse.hcparker115.workers.dev/img/ill/gate.webp">
<meta name="theme-color" content="#0b141d">
<link rel="icon" href="{up}img/ill/crest.png">
<link rel="stylesheet" href="{up}assets/illustrated.css">
</head>
<body><a class="skip" href="#content">Skip to content</a>
<header><a href="{up}index.html" class="brand"><img src="{up}img/ill/crest.png" alt="">Sentinel Verse</a><nav aria-label="Explore Sentinel Verse">{links}<a href="{up}hollowroot/index.html">Hollowroot</a></nav><a class="play" href="{up}play/">Play Hollowroot</a></header>
<main id="content" tabindex="-1">{main}</main>
<footer class="foot"><span>Sentinel Rise · United We Rise</span><a href="{up}img/{full}">View full illustration ↗</a></footer>
</body>
</html>
'''


def img(src, alt='', cls='', up='../'):
    return f'<img class="{cls}" src="{up}img/{src}" alt="{E(alt)}">'


def route(href, src, cat, name):
    return f'<a class="route" href="{href}">{img(src)}<span><small>{cat}</small><strong>{name}</strong></span><span class="arrow" aria-hidden="true">→</span></a>'


def write(rel, text):
    p = os.path.join(SITE, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(text)


# Beacon Gate
gate = ('<section class="stage gate">' + img('ill/gate.webp', 'The torchlit capital and hilltop Beacon seen from the city gate.', 'paint') +
        '<div class="gatecopy"><div class="eye">The age before the Sundering</div><h1>Sentinel<em>Rise</em></h1>'
        '<p class="deck">The Beacon burns above the city. Beyond its walls, the first roads are falling into the Hollow.</p>'
        '<a class="cta" href="../map/">Follow the beacon road <span aria-hidden="true">→</span></a></div></section>'
        '<section class="routes" aria-label="Explore the world">' +
        route('../codex/sylra.html', 'pt/druid.webp', 'Champions', 'Meet Sylra') +
        route('../codex/', 'gal/oak.webp', 'Hollow Codex', 'The First Husk') +
        route('../map/forge.html', 'zs/z3.webp', 'Hollowroot', 'Cinderforge Approach') + '</section>')
write('gate/index.html', page('gate', 'Beacon Gate', gate, 'ill/gate.webp'))

# Illustrated Codex: one page per entry, the first is also the index
for i, (cid, cat, name, sub, text, plate) in enumerate(CODEX):
    book = ('<div class="folio"><article class="book' + ('' if plate is None else ' plainbook') + '">' +
            img('ill/codex-book.webp', 'Illuminated naturalist’s drawing of Oakrend on an open vellum folio.' if plate is None else '', 'paint') +
            ('' if plate is None else img(plate, name, 'plateart')) +
            f'<div class="bookcopy"><div class="eye">{E(cat)}</div><h1>{E(name)}</h1><div class="rule"></div><p>{E(text)}</p></div></article></div>'
            '<div class="indexrow"><h2>Codex index</h2>' +
            ''.join(f'<a class="entry"{" aria-current=\"page\"" if c[0] == cid else ""} href="{"index.html" if j == 0 else c[0] + ".html"}">{E(c[2])}</a>' for j, c in enumerate(CODEX)) + '</div>')
    full = 'ill/codex-book.webp' if plate is None else plate
    write(f'codex/{"index" if i == 0 else cid}.html', page('codex', f'{name} · Illustrated Codex', book, full))

# Expedition Map: one page per zone, the first is also the index
for i, (zid, num, name, text, px, py, banner) in enumerate(ZONES):
    href = lambda z, j: 'index.html' if j == 0 else z + '.html'
    body = ('<section class="warroom"><div class="charttop"><h1>Expedition map</h1><div class="eye">Hollowroot · The beacon road</div></div>'
            '<div class="chart"><div class="map">' + img('ill/expedition-map.webp', 'Illustrated relief map of the five expedition zones.') +
            ''.join(f'<a class="pin" href="{href(z[0], j)}" aria-label="{E(z[2])}"{" aria-current=\"location\"" if z[0] == zid else ""} style="left:{z[4]}%;top:{z[5]}%">{z[1]}</a>' for j, z in enumerate(ZONES)) +
            f'</div><article class="zoneinfo">{img(banner, name)}<small>Zone {num}</small><h2>{E(name)}</h2><p>{E(text)}</p></article></div>'
            '<div class="zones" aria-label="Zone index">' +
            ''.join(f'<a class="zone"{" aria-current=\"location\"" if z[0] == zid else ""} href="{href(z[0], j)}"><b>{z[1]}</b>{E(z[2])}</a>' for j, z in enumerate(ZONES)) + '</div></section>')
    write(f'map/{"index" if i == 0 else zid}.html', page('map', f'{name} · Expedition Map', body, 'ill/expedition-map.webp'))

print('illustrated pages written: gate/, codex/ (%d), map/ (%d)' % (len(CODEX), len(ZONES)))

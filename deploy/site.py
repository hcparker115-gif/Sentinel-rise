"""Build the public website: the pages in site/ plus the main game at /play/ (with party rooms).

    python3 deploy/site.py        # -> dist/  (dist/index.html landing page, dist/play/ the game)

Netlify and Cloudflare Pages run this as their build command and publish dist/.
Needs only Python 3. The game is always the main build (NO3D=1).
"""
import os, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
run = lambda *a: subprocess.run([sys.executable, *a], cwd=ROOT, check=True)

shutil.rmtree(DIST, ignore_errors=True)
run('src/build.py')
run('deploy/stage.py', '--out', os.path.join(DIST, 'play'))
shutil.copytree(os.path.join(ROOT, 'site'), DIST, dirs_exist_ok=True)
# Party rooms: the site's game loads site/play/party-net.js before anything else. It talks to the relay in
# worker/index.js. On the Claude artifact host the game uses that host's room instead, so src/ is unchanged.
game = os.path.join(DIST, 'play', 'index.html')
html = open(game, encoding='utf-8').read()
assert '<head>' in html and 'party-net.js' not in html
open(game, 'w', encoding='utf-8').write(html.replace('<head>', '<head>\n<script src="party-net.js"></script>', 1))
n = sum(len(f) for _, _, f in os.walk(DIST))
print(f'dist/ ready: Sentinel Verse at /, Hollowroot page at /hollowroot/, game at /play/ ({n} files)')

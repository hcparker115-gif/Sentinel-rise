"""Build the public website: the landing page in site/ plus the main game at /play/.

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
n = sum(len(f) for _, _, f in os.walk(DIST))
print(f'dist/ ready: Sentinel Verse at /, Hollowroot page at /hollowroot/, game at /play/ ({n} files)')

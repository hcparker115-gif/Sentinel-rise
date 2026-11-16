"""Stage the shipped game into dist/ for any static host.

    python3 src/build.py
    python3 deploy/stage.py            # main build  -> dist/
    python3 deploy/stage.py --test     # test build  -> dist/ (index_test.html served as index.html)
    python3 deploy/stage.py --out DIR  # stage into DIR instead of dist/ (deploy/site.py uses dist/play)

Copies exactly the files listed in deploy/files.txt, which is what the live artifact serves.
"""
import os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
if '--out' in sys.argv:
    DIST = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
test = '--test' in sys.argv
page = os.path.join(ROOT, 'index_test.html' if test else 'index.html')
if not os.path.exists(page):
    sys.exit('Build first: python3 src/build.py')

files = [l.strip() for l in open(os.path.join(ROOT, 'deploy', 'files.txt')) if l.strip()]
if len(files) > 512:
    sys.exit(f'{len(files)} files: over the 512-file artifact limit')

shutil.rmtree(DIST, ignore_errors=True)
missing = []
for f in files:
    if f == 'index.html':
        continue
    src = os.path.join(ROOT, f)
    if not os.path.exists(src):
        missing.append(f)
        continue
    os.makedirs(os.path.dirname(os.path.join(DIST, f)), exist_ok=True)
    shutil.copy2(src, os.path.join(DIST, f))
os.makedirs(DIST, exist_ok=True)
shutil.copy2(page, os.path.join(DIST, 'index.html'))
if missing:
    sys.exit(f'Missing {len(missing)} files, e.g. {missing[:5]}')
print(f'{os.path.relpath(DIST, ROOT)}/ ready: {len(files)} files ({"test" if test else "main"} build)')

"""Point the site's absolute links (og:image tags, notes) at a new domain.

    python3 tools/site/set_domain.py sentinelverse.com

Rewrites every https://<old host> in site/, tools/site/, CLAUDE.md, README.md and
wrangler.jsonc. Relative links (Play, nav) never change. Run deploy/site.py afterwards."""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
CUR = (ROOT / 'tools/site/domain.txt')
def main():
    if len(sys.argv) != 2 or '/' in sys.argv[1]: sys.exit('usage: set_domain.py <host>, e.g. sentinelverse.com')
    new = sys.argv[1].lower(); old = CUR.read_text().strip()
    if new == old: print('already', new); return
    files = [*ROOT.joinpath('site').rglob('*.html'), *ROOT.joinpath('tools/site').glob('*.py'),
             ROOT / 'CLAUDE.md', ROOT / 'README.md', ROOT / 'wrangler.jsonc']
    n = 0
    for f in files:
        if f.name == 'set_domain.py' or not f.exists(): continue
        t = f.read_text()
        if old in t: f.write_text(t.replace('https://' + old, 'https://' + new).replace(old, new)); n += 1
    CUR.write_text(new + '\n'); print(f'{old} -> {new}: {n} files')
main()

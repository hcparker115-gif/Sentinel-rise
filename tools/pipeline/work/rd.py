import sys,json,html
for t in json.load(sys.stdin):
    if t.get('title','').startswith('R{'):
        d=json.loads(html.unescape(t['title'])[1:])
        for k,v in sorted(d.items()):print(k,v)

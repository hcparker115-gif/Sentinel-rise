import sys,asyncio,json,collections
from playwright.async_api import async_playwright
q=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1280,'height':800})
        msgs=[];pg.on('console',lambda m: msgs.append(m.text))
        cdp=await pg.context.new_cdp_session(pg)
        await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{'interval':200})
        await pg.goto('file:///home/claude/game/index.html?'+q+'&sim=0&freeze=1&god=1&seed=7')
        await asyncio.sleep(2.2)
        await cdp.send('Profiler.start')
        for i in range(240):
            await asyncio.sleep(.25)
            if any(m.startswith('PERF') for m in msgs): break
        prof=(await cdp.send('Profiler.stop'))['profile']
        nodes={n['id']:n for n in prof['nodes']}
        cnt=collections.Counter(prof['samples'])
        selft=collections.Counter()
        for nid,c in cnt.items():
            cf=nodes[nid]['callFrame'];selft[cf['functionName'] or '(anon)'+':'+str(cf['lineNumber'])]+=c
        tot=sum(cnt.values())
        for k,v in selft.most_common(28): print(f"{v*100/tot:5.1f}% {k}")
        for m in msgs:
            if m.startswith('PERF'): print(m[:300])
        await b.close()
asyncio.run(main())

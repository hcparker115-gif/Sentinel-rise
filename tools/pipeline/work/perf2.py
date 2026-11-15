import sys,asyncio
from playwright.async_api import async_playwright
q=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1280,'height':800})
        msgs=[]
        pg.on('console',lambda m: msgs.append(m.text))
        pg.on('pageerror',lambda e: msgs.append('PAGEERR '+str(e)))
        await pg.goto('file:///home/claude/game/'+(sys.argv[2] if len(sys.argv)>2 else 'index.html')+'?'+q+'&sim=0&freeze=1&god=1&seed=7')
        for i in range(240):
            await asyncio.sleep(.5)
            if any(m.startswith('PERF') for m in msgs): break
        await pg.screenshot(path='/tmp/perf.png')
        for m in msgs:
            if m.startswith('PERF') or 'ERR' in m.upper(): print(m[:400])
        await b.close()
asyncio.run(main())

import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1280,'height':800})
        cdp=await pg.context.new_cdp_session(pg)
        await cdp.send('Debugger.enable')
        fut=asyncio.get_event_loop().create_future()
        def onp(ev):
            if not fut.done(): fut.set_result(ev)
        cdp.on('Debugger.paused',onp)
        url='file:///home/claude/game/index.html?'+sys.argv[1]
        asyncio.ensure_future(pg.goto(url,timeout=0))
        await asyncio.sleep(float(sys.argv[2]))
        done=await pg.evaluate('document.body.innerText.includes("RESULT")') if False else None
        await cdp.send('Debugger.pause')
        try:
            ev=await asyncio.wait_for(fut,10)
            for f in ev['callFrames'][:14]:
                l=f['location'];print(f['functionName'] or '(anon)', l['lineNumber']+1, l.get('columnNumber'))
        except Exception as e: print('no pause',e)
        await b.close()
asyncio.run(main())

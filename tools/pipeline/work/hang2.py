import asyncio,sys,subprocess,time,json,urllib.request
from playwright.async_api import async_playwright
url='file:///home/claude/game/index.html?'+sys.argv[1]
pr=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--window-size=1280,800','--virtual-time-budget=2000','--remote-debugging-port=9333','--dump-dom',url],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
time.sleep(float(sys.argv[2]))
if pr.poll() is not None: print('finished normally');sys.exit()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.connect_over_cdp('http://127.0.0.1:9333')
        ctx=b.contexts[0];pg=ctx.pages[0]
        cdp=await ctx.new_cdp_session(pg)
        fut=asyncio.get_event_loop().create_future()
        cdp.on('Debugger.paused',lambda ev: (not fut.done()) and fut.set_result(ev))
        await cdp.send('Debugger.enable')
        await cdp.send('Debugger.pause')
        ev=await asyncio.wait_for(fut,15)
        for f in ev['callFrames'][:12]:
            l=f['location'];print(f['functionName'] or '(anon)', l['lineNumber']+1, l.get('columnNumber'))
asyncio.run(main())
pr.kill()

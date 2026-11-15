import asyncio,sys,time
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel=(sys.argv[3] if len(sys.argv)>3 else None))
        for k in range(int(sys.argv[2])):
            pg=await b.new_page(viewport={'width':1280,'height':800})
            t0=time.time();await pg.goto('file:///home/claude/game/index.html?'+sys.argv[1],timeout=0,wait_until='load')
            try:
                await pg.wait_for_function('document.body.innerText.includes("RESULT")',timeout=40000)
                txt=await pg.evaluate('document.body.innerText.match(/RESULT \\{"t":\\d+/)[0]')
                print(k,'ok',round(time.time()-t0,1),txt)
            except Exception as e: print(k,'HANG',round(time.time()-t0,1))
            await pg.close()
        await b.close()
asyncio.run(main())

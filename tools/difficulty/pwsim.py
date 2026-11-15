import asyncio,json,sys,time
from playwright.async_api import async_playwright
HOOK=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/hooks.js').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel='chrome');pg=await b.new_page(viewport={'width':800,'height':500})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.goto('http://localhost:8765/index.html?noguide=1',timeout=0);await pg.wait_for_timeout(2000)
        await pg.evaluate("()=>{save.tourDone=1;}");await pg.evaluate(HOOK)
        for z in [0,4]:
            t0=time.time();r=await pg.evaluate("c=>simRun(c)",{'zone':z,'seed':11,'sim':{'P':1+.35*z}});print(z,r,round(time.time()-t0,1),'s')
        print(errs[:3]);await b.close()
asyncio.run(main())

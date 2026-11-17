import os
HERE=os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(HERE,'out'),exist_ok=True)
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel='chrome');pg=await b.new_page(viewport={'width':1280,'height':760});errs=[]
        pg.on('pageerror',lambda e:errs.append(e.stack[:500]))
        await pg.add_init_script("localStorage.clear()")
        await pg.goto('http://localhost:8765/index_test.html');await pg.wait_for_timeout(3000)
        print('intro shown',await pg.evaluate("()=>!!document.querySelector('#tutintro.show')"))
        await pg.screenshot(path='tools/qa/out/first_intro.png')
        await pg.click('#tutintro [data-i="go"]');await pg.wait_for_timeout(800)
        steps=[]
        # drive each step: do what the player would do (moving, clicking, keys) via game state helpers
        for k in range(40):
            st=await pg.evaluate("()=>TUT?{i:TUT.i,t:TUT_STEPS[TUT.role][TUT.i].t,info:!!TUT_STEPS[TUT.role][TUT.i].info,state:G.state,cmd:!!G.cmd}:null")
            if not st:break
            if not steps or steps[-1]!=st['t']:steps.append(st['t'])
            t=st['t']
            if st['info']:await pg.click('#tutbox [data-t="next"]')
            elif st['state']=='levelup':await pg.keyboard.press('1')
            elif t=='Move':await pg.evaluate("()=>{const m=TUT.s.m;G.p.x=m.x;G.p.y=m.y;}")
            elif t in('Fight','Win a skirmish','Something from the fault','Cast a spell'):
                if t=='Cast a spell':
                    await pg.evaluate("()=>{const id=Object.keys(SPELLS)[0];const m=TUT.s.m;Squad.tabC='spells';Squad.syncUI();}")
                    ok=await pg.evaluate("()=>{const b=document.querySelector('#cmdbar [data-c^=\"s:\"]:not([disabled])');if(b){b.click();return 1}return 0}")
                    if ok:
                        xy=await pg.evaluate("()=>{const m=TUT.s.m;return [(m.x-G.cam.x)*Z,(m.y-G.cam.y)*Z]}")
                        await pg.mouse.click(xy[0],xy[1])
                await pg.evaluate("()=>{for(const e of (TUT.s.foes||[]))if(!e.dead){e.hp=1;hitEnemy(e,50,0,0,true);}}")
            elif t=='Use your ability':await pg.keyboard.press('q');await pg.evaluate("()=>{for(const e of (TUT.s.foes||[]))if(!e.dead){hitEnemy(e,9999,0,0,true);}}")
            elif t=='Dodge':await pg.keyboard.press('Control')
            elif t=='Grab the loot':await pg.evaluate("()=>{G.p.x=TUT.s.c.x;G.p.y=TUT.s.c.y;}")
            elif t=='The other side: take command':await pg.keyboard.press('Tab')
            elif t=='Back to the hero':await pg.keyboard.press('Tab')
            elif t=='Select your soldiers':await pg.keyboard.press('q')
            elif t=='Give a move order':
                xy=await pg.evaluate("()=>{const m=TUT.s.m;G.ccx=m.x;G.ccy=m.y;return 0}")
                await pg.wait_for_timeout(400)
                xy=await pg.evaluate("()=>{const m=TUT.s.m;return [(m.x-G.cam.x)*Z,(m.y-G.cam.y)*Z]}")
                await pg.mouse.click(xy[0],xy[1],button='right')
            elif t=='Build a tower':
                ok=await pg.evaluate("()=>{const b=document.querySelector('#cmdbar [data-c^=\"b:\"]:not([disabled])');if(b){b.click();return 1}return 0}")
                if ok:
                    xy=await pg.evaluate("()=>{const m=TUT.s.m;G.ccx=m.x;G.ccy=m.y;return 0}");await pg.wait_for_timeout(400)
                    xy=await pg.evaluate("()=>{const m=TUT.s.m;return [(m.x-G.cam.x)*Z,(m.y-G.cam.y)*Z]}")
                    await pg.mouse.click(xy[0],xy[1])
            elif t=='Extract':await pg.evaluate("()=>{const m=TUT.s.m;G.p.x=m.x;G.p.y=m.y;}")
            await pg.wait_for_timeout(1600)
        print('steps reached',len(steps),steps)
        done=await pg.evaluate("()=>[!!document.querySelector('#tutdone.show'),save.tutDone,save.gold]")
        print('done overlay',done)
        await pg.screenshot(path='tools/qa/out/first_done.png')
        await pg.click('#tutdone [data-d="hub"]');await pg.wait_for_timeout(1500)
        print('tour after',await pg.evaluate("()=>Tour.on"))
        await pg.screenshot(path='tools/qa/out/first_tour.png')
        print('errors',errs[:3]);await b.close()
asyncio.run(main())

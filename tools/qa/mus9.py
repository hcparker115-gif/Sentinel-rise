import os
HERE=os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(HERE,'out'),exist_ok=True)
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'],channel='chrome');pg=await b.new_page(viewport={'width':1280,'height':760});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://localhost:8765/index_test.html?noguide=1');await pg.wait_for_timeout(2500);await pg.mouse.click(5,5);await pg.wait_for_timeout(500)
        hub=await pg.evaluate("()=>document.getElementById('musBtn').style.display")
        await pg.evaluate("()=>{save.tourDone=1;const c=ensureCamp();c.unl=5;c.zone=3;__game.startRun({seed:3,keepSeed:true,mission:'exped',zone:3,role:'hero'});QA={god:true};}");await pg.wait_for_timeout(4500)
        await pg.evaluate("()=>{try{__game.chooseOption(0);}catch(e){}}");await pg.wait_for_timeout(500)
        out=[hub,await pg.evaluate("()=>[document.getElementById('musBtn').style.display,Music.name()]")]
        await pg.click('#musBtn');await pg.wait_for_timeout(600);out.append(await pg.evaluate("()=>[Music.name(),Object.values(Music.tracks).filter(a=>!a.paused).length,G.state]"))
        await pg.screenshot(path='tools/qa/out/musbtn.png')
        await pg.keyboard.press('n');await pg.wait_for_timeout(600);out.append(await pg.evaluate("()=>[Music.name(),Object.values(Music.tracks).filter(a=>!a.paused).length]"))
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(400);await pg.click('#musSkipP');await pg.wait_for_timeout(600);out.append(await pg.evaluate("()=>[G.state,Music.name()]"))
        await pg.screenshot(path='tools/qa/out/muspause.png')
        await pg.evaluate("()=>{const e=makeEnemy(WRLD.boss,G.p.x+300,G.p.y,{});G.enemies.push(e);setPause(false);}");await pg.wait_for_timeout(3000)
        await pg.keyboard.press('n');await pg.wait_for_timeout(400);out.append(await pg.evaluate("()=>[Music.key,Music.name()]"))
        for o in out:print(o)
        print('errors',errs[:3]);await b.close()
asyncio.run(main())

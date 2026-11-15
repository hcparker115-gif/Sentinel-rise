import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1280,'height':800});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('file:///home/claude/game/index.html?noguide=1');await pg.wait_for_timeout(2500)
        for z,t in [(1,'vf_brood'),(1,'vf_belfry'),(0,'bf_hold')]:
            r=await pg.evaluate("""async([z,t])=>{save.tourDone=1;const c=ensureCamp();c.unl=5;c.zone=z;__game.startRun({seed:41,keepSeed:true,mission:'exped',zone:z,role:'hero'});await new Promise(r=>setTimeout(r,2500));try{__game.chooseOption(0);}catch(e){}
              const en=WRLD.entr.find(e=>e.type===t);G.p.x=en.x;G.p.y=en.y+30;__game.enterDungeon(en);await new Promise(r=>setTimeout(r,900));__game.flush();
              const D=G.dg,g=document.querySelector('canvas').getContext('2d');for(const e of G.enemies)e.dormant=false;   // whole delve awake and hunting
              let tr=0,tu=0,mu=0,fl=0;for(let i=0;i<240;i++){G.p.hp=G.S.maxhp;if(G.state==='levelup')try{__game.chooseOption(0);}catch(e){}const n0=D.ng?D.ng.F.size:0;const a=performance.now();__game.update(1/30);const b=performance.now();render();g.getImageData(0,0,1,1);tr+=performance.now()-b;tu+=b-a;mu=Math.max(mu,b-a);}
              const out=[+(tu/240).toFixed(2),+mu.toFixed(1),+(tr/240).toFixed(1),G.enemies.filter(e=>!e.dead).length,(G.allies||[]).length];__game.leaveDungeon();await new Promise(r=>setTimeout(r,700));__game.flush();G.state='ended';return out;}""",[z,t])
            print(t,'upd avg/max, render, alive, allies',r)
        print('errors',errs[:3]);await b.close()
asyncio.run(main())

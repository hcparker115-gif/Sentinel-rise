import sys,asyncio,json
from playwright.async_api import async_playwright
JS=sys.argv[1] if len(sys.argv)>1 else ''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1280,'height':800});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('file:///home/claude/game/index.html?noguide=1');await pg.wait_for_timeout(2500)
        if JS:await pg.evaluate("()=>{"+JS+"}")
        for z,types in [(0,['bf_hold','bf_cellar']),(1,['vf_brood','vf_belfry','vf_gullet']),(2,['warren'])]:
            r=await pg.evaluate("""async([z,types])=>{save.tourDone=1;const c=ensureCamp();c.unl=5;c.zone=z;__game.startRun({seed:41,keepSeed:true,mission:'exped',zone:z,role:'hero'});await new Promise(r=>setTimeout(r,2500));try{__game.chooseOption(0);}catch(e){}
              const out={};const g=document.querySelector('canvas').getContext('2d');
              // world first
              {let tr=0,tu=0;for(let i=0;i<60;i++){G.p.hp=G.S.maxhp;const a=performance.now();__game.update(1/30);const b=performance.now();render();g.getImageData(0,0,1,1);tr+=performance.now()-b;tu+=b-a;}out.world=[+(tu/60).toFixed(1),+(tr/60).toFixed(1),G.enemies.length];}
              for(const t of types){const en=WRLD.entr.find(e=>e.type===t)||WRLD.entr[0];G.p.x=en.x;G.p.y=en.y+30;__game.enterDungeon(en);await new Promise(r=>setTimeout(r,900));__game.flush();
               const D=G.dg;const rm=D.rooms.reduce((a,b)=>a.w*a.h>b.w*b.h?a:b);G.p.x=rm.x+rm.w/2;G.p.y=rm.y+rm.h*.7;for(const e of G.enemies){if(e.room===D.rooms.indexOf(rm))e.dormant=false;}
               let tr=0,tu=0,mx=0;for(let i=0;i<90;i++){G.p.hp=G.S.maxhp;const a=performance.now();__game.update(1/30);const b=performance.now();render();g.getImageData(0,0,1,1);const c2=performance.now();tr+=c2-b;tu+=b-a;mx=Math.max(mx,c2-a);}
               out[t]=[+(tu/90).toFixed(1),+(tr/90).toFixed(1),+mx.toFixed(0),G.enemies.filter(e=>!e.dead).length];__game.leaveDungeon();await new Promise(r=>setTimeout(r,700));__game.flush();}
              G.state='ended';return out;}""",[z,types])
            print(z,json.dumps(r))
        print('errors',errs[:3]);await b.close()
asyncio.run(main())

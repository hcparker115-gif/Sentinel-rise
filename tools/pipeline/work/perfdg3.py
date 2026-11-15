import asyncio,json,sys
from playwright.async_api import async_playwright
X=["base=","noglow=window.torchGlow=()=>document.createElement(\"canvas\")","nocopy=(()=>{const d=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(im===lightC)return;return d.call(this,im,...a);};})()"]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
        for x in X:
            lab,js=x.split('=',1)
            pg=await b.new_page(viewport={'width':1280,'height':800})
            await pg.goto('file:///home/claude/game/index.html?noguide=1');await pg.wait_for_timeout(2500)
            r=await pg.evaluate("""async(js)=>{save.tourDone=1;const c=ensureCamp();c.unl=5;c.zone=1;__game.startRun({seed:41,keepSeed:true,mission:'exped',zone:1,role:'hero'});await new Promise(r=>setTimeout(r,2500));try{__game.chooseOption(0);}catch(e){}
              const en=WRLD.entr.find(e=>e.type==='vf_brood');G.p.x=en.x;G.p.y=en.y+30;__game.enterDungeon(en);await new Promise(r=>setTimeout(r,900));__game.flush();
              const D=G.dg,rm=D.rooms[D.rooms.length-1];G.p.x=rm.x+rm.w/2;G.p.y=rm.y+rm.h*.4;for(const e of G.enemies)e.dormant=true;if(js)eval(js);
              const g=document.querySelector('canvas').getContext('2d');let tr=0;for(let i=0;i<120;i++){__game.update(1/30);G.p.x=rm.x+rm.w/2;G.p.y=rm.y+rm.h*.4;const b=performance.now();render();g.getImageData(0,0,1,1);tr+=performance.now()-b;}return +(tr/120).toFixed(2);}""",js)
            print(f'{lab:10s}',r);await pg.close()
        await b.close()
asyncio.run(main())

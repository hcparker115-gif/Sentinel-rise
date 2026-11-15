import sys,asyncio,json
from playwright.async_api import async_playwright
Z=int(sys.argv[1]) if len(sys.argv)>1 else 1
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1280,'height':800});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('file:///home/claude/game/index.html?noguide=1');await pg.wait_for_timeout(2500)
        await pg.evaluate(open('/tmp/qa/fair.js').read())
        r=await pg.evaluate("""async(z)=>{save.tourDone=1;const c=ensureCamp();c.unl=5;c.zone=z;__game.startRun({seed:5,keepSeed:true,mission:'exped',zone:z,role:'hero'});await new Promise(r=>setTimeout(r,2500));
          const g=document.querySelector('canvas').getContext('2d');const fr=[];let n0=FBK.size;
          for(let i=0;i<1800&&G.state!=='ended';i++){if(G.state==='levelup'){try{__game.chooseOption(0);}catch(e){}}
            const a=performance.now();if(i%3===0)__game.bot(0.1,{extract:false});else __game.update(1/30);const b=performance.now();render();g.getImageData(0,0,1,1);const c2=performance.now();
            fr.push([b-a,c2-b,G.zone,G.enemies.length,FBK.size-n0]);n0=FBK.size;G.p.hp=Math.max(G.p.hp,G.S.maxhp*.5);}
          const tot=fr.map(f=>f[0]+f[1]).sort((a,b)=>a-b),q=p=>+tot[Math.floor(tot.length*p)].toFixed(1);
          const spikes=fr.map((f,i)=>[i,+f[0].toFixed(1),+f[1].toFixed(1),f[2],f[3],f[4]]).filter(f=>f[1]+f[2]>45).slice(0,14);
          return {n:fr.length,p50:q(.5),p90:q(.9),p99:q(.99),max:q(.999),upd:+(fr.reduce((s,f)=>s+f[0],0)/fr.length).toFixed(2),spikes,bake:FBK.size};}""",Z)
        print(json.dumps(r));print('errors',errs[:3]);await b.close()
asyncio.run(main())

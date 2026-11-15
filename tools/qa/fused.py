import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel='chrome');pg=await b.new_page(viewport={'width':1280,'height':760});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://localhost:8765/index_test.html?noguide=1');await pg.wait_for_timeout(2500)
        r=await pg.evaluate("""async()=>{save.tourDone=1;const c=ensureCamp();c.zone=0;__game.startRun({seed:3,keepSeed:true,mission:'exped',zone:0,role:'hero'});QA={god:true};await new Promise(r=>setTimeout(r,4000));try{__game.chooseOption(0);}catch(e){}
          const ids=Object.keys(WEAPONS).filter(k=>WEAPONS[k].crafted||WEAPONS[k].fused||FIRE[k]&&!['blade','thorn','sun','shard','nova','bolt','meteor','volley','knives','slam','lance','axe','fnova','spin'].includes(k));
          const base=['nova','slam','blade','fnova','spin'];const out={};
          for(const id of ids.concat(base)){for(const q of ['l','g']){G.weapons=[{id,lvl:1,t:0,a:0,craft:WEAPONS[id].crafted||undefined,q}];G.rl=[];G.fx=[];G.shots=[];G.timers=[];G.enemies=[];
            for(let i=0;i<10;i++){const e=makeEnemy('bramble',G.p.x+80+Math.cos(i)*140,G.p.y+Math.sin(i)*100,{});e.hp=e.maxhp=1e7;e.speed=0;G.enemies.push(e);}
            const h0=G.enemies.reduce((a,e)=>a+e.hp,0);let casts=0;const f=FIRE[id];FIRE[id]=w=>{const r=f(w);if(r)casts++;return r;};
            for(let t=0;t<60*8;t++){G.p.hp=G.S.maxhp;G.state="play";G.t=60;G.boss=null;G.bossDone=true;__game.update(1/60);}
            FIRE[id]=f;const dmg=h0-G.enemies.reduce((a,e)=>a+e.hp,0);out[id+':'+q]=[Math.round(dmg),casts];}}
          return out;}""")
        z=[k for k,v in r.items() if v[0]<=0]
        print('no damage in 8s:',z)
        print({k:v for k,v in list(r.items())[:12]})
        print('errors',errs[:3]);await b.close()
asyncio.run(main())

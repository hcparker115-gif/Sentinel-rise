import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel='chrome');pg=await b.new_page(viewport={'width':1280,'height':760});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://localhost:8765/index_test.html?noguide=1');await pg.wait_for_timeout(2500)
        r=await pg.evaluate("""async()=>{save.tourDone=1;const c=ensureCamp();c.zone=0;__game.startRun({seed:3,keepSeed:true,mission:'exped',zone:0,role:'hero'});QA={god:true};await new Promise(r=>setTimeout(r,4000));try{__game.chooseOption(0);}catch(e){}
          const ids=Object.keys(FIRE);const meas=lv=>{G.passives={};if(lv)G.passives.area=lv;refreshStats();const out={};
            for(const id of ids){G.enemies=[];for(let i=0;i<8;i++){const e=makeEnemy('bramble',G.p.x+60+i*25,G.p.y+(i%2?30:-30),{});e.hp=e.maxhp=1e9;G.enemies.push(e);}
              G.fx=[];G.shots=[];G.rl=[];G.timers=[];const w={id,lvl:6,t:0,a:0};let ok;try{ok=FIRE[id](w);}catch(err){out[id]='ERR '+err;continue;}
              const v=[];for(const f of G.fx)for(const k of ['r','max','rad','len','wd'])if(typeof f[k]==='number'&&f[k]>12)v.push(k+':'+Math.round(f[k]));for(const s of G.shots)v.push('shot:'+(Math.round(s.r*10)/10));for(const o of G.rl||[])for(const k of ['R','r'])if(typeof o[k]==='number'&&o[k]>12)v.push(o.k+'.'+k+':'+Math.round(o[k]));
              out[id]=v.slice(0,3).join(' ');}return out;};
          const a=meas(0),b=meas(5);return {area:G.S.area,a,b,pass:Object.keys(PASS)};}""")
        print(r['area'],r['pass'])
        for k in r['a']:
            if r['a'][k]!=r['b'][k] or 'ERR' in str(r['b'][k]):print(k.ljust(14),r['a'][k],' -> ',r['b'][k])
        print('unchanged:',[k for k in r['a'] if r['a'][k]==r['b'][k]])
        print('errors',errs[:3]);await b.close()
asyncio.run(main())

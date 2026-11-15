import os
HERE=os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(HERE,'out'),exist_ok=True)
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel='chrome');pg=await b.new_page()
        await pg.goto('http://localhost:8765/index_test.html?noguide=1');await pg.wait_for_timeout(2000)
        r=await pg.evaluate("()=>{const o={};for(const k in LORE){const L=LORE[k];o[k]=[L.art||null,L.port||null];}return o;}")
        json.dump(r,open('tools/qa/out/lore.json','w'));await b.close()
asyncio.run(main())

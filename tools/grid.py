import asyncio,io,sys
from PIL import Image
from playwright.async_api import async_playwright
KEYS=['cell_animal','mito','tooth','teeth','mouth','heart','brain','neuron','synapse','kidney','lungs','eye','skeleton','digestive','flower','dna','bacteria','fish']
out=sys.argv[1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':900,'height':1000});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html#lab');await pg.wait_for_timeout(2000)
    await pg.evaluate("document.querySelector('[data-a=lb]').click();document.querySelector('[data-a=sp]').click()")
    ims=[]
    for k in KEYS:
      await pg.evaluate(f"window.__go('{k}','')");await pg.wait_for_timeout(2800 if k in('skeleton','brain','digestive','heart','lungs') else 1800)
      el=await pg.query_selector('#st');ims.append(Image.open(io.BytesIO(await el.screenshot())).convert('RGB').resize((420,300)))
    G=Image.new('RGB',(420*6,300*3))
    for i,im in enumerate(ims):G.paste(im,((i%6)*420,(i//6)*300))
    G.save(out);print('\n'.join(errs) or 'ok');await b.close()
asyncio.run(main())

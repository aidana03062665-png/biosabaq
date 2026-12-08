import asyncio,io
from PIL import Image
from playwright.async_api import async_playwright
L=[('tooth','',None),('tooth','car',3),('tooth','gum',3),('teeth','',None),('teeth','milk',None),('neuron','',None),('neuron','imp',3),('synapse','',2),('reflex','',3),('pavlov','',4)]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':900,'height':1000});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html#lab');await pg.wait_for_timeout(2500)
    for k,s,d in L:
      await pg.evaluate(f"__go('{k}','{s}')");await pg.wait_for_timeout(2500)
      if d is not None:
        await pg.evaluate(f"document.querySelector('.dot[data-i=\"{d}\"]')?.click()");await pg.wait_for_timeout(1500)
      await pg.evaluate("document.querySelectorAll('.lbls').forEach(e=>e.hidden=true);document.querySelector('.top').style.display='none'");el=await pg.query_selector('#st');png=await el.screenshot()
      await pg.evaluate("document.querySelectorAll('.lbls').forEach(e=>e.hidden=false);document.querySelector('.top').style.display=''")
      im=Image.open(io.BytesIO(png)).convert('RGB');w,h=im.size;tw=int(h*1.5)
      if tw<w: im=im.crop(((w-tw)//2,0,(w-tw)//2+tw,h))
      else: th=int(w/1.5);im=im.crop((0,(h-th)//2,w,(h-th)//2+th))
      im.resize((480,320),Image.LANCZOS).save(f"thumbs/{k}{'_'+s if s else ''}.webp",quality=80)
    print('\n'.join(errs) or 'no errors');await b.close()
asyncio.run(main())

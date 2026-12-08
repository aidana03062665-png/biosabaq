import asyncio,io,os
from PIL import Image
from playwright.async_api import async_playwright
KEYS=['journey','cell_animal','cell_plant','mito','chloroplast','microscope','dna','bacteria','virus','mouth','tooth','digestive','nose','lungs','heart','blood','kidney','brain','neuron','eye','skeleton','flower','foodchain','earth','molecule','atom','solar']
EXTRA=[('journey','nuc',2),('journey','chr',3),('journey','dna',2),('journey','tx',2),('journey','tl',3),('kidney','stone',4),('heart','mi',4),('brain','isch',4),('blood','agg',3),('tooth','car',3),('eye','myo',None),('nose','air',1),('skeleton','scol',None)]
os.makedirs('thumbs',exist_ok=True)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':900,'height':1000});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+str(e.stack)[:300]))
    await pg.goto('http://localhost:8765/index.html#lab');await pg.wait_for_timeout(2000)
    
    for k,s,d in [(k,'',None) for k in ['fish','bird','ant','worm','hydra','amoeba','paramecium','leaf','root','seed','mushroom','flower','pcell','states','water']]+[('worm','in',None),('amoeba','eat',2),('leaf','ph',3),('seed','germ',4),('pcell','chl',3),('states','heat',2)]:
      await pg.evaluate(f"document.querySelector('.cats .scene[data-sk={k}]').click()");await pg.wait_for_timeout(1800)
      if s: await pg.evaluate(f"document.querySelector('[data-s=\"{s}\"]').click()");await pg.wait_for_timeout(1500)
      if d is not None:
        await pg.evaluate(f"document.querySelector('.dot[data-i=\"{d}\"]')?.click()");await pg.wait_for_timeout(1500)
      await pg.evaluate("document.querySelectorAll('.lbls').forEach(e=>e.hidden=true);document.querySelector('.top').style.display='none'");el=await pg.query_selector('#st');png=await el.screenshot()
      im=Image.open(io.BytesIO(png)).convert('RGB');w,h=im.size;tw=int(h*1.5)
      if tw<w: im=im.crop(((w-tw)//2,0,(w-tw)//2+tw,h))
      else: th=int(w/1.5);im=im.crop((0,(h-th)//2,w,(h-th)//2+th))
      im.resize((480,320),Image.LANCZOS).save(f"thumbs/{k}{'_'+s if s else ''}.webp",quality=80)
    print('\n'.join(errs) or 'no errors');await b.close()
asyncio.run(main())

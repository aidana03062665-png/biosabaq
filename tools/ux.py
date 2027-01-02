import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    errs=[]
    for w,h,tag in [(1280,900,'d'),(390,844,'m')]:
      pg=await b.new_page(viewport={'width':w,'height':h});pg.on('pageerror',lambda e:errs.append(tag+': '+str(e)))
      for r in ['t-8-excr','home','lab','quiz','genet','sys','cls','video','fv-heart','about','refl','oly','ol-10-gen','olx-10','old-d8-2027','ent','ent-t-res','ent-v-1']:
        await pg.goto(f'http://localhost:8765/index.html#{r}');await pg.wait_for_timeout(2500)
        await pg.screenshot(path=f'u_{tag}_{r}.png')
      # fav + present on lab
      await pg.goto('http://localhost:8765/index.html#lab');await pg.wait_for_timeout(3000)
      await pg.evaluate("document.querySelector('[data-a=fv]').click()");await pg.wait_for_timeout(300)
      await pg.evaluate("document.querySelector('[data-a=pr]').click()");await pg.wait_for_timeout(2000)
      await pg.screenshot(path=f'u_{tag}_present.png')
      await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(800);await pg.keyboard.press('Escape');await pg.wait_for_timeout(800)
      await pg.screenshot(path=f'u_{tag}_after.png')
      # more sheet
      await pg.evaluate("document.querySelector('[data-more]').click()");await pg.wait_for_timeout(500);await pg.screenshot(path=f'u_{tag}_more.png')
      # quiz run
      await pg.goto('http://localhost:8765/index.html#quiz0');await pg.wait_for_timeout(1500)
      await pg.select_option('#qg','8');await pg.wait_for_timeout(500)
      await pg.click('#qgo');await pg.wait_for_timeout(1000);await pg.screenshot(path=f'u_{tag}_qrun.png')
      await pg.click('#qrev');await pg.click('.qteam[data-t="0"]');await pg.wait_for_timeout(400);await pg.screenshot(path=f'u_{tag}_qrev.png')
      await pg.goto('http://localhost:8765/index.html#home');await pg.wait_for_timeout(2500);await pg.screenshot(path=f'u_{tag}_home2.png',full_page=True)
    print('\n'.join(errs) or 'no errors');await b.close()
asyncio.run(main())

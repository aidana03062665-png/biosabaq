import asyncio,sys
from playwright.async_api import async_playwright
pref=sys.argv[1];W=int(sys.argv[2]);H=int(sys.argv[3])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    errs=[]
    ctx=await b.new_context(viewport={'width':W,'height':H},has_touch=True)
    await ctx.add_init_script("localStorage.setItem('bs_board','1')")
    pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    for r in ['home','goals','og-8.1.3.1','lab','quiz','video','vl-8-3','about','refl']:
      await pg.goto(f'http://localhost:8765/index.html#{r}');await pg.wait_for_timeout(2600)
      await pg.screenshot(path=f'{pref}_{r}.png')
    await pg.goto('http://localhost:8765/index.html#t-8-th');await pg.wait_for_timeout(2500)
    await pg.click('[data-a=pr]');await pg.wait_for_timeout(2000);await pg.screenshot(path=f'{pref}_present.png')
    print(await pg.evaluate("[window.__Z,document.body.className]"))
    print('\n'.join(errs) or 'no errors');await b.close()
asyncio.run(main())

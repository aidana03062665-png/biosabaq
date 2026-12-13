import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':900,'height':600})
    await pg.goto('http://localhost:8765/index.html#lab');await pg.wait_for_timeout(1500)
    combos=await pg.evaluate("""(()=>{const o=[];for(const k in MODELS){const m=MODELS[k];o.push([k,'']);(m.states||[]).forEach(s=>o.push([k,s.id]))}if(window.REAL&&REAL.keys)REAL.keys().forEach(k=>{o.push([k,''])});return o})()""")
    texts={};tour={}
    for k,s in combos:
      try:
        await asyncio.wait_for(pg.evaluate(f"__lastV.set('{k}','{s}')"),20)
        await pg.wait_for_timeout(250)
        st=await pg.evaluate("(__lastV.steps()||[]).map(x=>Array.isArray(x)?x:[String(x),String(x)])")
        for x in st:texts[x[0]]=1;texts[x[1]]=1
        tt=await pg.evaluate("(__lastV.tourTexts?__lastV.tourTexts():[]).map(s=>s.t)")
        for x in tt:tour.setdefault(x[0],'kk');tour.setdefault(x[1],'ru')
      except Exception as e:print('skip',k,s,str(e)[:60])
    films=await pg.evaluate("(window.FILMS||[]).flatMap(f=>f.sc.flatMap(s=>s.l))")
    sm=await pg.evaluate("Object.values(SM.films).flatMap(f=>f.cues.map(c=>c[2]))")
    for x in films+sm:texts[x[0]]=1;texts[x[1]]=1
    keys=await pg.evaluate("t=>t.map(x=>[VOICE.key(x),x])",list(texts.keys()))
    tk=await pg.evaluate("t=>t.map(x=>[VOICE.key(x),x])",[x for x in tour if x not in texts]);tk=[[a,b,tour[b]] for a,b in tk]
    json.dump(tk,open('/tmp/tour_texts.json','w'),ensure_ascii=False)
    print('tour',len(tk))
    json.dump(keys,open('/tmp/narr_texts.json','w'),ensure_ascii=False)
    print(len(combos),'combos',len(keys),'texts')
    await b.close()
asyncio.run(main())

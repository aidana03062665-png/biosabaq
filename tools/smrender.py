# Стоп-моушн фильмін кадрларға салып, MP4 жасау: python3 tools/smrender.py heart kz out.mp4 [--stills 3,10,...]
import asyncio,sys,base64,subprocess
from playwright.async_api import async_playwright
fid,lang,out=sys.argv[1],sys.argv[2],sys.argv[3]
stills=[float(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 and sys.argv[4]=='--stills' else None
HTML="""<html><body style=margin:0><canvas id=c width=1280 height=720></canvas><script src="http://localhost:8765/stopmo.js"></script></body></html>"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1280,'height':720})
    await pg.goto('http://localhost:8765/index.html#home');await pg.set_content(HTML);await pg.wait_for_timeout(500)
    lg=1 if lang=='ru' else 0
    if stills:
      for t in stills:
        d=await pg.evaluate(f"(()=>{{const c=document.getElementById('c');SM.render('{fid}',c.getContext('2d'),{t},{lg},1);return c.toDataURL('image/png')}})()")
        open(f'/tmp/sm_{t}.png','wb').write(base64.b64decode(d.split(',')[1]))
      await b.close();return
    dur=await pg.evaluate(f"SM.films['{fid}'].dur");n=int(dur*12)
    cues=await pg.evaluate(f"SM.films['{fid}'].cues")
    ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','12','-i','-','-vf','fps=24,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','23','-movflags','+faststart',out],stdin=subprocess.PIPE)
    for i in range(0,n,12):
      ds=await pg.evaluate(f"(()=>{{const c=document.getElementById('c'),x=c.getContext('2d'),o=[];for(let f={i};f<Math.min({n},{i}+12);f++){{SM.render('{fid}',x,f/12,{lg},1);o.push(c.toDataURL('image/jpeg',.9))}}return o}})()")
      for d in ds:ff.stdin.write(base64.b64decode(d.split(',')[1]))
    ff.stdin.close();ff.wait()
    # субтитр файлы
    def ts(s):return '%02d:%02d:%02d,%03d'%(s//3600,s%3600//60,int(s%60),int(s*1000)%1000)
    open(out.rsplit('.',1)[0]+'.srt','w').write('\n'.join(f"{i+1}\n{ts(c[0])} --> {ts(c[1])}\n{c[2][lg]}\n" for i,c in enumerate(cues)))
    await b.close()
asyncio.run(main())

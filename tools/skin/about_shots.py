import sys,io
from PIL import Image
from playwright.sync_api import sync_playwright
U='http://localhost:8765/index.html'
og='og-8.1.3.9'
def step(k):return f"[...document.querySelectorAll('.og-steps button')].find(b=>b.dataset.st==='{k}'||b.dataset.k==='{k}'||b.dataset.s==='{k}')?.click()"
ST={'aim':0,'ks':1,'m3':2,'ta':3,'te':4,'rf':5}
J=[('p_home','home',None),('p_goals','goals',None),('p_vlabs','vlab',None),('p_videos','video',None),('p_install','install',None),('p_ksp','ksp',None),('p_tests','tests',None),('p_refl','refl',None),('p_games','quiz',None),('p_enz','vl-9-2',None),('p_micro','vl-8-9',None),('p_photo','vl-7-6',None),('p_pulse','vl-8-7',None)]
J+=[('p_'+k,og,f"document.querySelectorAll('.og-steps button')[{i}].click()") for k,i in ST.items()]
J+=[(n,'quiz',f"document.querySelectorAll('.gm-modes button')[{i}].click()") for n,i in(('p_tug',0),('p_cards',1),('p_wheel',4),('p_mill',5))]
J+=[('p_lab','lab',"window.__go('heart','mi')"),('p_circ','lab',"window.__go('circ','')")]
a,b=map(int,sys.argv[1:3])
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for n,h,js in J[a::b]:
        W,H=Image.open(f'about/{n}.webp').size;k=1280/W
        g=br.new_page(viewport={'width':1280,'height':round(H*k)});g.on('pageerror',lambda e:print('ERR',n,e))
        g.goto(f'{U}#{h}');g.wait_for_timeout(1500)
        if js:g.evaluate(js);g.wait_for_timeout(2200)
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((W,H),Image.LANCZOS).save(f'about/{n}.webp',quality=82);g.close();print(n,W,H)
    br.close()

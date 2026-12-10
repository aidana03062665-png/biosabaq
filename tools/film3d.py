# 3D бейнесабақты MP4 етіп жасау: виртуал сағат, әр кадр жеке салынады (баяу GPU-сыз ортаға арналған)
# python3 tools/film3d.py voice.onnx speaker out.mp4
import asyncio,sys,os,json,subprocess,wave,time
from playwright.async_api import async_playwright
VOICE,SPK,OUT=sys.argv[1],sys.argv[2],sys.argv[3]
FPS=15;TMP='/tmp/f3d';os.makedirs(TMP,exist_ok=True)
TITLE='Жүрек және қан айналымы'
# (модель, күй, белгі, кадр-қадам, субтитр, дауыс мәтіні)
SC=[
('heart','',None,None,'Жүрек — қанды бүкіл денеге айдайтын қуысты бұлшықетті мүше. Ол кеуде қуысында, екі өкпенің арасында орналасқан.',None),
('heart','','Оң жүрекше',None,'Адам жүрегі төрт камералы. Оң жүрекше денеден келген көктамыр қанын қабылдайды.',None),
('heart','','Сол жүрекше',None,'Сол жүрекше өкпеден келген, оттегіге бай артерия қанын қабылдайды.',None),
('heart','','Қарыншалар',None,'Қарыншалар — жүректің ең күшті бөлігі. Сол қарыншаның қабырғасы ең қалың, өйткені ол қанды бүкіл денеге айдайды.',None),
('heart','','Жүрек қақпақшалары',None,'Жүрекшелер мен қарыншалардың арасында қақпақшалар бар. Олар қанды тек бір бағытта өткізеді.',None),
('heart','','Өкпе бағанасы',None,'Кіші қан айналым шеңбері оң қарыншадан басталады. Өкпе бағанасы қанды өкпеге апарады, онда қан оттегімен қанығады.',None),
('heart','','Өкпе веналары',None,'Оттегіге бай қан өкпе веналары арқылы сол жүрекшеге оралады.',None),
('heart','','Қолқа',None,'Үлкен қан айналым шеңбері сол қарыншадан басталады. Қолқа — ағзадағы ең ірі артерия, ол қанды барлық мүшелерге таратады.',None),
('heart','','Жоғарғы қуыс вена',None,'Мүшелерден көмірқышқыл газына бай қан қуыс веналар арқылы оң жүрекшеге қайтады.',None),
('heart','','Тәж',None,'Жүрек бұлшықетінің өзі де оттегіні қажет етеді. Оны тәж артериялары қамтамасыз етеді.',None),
('blood','',None,None,'Қан плазмадан және қан жасушаларынан тұрады: эритроциттер, лейкоциттер және тромбоциттер.',None),
('blood','','Эритроцит',None,'Эритроциттегі гемоглобин оттегіні өкпеден барлық мүшелерге жеткізеді.',None),
('blood','','Лейкоцит',None,'Лейкоциттер ағзаны микробтардан қорғайды, ал тромбоциттер қанның ұюына қатысады.',None),
('heart','ath','Холестерин',None,'Атеросклероз кезінде артерия қабырғасында холестерин түймедақтары өседі, тамырдың саңылауы тарылады.',None),
('heart','mi',None,0,'Қалыпты жағдайда тәж артериясы арқылы қан жүрек бұлшықетіне оттегі жеткізеді.',None),
('heart','mi',None,1,'Түймедақ өскен сайын артерияның саңылауы тарыла береді.',None),
('heart','mi',None,2,'Түймедақ жарылып, тромб түзіледі де, артерия толық бітеледі.',None),
('heart','mi',None,3.6,'Оттегі жетпеген бұлшықет бөлігі өледі. Бұл — миокард инфарктісі. Белгілері: кеудедегі қатты ауырсыну, ентігу, суық тер. Бірден 103-ке қоңырау шалыңыз!',
 'Оттегі жетпеген бұлшықет бөлігі өледі. Бұл миокард инфарктісі. Белгілері: кеудедегі қатты ауырсыну, ентігу, суық тер. Бірден жүз үш нөміріне қоңырау шалыңыз!'),
('heart','',None,None,'Жүректі сақтау үшін: күнделікті қозғалыс, дұрыс тамақтану, темекі мен алкогольден бас тарту.',None)]
if os.environ.get('QUICK'):SC=[SC[i] for i in (0,1,11,13,17)]
D=[]
for i,s in enumerate(SC):
  w=f'{TMP}/n{i}'+('q' if os.environ.get('QUICK') else '')+'.wav'
  if not os.path.exists(w):subprocess.run(['python3','-m','piper','-m',VOICE,'-s',SPK,'--length-scale','1.05','--sentence-silence','0.3','-f',w],input=(s[5] or s[4]).encode(),check=True,capture_output=True)
  with wave.open(w) as f:D.append(f.getnframes()/f.getframerate()+1.0)
INTRO,OUTRO=4.0,4.5
print('total',round(INTRO+sum(D)+OUTRO,1),flush=True)
INIT=r"""(()=>{let vt=0;const T0=Date.now();performance.now=()=>vt;Date.now=()=>T0+vt;let q=[];window.requestAnimationFrame=cb=>{q.push(cb);return q.length};window.cancelAnimationFrame=()=>{};
window.__step=ms=>{vt+=ms;const c=q;q=[];c.forEach(f=>{try{f(vt)}catch(e){console.log('raf err',e)}})};})();"""
CSS="""#fr{position:fixed;inset:0;z-index:9000;background:linear-gradient(#3a7f9c,#0e2c3c)}#fr .stage{position:absolute!important;inset:0 0 118px 0;height:auto!important;border-radius:0!important;background:none!important}#fr .info{display:none!important}#fr .s-cap,#fr .tools,#fr .mname{display:none!important}
#fsub{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);width:1140px;background:rgba(6,20,28,.84);color:#fff;font:700 27px/1.38 Inter,Arial,sans-serif;text-align:center;padding:13px 24px;border-radius:16px;z-index:9500}
#fwm{position:fixed;left:24px;top:20px;z-index:9500;background:rgba(6,20,28,.7);color:#ffd36e;font:800 19px Inter,Arial,sans-serif;padding:8px 16px;border-radius:20px}
#fcard{position:fixed;inset:0;z-index:9600;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;background:radial-gradient(60% 80% at 85% 20%,#1fb6a3 0%,transparent 60%),radial-gradient(50% 70% at 5% 100%,#5b3fd1 0%,transparent 65%),linear-gradient(135deg,#06292e,#0c2a4a);font-family:Inter,Arial,sans-serif;text-align:center}
#fcard h1{font-size:76px;margin:0;font-weight:900}#fcard h1 span{background:linear-gradient(120deg,#5ef0d6,#ffd36e);-webkit-background-clip:text;color:transparent}#fcard p{font-size:30px;font-weight:700;margin:14px 0 0;color:#d9f7f1}
"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    ctx=await b.new_context(viewport={'width':1280,'height':720});await ctx.add_init_script(INIT);pg=await ctx.new_page()
    pg.on('pageerror',lambda e:print('ERR',e,flush=True))
    await pg.goto('http://localhost:8765/index.html#about');await pg.wait_for_timeout(1500)
    await pg.add_style_tag(content=CSS)
    await pg.evaluate(f"""(()=>{{const fr=document.createElement('div');fr.id='fr';fr.innerHTML='<div class="stage" id="fst" data-rec="1"></div>';document.body.appendChild(fr);
      const s=document.createElement('div');s.id='fsub';s.style.display='none';document.body.appendChild(s);const w=document.createElement('div');w.id='fwm';w.textContent='BioSabaq · {TITLE}';document.body.appendChild(w);
      window.__v=Viewer(document.getElementById('fst'),0);}})()""")
    ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',f'{TMP}/v.mp4'],stdin=subprocess.PIPE)
    n=0;t0=time.time()
    async def frames(sec):
      nonlocal n
      for _ in range(int(round(sec*FPS))):
        await pg.evaluate(f"__step({1000/FPS})")
        ff.stdin.write(await pg.screenshot(type='jpeg',quality=90));n+=1
        if n%200==0:print('frames',n,round(time.time()-t0),flush=True)
    async def settle(k=6):
      for _ in range(k):await pg.evaluate(f"__step({1000/FPS})");await pg.wait_for_timeout(60)
    await pg.evaluate("(()=>{const c=document.createElement('div');c.id='fcard';c.innerHTML='<h1><span>BioSabaq</span></h1><p>"+TITLE+"</p><p style=\"font-size:22px;opacity:.8\">Биология мұғалімінен мұғалімдерге</p>';document.body.appendChild(c)})()")
    await pg.evaluate("__v.set('heart','')");await pg.wait_for_timeout(2500);await settle()
    await frames(INTRO)
    await pg.evaluate("document.getElementById('fcard').remove()")
    cur=('heart','');starts=[]
    for i,(m,s,hl,sk,sub,_) in enumerate(SC):
      if (m,s)!=cur:
        await pg.evaluate(f"__v.set('{m}','{s}')");await pg.wait_for_timeout(2500);await settle();cur=(m,s)
      await pg.evaluate("(()=>{const sel=document.querySelector('#fst .lbl.on');if(sel)sel.click()})()")
      if hl:await pg.evaluate(f"(()=>{{const l=__v.list().find(l=>l.t[0].startsWith({json.dumps(hl)}));if(l&&l.el)l.el.click()}})()")
      if sk is not None:await pg.evaluate(f"__v.seek({sk}+.35)")
      await pg.evaluate(f"(()=>{{const s=document.getElementById('fsub');s.style.display='';s.textContent={json.dumps(sub)}}})()")
      await settle(2);starts.append(n/FPS)
      await frames(1.0 if os.environ.get('QUICK') else D[i])
      if os.environ.get('QUICK'):await pg.screenshot(path=f'{TMP}/q{i}.png')
    await pg.evaluate("(()=>{document.getElementById('fsub').style.display='none';const c=document.createElement('div');c.id='fcard';c.innerHTML='<h1><span>BioSabaq</span></h1><p>Биология мұғалімінен мұғалімдерге</p><p style=\"font-size:22px;opacity:.8\">Сисекенова Айдана Мырзағалиқызы · №1 Хромтау орта мектебі</p>';document.body.appendChild(c)})()")
    await frames(OUTRO)
    ff.stdin.close();ff.wait();json.dump({'starts':starts,'total':n/FPS},open(f'{TMP}/m.json','w'));await b.close()
asyncio.run(main())
M=json.load(open(f'{TMP}/m.json'))
ins=['-i',f'{TMP}/v.mp4'];flt=[]
for i,t in enumerate(M['starts']):ins+=['-i',f'{TMP}/n{i}'+('q' if os.environ.get('QUICK') else '')+'.wav'];flt.append(f'[{i+1}]adelay={int((t+0.3)*1000)}:all=1,apad[a{i}]')
k=len(M['starts'])+1
subprocess.run(['python3',os.path.join(os.path.dirname(__file__),'music.py'),str(int(M['total'])+2),f'{TMP}/mu.wav'],check=True)
ins+=['-i',f'{TMP}/mu.wav'];flt.append(f'[{k}]volume=0.2[mu]')
flt.append(''.join(f'[a{i}]' for i in range(k-1))+f'[mu]amix=inputs={k}:normalize=0:duration=longest[ao]')
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(flt),'-map','0:v','-map','[ao]','-t',str(M['total']),'-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',OUT],check=True)
print('done',OUT,M['total'],flush=True)

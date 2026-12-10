# Платформа туралы бейнеролик: дауыс (Piper, қазақша) + экраннан жазу + субтитр + әуен
# python3 tools/tour.py /path/voice.onnx speaker out.mp4
import asyncio,sys,os,subprocess,json,time,wave
from playwright.async_api import async_playwright
VOICE,SPK,OUT=sys.argv[1],sys.argv[2],sys.argv[3]
TMP='/tmp/tour';os.makedirs(TMP,exist_ok=True)
# (id, субтитр, дауысқа арналған мәтін, түрі)
S=[
('t0','Сәлеметсіздер ме! Мен — Сисекенова Айдана Мырзағалиқызы, №1 Хромтау орта мектебінің биология пәні мұғалімімін. Сіздерге өзім әзірлеген BioSabaq цифрлық платформасын таныстырамын.',
 'Сәлеметсіздер ме! Мен Сисекенова Айдана Мырзағалиқызы, Хромтау қаласындағы бірінші орта мектептің биология пәні мұғалімімін. Сіздерге өзім әзірлеген БиоСабақ цифрлық платформасын таныстырамын.'),
('aim','Мақсаты — биология мұғаліміне қажетті барлық материалды бір платформаға жинау. Платформа қазақ және орыс тілдерінде, интернетсіз жұмыс істейді және тегін.',
 'Платформаның мақсаты, биология мұғаліміне қажетті барлық материалды бір платформаға жинау. Платформа қазақ және орыс тілдерінде, интернетсіз жұмыс істейді, және тегін.'),
('task','Міндеттері: көзге көрінбейтін үдерістерді көрнекі көрсету, мұғалімнің уақытын үнемдеу, оқушыны зерттеушіге айналдыру, ауыл мен қала мектебіне бірдей мүмкіндік беру.',
 'Міндеттері: көзге көрінбейтін биологиялық үдерістерді көрнекі көрсету, мұғалімнің уақытын үнемдеу, оқушыны зерттеушіге айналдыру, және ауыл мен қала мектебіне бірдей мүмкіндік беру.'),
('home','Басты бетте үш-ақ қадам: сыныпты, тоқсанды таңдаймыз да, оқу мақсатын ашамыз.',
 'Басты бетте үш-ақ қадам бар. Сыныпты, тоқсанды таңдаймыз да, оқу мақсатын ашамыз.'),
('goals','Мұнда КТЖ-дағы барлық оқу мақсаттары сабақ күндерімен берілген: 7, 8, 9 сыныптарда барлығы 211 мақсат.',
 'Мұнда күнтізбелік тақырыптық жоспардағы барлық оқу мақсаттары сабақ күндерімен берілген. Жетінші, сегізінші және тоғызыншы сыныптарда барлығы екі жүз он бір оқу мақсаты бар.'),
('goal','Әр оқу мақсатында дайын сабақ бар: мақсат пен бағалау критерийлері, конспект, 3D модель, деңгейлік тапсырмалар, тест, рефлексия және үй жұмысы.',
 'Әр оқу мақсатында дайын сабақ бар: мақсат пен бағалау критерийлері, конспект, үш өлшемді модель, деңгейлік тапсырмалар, тест, рефлексия және үй жұмысы.'),
('lab','3D зертханада мүшені айналдырып, үлкейтіп, әр бөлігін жеке қараймыз. Басты ерекшелігі — патология: сау жүректі миокард инфарктісімен салыстырамыз.',
 'Үш өлшемді зертханада мүшені айналдырып, үлкейтіп, әр бөлігін жеке қараймыз. Платформаның басты ерекшелігі — патология. Мысалы, сау жүректі миокард инфарктісімен салыстыра аламыз.'),
('series','Күрделі жүйелер кезең-кезеңімен көрсетіледі: бөліп шығару жүйесі алты көріністен тұрады — мүшелердің орнынан нефронға дейін.',
 'Күрделі жүйелер кезең-кезеңімен көрсетіледі. Мысалы, бөліп шығару жүйесі алты көріністен тұрады: мүшелердің денедегі орнынан бастап, нефрон мен зәрдің түзілуіне дейін.'),
('vlab','Виртуалды зертханада оқушы тәжірибені өзі жүргізеді: болжам жасайды, бақылайды, қорытынды шығарады. КТЖ бойынша 49 жұмыс бар.',
 'Виртуалды зертханада оқушы тәжірибені өзі жүргізеді: болжам жасайды, бақылайды, нәтижені кестеге жазып, қорытынды шығарады. Күнтізбелік жоспар бойынша қырық тоғыз жұмыс бар.'),
('games','Бекіту үшін 8 түрлі ойын бар. «Екі топ жарысында» кім бірінші дұрыс жауап берсе, арқан сол топқа тартылады. Оқушыларға телефон керек емес.',
 'Бекіту үшін сегіз түрлі ойын бар. Мысалы, екі топ жарысы: кім бірінші дұрыс жауап берсе, арқан сол топқа тартылады. Оқушыларға телефон керек емес.'),
('video','Күрделі тақырыптар бейнесабақ түрінде берілген, соның ішінде стоп-моушн стиліндегі қағаз фильмдер.',
 'Күрделі тақырыптар бейнесабақ түрінде берілген, соның ішінде қағаздан қиылған фигуралармен жасалған стоп моушн фильмдер.'),
('refl','Сабақ соңында 16 түрлі рефлексияның бірін таңдаймыз. ҚМЖ №130 бұйрық бойынша құрылып, Word файлына сақталады.',
 'Сабақ соңында он алты түрлі рефлексияның бірін таңдаймыз. Ал қысқа мерзімді жоспар жүз отызыншы бұйрық бойынша құрылып, Ворд файлына сақталады.'),
('board','Интерактивті тақта режимінде бәрі ірі әрі анық көрінеді.',
 'Интерактивті тақта режимінде бәрі ірі әрі анық көрінеді.'),
('acc','Платформа ноутбукке, интерактивті тақтаға және Android планшетке орнатылады, интернетсіз жұмыс істейді. Құны — 0 теңге.',
 'Платформа ноутбукке, интерактивті тақтаға және Андроид планшетке орнатылады, интернетсіз жұмыс істейді. Құны — нөл теңге.'),
('end','BioSabaq — биология мұғалімінен мұғалімдерге! Назарларыңызға рақмет!',
 'БиоСабақ — биология мұғалімінен мұғалімдерге! Назарларыңызға рақмет!')]
# 1. Дауыс
D={}
for sid,sub,tts in S:
  w=f'{TMP}/{sid}.wav'
  if not os.path.exists(w):
    subprocess.run(['python3','-m','piper','-m',VOICE,'-s',SPK,'--length-scale','1.05','--sentence-silence','0.35','-f',w],input=tts.encode(),check=True,capture_output=True)
  with wave.open(w) as f:D[sid]=f.getnframes()/f.getframerate()
print('voice total',round(sum(D.values()),1))
CARD=lambda t,items,sub=None:f"window.TOUR.card({json.dumps(t)},{json.dumps(items)})"
INIT=r"""
window.TOUR=(()=>{const st=document.createElement('style');st.textContent=`
#tr-sub{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);width:min(92vw,1150px);background:rgba(6,20,28,.86);color:#fff;font:700 24px/1.35 Inter,Arial,sans-serif;text-align:center;padding:12px 22px;border-radius:16px;z-index:99999;transition:opacity .3s}
#tr-card{position:fixed;inset:0;z-index:99998;display:flex;flex-direction:column;justify-content:center;padding:0 110px;color:#fff;background:radial-gradient(60% 80% at 85% 20%,#1fb6a3 0%,transparent 60%),radial-gradient(50% 70% at 5% 100%,#5b3fd1 0%,transparent 65%),linear-gradient(135deg,#06292e,#0c2a4a);font-family:Inter,Arial,sans-serif;transition:opacity .5s}
#tr-card h1{font-size:64px;margin:0 0 18px;font-weight:900;letter-spacing:-.02em}#tr-card h1 span{background:linear-gradient(120deg,#5ef0d6,#ffd36e);-webkit-background-clip:text;color:transparent}
#tr-card ul{list-style:none;padding:0;margin:0;display:grid;gap:14px}#tr-card li{font-size:28px;font-weight:700;opacity:0;transform:translateX(-30px);animation:trIn .6s forwards}#tr-card li b{color:#ffd36e;margin-right:12px}
@keyframes trIn{to{opacity:1;transform:none}}
#tr-cur{position:fixed;z-index:99997;width:28px;height:28px;left:640px;top:400px;transition:left .7s ease,top .7s ease;pointer-events:none;filter:drop-shadow(0 3px 4px #0006)}
#tr-cur.clk::after{content:"";position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;border:4px solid #ffd36e;animation:trC .5s}
@keyframes trC{from{transform:scale(.3);opacity:1}to{transform:scale(1.6);opacity:0}}`;
const add=()=>{if(document.getElementById('tr-sub'))return;document.head.appendChild(st);
 const s=document.createElement('div');s.id='tr-sub';s.style.opacity=0;document.body.appendChild(s);
 const c=document.createElement('div');c.id='tr-cur';c.innerHTML='<svg viewBox="0 0 24 24" width="28" height="28"><path d="M3 2l7 19 2.5-7.5L20 11z" fill="#fff" stroke="#000" stroke-width="1.5"/></svg>';document.body.appendChild(c)};
if(document.readyState!=='loading')add();else document.addEventListener('DOMContentLoaded',add);
return{sub(t){add();const s=document.getElementById('tr-sub');s.textContent=t;s.style.opacity=t?1:0},
 card(h,items){add();let c=document.getElementById('tr-card');if(!c){c=document.createElement('div');c.id='tr-card';document.body.appendChild(c)}c.style.opacity=1;c.innerHTML='<h1>'+h+'</h1><ul>'+items.map((x,i)=>'<li style="animation-delay:'+(0.5+i*1.1)+'s">'+x+'</li>').join('')+'</ul>'},
 nocard(){const c=document.getElementById('tr-card');if(c){c.style.opacity=0;setTimeout(()=>c.remove(),500)}},
 move(x,y,clk){add();const c=document.getElementById('tr-cur');c.style.left=x+'px';c.style.top=y+'px';if(clk){c.classList.remove('clk');void c.offsetWidth;c.classList.add('clk')}}}})();"""
U='http://localhost:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    ctx=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=TMP,record_video_size={'width':1280,'height':720})
    await ctx.add_init_script(INIT)
    pg=await ctx.new_page();t0=time.monotonic();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U+'#home');await pg.wait_for_timeout(1500)
    marks=[]
    async def click(sel,wait=600):
      el=pg.locator(sel).first
      try:
        await el.scroll_into_view_if_needed(timeout=3000);bb=await el.bounding_box()
        if bb:await pg.evaluate(f"TOUR.move({bb['x']+bb['width']/2},{bb['y']+bb['height']/2})");await pg.wait_for_timeout(650);await pg.evaluate(f"TOUR.move({bb['x']+bb['width']/2},{bb['y']+bb['height']/2},1)")
        await el.click(timeout=3000)
      except Exception as e:print('click fail',sel,str(e)[:80])
      await pg.wait_for_timeout(wait)
    async def seg(sid,acts):
      sub=[x for x in S if x[0]==sid][0][1];d=D[sid]+1.2
      try:await pg.evaluate("document.fullscreenElement&&document.exitFullscreen()");await pg.set_viewport_size({'width':1280,'height':720})
      except Exception:pass
      st=time.monotonic();marks.append((sid,st-t0))
      await pg.evaluate(f"TOUR.sub({json.dumps(sub)})")
      await acts()
      rem=d-(time.monotonic()-st)
      if rem>0:await pg.wait_for_timeout(int(rem*1000))
    async def nothing():pass
    await pg.evaluate("TOUR.card('<span>BioSabaq</span>',['🧬 Биология мұғалімінен мұғалімдерге','👩‍🏫 Сисекенова Айдана Мырзағалиқызы','🏫 №1 Хромтау орта мектебі, биология пәні мұғалімі'])")
    await seg('t0',nothing)
    await pg.evaluate("TOUR.card('🎯 Мақсаты',['Биология мұғаліміне қажеттің бәрі — бір платформада','Оқу мақсаттары · 3D модельдер · зертханалар · ойындар · тесттер','Қазақ / орыс тілі · интернетсіз · тегін'])")
    await seg('aim',nothing)
    await pg.evaluate("TOUR.card('📌 Міндеттері',['<b>1</b>Көзге көрінбейтін үдерістерді көрнекі көрсету','<b>2</b>Мұғалімнің сабаққа дайындалу уақытын үнемдеу','<b>3</b>Оқушыны тыңдаушыдан зерттеушіге айналдыру','<b>4</b>Ауыл мен қала мектебіне бірдей мүмкіндік'])")
    await seg('task',nothing)
    await pg.evaluate("TOUR.nocard()")
    async def a_home():
      await pg.wait_for_timeout(1200);await pg.evaluate("TOUR.move(160,560)");await pg.wait_for_timeout(1200)
      await click('[data-og="8"][data-oq="0"]',1200)
    await seg('home',a_home)
    async def a_goals():
      await pg.wait_for_timeout(1500)
      for i in range(3):await pg.mouse.wheel(0,260);await pg.wait_for_timeout(900)
      await pg.goto(U+'#og-8.1.3.9');await pg.wait_for_timeout(500)
    await seg('goals',a_goals)
    async def a_goal():
      await pg.wait_for_timeout(1500)
      for st in ['m3','ta','te']:await click(f'[data-st="{st}"]',1300)
    await seg('goal',a_goal)
    async def a_lab():
      await pg.goto(U+'#home');await pg.wait_for_timeout(800)
      await click('button[data-sk="heart"][data-ss="mi"]',300);await pg.evaluate("scrollTo(0,0)");await pg.wait_for_timeout(2500)
      await click('.chip[data-s=""]',3000);await click('.chip[data-s="mi"]',3500)
    await seg('lab',a_lab)
    async def a_series():
      await pg.goto(U+'#home');await pg.wait_for_timeout(600)
      await click('button[data-sk="kidney"][data-ss="stone"]',300);await pg.evaluate("scrollTo(0,0)");await pg.wait_for_timeout(1200)
      for k in ['exloc','kcut','nephron']:await click(f'.sst[data-sk2="{k}"]',2200)
    await seg('series',a_series)
    async def a_vlab():
      await pg.goto(U+'#vl-8-9');await pg.wait_for_timeout(1500)
      await click('.chip[data-t="1"]',2000);await click('.chip[data-t="2"]',2000)
    await seg('vlab',a_vlab)
    async def a_games():
      await pg.goto(U+'#quiz');await pg.wait_for_timeout(1500);await click('[data-g="8"]',500);await click('[data-m="tug"]',2500)
      await click('.tg-side.s1 button:nth-child(2)',1500);await click('.tg-side.s0 button:nth-child(1)',2000)
    await seg('games',a_games)
    async def a_video():
      await pg.goto(U+'#video');await pg.wait_for_timeout(1800);await click('a[href="#fv-sm-heart"]',1200);await click('#vbig',100)
    await seg('video',a_video)
    async def a_refl():
      await pg.goto(U+'#refl');await pg.wait_for_timeout(1200);await click('.rf-card[data-rk="tree"]',1500);await click('[data-rf="g"]',400);await click('[data-rf="g"]',1200)
      await pg.goto(U+'#ksp');await pg.wait_for_timeout(1500)
    await seg('refl',a_refl)
    async def a_board():
      await pg.goto(U+'#og-8.1.3.9');await pg.wait_for_timeout(1200);await pg.evaluate("document.getElementById('bbtn')&&document.getElementById('bbtn').click()");await pg.wait_for_timeout(1500);await click('[data-st="m3"]',1500)
    await seg('board',a_board)
    await pg.evaluate("TOUR.card('📴 Қолжетімділік',['💻 Ноутбук · 🖥 интерактивті тақта · 📱 Android планшет','📴 Интернетсіз жұмыс істейді','🇰🇿 Қазақ / орыс тілі','💰 Құны — 0 теңге'])")
    await seg('acc',nothing)
    await pg.evaluate("TOUR.card('<span>BioSabaq</span>',['Биология мұғалімінен мұғалімдерге!','Назарларыңызға рақмет!'])")
    await seg('end',nothing)
    await pg.evaluate("TOUR.sub('')");await pg.wait_for_timeout(1500)
    total=time.monotonic()-t0;vp=await pg.video.path();await ctx.close();await b.close()
    print('errs',errs);json.dump({'marks':marks,'total':total,'video':vp},open(f'{TMP}/marks.json','w'))
import sys as _s
if '--post' not in _s.argv: asyncio.run(main())
M=json.load(open(f'{TMP}/marks.json'))
# 2. Ұзақ сегменттерді жылдамдату: әр сегмент ≈ дауыс ұзақтығы + 1.5 с
mk=M['marks'];ends=[m[1] for m in mk[1:]]+[M['total']]
parts=[];newstart=[];cur=0.0
pre=mk[0][1]
subprocess.run(['ffmpeg','-v','error','-y','-ss','0','-t',str(pre),'-i',M['video'],'-r','25','-c:v','libx264','-preset','veryfast','-crf','20','-an',f'{TMP}/p0.mp4'],check=True);parts.append(f'{TMP}/p0.mp4');cur=pre
for k,(sid,st) in enumerate(mk):
  L=ends[k]-st;tgt=D[sid]+1.5;f=min(3.0,L/tgt) if L>tgt else 1.0
  out=f'{TMP}/p{k+1}.mp4'
  subprocess.run(['ffmpeg','-v','error','-y','-ss',str(st),'-t',str(L),'-i',M['video'],'-vf',f'setpts=PTS/{f}','-r','25','-c:v','libx264','-preset','veryfast','-crf','20','-an',out],check=True)
  parts.append(out);newstart.append((sid,cur));cur+=L/f
open(f'{TMP}/list.txt','w').write(''.join(f"file '{x}'\n" for x in parts))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{TMP}/list.txt','-c','copy',f'{TMP}/v.mp4'],check=True)
total=cur
ins=['-i',f'{TMP}/v.mp4'];flt=[];n=1
for sid,t in newstart:
  ins+=['-i',f'{TMP}/{sid}.wav'];flt.append(f'[{n}]adelay={int((t+0.4)*1000)}:all=1,apad[a{n}]');n+=1
subprocess.run(['python3',os.path.join(os.path.dirname(__file__),'music.py'),str(int(total)+2),f'{TMP}/music.wav'],check=True)
ins+=['-i',f'{TMP}/music.wav'];flt.append(f'[{n}]volume=0.2[mu]')
mix=''.join(f'[a{i}]' for i in range(1,n))+'[mu]'
flt.append(f'{mix}amix=inputs={n}:normalize=0:duration=longest[aout]')
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(flt),'-map','0:v','-map','[aout]','-t',str(total),'-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',OUT],check=True)
print('done',OUT,round(total,1))

/* БиоСабақ көрінісі: басты бет және қозғалыс. Стильдер – look.css, суреттер – look/ */
(function(){
'use strict';
const root=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const lite=()=>{if(window.__LITE)return true;try{return localStorage.getItem('bs_lite')==='1'}catch(e){return false}};
const LAST='bios_last';
const PIC={lab:'look/tl.webp',vlab:'look/tv.webp'};
const STEP=['thumbs/rheart.webp','thumbs/circ.webp','thumbs/heart_mi.webp','thumbs/microscope.webp','look/g6.webp'];
/* Үш деңгей: атауы, өлшемі, түсіндірме, модель */
const DEEP=[
 {img:'look/g11.webp',m:'neuron',n:['Нейрон','Нейрон'],s:['≈ 100 мкм','≈ 100 мкм'],d:['Ми мен жұлын осындай жасушалардан тұрады. Денесінен дендриттер мен аксон тарайды.','Из таких клеток состоят головной и спинной мозг. От тела отходят дендриты и аксон.']},
 {img:'look/g10.webp',m:'journey',n:['Жасуша','Клетка'],s:['≈ 10–30 мкм','≈ 10–30 мкм'],d:['Мембрананың ішінде ядро, митохондриялар және басқа органоидтар бар.','Внутри мембраны находятся ядро, митохондрии и другие органоиды.']},
 {img:'look/g9.webp',m:'dna',n:['ДНҚ','ДНК'],s:['ені 2 нм','ширина 2 нм'],d:['Ядродағы қос шиыршық. Тұқым қуалайтын ақпарат осында жазылған.','Двойная спираль в ядре. Здесь записана наследственная информация.']}];

/* «Мир жизни» көрінісі: аспан, жаға, көл. Әр сурет – нақты 3D модель, басса сол модель ашылады.
   [сурет, модель, күй, атауы kz, ru, компьютерде [x, y, ені, қозғалыс], телефонда [x, y, ені] не 0]
   компьютер өлшемі 1440×800, телефон 390×470 (y=0 – сахнаның басы). Қозғалыс: f ұшу, s жүзу, b көпіршік, w қалқу, '' тұру */
const WORLD=[
 ['p_earth','globe','','Жер','Земля',[1082,128,196,'w'],[318,58,104]],
 ['p_moon','solar','moon','Ай','Луна',[846,66,54,''],[222,26,24]],
 ['p_jup','solar','','Юпитер','Юпитер',[928,146,46,''],0],
 ['p_mars','solar','','Марс','Марс',[938,42,26,''],0],
 ['ant_but','ant','but','Көбелек','Бабочка',[966,262,84,'f'],[186,84,46]],
 ['dragf','animals','arth','Инелік','Стрекоза',[800,318,74,'f'],[132,40,40]],
 ['eagle','kaz','','Бүркіт','Беркут',[1350,224,168,''],[348,142,76]],
 ['fox','animals','vert','Түлкі','Лисица',[1116,344,194,''],[262,190,106]],
 ['tulip','flower','','Гүл','Цветок',[1246,366,44,''],[312,214,22]],
 ['frog','metamorph','frog','Бақа','Лягушка',[990,442,70,''],0],
 ['swan','kaz','','Аққу','Лебедь',[716,404,168,'w'],[84,220,98]],
 ['shark','animals','vert','Акула','Акула',[310,548,290,'s'],[98,306,158]],
 ['koi','fish','','Балық','Рыба',[742,536,148,'s'],[308,306,92]],
 ['sturg','kaz','','Бекіре','Осётр',[1046,540,170,'s'],0],
 ['clown','relat','mut','Сайқымазақ балық','Рыба-клоун',[560,668,108,'s'],[206,376,66]],
 ['octo','animals','moll','Сегізаяқ','Осьминог',[1010,722,214,'w'],[270,436,122]],
 ['crab','animals','arth','Теңіз шаяны','Краб',[262,768,104,''],0],
 ['star','animals','','Теңіз жұлдызы','Морская звезда',[508,774,72,''],[156,452,40]],
 ['rcell','rcell','','Жасуша','Клетка',[120,690,112,'b',152],[72,392,76,100]],
 ['virus','virus','','Вирус','Вирус',[690,696,82,'b',128],[160,412,38,58]],
 ['dna2','dna','','ДНҚ','ДНК',[862,622,26,'b',124],0],
 ['rbrain','rbrain','','Ми','Мозг',[1178,612,68,'b',106],0],
 ['rheart','rheart','','Жүрек','Сердце',[1290,684,92,'b',150],[334,390,58,94]]];
const BUB=[[62,560,64],[470,612,20],[640,594,28],[906,528,34],[1384,596,24],[402,700,16]];
function world(LG){const p=(v,b)=>(v/b*100).toFixed(2)+'%',A=window.LOOKW;
 const wave=(y,a,ph)=>{let d='M0 800V'+y;for(let x=0;x<=2880;x+=20)d+=`L${x} ${(y+Math.sin(x/1440*Math.PI*10+ph)*a+Math.sin(x/1440*Math.PI*26+ph*2)*a*.35).toFixed(1)}`;return d+'V800Z'};
 const ridge=(y,a,s,f)=>{let d='M0 800V'+y;for(let x=0;x<=1440;x+=16){let h=0;for(let j=1;j<7;j++)h+=(Math.sin(x/1440*6.28*f*j*.53+s*j*1.7)*.5+.5)/j;d+=`L${x} ${(y-a*(h-1)).toFixed(1)}`}return d+'V800Z'};
 const one=(x,q,H,B,c)=>{const o=x[c];if(!o)return '';const d=c===5?o[4]:o[3],w=o[2],box=d||w,k=c===5?B:390,h=c===5?800:470;
  return `<button class="wi ${q} ${d?'wb':''} m-${x[5][3]||'n'}" data-sk="${x[1]}" data-ss="${x[2]}" aria-label="${x[3+LG]}" style="left:${p(o[0]-box/2,k)};top:${p(o[1]-(d?d/2:w/A[x[0]]/2),h)};width:${p(box,k)}"><span class="wm"><img src="look/w/${x[0]}.webp" alt="" draggable="false" style="aspect-ratio:${A[x[0]]}${d?`;width:${Math.round(w/d*100)}%`:''}"></span><b>${x[3+LG]}</b></button>`};
 return `<div class="wl-s"><svg class="wl-svg" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden="true"><defs>
 <linearGradient id="wlw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5d2ec"/><stop offset=".45" stop-color="#76b3da"/><stop offset="1" stop-color="#4d8fc1"/></linearGradient><linearGradient id="wlb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f9fae" stop-opacity=".95"/><stop offset="1" stop-color="#5d9cc8" stop-opacity="0"/></linearGradient></defs>
 <path d="${ridge(324,95,1.3,1.1)}" fill="#cfe3f3"/><path d="${ridge(378,64,2.9,1.5)}" fill="#b4d2e9"/><path d="${ridge(430,34,4.4,2.1)}" fill="#97bfdd"/>
 <g class="wv v2"><path d="${wave(442,4,0)}" fill="#8fc4e4"/></g><g class="wv"><path d="${wave(451,5,2)}" fill="url(#wlw)"/></g>
 <g opacity=".15" fill="#fff"><path d="M144 458h72l144 342h-201zM432 458h72l144 342h-201zM750 458h72l144 342h-201zM1037 458h72l144 342h-201z"/></g>
 <path d="M0 800V754C288 716 518 778 792 760S1224 710 1440 750V800Z" fill="#d9cfb4"/>
 <g transform="translate(820 254)"><path d="M10 214C150 232 260 262 350 320 440 380 520 420 620 470V212H10Z" fill="url(#wlb)"/><path d="M620 20C560 40 530 92 460 104 390 116 350 158 250 176 160 190 80 202 10 216 200 222 420 218 620 220Z" fill="#8fae86"/><path d="M620 84C560 96 530 134 452 148 380 162 330 192 230 204 180 210 150 212 120 217 300 222 460 218 620 220Z" fill="#7b9c80"/></g></svg>
 ${BUB.map((b,i)=>`<i class="wo" style="left:${p(b[0]-b[2]/2,1440)};top:${p(b[1]-b[2]/2,800)};width:${p(b[2],1440)};--i:${i}"></i>`).join('')}
 ${WORLD.map(x=>one(x,'wd',0,1440,5)+one(x,'wp',0,390,6)).join('')}</div>`}
window.LOOKW={p_earth:0.995,p_moon:1.0,p_jup:1.0,p_mars:1.0,fox:1.293,eagle:0.774,tulip:0.474,ant_but:1.717,dragf:1.271,swan:1.473,frog:1.923,shark:2.947,clown:1.833,koi:2.101,octo:1.654,star:0.993,crab:1.438,sturg:2.778,rcell:1.369,virus:0.994,dna2:0.251,rbrain:0.926,rheart:0.806,hib:0.574,rlungs:0.878,trex:1.07,mamm:0.939,microscope:0.487,owl:0.445,bee:1.881,strawb:0.568};

let sel=null,off=[];
const clean=()=>{off.forEach(f=>f());off=[]};
const last=()=>{try{return JSON.parse(localStorage.getItem(LAST))}catch(e){return null}};

/* c – app.js береді: {LG,Q,STEPS,TOOLS,S,FEAT,sceneCard,svg,esc,QN,t,grade,pick} */
function quarters(c){const T=(a,b)=>c.LG?b:a,q=c.Q.find(x=>x.g===sel)||c.Q[0];
 return `<a class="all" href="#goals" data-og="${q.g}" data-oq="0" style="--i:0">${T('Барлық сабақ','Все уроки')} <small>${q.n}</small></a>`+
  q.q.map((n,i)=>n?`<a href="#goals" data-og="${q.g}" data-oq="${i+1}" style="--i:${i+1}">${c.QN[i]} ${T('тоқсан','четверть')} <small>${n}</small></a>`:`<span class="off" style="--i:${i+1}">${c.QN[i]} ${T('тоқсан','четверть')}</span>`).join('')}
function home(app,c){const {LG,esc,svg}=c,T=(a,b)=>LG?b:a;clean();
 if(!c.Q.some(x=>x.g===sel))sel=(c.Q.find(x=>x.g===c.grade)||c.Q[0]).g;
 const [,T1]=c.TOOLS[0],[H2,T2]=c.TOOLS[1],S=c.S,still=calm()||lite(),L=last();
 const tile=([i,h,tt,d],k)=>`<a class="${PIC[i]?'im':''} rv" style="--i:${k%4}" href="${h}">${PIC[i]?`<img src="${PIC[i]}" alt="" loading="lazy">`:''}${svg(i)}<b>${esc(tt)}</b><small>${esc(d)}</small></a>`;
 const big=T1.filter(x=>PIC[x[0]]),rest=T1.filter(x=>!PIC[x[0]]);
 app.innerHTML=`<div class="hm">
 <section class="hm-hero wl${still?' still':''}">${world(LG)}
  <div class="hm-t"><h1>${T('Бүкіл тірі әлем бір сабақта','Вся живая природа на одном уроке')}</h1>
   <div class="hm-act"><button class="hm-find" id="hs">${svg('srch')}${T('Тақырып не мүше іздеу','Найти тему или орган')}</button>${L&&L.c?`<a class="hm-last" href="#og-${esc(L.c)}">${svg('lessons')}<span><b>${T('Жалғастыру','Продолжить')}:</b> ${esc(L.c)} ${esc((L.t||[])[LG]||'')}</span></a>`:''}</div>
   <div class="gr" role="group" aria-label="${T('Сыныпты таңдаңыз','Выберите класс')}"><span>${T('Сынып','Класс')}</span>${c.Q.map(x=>`<button data-lens="${x.g}" aria-pressed="${x.g===sel}">${x.g}</button>`).join('')}</div>
   <div class="quart">${quarters(c)}</div></div></section>
 <section class="hm-sec"><div class="hm-w"><h2>${T('Не керек?','Что вам нужно?')}</h2>
  <div class="hm-b">${big.map(tile).join('')}</div><div class="hm-b ${rest.length%4?'five':''}" style="margin-top:14px">${rest.map(tile).join('')}</div>
  <h3 class="hm-h3">${esc(H2)}</h3><div class="hm-b ${T2.length%4?'five':''}">${T2.concat([['about','#about',T('Жоба туралы','О проекте'),T('Таныстырылым','Презентация')]]).map(tile).join('')}</div></div></section>
 <section class="hm-sec" style="background:#d9e9f6"><div class="hm-w dp"><div class="dp-l">${DEEP.map((z,i)=>`<img src="${z.img}" alt="" loading="lazy" class="${i?'':'on'}">`).join('')}</div>
  <div><h2>${T('Тереңірек қараңыз','Загляните глубже')}</h2><div class="dp-s">${DEEP.map((z,i)=>`<button data-dp="${i}" aria-pressed="${!i}"><b>${z.n[LG]}</b><em>${z.s[LG]}</em><small>${z.d[LG]}</small></button>`).join('')}</div>
  <button class="btn" data-sk="${DEEP[0].m}" data-ss="" id="dpgo">${T('3D модельді ашу','Открыть 3D-модель')}</button></div></div></section>
 <section class="hm-sec"><div class="hm-w"><h2>${T('Биология сабағының 5 кезеңі','Урок биологии в 5 этапов')}</h2>
  <div class="path"><svg viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M100 70H900"/></svg>
  ${c.STEPS.map((s,i)=>`<a class="rv" style="--i:${i}" href="${s[3]}"><span class="pic"><img src="${STEP[i]||STEP[0]}" alt="" loading="lazy"></span><b>${i+1}. ${esc(s[1])}</b><small>${esc(s[2])}</small></a>`).join('')}</div></div></section>
 <section class="hm-sec" style="padding-top:0"><div class="hm-w"><h2>${T('Қалыпты және ауру мүше','Норма и патология')}</h2><div class="scenes">${c.FEAT.map(f=>c.sceneCard(f[0],f[1],f[2][LG],f[3][LG])).join('')}</div></div></section>
 <footer class="hm-f"><div class="hm-w"><div class="hm-n">${[[S.goals,T('оқу мақсаты','целей обучения')],[S.m3,T('3D модель','3D-моделей')],[S.labs,T('виртуалды жұмыс','виртуальных работ')],[S.tb,T('тест сұрағы','тестовых вопросов')]].map(n=>`<span><b>${n[0]}</b> ${n[1]}</span>`).join('')}</div>
  <span>© ${T('Сисекенова Айдана Мырзағалиқызы, биология пәні мұғалімі, №1 Хромтау орта мектебі','Сисекенова Айдана Мырзагалиевна, учитель биологии, СШ №1 г. Хромтау')}</span><span>${T('Тегін, интернетсіз де жұмыс істейді','Бесплатно, работает и без интернета')}. <a href="#install">${T('Орнату','Установить')}</a></span></div></footer></div>`;
 bind(app,c,still);if(pend){const q=pend;pend='';setTimeout(()=>{const e=$(q,app);if(e)e.click()},0)}}
/* Бірінші ашылу: қалған файлдар жүктеліп жатқанда басты беттің суреті бірден көрінеді (index.html шақырады).
   Осы кезде басылған түйме есте сақталып, бәрі дайын болғанда өзі орындалады */
let pend='';
function pre(app){let l=0;try{l=localStorage.getItem('bios_lang')==='1'?1:0}catch(e){}
 const T=(a,b)=>l?b:a,wait=T('Ашылып жатыр…','Открывается…');
 if((location.hash||'#home')!=='#home'){app.innerHTML=`<p class="hm-wait">${wait}</p>`;return}
 const w=window.innerWidth;if(w>=1600)root.style.zoom=Math.min(2.4,w/1440);
 app.innerHTML=`<div class="hm"><section class="hm-hero wl still">${world(l).replace(/<img /g,"<img fetchpriority=high ")}<div class="hm-t"><h1>${T('Бүкіл тірі әлем бір сабақта','Вся живая природа на одном уроке')}</h1>
  <div class="hm-act"><button class="hm-find" id="hs">${T('Тақырып не мүше іздеу','Найти тему или орган')}</button></div>
  <div class="gr"><span>${T('Сынып','Класс')}</span>${[5,6,7,8,9,10,11].map(x=>`<button data-lens="${x}" aria-pressed="${x===8}">${x}</button>`).join('')}</div>
  <div class="quart"><a class="all" href="#goals" data-oq="0">${T('Барлық сабақ','Все уроки')}</a>${['I','II','III','IV'].map((n,i)=>`<a href="#goals" data-oq="${i+1}">${n} ${T('тоқсан','четверть')}</a>`).join('')}</div></div></section></div>`;
 app.firstChild.onclick=e=>{const b=e.target.closest('button,a');if(!b)return;e.preventDefault();e.stopPropagation();const d=b.dataset;
  if(d.lens){sel=+d.lens;$$('.gr button',app).forEach(x=>x.setAttribute('aria-pressed',x===b));return}
  pend=b.id?'#'+b.id:d.oq?`.quart [data-oq="${d.oq}"]`:`[data-sk="${d.sk}"][data-ss="${d.ss}"]`;$('.hm-find',app).textContent=wait}}
function bind(app,c,still){
 const qb=$('.quart',app),hero=$('.hm-hero',app);
 qb.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();c.pick(+a.dataset.og,+a.dataset.oq);location.hash='goals'});
 $$('.gr button',app).forEach(b=>b.onclick=()=>{sel=+b.dataset.lens;$$('.gr button',app).forEach(x=>x.setAttribute('aria-pressed',x===b));qb.innerHTML=quarters(c)});
 /* Қозғалыс көрініс экранда тұрғанда ғана жүреді */
 if(!still){const io=new IntersectionObserver(e=>hero.classList.toggle('still',!e[0].isIntersecting));io.observe(hero);off.push(()=>io.disconnect())}
 const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}));
 $$('.rv',app).forEach(x=>still?x.classList.add('in'):ro.observe(x));off.push(()=>ro.disconnect());
 /* нейрон → жасуша → ДНҚ */
 const im=$$('.dp-l img',app),bt=$$('[data-dp]',app),go=$('#dpgo',app);let k=0,tm=0,seen=false;
 const show=i=>{k=i;im.forEach((x,j)=>{x.classList.toggle('on',j===i);x.classList.toggle('was',j<i)});bt.forEach((x,j)=>x.setAttribute('aria-pressed',j===i));go.dataset.sk=DEEP[i].m};
 const stop=()=>{clearInterval(tm);tm=0};bt.forEach((b,i)=>b.onclick=()=>{stop();seen=true;show(i)});
 if(!still){const po=new IntersectionObserver(e=>{if(e[0].isIntersecting){if(!tm&&!seen)tm=setInterval(()=>show((k+1)%3),5000)}else stop()},{threshold:.4});po.observe($('.dp-l',app));off.push(()=>{po.disconnect();stop()})}}
/* Барлық бет: app.js route() соңында шақырады */
let was=null;
function page(a){if(a!=='home')clean();root.classList.toggle('lite',lite());
 const key=location.hash,m=/^#og-(.+)/.exec(key);
 if(m){const h=$('.og-h'),o=last()||{};if(h)try{const t=o.c===m[1]&&o.t||['',''];t[root.lang==='ru'?1:0]=h.textContent.slice(0,90);localStorage.setItem(LAST,JSON.stringify({c:m[1],t}))}catch(e){}}
 /* Таңдалған сынып, қадам, тоқсан жолақта көрініп тұрсын */
 $$('#app .chrow,#app .og-steps,#app .labg,#app .gm-seg,#app .chips').forEach(b=>{const on=$('.on',b);if(on&&b.scrollWidth>b.clientWidth+4)b.scrollLeft+=on.getBoundingClientRect().left-b.getBoundingClientRect().left-(b.clientWidth-on.offsetWidth)/2});
 if(key!==was&&a!=='home'&&!calm()&&!lite()){const s=$('#app .wrap');if(s){s.classList.add('enter');setTimeout(()=>s.classList.remove('enter'),600)}}was=key}
/* Телефон: таймер түймесі жоғарғы жолаққа көшеді, мәтінді жаппайды */
const mq=matchMedia('(max-width:700px),(max-height:500px) and (max-width:1000px)');
function fab(){const f=document.querySelector('.tfab'),s=document.getElementById('sbtn');if(!f||!s)return;if(mq.matches)s.before(f);else if(f.parentNode!==document.body)document.body.append(f)}
if(mq.addEventListener)mq.addEventListener('change',fab);else mq.addListener(fab);
if(document.readyState==='complete')fab();else addEventListener('load',fab);
window.LOOK={home,page,pre};
})();

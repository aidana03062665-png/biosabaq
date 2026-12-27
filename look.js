/* БиоСабақ көрінісі: басты бет және қозғалыс. Стильдер – look.css, суреттер – look/ */
(function(){
'use strict';
const root=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const lite=()=>{if(window.__LITE)return true;try{return localStorage.getItem('bs_lite')==='1'}catch(e){return false}};
const HERO='look/hero.mp4',POSTER='look/hero.webp',LAST='bios_last';
const lensImg=g=>`look/g${Math.min(11,Math.max(5,g))}.webp`;
const PIC={lab:'look/g10.webp',vlab:'look/g12.webp'};
const STEP=['thumbs/rheart.webp','thumbs/circ.webp','thumbs/heart_mi.webp','thumbs/microscope.webp','look/g6.webp'];
/* Үш деңгей: атауы, өлшемі, түсіндірме, модель */
const DEEP=[
 {img:'look/g11.webp',m:'neuron',n:['Нейрон','Нейрон'],s:['≈ 100 мкм','≈ 100 мкм'],d:['Ми мен жұлын осындай жасушалардан тұрады. Денесінен дендриттер мен аксон тарайды.','Из таких клеток состоят головной и спинной мозг. От тела отходят дендриты и аксон.']},
 {img:'look/g10.webp',m:'journey',n:['Жасуша','Клетка'],s:['≈ 10–30 мкм','≈ 10–30 мкм'],d:['Мембрананың ішінде ядро, митохондриялар және басқа органоидтар бар.','Внутри мембраны находятся ядро, митохондрии и другие органоиды.']},
 {img:'look/g9.webp',m:'dna',n:['ДНҚ','ДНК'],s:['ені 2 нм','ширина 2 нм'],d:['Ядродағы қос шиыршық. Тұқым қуалайтын ақпарат осында жазылған.','Двойная спираль в ядре. Здесь записана наследственная информация.']}];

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
 <section class="hm-hero"><div class="hm-bg"><img src="${POSTER}" alt="">${still?'':`<video src="${HERO}" poster="${POSTER}" muted loop playsinline preload="metadata"></video>`}</div>
  <div class="hm-w"><div class="hm-t"><h1>${T('Тірі биология','Живая биология')}</h1>
   <p>${T('Сыныпты таңдаңыз да, дайын сабақты ашыңыз.','Выберите класс и откройте готовый урок.')}</p>
   <div class="hm-act"><button class="hm-find" id="hs">${svg('srch')}${T('Тақырып, мүше, ауру іздеу','Найти тему, орган, болезнь')}</button>${L&&L.c?`<a class="hm-last" href="#og-${esc(L.c)}">${svg('lessons')}<span><b>${T('Жалғастыру','Продолжить')}:</b> ${esc(L.c)} ${esc((L.t||[])[LG]||'')}</span></a>`:''}</div></div>
  <div class="hm-pick"><div class="lenses" role="group" aria-label="${T('Сыныпты таңдаңыз','Выберите класс')}">${c.Q.map((x,i)=>`<button class="lens" data-lens="${x.g}" aria-pressed="${x.g===sel}" style="--i:${i}"><span class="pic"><img src="${lensImg(x.g)}" alt=""></span><b>${x.g} ${c.t('grade')}</b></button>`).join('')}</div>
   <div class="quart">${quarters(c)}</div></div></div></section>
 <section class="hm-sec"><div class="hm-w"><h2>${T('Не керек?','Что вам нужно?')}</h2>
  <div class="hm-b">${big.map(tile).join('')}${rest.map(tile).join('')}</div>
  <h3 class="hm-h3">${esc(H2)}</h3><div class="hm-b ${T2.length%4?'five':''}">${T2.concat([['about','#about',T('Жоба туралы','О проекте'),T('Таныстырылым','Презентация')]]).map(tile).join('')}</div></div></section>
 <section class="hm-sec" style="background:#dbe4dc"><div class="hm-w dp"><div class="dp-l">${DEEP.map((z,i)=>`<img src="${z.img}" alt="" loading="lazy" class="${i?'':'on'}">`).join('')}</div>
  <div><h2>${T('Тереңірек қараңыз','Загляните глубже')}</h2><div class="dp-s">${DEEP.map((z,i)=>`<button data-dp="${i}" aria-pressed="${!i}"><b>${z.n[LG]}</b><em>${z.s[LG]}</em><small>${z.d[LG]}</small></button>`).join('')}</div>
  <button class="btn" data-sk="${DEEP[0].m}" data-ss="" id="dpgo">${T('3D модельді ашу','Открыть 3D-модель')}</button></div></div></section>
 <section class="hm-sec"><div class="hm-w"><h2>${T('Биология сабағының 5 кезеңі','Урок биологии в 5 этапов')}</h2>
  <div class="path"><svg viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M100 70H900"/></svg>
  ${c.STEPS.map((s,i)=>`<a class="rv" style="--i:${i}" href="${s[3]}"><span class="pic"><img src="${STEP[i]||STEP[0]}" alt="" loading="lazy"></span><b>${i+1}. ${esc(s[1])}</b><small>${esc(s[2])}</small></a>`).join('')}</div></div></section>
 <section class="hm-sec" style="padding-top:0"><div class="hm-w"><h2>${T('Қалыпты және ауру мүше','Норма и патология')}</h2><div class="scenes">${c.FEAT.map(f=>c.sceneCard(f[0],f[1],f[2][LG],f[3][LG])).join('')}</div></div></section>
 <footer class="hm-f"><div class="hm-w"><div class="hm-n">${[[S.goals,T('оқу мақсаты','целей обучения')],[S.m3,T('3D модель','3D-моделей')],[S.labs,T('виртуалды жұмыс','виртуальных работ')],[S.tb,T('тест сұрағы','тестовых вопросов')]].map(n=>`<span><b>${n[0]}</b> ${n[1]}</span>`).join('')}</div>
  <span>© ${T('Сисекенова Айдана Мырзағалиқызы, биология пәні мұғалімі, №1 Хромтау орта мектебі','Сисекенова Айдана Мырзагалиевна, учитель биологии, СШ №1 г. Хромтау')}</span><span>${T('Тегін, интернетсіз де жұмыс істейді','Бесплатно, работает и без интернета')}. <a href="#install">${T('Орнату','Установить')}</a></span></div></footer></div>`;
 bind(app,c,still)}
function bind(app,c,still){
 const qb=$('.quart',app),hero=$('.hm-hero',app),vid=$('video',hero);
 qb.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();c.pick(+a.dataset.og,+a.dataset.oq);dive($(`.lens[data-lens="${sel}"] .pic`,app),'goals',still)});
 $$('.lens',app).forEach(b=>b.onclick=()=>{sel=+b.dataset.lens;$$('.lens',app).forEach(x=>x.setAttribute('aria-pressed',x===b));qb.innerHTML=quarters(c)});
 /* видео тек көрініп тұрғанда ойнайды; бет жабылғанда жады босайды */
 if(vid){vid.muted=true;const pl=()=>{const p=vid.play();p&&p.catch(()=>{})};
  const io=new IntersectionObserver(e=>{e[0].isIntersecting&&!document.hidden?pl():vid.pause()});io.observe(hero);
  vid.onerror=()=>vid.remove();off.push(()=>{io.disconnect();vid.onerror=null;vid.pause();vid.removeAttribute('src');vid.load()})}
 const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}));
 $$('.rv',app).forEach(x=>still?x.classList.add('in'):ro.observe(x));off.push(()=>ro.disconnect());
 /* нейрон → жасуша → ДНҚ */
 const im=$$('.dp-l img',app),bt=$$('[data-dp]',app),go=$('#dpgo',app);let k=0,tm=0,seen=false;
 const show=i=>{k=i;im.forEach((x,j)=>{x.classList.toggle('on',j===i);x.classList.toggle('was',j<i)});bt.forEach((x,j)=>x.setAttribute('aria-pressed',j===i));go.dataset.sk=DEEP[i].m};
 const stop=()=>{clearInterval(tm);tm=0};bt.forEach((b,i)=>b.onclick=()=>{stop();seen=true;show(i)});
 if(!still){const po=new IntersectionObserver(e=>{if(e[0].isIntersecting){if(!tm&&!seen)tm=setInterval(()=>show((k+1)%3),5000)}else stop()},{threshold:.4});po.observe($('.dp-l',app));off.push(()=>{po.disconnect();stop()})}}
/* Таңдалған линза жұмсақ үлкейіп, келесі бет ашылады */
function dive(b,hash,still){const go=()=>{location.hash=hash};if(!b||still)return go();
 const z=window.__Z||1,r=b.getBoundingClientRect(),d=document.createElement('div');d.className='dive';d.innerHTML=$('img',b).outerHTML;
 d.style.cssText=`left:${r.left/z}px;top:${r.top/z}px;width:${r.width/z}px;height:${r.height/z}px`;document.body.appendChild(d);
 d.offsetWidth;d.style.transform='scale(5)';d.style.opacity=0;setTimeout(go,120);setTimeout(()=>d.remove(),460)}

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
window.LOOK={home,page};
})();

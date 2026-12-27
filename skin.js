/* БиоСабақ көрінісі: басты бет және қозғалыс. Стильдер – skin.css, суреттер – skin/ */
(function(){
'use strict';
const root=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const lite=()=>{if(window.__LITE)return true;try{return localStorage.getItem('bs_lite')==='1'}catch(e){return false}};
const HERO='skin/hero.mp4',POSTER='skin/hero.webp';
const lensImg=g=>`skin/g${Math.min(11,Math.max(5,g))}.webp`;
const PIC={lab:'skin/g10.webp',vlab:'skin/g12.webp',video:'skin/g8.webp'};
const STEP=['thumbs/rheart.webp','thumbs/circ.webp','thumbs/heart_mi.webp','thumbs/microscope.webp','skin/g6.webp'];
/* Үш деңгей: атауы, өлшем шкаласы, түсіндірме, модель */
const ZOOM=[
 {img:'skin/z11.webp',m:'neuron',n:['Нейрон','Нейрон'],s:['100 мкм','100 мкм'],d:['Ми мен жұлын осындай жасушалардан тұрады. Денесінен дендриттер мен аксон тарайды.','Из таких клеток состоят головной и спинной мозг. От тела отходят дендриты и аксон.']},
 {img:'skin/z10.webp',m:'journey',n:['Жасуша','Клетка'],s:['10 мкм','10 мкм'],d:['Мембрананың ішінде ядро, митохондриялар және басқа органоидтар бар.','Внутри мембраны находятся ядро, митохондрии и другие органоиды.']},
 {img:'skin/z9.webp',m:'dna',n:['ДНҚ','ДНК'],s:['2 нм','2 нм'],d:['Ядродағы қос шиыршық. Тұқым қуалайтын ақпарат осында жазылған.','Двойная спираль в ядре. Здесь записана наследственная информация.']}];

let sel=null,off=[];
const on=(t,e,f,o)=>{t.addEventListener(e,f,o);off.push(()=>t.removeEventListener(e,f,o))};

/* c – app.js береді: {LG,Q,STEPS,TOOLS,S,FEAT,sceneCard,svg,esc,QN,t} */
function quarters(c){const T=(a,b)=>c.LG?b:a,q=c.Q.find(x=>x.g===sel)||c.Q[0];
 return `<a class="all" href="#goals" data-og="${q.g}" data-oq="0" style="--i:0"><b>${q.g} ${c.t('grade')}</b><small>${q.n} ${T('мақсат','целей')}</small></a>`+
  q.q.map((n,i)=>`<a href="#goals" data-og="${q.g}" data-oq="${i+1}" style="--i:${i+1}"><b>${c.QN[i]}</b> ${T('тоқсан','четверть')} <small>${n}</small></a>`).join('')}
function home(app,c){const {LG,esc,svg}=c,T=(a,b)=>LG?b:a;
 off.forEach(f=>f());off=[];
 if(!c.Q.some(x=>x.g===sel))sel=(c.Q.find(x=>x.g===c.grade)||c.Q[0]).g;
 const [H1,T1]=c.TOOLS[0],[H2,T2]=c.TOOLS[1],S=c.S,still=calm()||lite();
 app.innerHTML=`<div class="hm">
 <section class="hm-hero"><div class="hm-bg"><img src="${POSTER}" alt="">${still?'':`<video src="${HERO}" poster="${POSTER}" autoplay muted loop playsinline></video>`}</div>
  <div class="hm-t"><h1><span><i>${T('Тірі','Живая')}</i></span><span><i>${T('биология','биология')}</i></span></h1>
   <p>${T('Бір оқу мақсаты. Бір платформа. Жаңа мүмкіндіктер.','Одна цель обучения. Одна платформа. Новые возможности.')}</p>
   <div class="hm-act"><button class="hm-find" id="hs">${svg('srch')}${T('Тақырып, мүше, ауру іздеу','Найти тему, орган, болезнь')}</button><a class="hm-pres" href="#about">${svg('about')}${T('Жоба туралы','О проекте')}</a></div></div>
  <div class="hm-pick"><div class="lenses" role="group" aria-label="${T('Сыныпты таңдаңыз','Выберите класс')}">${c.Q.map((x,i)=>`<button class="lens" data-lens="${x.g}" aria-pressed="${x.g===sel}" aria-label="${x.g} ${c.t('grade')}" style="--i:${i}"><img src="${lensImg(x.g)}" alt=""><b>${x.g}</b></button>`).join('')}</div>
   <div class="quart">${quarters(c)}</div></div></section>
 <section class="hm-sec"><div class="hm-w"><h2 class="rv">${T('Биология сабағының 5 кезеңі','Урок биологии в 5 этапов')}</h2>
  <div class="path"><svg viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M100 86C200 86 200 142 300 142S400 86 500 86S600 142 700 142S800 86 900 86"/></svg>
  ${c.STEPS.map((s,i)=>`<a class="rv" style="--i:${i}" href="${s[3]}"><span class="pic"><img src="${STEP[i]||STEP[0]}" alt="" loading="lazy"></span><b>${esc(s[1])}</b><small>${esc(s[2])}</small></a>`).join('')}</div></div></section>
 <section class="zoom" aria-label="${T('Нейроннан ДНҚ-ға дейін','От нейрона до ДНК')}"><div class="zoom-s">${ZOOM.map(z=>`<div class="zl"><img src="${z.img}" alt="" loading="lazy"></div>`).join('')}
  ${ZOOM.map(z=>`<div class="zt"><h2>${z.n[LG]}</h2><p>${z.d[LG]}</p><div class="zbar">${z.s[LG]}</div><br><button class="btn g" data-sk="${z.m}" data-ss="">${T('3D модельді ашу','Открыть 3D-модель')}</button></div>`).join('')}</div></section>
 <section class="hm-sec"><div class="hm-w"><h2 class="rv">${esc(H1)}</h2>
  <div class="hm-b">${T1.map(([i,h,tt,d],k)=>`<a class="k-${i} ${PIC[i]?'im':''} rv" style="--i:${k%4}" href="${h}">${PIC[i]?`<img src="${PIC[i]}" alt="" loading="lazy">`:''}${svg(i)}<b>${esc(tt)}</b><small>${esc(d)}</small></a>`).join('')}</div>
  <div class="hm-ls"><h3>${esc(H2)}</h3>${T2.map(([i,h,tt,d])=>`<a href="${h}">${svg(i)}<b>${esc(tt)}</b><small>${esc(d)}</small></a>`).join('')}</div></div></section>
 <section class="hm-sec" style="padding-top:0"><div class="hm-w"><h2 class="rv">${T('Қалыпты және ауру мүше','Норма и патология')}</h2><div class="scenes">${c.FEAT.map(f=>c.sceneCard(f[0],f[1],f[2][LG],f[3][LG])).join('')}</div></div></section>
 <section class="hm-sec hm-n"><div class="hm-w">${[[S.goals,T('оқу мақсаты','целей обучения')],[S.m3,T('3D модель','3D-моделей')],[S.labs,T('виртуалды жұмыс','виртуальных работ')],[S.tb,T('тест сұрағы','тестовых вопросов')]].map(n=>`<div><b data-n="${n[0]}">${n[0]}</b><span>${n[1]}</span></div>`).join('')}</div></section>
 <footer class="hm-f"><span>© ${T('Сисекенова Айдана Мырзағалиқызы, биология пәні мұғалімі, №1 Хромтау орта мектебі','Сисекенова Айдана Мырзагалиевна, учитель биологии, СШ №1 г. Хромтау')}</span><span>${T('Тегін, интернетсіз де жұмыс істейді','Бесплатно, работает и без интернета')}. <a href="#install">${T('Орнату','Установить')}</a></span></footer></div>`;
 bind(app,c,still)}
function bind(app,c,still){
 const qb=$('.quart',app),hero=$('.hm-hero',app),bg=$('.hm-bg',app),vid=$('video',bg);
 qb.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();c.pick(+a.dataset.og,+a.dataset.oq);dive($(`.lens[data-lens="${sel}"]`,app),'goals',still)});
 $$('.lens',app).forEach(b=>b.onclick=()=>{const g=+b.dataset.lens;if(g===sel){qb.firstElementChild.click();return}
  sel=g;$$('.lens',app).forEach(x=>x.setAttribute('aria-pressed',x===b));qb.innerHTML=quarters(c)});
 if(vid){vid.muted=true;const pl=()=>{const p=vid.play();p&&p.catch(()=>{})};pl();
  const io=new IntersectionObserver(e=>{e[0].isIntersecting?pl():vid.pause()});io.observe(hero);off.push(()=>{io.disconnect();vid.pause();vid.removeAttribute('src');vid.load()})}
 if(!still&&matchMedia('(pointer:fine)').matches)on(hero,'pointermove',e=>{bg.style.transform=`translate3d(${(.5-e.clientX/innerWidth)*2.4}%,${(.5-e.clientY/innerHeight)*2.4}%,0)`},{passive:true});
 /* айналдырғанда пайда болу */
 const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 $$('.rv',app).forEach(x=>still?x.classList.add('in'):ro.observe(x));off.push(()=>ro.disconnect());
 /* сандар */
 if(!still){const no=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;no.unobserve(e.target);const n=+e.target.dataset.n,t0=performance.now();(function f(t){const p=Math.min(1,Math.max(0,(t-t0)/1100));e.target.textContent=Math.round(n*(1-Math.pow(1-p,4)));if(p<1&&e.target.isConnected)requestAnimationFrame(f)})(t0)}));$$('.hm-n b',app).forEach(x=>no.observe(x));off.push(()=>no.disconnect())}
 /* сүңгу: әр деңгей алдыңғысының ортасынан ашылады */
 const z=$('.zoom',app),L=$$('.zl',z),X=$$('.zt',z);let raf=0;
 const upd=()=>{raf=0;document.body.classList.toggle('scrolled',scrollY>innerHeight*.7);
  const r=z.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
  const p=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight)))*(L.length-1);
  L.forEach((l,i)=>{const d=p-i,e=Math.max(0,Math.min(1,(d+.72)/.72)),k=i?e*e*(3-2*e):1;l.style.transform=`scale(${(k*(1+Math.max(0,d)*.6)).toFixed(4)})`;l.style.visibility=k<=0||d>1.02?'hidden':''});
  const a=Math.round(p);X.forEach((x,i)=>x.classList.toggle('on',i===a))};
 on(window,'scroll',()=>{if(!raf)raf=requestAnimationFrame(upd)},{passive:true});on(window,'resize',upd);upd()}
/* Таңдалған линза бүкіл экранға үлкейеді де, келесі бет ашылады */
function dive(b,hash,still){const go=()=>{location.hash=hash};if(!b||still||!b.animate)return go();
 const z=window.__Z||1,r=b.getBoundingClientRect(),d=document.createElement('div');d.className='dive';d.innerHTML=$('img',b).outerHTML;
 d.style.cssText=`left:${r.left/z}px;top:${r.top/z}px;width:${r.width/z}px;height:${r.height/z}px`;document.body.appendChild(d);
 const cx=r.left+r.width/2,cy=r.top+r.height/2,k=2.3*Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))/r.width;
 d.offsetWidth;d.style.transform=`scale(${k})`;setTimeout(()=>{go();setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),380)},60)},600)}

/* Барлық бет: app.js route() соңында шақырады */
let last=null;
function page(a){const h=a==='home';document.body.classList.toggle('at-home',h);if(!h){document.body.classList.remove('scrolled');off.forEach(f=>f());off=[]}
 root.classList.toggle('lite',lite());
 /* әр бөлімнің жанында басқа ағза */
 const k=[...a].reduce((s,x)=>s+x.charCodeAt(0),0);$$('img',dr).forEach((im,i)=>{const u=`skin/${DR[(i+k)%3]}.webp`;if(im.getAttribute('src')!==u)im.src=u});
 const key=location.hash;if(key!==last&&!h&&!calm()&&!lite()){const s=$('#app .wrap');if(s){s.classList.add('enter');setTimeout(()=>s.classList.remove('enter'),900)}}last=key}
const dr=document.createElement('div');dr.className='drift';dr.setAttribute('aria-hidden','true');const DR=['pollen','volvox','diatom'];dr.innerHTML=DR.map(n=>`<img src="skin/${n}.webp" alt="" loading="lazy">`).join('');
document.body.prepend(dr);
window.SKIN={home,page};
})();

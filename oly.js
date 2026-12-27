/* Олимпиадаға дайындық. Деректер: oly7–oly10.js (window.OLY[сынып].tp), пішімі oly10.js басында.
   Беттер: #oly – сынып пен тақырыптар, #ol-<сынып>-<тақырып> – теория/тест/дұрыс-бұрыс/есептер, #olx-<сынып> – байқау туры (25 сұрақ, 40 мин),
   #old-<id> – республикалық олимпиаданың нақты нұсқасы (old1–old5.js, window.OLDP). */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LG=()=>window.BS.lg()?1:0,T=(k,r)=>LG()?r:k,esc=s=>window.BS.esc(s);
const GR=[7,8,9,10],EXN=25,EXMIN=40;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('bios_'+k))||d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem('bios_'+k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const topics=g=>((window.OLY||{})[g]||{}).tp||[];
const thumb=m=>`thumbs/${m[0]}${m[1]?'_'+m[1]:''}.webp`;
const mix=(q,t)=>({q,t,ord:shuf([0,1,2,3]),pick:-1});
const br=s=>esc(s).replace(/\n/g,'<br>');
let G=load('olg',10),tab='th',EX=load('olx',null),timer=null;
if(EX&&!topics(EX.g).length)EX=null;
/* аяқталмаған тур сақталады: бетті жаңартса да, тіл ауыстырса да жалғасады */
const exQ=()=>EX.it.map(x=>{const t=topics(EX.g).find(t=>t.id===x.t);return{x,t,q:t&&t.q[x.i]}}).filter(z=>z.q);
const stop=()=>{clearInterval(timer);timer=null};
window.addEventListener('hashchange',()=>{if(!/^#ol[xd]-/.test(location.hash))stop()});

function vHub(app){if(!topics(G).length)G=GR.find(g=>topics(g).length)||10;const L=topics(G),best=load('olb',{}),n=k=>L.reduce((s,t)=>s+t[k].length,0),live=EX&&!EX.done&&EX.g===G;
 app.innerHTML=`<section class="band"><div class="wrap ol">
 <div class="ol-hero"><h1>🏆 ${T('Олимпиадаға дайындық','Подготовка к олимпиаде')}</h1><p>${T('Мектеп бағдарламасынан тереңірек: теория, түсіндірмесі бар тест, шешуі көрсетілген есептер.','Глубже школьной программы: теория, тесты с объяснениями, задачи с решениями.')}</p></div>
 <div class="og-bar">${GR.filter(g=>topics(g).length).map(g=>`<button class="chip ${g===G?'on':''}" data-g="${g}">${g} ${T('сынып','класс')}</button>`).join('')}</div>
 <div class="ol-exam"><div><b>⏱ ${T('Байқау туры','Пробный тур')}</b><span>${EXN} ${T('сұрақ','вопросов')} · ${EXMIN} ${T('минут','минут')}${best['x'+G]!=null?` · ${T('үздік нәтиже','лучший результат')}: ${best['x'+G]}/${EXN}`:''}</span></div>
  <div class="row"><a class="btn" href="#olx-${G}">${live?T('Жалғастыру','Продолжить'):T('Бастау','Начать')}</a><button class="btn o" data-pr="0">🖨 ${T('Нұсқа басып шығару','Печать варианта')}</button></div></div>
 ${papers(G,best)}
 <p class="note">${L.length} ${T('тақырып','тем')} · ${n('q')} ${T('сұрақ','вопросов')} · ${n('tf')} ${T('тұжырым','утверждений')} · ${n('pr')} ${T('есеп','задач')}</p>
 <div class="ol-grid">${L.map(t=>{const b=best[G+'-'+t.id];return `<a class="ol-card" href="#ol-${G}-${t.id}"><img loading="lazy" src="${thumb(t.m)}" alt=""><div><b>${t.ic} ${esc(t.n[LG()])}</b><small>${t.q.length} ${T('сұрақ','вопросов')} · ${t.pr.length} ${T('есеп','зад.')}</small>${b!=null?`<i class="${b===t.q.length?'ok':''}">${T('Тест','Тест')}: ${b}/${t.q.length}</i>`:''}</div></a>`}).join('')}</div></div></section>`;
 $$('[data-g]',app).forEach(b=>b.onclick=()=>{G=+b.dataset.g;save('olg',G);vHub(app)});
 $('[data-pr]',app).onclick=()=>printSheet(variant(G),`${T('Олимпиадаға дайындық','Подготовка к олимпиаде')} · ${G} ${T('сынып','класс')}`,EXMIN)}

/* 25 сұрақ: әр тақырыптан кезекпен, содан кейін араластырылады */
function variant(g){const pools=shuf(topics(g)).map(t=>shuf(t.q.map((_,i)=>i)).map(i=>({t:t.id,i})));const out=[];
 for(let r=0;out.length<EXN&&pools.some(p=>p[r]);r++)for(const p of pools){if(p[r]&&out.length<EXN)out.push(p[r])}
 return shuf(out).map(o=>{const t=topics(g).find(t=>t.id===o.t);return Object.assign(mix(t.q[o.i],t),{i:o.i})})}

const opts=(z,shown)=>`<div class="ol-ops">${z.ord.map((k,j)=>`<button data-k="${k}" ${shown?'disabled':''} class="${shown?(k===0?'ok':k===z.pick?'no':''):k===z.pick?'sel':''}"><em>${'ABCD'[j]}</em><span>${esc(z.q[2+LG()][k])}</span></button>`).join('')}</div>`;

const TABS=[['th','📖','Теория','Теория'],['te','✏️','Тест','Тест'],['tf','⚖️','Дұрыс / бұрыс','Верно / неверно'],['pr','🧮','Есептер','Задачи']];
let ST={};
function vTopic(app,g,id){const L=topics(g),k=L.findIndex(t=>t.id===id),t=L[k];if(!t){location.hash='oly';return}
 G=g;const key=g+'-'+id;if(ST.key!==key){ST={key,te:null,tf:{}};tab='th'}
 app.innerHTML=`<section class="band"><div class="wrap ol"><p class="note"><a href="#oly">← ${T('Олимпиада','Олимпиада')}</a> · ${g} ${T('сынып','класс')}</p>
 <h1 class="ol-h">${t.ic} ${esc(t.n[LG()])}</h1>
 <div class="og-bar">${TABS.map(x=>`<button class="chip ${tab===x[0]?'on':''}" data-t="${x[0]}">${x[1]} ${x[2+LG()]}</button>`).join('')}<button class="chip" data-pr>🖨 ${T('Басып шығару','Печать')}</button></div>
 <div id="olb"></div>
 <div class="og-nav">${L[k-1]?`<a class="btn o s" href="#ol-${g}-${L[k-1].id}">← ${esc(L[k-1].n[LG()])}</a>`:'<span></span>'}${L[k+1]?`<a class="btn s" href="#ol-${g}-${L[k+1].id}">${esc(L[k+1].n[LG()])} →</a>`:''}</div></div></section>`;
 $$('[data-t]',app).forEach(b=>b.onclick=()=>{tab=b.dataset.t;vTopic(app,g,id)});
 $('[data-pr]',app).onclick=()=>printSheet(t.q.map(q=>mix(q,t)),`${t.n[LG()]} · ${g} ${T('сынып','класс')}`,0,t);
 const B=$('#olb',app);({th:theory,te:test,tf:tfs,pr:probs})[tab](B,t,key)}

function theory(B,t){B.innerHTML=`<div class="ol-th"><button class="ol-pic"><img src="${thumb(t.m)}" alt=""><span>▶ ${T('3D модельді ашу','Открыть 3D-модель')}</span></button>${t.th.map((x,i)=>`<div class="ol-sec"><h3><i>${i+1}</i>${esc(x[LG()])}</h3><p>${br(x[2+LG()])}</p></div>`).join('')}</div>`;
 $('.ol-pic',B).onclick=()=>window.BS.open3d(t.m[0],t.m[1])}

function test(B,t,key){if(!ST.te)ST.te=shuf(t.q).map(q=>mix(q,t));const Z=ST.te;
 const draw=()=>{const done=Z.filter(z=>z.pick>=0).length,ok=Z.filter(z=>z.pick===0).length;
  B.innerHTML=`<p class="note">${T('Жауапты басыңыз: дұрысы мен түсіндірмесі бірден шығады.','Нажмите ответ: сразу появится верный вариант и объяснение.')} <b>${ok}/${done}</b></p>${Z.map((z,i)=>`<div class="ol-q" data-i="${i}"><p>${i+1}. ${esc(z.q[LG()])}</p>${opts(z,z.pick>=0)}${z.pick>=0?`<div class="ol-ex">💡 ${esc(z.q[4+LG()])}</div>`:''}</div>`).join('')}
  ${done===Z.length?`<div class="ol-res"><b>${ok} / ${Z.length}</b><button class="btn" id="olr">↺ ${T('Қайта өту','Пройти снова')}</button></div>`:''}`;
  $$('.ol-q',B).forEach(q=>$$('button[data-k]',q).forEach(b=>b.onclick=()=>{Z[+q.dataset.i].pick=+b.dataset.k;
   if(Z.every(z=>z.pick>=0)){const s=Z.filter(z=>z.pick===0).length,best=load('olb',{});if(!(best[key]>=s)){best[key]=s;save('olb',best)}}draw()}));
  const r=$('#olr',B);if(r)r.onclick=()=>{ST.te=null;test(B,t,key);B.scrollIntoView({block:'start'})}};draw()}

function tfs(B,t){B.innerHTML=t.tf.map((x,i)=>{const p=ST.tf[i],s=p!=null;return `<div class="ol-q" data-i="${i}"><p>${i+1}. ${esc(x[LG()])}</p><div class="ol-tf">${[1,0].map(v=>`<button data-v="${v}" ${s?'disabled':''} class="${s?(v===x[2]?'ok':v===p?'no':''):''}">${v?'👍 '+T('Дұрыс','Верно'):'👎 '+T('Бұрыс','Неверно')}</button>`).join('')}</div>${s?`<div class="ol-ex">💡 ${esc(x[3+LG()])}</div>`:''}</div>`}).join('');
 $$('.ol-q',B).forEach(q=>$$('[data-v]',q).forEach(b=>b.onclick=()=>{ST.tf[q.dataset.i]=+b.dataset.v;tfs(B,t)}))}

function probs(B,t){B.innerHTML=t.pr.map((x,i)=>`<div class="ol-q"><p>${i+1}. ${esc(x[LG()])}</p><div class="row"><button class="btn o s tmb" data-min="5">⏱ 5 ${T('мин','мин')}</button></div><details><summary>${T('Шешуін көрсету','Показать решение')}</summary><div class="ol-ex">${br(x[2+LG()])}</div></details></div>`).join('')}

function vExam(app,g){if(!topics(g).length){location.hash='oly';return}G=g;stop();
 if(EX&&EX.g!==g)EX=null;
 if(!EX){app.innerHTML=`<section class="band"><div class="wrap ol"><p class="note"><a href="#oly">← ${T('Олимпиада','Олимпиада')}</a></p><div class="ol-start"><h1>⏱ ${T('Байқау туры','Пробный тур')} · ${g} ${T('сынып','класс')}</h1><p>${EXN} ${T('сұрақ, 40 минут. Жауаптар мен түсіндірме соңында шығады. Бет жабылып қалса да, уақыт жүре береді, ал жауаптар сақталады.','вопросов, 40 минут. Ответы и объяснения появятся в конце. Если закрыть страницу, время идёт дальше, а ответы сохраняются.')}</p><button class="btn" id="olgo">${T('Бастау','Начать')}</button></div></div></section>`;
  $('#olgo',app).onclick=()=>{EX={g,end:Date.now()+EXMIN*6e4,cur:0,it:variant(g).map(z=>({t:z.t.id,i:z.i,ord:z.ord,pick:-1}))};save('olx',EX);vExam(app,g)};return}
 if(!EX.done&&Date.now()>=EX.end)finish();
 EX.done?result(app,g):run(app,g)}
function finish(){stop();EX.done=1;const s=EX.it.filter(x=>x.pick===0).length,b=load('olb',{});if(!(b['x'+EX.g]>=s)){b['x'+EX.g]=s;save('olb',b)}save('olx',EX)}
function run(app,g){const Q=exQ(),i=Math.min(EX.cur,Q.length-1),z=Object.assign({},Q[i].x,{q:Q[i].q}),left=Q.filter(y=>y.x.pick<0).length;
 app.innerHTML=`<section class="band"><div class="wrap ol"><div class="ol-top"><b id="olt"></b><span>${T('Жауапсыз','Без ответа')}: ${left}</span><button class="btn s" id="olf">${T('Аяқтау','Завершить')}</button></div>
 <div class="ol-dots">${Q.map((y,j)=>`<button data-j="${j}" class="${j===i?'on':''} ${y.x.pick>=0?'dn':''}">${j+1}</button>`).join('')}</div>
 <div class="ol-q big"><p>${i+1}. ${esc(z.q[LG()])}</p>${opts(z,false)}</div>
 <div class="og-nav">${i?`<button class="btn o" data-j="${i-1}">← ${T('Алдыңғы','Назад')}</button>`:'<span></span>'}${i<Q.length-1?`<button class="btn" data-j="${i+1}">${T('Келесі','Далее')} →</button>`:''}</div><div id="olc"></div></div></section>`;
 $$('[data-j]',app).forEach(b=>b.onclick=()=>{EX.cur=+b.dataset.j;save('olx',EX);run(app,g)});
 $$('.ol-ops button',app).forEach(b=>b.onclick=()=>{Q[i].x.pick=+b.dataset.k;save('olx',EX);run(app,g)});
 $('#olf',app).onclick=()=>{if(!left){finish();vExam(app,g);return}
  $('#olc',app).innerHTML=`<div class="ol-res"><span>${T('Жауапсыз сұрақ','Вопросов без ответа')}: ${left}. ${T('Аяқтайсыз ба?','Завершить?')}</span><button class="btn" id="oly1">${T('Иә, аяқтау','Да, завершить')}</button><button class="btn o" id="oly0">${T('Жалғастыру','Продолжить')}</button></div>`;
  $('#oly1',app).onclick=()=>{finish();vExam(app,g)};$('#oly0',app).onclick=()=>{$('#olc',app).innerHTML=''};$('#olc',app).scrollIntoView({block:'center'})};
 const tick=()=>{const e=$('#olt',app);if(!e){stop();return}const s=Math.max(0,Math.ceil((EX.end-Date.now())/1000));e.textContent='⏱ '+(s/60|0)+':'+String(s%60).padStart(2,'0');e.classList.toggle('low',s<300);if(!s){finish();vExam(app,g)}};
 stop();timer=setInterval(tick,500);tick()}
function result(app,g){const Q=exQ(),ok=Q.filter(y=>y.x.pick===0).length,by={};Q.forEach(y=>{const b=by[y.t.id]=by[y.t.id]||{t:y.t,n:0,ok:0};b.n++;if(y.x.pick===0)b.ok++});
 const S=Object.values(by).sort((a,b)=>a.ok/a.n-b.ok/b.n);
 app.innerHTML=`<section class="band"><div class="wrap ol"><p class="note"><a href="#oly">← ${T('Олимпиада','Олимпиада')}</a></p><div class="ol-start"><h1>${ok} / ${Q.length}</h1><p>${T('Алдымен нәтижесі төмен тақырыптарды қайталаңыз.','Сначала повторите темы с низким результатом.')}</p><button class="btn" id="oln">↺ ${T('Жаңа нұсқа','Новый вариант')}</button></div>
 <div class="ol-by">${S.map(b=>`<a href="#ol-${g}-${b.t.id}"><span>${b.t.ic} ${esc(b.t.n[LG()])}</span><u><i style="width:${b.ok/b.n*100}%"></i></u><b>${b.ok}/${b.n}</b></a>`).join('')}</div>
 ${Q.map((y,i)=>`<div class="ol-q"><p>${i+1}. ${esc(y.q[LG()])}</p>${opts(Object.assign({},y.x,{q:y.q}),true)}${y.x.pick<0?`<small class="ol-na">${T('Жауап берілмеген','Нет ответа')}</small>`:''}<div class="ol-ex">💡 ${esc(y.q[4+LG()])}</div></div>`).join('')}</div></section>`;
 $('#oln',app).onclick=()=>{EX=null;save('olx',null);vExam(app,g);scrollTo(0,0)}}

/* А4: сұрақтар, соңғы бетте жауаптар мен түсіндірме. Тақырып бетінен басса – есептер де кіреді */
function printSheet(Z,title,min,t){const w=window.open('','_blank');if(!w){alert(T('Қалқымалы терезеге рұқсат беріңіз','Разрешите всплывающие окна'));return}const l=LG();
 w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:A4;margin:12mm}body{font:10.5pt/1.4 Arial,sans-serif;color:#111;margin:0}h1{font-size:14pt;margin:0 0 4px}h2{font-size:12pt;margin:14px 0 6px}.h{border-bottom:2px solid #1238d6;padding-bottom:6px;margin-bottom:10px}.c{columns:2;column-gap:9mm}.q{break-inside:avoid;margin:0 0 9px}.q b{display:block}.k{break-before:page}.k p{margin:0 0 5px}.ln{border-bottom:1px solid #999;height:20px}</style></head><body>
 <div class="h"><h1>${esc(title)}</h1>${T('Аты-жөні','Ф.И.')}: ______________________ ${T('Сынып','Класс')}: ______ ${T('Күні','Дата')}: __________ ${min?`${T('Уақыты','Время')}: ${min} ${T('мин','мин')}`:''}</div>
 <div class="c">${Z.map((z,i)=>`<div class="q"><b>${i+1}. ${esc(z.q[l])}</b>${z.ord.map((k,j)=>`${'ABCD'[j]}) ${esc(z.q[2+l][k])}`).join('<br>')}</div>`).join('')}</div>
 ${t?`<h2>${T('Есептер','Задачи')}</h2>${t.pr.map((p,i)=>`<div class="q"><b>${i+1}. ${esc(p[l])}</b>${'<div class="ln"></div>'.repeat(4)}</div>`).join('')}`:''}
 <div class="k"><h2>${T('Жауаптары (мұғалімге)','Ответы (для учителя)')}</h2>${Z.map((z,i)=>`<p><b>${i+1}. ${'ABCD'[z.ord.indexOf(0)]}</b> – ${esc(z.q[4+l])}</p>`).join('')}${t?`<h2>${T('Есептердің шешуі','Решения задач')}</h2>${t.pr.map((p,i)=>`<p><b>${i+1}.</b> ${br(p[2+l])}</p>`).join('')}`:''}</div>
 <script>setTimeout(()=>print(),300)<\/script></body></html>`);w.document.close()}

/* ——— Нақты нұсқалар: рет пен балл түпнұсқадағыдай, жауаптар араластырылмайды ——— */
const PP=()=>window.OLDP||[],pts=(p,i)=>p.pt.find(x=>i<x[0])[1],pmax=p=>p.q.reduce((s,_,i)=>s+pts(p,i),0);
const right=(q,k)=>k===q[4]||!!(q[7]&&q[7].alt&&q[7].alt.includes(k)),pscore=(p,a)=>p.q.reduce((s,q,i)=>s+(right(q,a[i])?pts(p,i):0),0);
let OX=load('olp',null),OP={};
if(OX&&!PP().some(p=>p.id===OX.id))OX=null;
const pst=p=>p.st?p.st[LG()]:T('аудандық кезең','районный этап'),cap=s=>s[0].toUpperCase()+s.slice(1);
const papers=(g,best)=>{const L=PP().filter(p=>p.g.includes(g));return L.length?`<h2 class="ol-h2">📜 ${T('Нақты олимпиада нұсқалары','Настоящие олимпиадные варианты')}</h2>
 <div class="ol-pp">${L.map(p=>`<a href="#old-${p.id}"><small>${cap(pst(p))}${p.key?T(' · ресми кілтпен',' · с официальным ключом'):''}</small><b>${esc(p.n[LG()])}</b><span>${p.q.length} ${T('сұрақ','вопросов')} · ${p.min} ${T('минут','минут')} · ${pmax(p)} ${T('балл','баллов')}</span>${OX&&!OX.done&&OX.id===p.id?`<i>${T('Жалғастыру','Продолжить')} →</i>`:best['p'+p.id]!=null?`<i>${T('Үздік нәтиже','Лучший результат')}: ${best['p'+p.id]}/${pmax(p)}</i>`:''}</a>`).join('')}</div><p class="note"><a href="https://olympiads.bc-pf.org/biology/oblast" target="_blank" rel="noopener">${T('Облыстық кезең тапсырмалары, 2013–2024 (Beyond Curriculum сайты)','Задания областного этапа, 2013–2024 (сайт Beyond Curriculum)')} ↗</a></p>`:''};
const pfig=q=>{const o=q[7]||{},l=LG(),t=o.t&&o.t[l];return (o.im?`<img class="ol-fig" src="thumbs/old/${o.im[l]||o.im[0]}.webp" alt="${T('Тапсырма суреті','Рисунок к заданию')}">`:'')+(t?`<div class="ol-tb"><table>${t.map((r,i)=>`<tr>${r.map(c=>i?`<td>${esc(c)}</td>`:`<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>`:'')};
const pq=(p,i,pick,shown)=>{const q=p.q[i];return `<p class="${q[LG()].length>220||/\n/.test(q[LG()])?'lg':''}">${i+1}. ${br(q[LG()])} <small class="ol-pt">${pts(p,i)} ${T('балл','балл.')}</small></p>${pfig(q)}<div class="ol-ops one">${q[2+LG()].map((o,k)=>`<button data-k="${k}" ${shown?'disabled':''} class="${shown?(right(q,k)?'ok':k===pick?'no':''):k===pick?'sel':''}"><em>${'ABCDE'[k]}</em><span>${esc(o)}</span></button>`).join('')}</div>${shown?`<div class="ol-ex">💡 ${esc(q[5+LG()])}</div>`:''}`};
const pback=()=>`<p class="note"><a href="#oly">← ${T('Олимпиада','Олимпиада')}</a></p>`;
const pkey=p=>`<p class="note">${p.key?T('Тапсырмалар мен дұрыс жауаптар Beyond Curriculum сайтындағы түпнұсқа мен ресми кілттен алынды, түсіндірмелер осы платформа үшін жазылған.','Задания и верные ответы взяты из оригинала и официального ключа на сайте Beyond Curriculum, разбор написан для этой платформы.'):T('Тапсырмалар түпнұсқадан алынды. Ресми жауап кілті жоқ, жауаптар мен түсіндірмелер осы платформа үшін жазылған.','Задания взяты из оригинала. Официального ключа нет, ответы и разбор написаны для этой платформы.')}</p>`;
const pdots=(p,a,cur,rev)=>`<div class="ol-dots">${p.q.map((q,j)=>`<button data-j="${j}" class="${j===cur?'on':''} ${a[j]==null?'':rev?(right(q,a[j])?'gd':'bd'):'dn'}">${j+1}</button>`).join('')}</div>`;
const pnav=(p,i)=>`<div class="og-nav">${i?`<button class="btn o" data-j="${i-1}">← ${T('Алдыңғы','Назад')}</button>`:'<span></span>'}${i<p.q.length-1?`<button class="btn" data-j="${i+1}">${T('Келесі','Далее')} →</button>`:''}</div>`;
function pfinish(p){stop();OX.done=1;const s=pscore(p,OX.a),b=load('olb',{});if(!(b['p'+p.id]>=s)){b['p'+p.id]=s;save('olb',b)}save('olp',OX)}
function vPaper(app,id){const p=PP().find(p=>p.id===id);if(!p){location.hash='oly';return}stop();if(!p.g.includes(G))G=p.g[0];
 const mine=OX&&OX.id===id;if(mine&&!OX.done&&Date.now()>=OX.end)pfinish(p);
 if(OP.id===id)return ptrain(app,p);if(mine)return OX.done?presult(app,p):prun(app,p);
 app.innerHTML=`<section class="band"><div class="wrap ol">${pback()}<div class="ol-start"><h1>📜 ${esc(p.n[LG()])}</h1><p>${T('Биологиядан республикалық олимпиада','Республиканская олимпиада по биологии')}, ${pst(p)}. ${p.q.length} ${T('сұрақ','вопросов')}, ${p.min} ${T('минут','минут')}, ${pmax(p)} ${T('балл','баллов')}.</p>
 <div class="row ol-c"><button class="btn" id="opx">⏱ ${T('Олимпиададағыдай өту','Пройти как на олимпиаде')}</button><button class="btn o" id="opt">💡 ${T('Талдап шешу','Решать с разбором')}</button><button class="btn o" id="opp">🖨 ${T('Басып шығару','Печать')}</button></div></div>${pkey(p)}</div></section>`;
 $('#opx',app).onclick=()=>{OX={id,end:Date.now()+p.min*6e4,cur:0,a:p.q.map(()=>null)};save('olp',OX);vPaper(app,id)};
 $('#opt',app).onclick=()=>{OP={id,cur:0,a:p.q.map(()=>null)};vPaper(app,id)};$('#opp',app).onclick=()=>printPaper(p)}
function ptrain(app,p){const i=OP.cur,done=OP.a.filter(x=>x!=null).length,ok=p.q.filter((q,j)=>right(q,OP.a[j])).length;
 app.innerHTML=`<section class="band"><div class="wrap ol">${pback()}<div class="ol-top"><b>${ok}/${done}</b><span>${esc(p.n[LG()])}</span><button class="btn o s" id="opq">${T('Нұсқа беті','К варианту')}</button></div>${pdots(p,OP.a,i,1)}<div class="ol-q big">${pq(p,i,OP.a[i],OP.a[i]!=null)}</div>${pnav(p,i)}${pkey(p)}</div></section>`;
 $$('[data-j]',app).forEach(b=>b.onclick=()=>{OP.cur=+b.dataset.j;ptrain(app,p)});$$('.ol-ops button',app).forEach(b=>b.onclick=()=>{OP.a[i]=+b.dataset.k;ptrain(app,p)});$('#opq',app).onclick=()=>{OP={};vPaper(app,p.id)}}
function prun(app,p){const i=OX.cur,left=OX.a.filter(x=>x==null).length;
 app.innerHTML=`<section class="band"><div class="wrap ol"><div class="ol-top"><b id="olt"></b><span>${T('Жауапсыз','Без ответа')}: ${left}</span><button class="btn s" id="olf">${T('Аяқтау','Завершить')}</button></div>${pdots(p,OX.a,i)}<div class="ol-q big">${pq(p,i,OX.a[i],false)}</div>${pnav(p,i)}<div id="olc"></div></div></section>`;
 $$('[data-j]',app).forEach(b=>b.onclick=()=>{OX.cur=+b.dataset.j;save('olp',OX);prun(app,p)});$$('.ol-ops button',app).forEach(b=>b.onclick=()=>{OX.a[i]=+b.dataset.k;save('olp',OX);prun(app,p)});
 const end=()=>{pfinish(p);vPaper(app,p.id);scrollTo(0,0)};
 $('#olf',app).onclick=()=>{if(!left){end();return}$('#olc',app).innerHTML=`<div class="ol-res"><span>${T('Жауапсыз сұрақ','Вопросов без ответа')}: ${left}. ${T('Аяқтайсыз ба?','Завершить?')}</span><button class="btn" id="oly1">${T('Иә, аяқтау','Да, завершить')}</button><button class="btn o" id="oly0">${T('Жалғастыру','Продолжить')}</button></div>`;$('#oly1',app).onclick=end;$('#oly0',app).onclick=()=>{$('#olc',app).innerHTML=''};$('#olc',app).scrollIntoView({block:'center'})};
 const tick=()=>{const e=$('#olt',app);if(!e){stop();return}const s=Math.max(0,Math.ceil((OX.end-Date.now())/1000));e.textContent='⏱ '+(s/60|0)+':'+String(s%60).padStart(2,'0');e.classList.toggle('low',s<300);if(!s)end()};stop();timer=setInterval(tick,500);tick()}
function presult(app,p){const s=pscore(p,OX.a),ok=p.q.filter((q,j)=>right(q,OX.a[j])).length;
 app.innerHTML=`<section class="band"><div class="wrap ol">${pback()}<div class="ol-start"><h1>${s} / ${pmax(p)} ${T('балл','баллов')}</h1><p>${esc(p.n[LG()])}. ${T('Дұрыс жауап','Верных ответов')}: ${ok}/${p.q.length}</p><button class="btn" id="oln">↺ ${T('Қайта өту','Пройти снова')}</button></div>${pkey(p)}${p.q.map((q,i)=>`<div class="ol-q">${pq(p,i,OX.a[i],true)}${OX.a[i]==null?`<small class="ol-na">${T('Жауап берілмеген','Нет ответа')}</small>`:''}</div>`).join('')}</div></section>`;
 $$('.ol-fig',app).forEach(m=>m.loading='lazy');$('#oln',app).onclick=()=>{OX=null;save('olp',null);vPaper(app,p.id);scrollTo(0,0)}}
function printPaper(p){const w=window.open('','_blank');if(!w){alert(T('Қалқымалы терезеге рұқсат беріңіз','Разрешите всплывающие окна'));return}const l=LG(),base=location.href.replace(/[^/]*(#.*)?$/,'');
 w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><base href="${esc(base)}"><title>${esc(p.n[l])}</title><style>@page{size:A4;margin:12mm}body{font:9.5pt/1.35 Arial,sans-serif;color:#111;margin:0}h1{font-size:14pt;margin:0 0 4px}h2{font-size:12pt}.h{border-bottom:2px solid #1238d6;padding-bottom:6px;margin-bottom:10px}.q{break-inside:avoid;margin:0 0 11px}img{display:block;max-width:100%;max-height:48mm;margin:5px 0}.c{columns:2;column-gap:8mm}table{border-collapse:collapse;margin:5px 0}td,th{border:1px solid #888;padding:2px 7px;font-weight:400}small{color:#555}.ol-tb th{font-weight:700}.k{break-before:page;columns:2;column-gap:9mm}.k p{margin:0 0 5px;break-inside:avoid;font-size:9.5pt}</style></head><body>
 <div class="h"><h1>${T('Биология олимпиадасы','Олимпиада по биологии')}, ${pst(p)}. ${esc(p.n[l])}</h1>${T('Аты-жөні','Ф.И.')}: ______________________ ${T('Сынып','Класс')}: ______ ${T('Уақыты','Время')}: ${p.min} ${T('мин','мин')} · ${pmax(p)} ${T('балл','баллов')}</div>
 <div class="c">${p.q.map((q,i)=>`<div class="q"><b>${i+1}.</b> ${br(q[l])} <small>(${pts(p,i)} ${T('балл','балл.')})</small>${pfig(q)}<div>${q[2+l].map((o,k)=>`${'ABCDE'[k]}) ${esc(o)}`).join('<br>')}</div></div>`).join('')}</div>
 <div class="k"><h2>${T('Жауаптары (мұғалімге)','Ответы (для учителя)')}</h2>${p.q.map((q,i)=>`<p><b>${i+1}. ${'ABCDE'[q[4]]}</b> – ${esc(q[5+l])}</p>`).join('')}</div>
 <script>onload=()=>setTimeout(()=>print(),200)<\/script></body></html>`);w.document.close()}

window.vOly=function(app,h){if(h==='oly')return vHub(app);if(h.startsWith('old-'))return vPaper(app,h.slice(4));if(h.startsWith('olx-'))return vExam(app,+h.slice(4));const m=/^ol-(\d+)-(\w+)$/.exec(h);m?vTopic(app,+m[1],m[2]):vHub(app)};
})();

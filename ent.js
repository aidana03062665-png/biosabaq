/* ҰБТ-ға дайындық (биология, бейіндік пән). Деректер: ent1–ent6.js (window.ENT.tp), пішімі ent1.js басында.
   Беттер: #ent – басты, #ent-t-<id> – тақырып (қысқаша, жаттығу, сабақтар), #ent-k-<q|x|s|m> – тапсырма түрі бойынша жаттығу,
   #ent-v-<1..12> – тұрақты нұсқа (экранда да, қағазда да бірдей), #ent-v-0 – кездейсоқ нұсқа.
   Нұсқа құрылымы ҰТО спецификациясымен бірдей: 25 бір жауапты + 5 контекст + 5 сәйкестендіру + 5 бірнеше жауапты = 40 тапсырма, 50 балл.
   25 сұрақтың 8-і – ҰБТ банкінен, 17-сі – 7–11 сынып мақсаттарының тестінен (OG) іріктелген, түсіндірмесімен entq.js ішінде. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LG=()=>window.BS.lg()?1:0,T=(k,r)=>LG()?r:k,esc=s=>window.BS.esc(s);
const TP=window.ENT.tp,NV=12,MIN=80,GR=[7,8,9,10,11];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('bios_'+k))||d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem('bios_'+k,JSON.stringify(v))}catch(e){}};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(a,R)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=(R||Math.random)()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const TY={q:['Бір дұрыс жауап','Один верный ответ'],x:['Контекст бойынша','По общему контексту'],s:['Сәйкестендіру','Соответствие'],m:['Бірнеше дұрыс жауап','Несколько верных ответов']};
const RULE={q:['4 нұсқадан бір жауап, 1 балл','один ответ из 4, 1 балл'],x:['бір мәтінге, кестеге не графикке 5 сұрақ, 1 балдан','5 вопросов к одному тексту, таблице или графику, по 1 баллу'],s:['2 ұғымға 4 жауаптан таңдау, 2 балл','к 2 понятиям подобрать ответы из 4, 2 балла'],m:['6 нұсқадан 1–3 жауап, 2 балл','от 1 до 3 ответов из 6, 2 балла']};
const ICO={q:'1️⃣',x:'📊',s:'🔗',m:'☑️'},max=z=>z.y==='s'||z.y==='m'?2:1;

/* ——— Мақсат тестінен сұрақ қоры ——— */
/* ҰБТ деңгейіне сай емес не тақырыпқа жатпайтын сұрақтар жаттығуға да алынбайды */
const OUT=/^(7\.1\.7\.9|7\.3\.2\.[34]|8\.1\.5\.4)$/,OUTQ=/3D|модельде|на модели|в модели|для потребителя|фактор риска рака|^В пищеварительную систему|^Какую долю отходов/i;
let PL=null;
const pool=()=>PL||(PL=TP.map(t=>{const r=[];GR.forEach(g=>{const G=((window.OG||{})[g]||{}).goals||{};Object.keys(G).forEach(c=>{if(t.re.test(c)&&!OUT.test(c))(G[c].q||[]).forEach((q,i)=>{if(q[2]&&q[2].length===4&&q[3]&&q[3].length===4&&q[0].length>21&&!OUTQ.test(q[1])&&!/модельде/.test(q[0])&&!(t.id==='div'&&/Харди|аллел/.test(q[1])))r.push({g,c,i})})})});return r}));
/* entq.js жолын мақсат тестінен табу: мақсат коды + орысша сұрақтың басы */
const find=x=>{const g=+x.c.split('.')[0],G=((window.OG||{})[g]||{}).goals||{},r=[];((G[x.c]||{}).q||[]).forEach((q,i)=>{if(q[1].indexOf(x.h)===0)r.push({g,c:x.c,i})});return r};
let EQ=null,BQ=null;
const best=()=>BQ||(BQ=TP.map((t,k)=>{const L=(window.ENTQ[t.id]||[]).map(x=>find(x)[0]).filter(Boolean);return L.length?L:pool()[k]}));
const exq=()=>{if(!EQ){EQ={};Object.keys(window.ENTQ).forEach(t=>window.ENTQ[t].forEach(x=>{const f=find(x)[0];if(f)EQ[f.c+'_'+f.i]=x.ex}))}return EQ};
const gq=z=>{const q=(((window.OG[z.g]||{}).goals||{})[z.c]||{q:[]}).q[z.i];return q&&{q:[q[0],q[1]],ex:exq()[z.c+'_'+z.i],o:[q[2].map(cap),q[3].map(cap)]}},cap=s=>/^[а-яёәіңғүұқөһ][а-яёәіңғүұқөһ ]/.test(s)?s[0].toUpperCase()+s.slice(1):s;
const get=z=>z.y==='q'?(z.c?gq(z):TP[z.t].q[z.i]):z.y==='x'?TP[z.t].cx[z.n].q[z.i]:z.y==='s'?TP[z.t].ma[z.i]:TP[z.t].mu[z.i];
const mk=(z,R)=>Object.assign(z,{ord:shuf(z.y==='m'?[0,1,2,3,4,5]:[0,1,2,3],R),a:z.y==='m'?[]:z.y==='s'?[-1,-1]:-1});

/* Тұрақты нұсқа: жаңа тапсырмалар 12 нұсқада қайталанбайды */
function build(v){const n=TP.length,R=v?rng(7001*v):Math.random,P=best(),out=[],one=(len,per,s)=>Array.from({length:per},(_,j)=>{const i=(v-1)*per+j;return{t:(i+s)%n,i:Math.floor(i/n)%len}});
 const pick=(key,per,s,len)=>v?one(len,per,s):shuf(TP.map((_,t)=>t)).slice(0,per).map(t=>({t,i:Math.random()*TP[t][key].length|0}));
 const cnt=TP.map(()=>0),Q=pick('q',8,0,8).map(o=>{cnt[o.t]++;return Object.assign({y:'q'},o)});
 const ex=v?(v-1)%n:Math.random()*n|0;
 /* алдыңғы нұсқалар осы тақырыптан қанша сұрақ алды */
 const used=t=>{let s=0;for(let w=1;w<v;w++){s+=(w-1)%n===t?3:2;for(let j=0;j<8;j++)if(((w-1)*8+j)%n===t)s--}return s};
 TP.forEach((_,t)=>{const need=(t===ex?3:2)-cnt[t],L=v?P[t]:shuf(P[t]),s=v?used(t):0;for(let j=0;j<need&&L.length;j++){const g=L[(s+j)%L.length];Q.push({y:'q',t,g:g.g,c:g.c,i:g.i})}});
 shuf(Q,R).forEach(z=>out.push(z));
 const ct=v?(v-1)%n:Math.random()*n|0,nc=0;TP[ct].cx[nc].q.forEach((_,i)=>out.push({y:'x',t:ct,n:nc,i}));
 pick('ma',5,3,5).forEach(o=>out.push(Object.assign({y:'s'},o)));pick('mu',5,8,5).forEach(o=>out.push(Object.assign({y:'m'},o)));
 return out.map(z=>mk(z,R))}

/* ——— Балл: 2 балдық тапсырмада бір қате – 1 балл, екі қате – 0 ——— */
function pts(z){if(z.y==='q'||z.y==='x')return z.a===0?1:0;if(z.y==='s')return (z.a[0]===0?1:0)+(z.a[1]===1?1:0);
 const n=get(z).n,c=z.a.filter(k=>k<n).length,w=z.a.length-c;return w>1?0:c===n&&!w?2:c>=Math.max(1,n-1)?1:0}
const full=z=>z.y==='m'?z.a.length>0:z.y==='s'?z.a.every(k=>k>=0):z.a>=0,some=z=>z.y==='s'?z.a.some(k=>k>=0):full(z);
/* Тақырып бойынша нәтиже: ескі нәтиженің салмағы бірте-бірте азаяды */
function stat(L){const S=load('ents',{});L.forEach(z=>{const s=S[TP[z.t].id]||[0,0];s[0]+=pts(z);s[1]+=max(z);if(s[1]>60){s[0]/=2;s[1]/=2}S[TP[z.t].id]=s});save('ents',S)}
const pct=id=>{const s=load('ents',{})[id];return s&&s[1]?Math.round(s[0]/s[1]*100):null};

/* ——— Сурет: контекст кестесі мен графигі ——— */
const num=v=>String(Math.round(v*100)/100).replace('.',',');
function graph(g){const l=LG(),W=560,H=330,x0=58,x1=W-16,y0=H-50,y1=14+(g.s.length>1?22:0),[a,b,c,d]=g.b,X=v=>x0+(v-a)/(b-a)*(x1-x0),Y=v=>y0-(v-c)/(d-c)*(y0-y1);
 const st=(r,n)=>{const p=Math.pow(10,Math.floor(Math.log10(r/n)));return[1,2,5,10].map(k=>k*p).find(k=>r/k<=n)},tk=(p,q,s)=>{const r=[];for(let v=p;v<=q+1e-9;v+=s)r.push(v);return r},sx=b===180?30:st(b-a,10),sy=st(d-c,7);
 const co=['var(--v,#3f6b5c)','var(--gold,#a5792b)'];
 return `<svg class="en-g" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(g.y[l])}">${tk(c,d,sy).map(v=>`<path d="M${x0} ${Y(v)}H${x1}" stroke="var(--line,#ccc)"/><text x="${x0-8}" y="${Y(v)+5}" text-anchor="end">${num(v)}</text>`).join('')}${tk(a,b,sx).map(v=>`<path d="M${X(v)} ${y0}V${y1}" stroke="var(--line,#ccc)" opacity=".6"/><text x="${X(v)}" y="${y0+19}" text-anchor="middle">${num(v)}</text>`).join('')}
 <path d="M${x0} ${y1}V${y0}H${x1}" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${(x0+x1)/2}" y="${H-8}" text-anchor="middle">${esc(g.x[l])}</text><text transform="translate(14 ${(y0+y1)/2}) rotate(-90)" text-anchor="middle">${esc(g.y[l])}</text>
 ${g.s.map((s,i)=>`<path d="M${s.p.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="${co[i]}" stroke-width="3" stroke-linejoin="round" ${i?'stroke-dasharray="9 5"':''}/>${s.p.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.4" fill="${co[i]}"/>`).join('')}${g.s.length>1?`<path d="M${x0+6+i*190} 15h30" stroke="${co[i]}" stroke-width="3" ${i?'stroke-dasharray="9 5"':''}/><text x="${x0+42+i*190}" y="20">${esc(s.n[l])}</text>`:''}`).join('')}</svg>`}
const ctx=(z)=>{const c=TP[z.t].cx[z.n],l=LG();return `<div class="en-cx"><b>${T('Контекст','Контекст')}</b><p>${esc(c.x[l])}</p>${c.t?`<div class="ol-tb"><table>${c.t[l].map((r,i)=>`<tr>${r.map(v=>i?`<td>${esc(v)}</td>`:`<th>${esc(v)}</th>`).join('')}</tr>`).join('')}</table></div>`:''}${c.g?graph(c.g):''}</div>`};

/* ——— Бір тапсырма ——— */
const AB='ABCDEF';
function body(z,shown){const D=get(z),l=LG(),o=D.o[l],dis=shown?'disabled':'';
 if(z.y==='s')return `<div class="en-s">${[0,1].map(r=>`<div class="en-r"><b>${r+1}. ${esc(D.l[l][r])}</b><div class="en-o">${z.ord.map((k,j)=>`<button ${dis} data-r="${r}" data-k="${k}" aria-label="${r+1}: ${AB[j]}" class="${shown?(k===r?'ok':k===z.a[r]?'no':''):k===z.a[r]?'sel':''}">${AB[j]}</button>`).join('')}</div></div>`).join('')}<ol class="en-l">${z.ord.map((k,j)=>`<li><em>${AB[j]}</em>${esc(o[k])}</li>`).join('')}</ol></div>`;
 const m=z.y==='m';return `<div class="ol-ops ${m?'en-m':''}">${z.ord.map((k,j)=>{const s=m?z.a.includes(k):z.a===k,r=m?k<D.n:k===0;return `<button ${dis} data-k="${k}" ${m?`role="checkbox" aria-checked="${s}"`:''} class="${shown?(r?'ok':s?'no':''):s?'sel':''}"><em>${m?(s?'☑':'☐')+' ':''}${AB[j]}</em><span>${esc(o[k])}</span></button>`}).join('')}</div>`}
function set(z,b){const k=+b.dataset.k;if(z.y==='m'){const i=z.a.indexOf(k);if(i>=0)z.a.splice(i,1);else if(z.a.length<3)z.a.push(k);else return false}else if(z.y==='s'){const r=+b.dataset.r;z.a[r]=z.a[r]===k?-1:k;if(z.a[1-r]===k)z.a[1-r]=-1}else z.a=k;return true}
const lesson=z=>z.c?`<a href="#og-${z.c}">${T('Осы мақсаттың сабағын ашу','Открыть урок по этой цели')} (${z.c}) →</a>`:`<a href="#ent-t-${TP[z.t].id}">${TP[z.t].ic} ${esc(TP[z.t].n[LG()])} →</a>`;
const expl=z=>{const D=get(z),l=LG();return `<div class="ol-ex">${max(z)>1?`<b class="en-p">${pts(z)} / 2 ${T('балл','балла')}</b> `:''}${D.ex?'💡 '+esc(D.ex[l]):'💡 '+T('Дұрыс жауап: ','Верный ответ: ')+esc(D.o[l][0])+'.'}<br>${lesson(z)}</div>`};
const hint=z=>z.y==='m'?`<small class="en-h">${T('1, 2 не 3 жауап дұрыс','верны 1, 2 или 3 ответа')}</small>`:z.y==='s'?`<small class="en-h">${T('Әр ұғымға бір әріп таңдаңыз','Выберите по одной букве к каждому понятию')}</small>`:'';

/* ——— Басты бет ——— */
let EX=load('entx',null),tm=null;
const SIG=TP.length+':'+TP.reduce((s,t)=>s+t.q.length+t.mu.length+t.ma.length+t.cx.length,0);
if(EX&&EX.sig!==SIG)EX=null;
const live=()=>EX&&!EX.done;
const vn=v=>v?`${v}-${T('нұсқа','й вариант')}`:T('Кездейсоқ нұсқа','Случайный вариант');
const back=()=>`<p class="note"><a href="#ent">← ${T('ҰБТ-ға дайындық','Подготовка к ЕНТ')}</a></p>`;
function hub(app){const H=load('enth',[]),best={};H.forEach(h=>{if(!(best[h.v]>=h.s))best[h.v]=h.s});
 const W=TP.map(t=>({t,p:pct(t.id)})).filter(x=>x.p!=null&&x.p<75).sort((a,b)=>a.p-b.p).slice(0,3);
 app.innerHTML=`<section class="band"><div class="wrap ol en"><div class="ol-hero"><h1>🎓 ${T('ҰБТ-ға дайындық: биология','Подготовка к ЕНТ: биология')}</h1><p>${T('Бейіндік пән форматында: 40 тапсырма, 50 балл. 12 тақырып, 12 дайын нұсқа, әр тапсырмаға түсіндірме.','В формате профильного предмета: 40 заданий, 50 баллов. 12 тем, 12 готовых вариантов, разбор каждого задания.')}</p></div>
 <div class="en-ex"><div class="en-t"><b>⏱ ${T('Сынақ ҰБТ','Пробный ЕНТ')}</b><span>40 ${T('тапсырма','заданий')} · ${MIN} ${T('минут','минут')} · 50 ${T('балл','баллов')}</span></div>
 ${live()?`<div class="ol-res"><span>${vn(EX.v)}: ${T('аяқталмаған','не завершён')}, ${EX.it.filter(some).length}/40</span><a class="btn" href="#ent-v-${EX.v}">${T('Жалғастыру','Продолжить')}</a></div>`:''}
 <div class="en-vs">${Array.from({length:NV},(_,i)=>`<a href="#ent-v-${i+1}" class="${best[i+1]!=null?'dn':''}"><b>${i+1}</b><small>${best[i+1]!=null?best[i+1]+'/50':T('нұсқа','вариант')}</small></a>`).join('')}<a href="#ent-v-0" class="rn"><b>🎲</b><small>${T('кездейсоқ','случайный')}</small></a></div>
 <p class="note">${T('1–12 нұсқа барлық құрылғыда және қағазда бірдей: сыныпқа бір нұсқаны беріп, бірге талдауға болады.','Варианты 1–12 одинаковы на всех устройствах и на бумаге: можно дать классу один вариант и разобрать вместе.')}</p></div>
 ${H.length?`<h2 class="ol-h2">${T('Соңғы нәтижелер','Последние результаты')}</h2><div class="en-hs">${H.slice(-8).map(h=>`<div><b>${h.s}</b><u><i style="height:${Math.max(3,h.s*2)}%"></i></u><small>${h.v||'🎲'}<br>${h.d}</small></div>`).join('')}</div>`:''}
 ${W.length?`<h2 class="ol-h2">${T('Алдымен осыларды қайталаңыз','Сначала повторите это')}</h2><div class="ol-by">${W.map(x=>bar(x.t,x.p)).join('')}</div>`:''}
 <h2 class="ol-h2">${T('Тапсырма түрі бойынша жаттығу','Тренировка по типам заданий')}</h2><div class="ol-pp en-k">${['q','x','s','m'].map(k=>`<a href="#ent-k-${k}"><b>${ICO[k]} ${TY[k][LG()]}</b><span>${RULE[k][LG()]}</span></a>`).join('')}</div>
 <h2 class="ol-h2">${T('Тақырыптар','Темы')}</h2><div class="ol-grid">${TP.map(t=>{const p=pct(t.id);return `<a class="ol-card" href="#ent-t-${t.id}"><img loading="lazy" src="${th(t.m)}" alt=""><div><b>${t.ic} ${esc(t.n[LG()])}</b>${p!=null?`<i class="${p>=75?'ok':''}">${T('Меңгерілді','Освоено')}: ${p} %</i>`:`<small>${T('әлі басталмаған','ещё не начато')}</small>`}</div></a>`}).join('')}</div>
 <details class="en-d"><summary>${T('Балл қалай қойылады?','Как считаются баллы?')}</summary><ul><li>${T('Бір жауапты және контекст тапсырмалары: дұрыс жауапқа 1 балл.','Задания с одним ответом и по контексту: 1 балл за верный ответ.')}</li><li>${T('Сәйкестендіру: екі жұп дұрыс болса 2 балл, біреуі дұрыс болса 1 балл.','Соответствие: обе пары верны – 2 балла, одна – 1 балл.')}</li><li>${T('Бірнеше жауап: бәрі дұрыс болса 2 балл, бір қате болса 1 балл, екі қате болса 0. Қате – артық белгіленген не түсіп қалған жауап; екі жауаптың бірі дұрыс, бірі қате белгіленсе де 1 балл беріледі.','Несколько ответов: всё верно – 2 балла, одна ошибка – 1 балл, две – 0. Ошибка – лишний или пропущенный ответ; если из двух верных отмечен один и ещё один неверный, тоже даётся 1 балл.')}</li><li>${T('Бейіндік пәннен кемінде 5 балл жинау керек.','По профильному предмету нужно набрать не меньше 5 баллов.')}</li></ul>
 <p class="note">${T('Құрылымы мен тақырыптары Ұлттық тестілеу орталығының 2026 жылдан қолданылатын спецификациясынан алынды. ҰБТ-да бүкіл тестке 240 минут беріледі, биологияға бөлек уақыт жоқ: 80 минут – бір тапсырмаға 2 минуттан есептелген бағдар. Тапсырмалар осы платформа үшін жазылған, ресми ҰБТ сұрақтары емес.','Структура и темы взяты из спецификации Национального центра тестирования, действующей с 2026 года. На ЕНТ даётся 240 минут на весь тест, отдельного времени на биологию нет: 80 минут – ориентир из расчёта 2 минуты на задание. Задания написаны для этой платформы, это не официальные вопросы ЕНТ.')} <a href="https://testcenter.kz/" target="_blank" rel="noopener">testcenter.kz ↗</a></p></details></div></section>`}
const th=m=>`thumbs/${m[0]}${m[1]?'_'+m[1]:''}.webp`,bar=(t,p,r)=>`<a href="#ent-t-${t.id}"><span>${t.ic} ${esc(t.n[LG()])}</span><u><i style="width:${p}%"></i></u><b>${r||p+' %'}</b></a>`;

/* ——— Жаттығу: жауап бірден тексеріледі ——— */
let TR={};
function train(B,key,make){if(TR.key!==key)TR={key,L:make()};const L=TR.L;
 const one=i=>{const z=L[i],sh=z.done;return `${z.y==='x'&&(!i||L[i-1].y!=='x'||L[i-1].t!==z.t||L[i-1].n!==z.n)?ctx(z):''}<div class="ol-q" data-i="${i}"><p>${i+1}. ${esc(get(z).q[LG()])} ${hint(z)}</p>${body(z,sh)}${sh?expl(z):max(z)>1?`<button class="btn s en-c" ${full(z)?'':'disabled'}>${T('Тексеру','Проверить')}</button>`:''}</div>`};
 const foot=()=>{const D=L.filter(z=>z.done),s=D.reduce((a,z)=>a+pts(z),0),m=D.reduce((a,z)=>a+max(z),0);return `<div class="ol-res"><b>${s} / ${m||0}</b><span>${T('балл','баллов')} · ${T('орындалды','выполнено')} ${D.length}/${L.length}</span>${D.length===L.length?`<button class="btn" id="enr">↺ ${T('Тағы','Ещё раз')}</button>`:''}</div>`};
 B.innerHTML=`${L.map((_,i)=>`<div id="enq${i}">${one(i)}</div>`).join('')}<div id="enf">${foot()}</div>`;
 const again=()=>{const r=$('#enr',B);if(r)r.onclick=()=>{TR={};train(B,key,make);B.scrollIntoView({block:'start'})}};
 const bind=i=>{const w=$('#enq'+i,B),z=L[i],re=()=>{w.innerHTML=one(i);bind(i)},end=()=>{z.done=1;stat([z]);re();$('#enf',B).innerHTML=foot();again()};if(z.done)return;
  $$('[data-k]',w).forEach(b=>b.onclick=()=>{if(!set(z,b))return;max(z)>1?re():end()});const c=$('.en-c',w);if(c)c.onclick=()=>{if(full(z))end()}};
 L.forEach((_,i)=>bind(i));again()}
const all=(y,t)=>y==='x'?TP[t].cx.flatMap((c,n)=>c.q.map((_,i)=>({y,t,n,i}))):TP[t][y==='q'?'q':y==='s'?'ma':'mu'].map((_,i)=>({y,t,i}));
let tab='h',sub='q';
function topic(app,id){const k=TP.findIndex(t=>t.id===id),t=TP[k],l=LG();if(!t){location.hash='ent';return}
 app.innerHTML=`<section class="band"><div class="wrap ol en">${back()}<h1 class="ol-h">${t.ic} ${esc(t.n[l])}</h1>
 <div class="og-bar">${[['h','📖',T('Қысқаша','Кратко')],['q','✏️',T('Жаттығу','Тренировка')],['l','🎯',T('Сабақтар','Уроки')]].map(x=>`<button class="chip ${tab===x[0]?'on':''}" data-t="${x[0]}">${x[1]} ${x[2]}</button>`).join('')}</div><div id="enb"></div>
 <div class="og-nav">${TP[k-1]?`<a class="btn o s" href="#ent-t-${TP[k-1].id}">← ${esc(TP[k-1].n[l])}</a>`:'<span></span>'}${TP[k+1]?`<a class="btn s" href="#ent-t-${TP[k+1].id}">${esc(TP[k+1].n[l])} →</a>`:''}</div></div></section>`;
 $$('[data-t]',app).forEach(b=>b.onclick=()=>{tab=b.dataset.t;topic(app,id)});const B=$('#enb',app);
 if(tab==='h'){B.innerHTML=`<div class="ol-th"><button class="ol-pic"><img src="${th(t.m)}" alt=""><span>▶ ${T('3D модельді ашу','Открыть 3D-модель')}</span></button>${t.h.map((x,i)=>`<div class="ol-sec"><h3><i>${i+1}</i>${esc(x[l])}</h3><p>${esc(x[2+l])}</p></div>`).join('')}<button class="btn" id="eng">✏️ ${T('Жаттығуға өту','Перейти к тренировке')}</button></div>`;
  $('.ol-pic',B).onclick=()=>window.BS.open3d(t.m[0],t.m[1]);$('#eng',B).onclick=()=>{tab='q';topic(app,id);scrollTo(0,0)}}
 else if(tab==='q'){const n=pool()[k].length,S=[['q',TY.q[l],t.q.length],['s',TY.s[l],t.ma.length],['m',TY.m[l],t.mu.length],['x',T('Контекст','Контекст'),5]].concat(n?[['g',T('Сабақ тесттерінен','Из тестов к урокам'),n]]:[]);
  B.innerHTML=`<div class="og-bar en-sb">${S.map(x=>`<button class="chip ${sub===x[0]?'on':''}" data-s="${x[0]}">${x[1]} · ${x[2]}</button>`).join('')}</div>${sub==='g'?`<p class="note">${T('Қордан кездейсоқ 10 сұрақ алынады.','Из базы берутся 10 случайных вопросов.')}</p>`:''}<div id="ent2"></div>`;
  $$('[data-s]',B).forEach(b=>b.onclick=()=>{sub=b.dataset.s;topic(app,id)});mid(B);
  train($('#ent2',B),id+sub,()=>sub==='g'?shuf(pool()[k]).slice(0,10).map(g=>mk({y:'q',t:k,g:g.g,c:g.c,i:g.i})):(sub==='x'?all('x',k):shuf(all(sub,k))).map(z=>mk(z)))}
 else{const by=GR.map(g=>[g,Object.keys(((window.OG[g]||{}).goals)||{}).filter(c=>t.re.test(c))]).filter(x=>x[1].length);
  B.innerHTML=by.map(([g,C])=>`<h2 class="ol-h2">${g} ${T('сынып','класс')}</h2><div class="en-ls">${C.map(c=>`<a href="#og-${c}"><b>${c}</b><span>${esc(window.OG[g].goals[c].t[l])}</span></a>`).join('')}</div>`).join('')}}
function kind(app,y){if(!TY[y]){location.hash='ent';return}const l=LG();
 app.innerHTML=`<section class="band"><div class="wrap ol en">${back()}<h1 class="ol-h">${ICO[y]} ${TY[y][l]}</h1><p class="note">${RULE[y][l]}</p><div class="og-bar en-sb">${['q','x','s','m'].map(k=>`<a class="chip ${k===y?'on':''}" href="#ent-k-${k}">${TY[k][l]}</a>`).join('')}</div><div id="enb"></div></div></section>`;mid(app);
 train($('#enb',app),'k'+y,()=>(y==='x'?shuf(TP.map((_,t)=>t)).slice(0,2).flatMap(t=>all('x',t)):shuf(TP.flatMap((_,t)=>all(y,t))).slice(0,10)).map(z=>mk(z)))}

/* ——— Сынақ ҰБТ ——— */
const stop=()=>{clearInterval(tm);tm=null};
window.addEventListener('hashchange',()=>{if(!/^#ent-v-/.test(location.hash))stop()});
const secs=[[0,25,'q'],[25,30,'x'],[30,35,'s'],[35,40,'m']];
function exam(app,v){stop();if(!(v>=0&&v<=NV)){location.hash='ent';return}
 if(EX&&EX.v===v){if(live()&&Date.now()>=EX.end)finish();return EX.done?result(app):run(app)}
 app.innerHTML=`<section class="band"><div class="wrap ol en">${back()}<div class="ol-start"><h1>⏱ ${vn(v)}</h1><p>40 ${T('тапсырма','заданий')}, ${MIN} ${T('минут, 50 балл. Жауаптар мен түсіндірме соңында шығады. Бет жабылып қалса да, жауаптар сақталады, бірақ уақыт жүре береді.','минут, 50 баллов. Ответы и разбор появятся в конце. Если закрыть страницу, ответы сохранятся, но время идёт дальше.')}</p>
 ${live()?`<p class="ol-na">${vn(EX.v)} ${T('әлі аяқталмаған. Жаңасын бастасаңыз, ондағы жауаптар өшеді.','ещё не завершён. Если начать новый, ответы в нём удалятся.')}</p>`:''}
 <div class="row ol-c"><button class="btn" id="eng">${T('Бастау','Начать')}</button>${v?`<button class="btn o" id="enp">🖨 ${T('Басып шығару','Печать')}</button>`:''}</div></div>
 <div class="en-fm">${secs.map(([a,b,k])=>`<div><b>${a+1}–${b}</b><span>${TY[k][LG()]}<br><small>${RULE[k][LG()]}</small></span></div>`).join('')}</div></div></section>`;
 $('#eng',app).onclick=()=>{EX={sig:SIG,v,end:Date.now()+MIN*6e4,cur:0,it:build(v)};save('entx',EX);exam(app,v);scrollTo(0,0)};const p=$('#enp',app);if(p)p.onclick=()=>sheet(v)}
const score=()=>EX.it.reduce((s,z)=>s+pts(z),0);
function finish(){stop();EX.done=1;const d=new Date(),H=load('enth',[]);H.push({v:EX.v,s:score(),d:String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')});save('enth',H.slice(-60));stat(EX.it);save('entx',EX)}
function run(app){const L=EX.it,i=EX.cur,z=L[i],left=L.filter(q=>!full(q)).length,s=secs.find(s=>i<s[1]);
 app.innerHTML=`<section class="band"><div class="wrap ol en"><div class="ol-top"><b id="olt"></b><span>${vn(EX.v)} · ${T('Жауапсыз','Без ответа')}: ${left}</span><button class="btn s" id="olf">${T('Аяқтау','Завершить')}</button></div>
 <div class="en-dt">${secs.map(([a,b,k])=>`<div class="ol-dots" title="${TY[k][LG()]}">${L.slice(a,b).map((q,j)=>`<button data-j="${a+j}" class="${a+j===i?'on':''} ${full(q)?'dn':''}">${a+j+1}</button>`).join('')}</div>`).join('')}</div>
 <p class="en-ty">${ICO[s[2]]} ${TY[s[2]][LG()]} <small>· ${max(z)} ${T('балл',max(z)>1?'балла':'балл')}</small></p>${z.y==='x'?ctx(z):''}<div class="ol-q big"><p>${i+1}. ${esc(get(z).q[LG()])} ${hint(z)}</p><div id="eno">${body(z,false)}</div></div>
 <div class="og-nav">${i?`<button class="btn o" data-j="${i-1}">← ${T('Алдыңғы','Назад')}</button>`:'<span></span>'}${i<39?`<button class="btn" data-j="${i+1}">${T('Келесі','Далее')} →</button>`:''}</div><div id="olc"></div></div></section>`;mid(app);
 $$('[data-j]',app).forEach(b=>b.onclick=()=>{EX.cur=+b.dataset.j;save('entx',EX);run(app)});
 $$('#eno [data-k]',app).forEach(b=>b.onclick=()=>{if(set(z,b)){save('entx',EX);run(app)}});
 const end=()=>{finish();exam(app,EX.v);scrollTo(0,0)};
 $('#olf',app).onclick=()=>{if(!left)return end();$('#olc',app).innerHTML=`<div class="ol-res"><span>${T('Жауабы толық емес тапсырма','Заданий без полного ответа')}: ${left}. ${T('Аяқтайсыз ба?','Завершить?')}</span><button class="btn" id="oly1">${T('Иә, аяқтау','Да, завершить')}</button><button class="btn o" id="oly0">${T('Жалғастыру','Продолжить')}</button></div>`;$('#oly1',app).onclick=end;$('#oly0',app).onclick=()=>{$('#olc',app).innerHTML=''};$('#olc',app).scrollIntoView({block:'center'})};
 const tick=()=>{const e=$('#olt',app);if(!e){stop();return}const s=Math.max(0,Math.ceil((EX.end-Date.now())/1000));e.textContent='⏱ '+(s/60|0)+':'+String(s%60).padStart(2,'0');e.classList.toggle('low',s<300);if(!s)end()};stop();tm=setInterval(tick,500);tick()}
let only=0;
function result(app){const L=EX.it,s=score(),by={};L.forEach(z=>{const b=by[z.t]=by[z.t]||[0,0];b[0]+=pts(z);b[1]+=max(z)});
 const B=Object.keys(by).map(t=>[TP[t],by[t]]).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]),bad=L.filter(z=>pts(z)<max(z)).length;
 app.innerHTML=`<section class="band"><div class="wrap ol en">${back()}<div class="ol-start"><h1>${s} / 50</h1><p>${vn(EX.v)}. ${s<5?T('Бейіндік пәннің ең төменгі шегі – 5 балл, әзірге оған жетпеді.','Минимум по профильному предмету – 5 баллов, пока он не набран.'):s<25?T('Негізі бар. Төмендегі тақырыптардан бастап қайталаңыз.','Основа есть. Начните повторение с тем ниже.'):s<40?T('Жақсы нәтиже. Қателерді талдап, әлсіз тақырыптарды бекітіңіз.','Хороший результат. Разберите ошибки и закрепите слабые темы.'):T('Өте жақсы нәтиже!','Отличный результат!')}</p>
 <div class="row ol-c"><button class="btn" id="oln">↺ ${T('Қайта өту','Пройти снова')}</button><a class="btn o" href="#ent">${T('Басқа нұсқа','Другой вариант')}</a></div></div>
 <div class="en-fm">${secs.map(([a,b,k])=>{const Z=L.slice(a,b);return `<div><b>${Z.reduce((n,z)=>n+pts(z),0)}/${Z.reduce((n,z)=>n+max(z),0)}</b><span>${TY[k][LG()]}</span></div>`}).join('')}</div>
 <h2 class="ol-h2">${T('Тақырыптар бойынша','По темам')}</h2><div class="ol-by">${B.map(([t,b])=>bar(t,b[0]/b[1]*100,b[0]+'/'+b[1])).join('')}</div>
 <h2 class="ol-h2">${T('Талдау','Разбор')}</h2><div class="og-bar"><button class="chip ${only?'':'on'}" data-o="0">${T('Барлығы','Все')} · 40</button><button class="chip ${only?'on':''}" data-o="1">${T('Тек қателер','Только ошибки')} · ${bad}</button></div>
 ${L.map((z,i)=>only&&pts(z)===max(z)?'':`${z.y==='x'&&(only?!L.slice(25,i).some(q=>pts(q)<max(q)):i===25)?ctx(z):''}<div class="ol-q"><p>${i+1}. ${esc(get(z).q[LG()])}</p>${body(z,true)}${some(z)?'':`<small class="ol-na">${T('Жауап берілмеген','Нет ответа')}</small>`}${expl(z)}</div>`).join('')}</div></section>`;
 $$('[data-o]',app).forEach(b=>b.onclick=()=>{only=+b.dataset.o;const y=scrollY;result(app);scrollTo(0,y)});
 $('#oln',app).onclick=()=>{const v=EX.v;EX=null;save('entx',null);exam(app,v);scrollTo(0,0)}}

/* ——— Қағаз нұсқа: тапсырмалар, жауап парағы, мұғалімге кілт ——— */
function sheet(v){const l=LG(),L=build(v),key=z=>{const at=k=>AB[z.ord.indexOf(k)];return z.y==='s'?`1–${at(0)}, 2–${at(1)}`:z.y==='m'?z.ord.map((k,j)=>k<get(z).n?AB[j]:'').join(''):at(0)};
 const q=(z,i)=>{const D=get(z);return `${secs.some(s=>s[0]===i)?(([a,b,k])=>`<h2>${a+1}–${b}. ${TY[k][l]} <small>(${RULE[k][l]})</small></h2>`)(secs.find(s=>s[0]===i)):''}${i===25?ctx(z):''}<div class="q"><b>${i+1}. ${esc(D.q[l])}</b>${z.y==='s'?`<div>1) ${esc(D.l[l][0])}<br>2) ${esc(D.l[l][1])}</div>`:''}<div class="o">${z.ord.map((k,j)=>`${AB[j]}) ${esc(D.o[l][k])}`).join('<br>')}</div></div>`};
 const css=`@page{size:A4;margin:12mm}body{font:10pt/1.36 Arial,sans-serif;color:#111;margin:0}h1{font-size:14pt;margin:0 0 4px}h2{font-size:11.5pt;margin:12px 0 6px;break-after:avoid}h2 small{font-weight:400;font-size:9pt}.h{border-bottom:2px solid #444;padding-bottom:6px;margin-bottom:8px}.c{columns:2;column-gap:8mm}.q{break-inside:avoid;margin:0 0 9px}.o{margin-top:2px}.en-cx{break-inside:avoid;border:1px solid #888;padding:6px 8px;margin:0 0 9px}.en-cx p{margin:3px 0 6px}table{border-collapse:collapse;font-size:8.5pt}td,th{border:1px solid #888;padding:2px 5px;text-align:left}.en-g{width:100%}.en-g text{font:13px Arial}.k{break-before:page}.k p{margin:0 0 4px;font-size:9.5pt;break-inside:avoid}.a td{width:12mm;height:7mm;text-align:center}.a td:nth-child(odd){background:#eee;width:8mm}`;
 const cell=i=>`<td>${i+1}</td><td></td>`,grid=`<table class="a">${Array.from({length:10},(_,r)=>`<tr>${[0,10,20,30].map(c=>cell(c+r)).join('')}</tr>`).join('')}</table>`;
 const html=`<div class="h"><h1>${T('Сынақ ҰБТ, биология','Пробный ЕНТ, биология')} · ${vn(v)}</h1>${T('Аты-жөні','Ф.И.')}: __________________________ ${T('Сынып','Класс')}: ______ ${T('Күні','Дата')}: __________ · ${MIN} ${T('мин','мин')} · 50 ${T('балл','баллов')}</div><div class="c">${L.map(q).join('')}</div>
 <div class="k"><h1>${T('Жауап парағы','Бланк ответов')} · ${vn(v)}</h1><p>${T('Аты-жөні','Ф.И.')}: __________________________ ${T('Балл','Балл')}: ______ / 50</p><p>${T('31–35: екі әріпті ретімен жазыңыз (мысалы, BD). 36–40: барлық дұрыс әріпті жазыңыз.','31–35: запишите две буквы по порядку (например, BD). 36–40: запишите все верные буквы.')}</p>${grid}</div>
 <div class="k"><h1>${T('Жауаптары (мұғалімге)','Ответы (для учителя)')} · ${vn(v)}</h1><div class="c">${L.map((z,i)=>`<p><b>${i+1}. ${key(z)}</b>${get(z).ex?' – '+esc(get(z).ex[l]):` – ${T('мақсат','цель')} ${z.c}`}</p>`).join('')}</div></div>`;
 if(!window.TEACH.print(html,css,T('ҰБТ биология ','ЕНТ биология ')+v)){const s=$('#app .ol-start');if(s&&!$('.ol-np',s)){const n=document.createElement('p');n.className='note ol-np';n.textContent=T('Басып шығару компьютерде жұмыс істейді: BioSabaq сайтын ашыңыз.','Печать работает на компьютере: откройте сайт BioSabaq.');s.append(n)}}}

window.ENTX={build,pts,get,pool,sheet,find};
/* Телефонда таңдалған түйме жолақтың ортасында тұрады */
const mid=app=>$$('.en-sb,.en-dt',app).forEach(w=>{const b=$('.on',w);if(b&&w.scrollWidth>w.clientWidth)w.scrollLeft+=b.getBoundingClientRect().left-w.getBoundingClientRect().left-w.clientWidth/2+b.offsetWidth/2});
window.vEnt=function(app,h){let m;if((m=/^ent-t-(\w+)$/.exec(h)))return topic(app,m[1]);if((m=/^ent-k-(\w)$/.exec(h)))return kind(app,m[1]);if((m=/^ent-v-(\d+)$/.exec(h)))return exam(app,+m[1]);hub(app)};
})();

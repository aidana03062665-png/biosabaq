/* «Сынып чемпионаты»: 2–6 топ, бір сұраққа барлығы бірдей жауап береді (A/B/C/D парағын көтереді), мұғалім жауаптарын тақтада белгілейді.
   Сұрақтар – games.js ішіндегі pool() (мақсат тесттері). Ұпай сақталмайды, әрқашан жауаптардан есептеледі (score), сондықтан
   жауап ашылғаннан кейін де қате басылған белгіні түзетуге болады. Ойын bios_champ ішінде сақталады: бет жаңарса, жалғастыруға болады. */
(function(){
'use strict';
const {$,$$,T,LG,esc,shuf,snd,confetti,later,every,calm,GS}=GM;
const KEY='bios_champ',KSET='bios_champ_set',ABC='ABCD',PT=10;
const TEAMS=[['🦅','Қырандар','Орлы','#5f7d9c'],['🐆','Барыстар','Барсы','#b0683f'],['🐎','Тұлпарлар','Скакуны','#3f7885'],['🐺','Бөрілер','Волки','#9c5a70'],['🦉','Үкілер','Совы','#8a6c28'],['🐏','Арқарлар','Архары','#6f6a9a']];
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const O=Object.assign({t:4,n:10,s:30,nm:[]},load(KSET)||{});if(!Array.isArray(O.nm))O.nm=[];O.t=Math.min(6,Math.max(2,+O.t||4));
const nm=(i,L)=>((L||O.nm)[i])||T(TEAMS[i][1],TEAMS[i][2]);
const saved=()=>{const s=load(KEY);return s&&s.v===1&&Array.isArray(s.L)&&s.k<s.L.length?s:null};
/* ---- Сұрақ таңдау: таңдалған мақсат бірінші, әр мақсаттан кезекпен, бұрын шықпағандары алдымен ---- */
const used=new Set(),okRow=x=>x.r&&x.r[2]&&x.r[2].length===4&&(!x.r[3]||x.r[3].length===4);
function choose(P,n){const by={},out=[];shuf(P.filter(okRow)).sort((a,b)=>used.has(a.r[0])-used.has(b.r[0])).forEach(x=>(by[x.c]=by[x.c]||[]).push(x));
 if(GS.c&&by[GS.c])out.push(...by[GS.c].splice(0,n));
 const K=shuf(Object.keys(by));let any=true;while(out.length<n&&any){any=false;for(const c of K)if(by[c].length&&out.length<n){out.push(by[c].shift());any=true}}
 return out.map(x=>({r:x.r.slice(0,4),c:x.c,sec:x.sec,p:shuf([0,1,2,3])}))}
const txt=q=>String((LG()&&q.r[1])||q.r[0]),opt=(q,i)=>String(((LG()&&q.r[3])||q.r[2])[q.p[i]]),right=q=>q.p.indexOf(0);
const plays=(q,t)=>!q.tie||q.tie.indexOf(t)>=0;
const gain=(S,j,t)=>{const q=S.L[j],a=S.a[j];return a&&plays(q,t)&&a[t]===right(q)?(q.tie?1:S.x2[t]===j?PT*2:PT):0};
const last=S=>S.k-(S.open?0:1);
const score=S=>{const m=last(S);return S.tm.map((_,t)=>{let s=0;for(let j=0;j<=m;j++)s+=gain(S,j,t);return s})};
const place=(sc,t)=>1+sc.filter(v=>v>sc[t]).length;
/* ---- Баптау беті ---- */
function setup(A,P){const N=P.filter(okRow).length;
 const seg=(id,L,v,f)=>`<div class="gm-seg">${L.map(n=>`<button data-${id}="${n}" class="${n===v?'on':''}" aria-pressed="${n===v}">${f?f(n):n}</button>`).join('')}</div>`;
 if(N<4){A.innerHTML=`<p class="gm-msg">${T('Бұл таңдауда сұрақ аз. Басқа тоқсанды немесе «Барлығы» таңдаңыз.','В этом выборе мало вопросов. Возьмите другую четверть или «Все».')}</p>`;return}
 A.innerHTML=`<div class="ch-set"><ol class="ch-how"><li>${T('Сыныпты топтарға бөліңіз. Әр топқа A, B, C, D парақтары беріледі.','Разделите класс на команды. Каждой команде дайте листы A, B, C, D.')}</li><li>${T('Сұрақ шығады, топ ақылдасады, уақыт біткенде бәрі парағын бірге көтереді.','Появляется вопрос, команда советуется, по сигналу все поднимают лист одновременно.')}</li><li>${T('Мұғалім әр топтың әрпін басып, жауапты ашады. Ұпай өзі есептеледі.','Учитель отмечает букву каждой команды и открывает ответ. Баллы считаются сами.')}</li><li>${T('Дұрыс жауап – 10 ұпай. Әр топ бір ойында бір рет ×2 ала алады: жауап дұрыс болса, 20 ұпай.','Верный ответ – 10 баллов. Один раз за игру команда может взять ×2: за верный ответ будет 20.')}</li></ol>
 <div class="ch-row"><b>${T('Топ саны','Команд')}</b>${seg('t',[2,3,4,5,6],O.t)}</div>
 <div class="ch-names">${TEAMS.slice(0,O.t).map((x,i)=>`<label style="--k:${x[3]}"><i>${x[0]}</i><input data-nm="${i}" maxlength="16" value="${esc(nm(i))}" aria-label="${T('Топ атауы','Название команды')} ${i+1}"></label>`).join('')}</div>
 <div class="ch-row"><b>${T('Сұрақ саны','Вопросов')}</b>${seg('n',[5,10,15,20],O.n)}${N<O.n?`<span class="note">${T('қазір бары','сейчас есть')}: ${N}</span>`:''}</div>
 <div class="ch-row"><b>${T('Ойлану уақыты','Время на ответ')}</b>${seg('s',[20,30,45,60,0],O.s,n=>n?n+' '+T('сек','сек'):T('шексіз','без лимита'))}</div>
 <div class="ch-go"><button class="gm-btn" id="chgo">▶ ${T('Бастау','Начать')}</button><button class="gm-btn o" id="chpr">🖨 ${T('Жауап парақтарын басып шығару','Распечатать листы A, B, C, D')}</button></div><p class="gm-msg" id="chm"></p></div>`;
 const keep=()=>{$$('[data-nm]',A).forEach(e=>{const i=+e.dataset.nm,v=e.value.trim();O.nm[i]=v===TEAMS[i][1]||v===TEAMS[i][2]?'':v});put(KSET,O)};
 ['t','n','s'].forEach(k=>$$('[data-'+k+']',A).forEach(b=>b.onclick=()=>{keep();O[k]=+b.dataset[k];put(KSET,O);setup(A,P)}));
 $$('[data-nm]',A).forEach(e=>e.onchange=keep);
 $('#chpr',A).onclick=()=>{keep();if(!cards())$('#chm',A).textContent=T('Телефон қосымшасында басып шығару жоқ. Сайтты компьютерден ашыңыз немесе әріптерді қағазға жазыңыз.','В приложении на телефоне печати нет. Откройте сайт на компьютере или напишите буквы на листах.')};
 $('#chgo',A).onclick=()=>{keep();const L=choose(P,O.n+5),n=Math.min(O.n,L.length),S={v:1,g:GS.g,ttl:$$('.gm-sub').map(e=>e.textContent)[0]||'',s:O.s,tm:Array.from({length:O.t},(_,i)=>O.nm[i]||''),L:L.slice(0,n),ex:L.slice(n),n,k:0,open:false,a:[],x2:Array(O.t).fill(-1)};ask(A,S,P)}}
/* Әр топқа бір А4 парағы: төртке қиып алады */
function cards(){if(!window.TEACH||!TEACH.print)return false;
 const h=TEAMS.slice(0,O.t).map((x,i)=>`<section>${ABC.split('').map(c=>`<div><b>${c}</b><span>${x[0]} ${esc(nm(i))}</span></div>`).join('')}</section>`).join('');
 return TEACH.print(h,`@page{size:A4;margin:8mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif}section{height:278mm;page-break-after:always;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}section:last-child{page-break-after:auto}div{border:1px dashed #999;display:flex;flex-direction:column;align-items:center;justify-content:center}b{font-size:92mm;line-height:1}span{font-size:7mm;margin-top:6mm}`,T('Жауап парақтары','Листы для ответов'))}
/* ---- Сұрақ ---- */
function ask(A,S,P){const j=S.k,q=S.L[j],a=S.a[j]=S.a[j]||Array(S.tm.length).fill(-1),R=right(q);used.add(q.r[0]);put(KEY,S);
 A.innerHTML=`<div class="ch"><div class="ch-top"><span class="qx-n">${q.tie?'⚡ '+T('Шешуші сұрақ','Решающий вопрос'):(j+1)+' / '+S.n}</span>${S.s?`<i class="ch-bar"><em></em></i><button class="ch-tm" aria-label="${T('Уақытты тоқтату немесе жалғастыру','Пауза или продолжить')}"></button>`:'<i class="ch-bar off"></i>'}</div>
 <div class="ch-q">${q.sec?`<span class="gm-tag">${esc(q.sec)}</span>`:''}<h2>${esc(txt(q))}</h2></div>
 <ol class="ch-o">${[0,1,2,3].map(i=>`<li data-o="${i}"><b>${ABC[i]}</b><span>${esc(opt(q,i))}</span></li>`).join('')}</ol>
 <div class="ch-mid"><span id="chs" aria-live="polite"></span><button class="gm-btn" id="chn"></button></div>
 <div class="ch-tms" style="--n:${S.tm.length};--h:${Math.ceil(S.tm.length/2)}">${S.tm.map((_,t)=>`<div class="ch-t ${plays(q,t)?'':'out'}" data-t="${t}" style="--k:${TEAMS[t][3]}"><div class="ch-n"><i>${TEAMS[t][0]}</i><span>${esc(nm(t,S.tm))}</span><b></b></div><div class="ch-l">${[0,1,2,3].map(i=>`<button data-l="${i}" aria-label="${esc(nm(t,S.tm))}: ${ABC[i]}">${ABC[i]}</button>`).join('')}</div><button class="ch-x"></button></div>`).join('')}</div></div>`;
 let tick=0,left=S.s,end=0,run=false;
 const say=s=>{$('#chs',A).textContent=s};
 const draw=()=>{const sc=score(S);$$('.ch-t',A).forEach(e=>{const t=+e.dataset.t,g=S.open?gain(S,j,t):0,pl=plays(q,t);
   $('.ch-n b',e).innerHTML=sc[t]+(g?`<small>+${g}</small>`:'');$$('.ch-l button',e).forEach(b=>{const i=+b.dataset.l,on=a[t]===i;b.className=on?(S.open?(i===R?'on ok':'on no'):'on'):'';b.disabled=!pl;b.setAttribute('aria-pressed',on)});
   const x=$('.ch-x',e),u=S.x2[t];x.hidden=!!q.tie;x.className='ch-x'+(u===j?' on':'');x.disabled=S.open||(u>=0&&u!==j);x.textContent=u===j?T('×2 қосулы','×2 включено'):u>=0?T('×2 қолданылды','×2 использовано'):T('×2 қою','Взять ×2');
   e.classList.toggle('lead',sc[t]>0&&place(sc,t)===1)});
  if(S.open)$$('.ch-o li',A).forEach(e=>e.classList.add(+e.dataset.o===R?'ok':'dim'));
  $('#chn',A).textContent=S.open?(j+1<S.L.length?T('Келесі сұрақ','Следующий вопрос'):T('Нәтижені көру','Показать итог'))+' →':T('Жауапты ашу','Открыть ответ')};
 const time=()=>{const b=$('.ch-tm',A);if(!b)return;b.textContent=(run?'':left>0&&!S.open?'▶ ':'')+Math.ceil(left);b.classList.toggle('hot',left<=5);$('.ch-bar em',A).style.width=left/S.s*100+'%'};
 const stop=()=>{if(run)left=Math.max(0,(end-Date.now())/1000);run=false;clearInterval(tick);time()};
 const go=()=>{if(!S.s||S.open||left<=0)return;run=true;end=Date.now()+left*1000;clearInterval(tick);let was=Math.ceil(left);tick=every(()=>{left=Math.max(0,(end-Date.now())/1000);const c=Math.ceil(left);if(c<was&&c<=5&&c>0)snd('tick');was=c;if(left<=0){stop();snd('win');say(T('Уақыт бітті! Парақтарды көтеріңіз.','Время вышло! Поднимаем листы.'));return}time()},250);time()};
 if(S.s){$('.ch-tm',A).onclick=()=>{if(S.open)return;if(run)stop();else go()}}
 $$('.ch-l button',A).forEach(b=>b.onclick=()=>{const t=+b.closest('.ch-t').dataset.t,i=+b.dataset.l;a[t]=a[t]===i?-1:i;put(KEY,S);if(!S.open)snd('tick');draw();
  if(!S.open&&a.every((v,z)=>v>=0||!plays(q,z))){stop();say(T('Барлық топ жауап берді.','Ответили все команды.'))}});
 $$('.ch-x',A).forEach(b=>b.onclick=()=>{const t=+b.closest('.ch-t').dataset.t;if(S.open)return;S.x2[t]=S.x2[t]===j?-1:j;put(KEY,S);draw()});
 const said=()=>{const n=a.filter((v,t)=>v===R&&plays(q,t)).length;say(n?T('Дұрыс жауап берген топтар саны: ','Верно ответили команд: ')+n:T('Бұл жолы ешкім таппады.','В этот раз никто не угадал.'))};
 $('#chn',A).onclick=()=>{if(!S.open){stop();S.open=true;put(KEY,S);draw();time();const any=a.some((v,t)=>v===R&&plays(q,t));snd(any?'ok':'no');said();return}
  S.k++;S.open=false;if(S.k<S.L.length)ask(A,S,P);else fin(A,S,P)};
 if(S.open)said();else say(S.s?'':T('Ақылдасыңыз да, парақты бірге көтеріңіз.','Посоветуйтесь и поднимите листы вместе.'));
 draw();if(!S.open)go();time();const pl=$('.ch',A);if(pl.getBoundingClientRect().top<0)pl.scrollIntoView({block:'start'})}
/* ---- Қорытынды ---- */
function fin(A,S,P){try{localStorage.removeItem(KEY)}catch(e){}
 const sc=score(S),mx=Math.max.apply(null,sc),W=sc.map((v,t)=>v===mx?t:-1).filter(t=>t>=0),ord=sc.map((_,t)=>t).sort((a,b)=>sc[b]-sc[a]);
 const hit=t=>S.L.filter((q,j)=>!q.tie&&S.a[j]&&S.a[j][t]===right(q)).length;
 const hard=S.L.map((q,j)=>({q,n:S.a[j]?S.a[j].filter(v=>v===right(q)).length:0})).filter(x=>!x.q.tie&&x.n*2<S.tm.length);
 const tie=mx>0&&W.length>1&&S.ex.length>0;
 A.innerHTML=`<div class="ch-fin"><h2>${mx===0?T('Ойын аяқталды','Игра окончена'):W.length>1?T('Тең түсті: ','Ничья: ')+W.map(t=>esc(nm(t,S.tm))).join(', '):`🏆 ${T('Жеңімпаз: ','Победители: ')}${esc(nm(W[0],S.tm))}`}</h2>
 <div class="ch-rank">${ord.map(t=>`<div class="ch-rk ${mx&&sc[t]===mx?'one':''}" style="--k:${TEAMS[t][3]}"><b>${place(sc,t)}</b><i>${TEAMS[t][0]}</i><span>${esc(nm(t,S.tm))}<small>${T('дұрыс жауап','верных ответов')}: ${hit(t)} / ${S.n}</small></span><u><em style="width:${mx?sc[t]/mx*100:0}%"></em></u><strong>${sc[t]}</strong></div>`).join('')}</div>
 <div class="ch-go">${tie?`<button class="gm-btn" id="cht">⚡ ${T('Шешуші сұрақ','Решающий вопрос')}</button>`:''}<button class="gm-btn ${tie?'o':''}" id="chr">↺ ${T('Жаңа ойын','Новая игра')}</button></div>
 ${hard.length?`<div class="ch-hard"><h3>${T('Қайталап алған жөн','Стоит повторить')}</h3><p class="note">${T('Бұл сұрақтарға топтардың жартысынан азы дұрыс жауап берді.','На эти вопросы верно ответили меньше половины команд.')}</p>${hard.map(({q})=>`<div><p>${esc(txt(q))}</p><b>${esc(opt(q,right(q)))}</b> <a href="#og-${esc(q.c)}">${T('Сабақты ашу','Открыть урок')} ${esc(q.c)} →</a></div>`).join('')}</div>`:''}</div>`;
 if(mx>0&&!tie)later(confetti,100);
 $('#chr',A).onclick=()=>setup(A,P);
 if(tie)$('#cht',A).onclick=()=>{const q=S.ex.shift();q.tie=W;S.L.push(q);S.open=false;ask(A,S,P)};window.scrollTo(0,0)}
/* ---- Ойындар бетіндегі карточка ---- */
let resume=false;
window.CHAMP={card(){const s=saved();return `<div class="ch-card"><i>🏆</i><div><h2>${T('Сынып чемпионаты','Чемпионат класса')}</h2><p>${T('2–6 топ, бүкіл сынып бірден ойнайды. Сұрақтар жоғарыда таңдалған тақырыптан алынады.','2–6 команд, играет сразу весь класс. Вопросы берутся из темы, выбранной выше.')}</p></div><div class="ch-cb"><button class="gm-btn" data-ch="0">▶ ${T('Ойнау','Играть')}</button>${s?`<button class="gm-btn o" data-ch="1">${T('Жалғастыру','Продолжить')} (${s.tm.length} ${T('топ','ком.')}, ${Math.min(s.k+1,s.n)}/${s.n})</button>`:''}</div></div>`},
 bind(app,open){$$('[data-ch]',app).forEach(b=>b.onclick=()=>{resume=b.dataset.ch==='1';open()})}};
GM.add('champ','🏆',['Сынып чемпионаты','Чемпионат класса'],['',''],'#4c6b58',()=>true,(A,_,P)=>{const s=resume&&saved();resume=false;if(!s){setup(A,P);return}$$('.gm-sub').forEach(e=>e.textContent=s.ttl);ask(A,s,P)});
})();

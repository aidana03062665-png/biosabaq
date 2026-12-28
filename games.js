/* Ойындар мен викториналар: 8 режим, 5–11 сыныптың оқу мақсаттары бойынша (OG, KTPL, TB). Жаңа 6 викторина – quizx.js, «Сынып чемпионаты» – champ.js (GM.add арқылы).
   Таймер тек every/later/raf арқылы: ойыннан шыққанда stopAll() бәрін тоқтатады, ескі ойын артта жұмыс істеп қалмайды */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const B=()=>window.BS,LG=()=>B().lg(),esc=s=>B().esc(s),T=(k,r)=>LG()?r:k;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let AC=null;const snd=k=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.connect(g);g.connect(AC.destination);
 const seq={ok:[[660,0],[880,.09],[1320,.18]],no:[[220,0],[180,.12]],win:[[523,0],[659,.12],[784,.24],[1047,.36],[1319,.5]],tick:[[900,0]]}[k]||[[440,0]];o.type=k==='no'?'sawtooth':'triangle';
 seq.forEach(([f,d])=>o.frequency.setValueAtTime(f,t+d));const e=seq[seq.length-1][1]+.22;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(k==='tick'?.05:.18,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+e);o.start(t);o.stop(t+e+.05)}catch(e){}};
let RUN=0,timers=[],rafs=0;
const every=(f,ms)=>{const id=setInterval(f,ms);timers.push(()=>clearInterval(id));return id},later=(f,ms)=>{const n=RUN,id=setTimeout(()=>{if(n===RUN)f()},ms);timers.push(()=>clearTimeout(id));return id};
const raf=f=>{const n=RUN;return requestAnimationFrame(t=>{if(n===RUN)f(t)})};
const calm=()=>{if(window.__LITE)return true;try{return localStorage.getItem('bs_lite')==='1'||matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
const confetti=()=>{if(calm()){snd('win');return}$$('.gm-conf').forEach(x=>x.remove());const c=document.createElement('canvas'),kk=Math.min(1,1280/innerWidth);c.className='gm-conf';c.width=innerWidth*kk;c.height=innerHeight*kk;(fsEl()||document.body).appendChild(c);const x=c.getContext('2d');const P=Array.from({length:110},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,v:2+Math.random()*4,a:Math.random()*6,s:6+Math.random()*8,c:['#e3c77c','#4f8f6c','#5f7d9c','#b0677f','#4c6b58','#c47653'][Math.random()*6|0]}));let n=0;
 const f=()=>{x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.y+=p.v;p.x+=Math.sin(p.a+n/20)*1.5;x.save();x.translate(p.x,p.y);x.rotate(p.a+n/10);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++n<200)raf(f);else c.remove()};f();snd('win')};
const GS={g:8,q:0,c:'',mode:null,n:10,solo:false};
try{Object.assign(GS,JSON.parse(localStorage.getItem('bios_games')||'{}'));GS.mode=null}catch(e){}
const save=()=>{try{localStorage.setItem('bios_games',JSON.stringify({g:GS.g,q:GS.q,c:GS.c,n:GS.n,solo:GS.solo,t:teamsN}))}catch(e){}};
function goals(){const L=B().ogList(GS.g);return GS.q?L.filter(x=>x.q===GS.q):L}
function pool(){const G=((window.OG||{})[GS.g]||{}).goals||{},l=LG()?1:0,out=[],seen=new Set();
 const gs=GS.c?[GS.c]:goals().map(x=>x.c),sec={};B().ogList(GS.g).forEach(x=>sec[x.c]=x.sec||'');
 const bad=q=>/^\S{1,3}\s*[–—-]\s/.test(q); /* «К – бұл:» сияқты үзінді ойында түсініксіз */
 gs.forEach(c=>{const x=G[c];if(!x)return;const qs=(x.q||[]).slice();if(x.tb&&window.TB&&TB[x.tb])qs.push(...TB[x.tb]);
  qs.forEach(r=>{if(!r||!r[2+l]||r[2+l].length<2)return;const q=String(r[l]||r[0]),o=r[2+l].map(String);if(seen.has(q)||bad(q))return;seen.add(q);out.push({q,o,c,sec:sec[c],r})})});
 if(GS.c&&out.length<12){const me=B().ogList(GS.g).find(x=>x.c===GS.c);const near=B().ogList(GS.g).filter(x=>me&&x.q===me.q&&x.c!==GS.c);
  for(const n of near){if(out.length>=16)break;const x=G[n.c];if(!x)continue;(x.q||[]).concat(x.tb&&window.TB&&TB[x.tb]?TB[x.tb]:[]).forEach(r=>{if(!r||!r[2+l]||out.length>=16)return;const q=String(r[l]||r[0]);if(seen.has(q)||bad(q))return;seen.add(q);out.push({q,o:r[2+l].map(String),c:n.c,sec:sec[n.c],r})})}}
 return out}
function model(){const G=((window.OG||{})[GS.g]||{}).goals||{};const gs=GS.c?[GS.c]:goals().map(x=>x.c);const ms=[];gs.forEach(c=>{const x=G[c];if(x&&x.m&&!ms.find(m=>m[0]===x.m))ms.push([x.m,x.s||'',x.t?x.t[LG()?1:0]:c])});return ms}
const mix=q=>{const idx=shuf([0,1,2,3].slice(0,q.o.length));return {q:q.q,sec:q.sec,o:idx.map(i=>q.o[i]),a:idx.indexOf(0),ans:q.o[0]}};
const tag=q=>q.sec?`<span class="gm-tag">${esc(q.sec)}</span>`:'';
const MODES=[
 ['tug','⚔️',['Екі топ жарысы','Битва двух команд'],['Бір тақтада екі топ: кім бірінші дұрыс басады — арқан соған тартылады','Две команды на одной доске: кто первым ответит верно — тянет канат'],'#5f7d9c'],
 ['cards','🃏',['Сұрақ карточкалары','Карточки с вопросами'],['Нөмірлі карточканы таңдап, аударып, жауабын тексеру','Выбираешь карточку, отвечаешь, переворачиваешь'],'#4c6b58'],
 ['tf','✅',['Дұрыс па, бұрыс па?','Верно или неверно?'],['Тұжырымды оқып, қол көтеріп жауап беру','Читаем утверждение, отвечаем поднятием руки'],'#4f8f6c'],
 ['match','🔗',['Сәйкестендіру','Найди пару'],['Сұрақты жауабымен жалғау — уақытқа','Соедини вопрос с ответом — на время'],'#c47653'],
 ['wheel','🎡',['Сәттілік дөңгелегі','Колесо удачи'],['Дөңгелекті айналдыр — сұрақ кездейсоқ түседі','Крути колесо — вопрос выпадает случайно'],'#b0677f'],
 ['mill','💰',['Миллионер','Миллионер'],['10 сұрақ, ұпай баспалдағы, «50/50» көмегі','10 вопросов, лестница баллов, подсказка «50/50»'],'#d3a550'],
 ['ana','🔤',['Сөз құрастыр','Собери слово'],['Шашылған әріптерден биологиялық терминді құрау','Собери биологический термин из букв'],'#4c6b58'],
 ['find','🧊',['3D модельден тап','Найди на 3D-модели'],['Топтар кезекпен мүшенің бөлігін 3D-де көрсетеді','Команды по очереди находят часть органа в 3D'],'#3f5a4a']];
let teamsN=['',''];const TN=i=>teamsN[i]||T((i+1)+'-топ',(i+1)+'-я команда');try{const o=JSON.parse(localStorage.getItem('bios_games')||'{}');if(Array.isArray(o.t)&&o.t.length===2)teamsN=o.t.map((n,i)=>n===(i+1)+'-топ'?'':String(n||''))}catch(e){}
function hub(app){const l=LG()?1:0,QN=B().QN||['I','II','III','IV'];const gl=goals();if(GS.c&&!gl.find(x=>x.c===GS.c))GS.c='';const P=pool();
 app.innerHTML=`<section class="band"><div class="wrap"><div class="gm-head"><div><h1>🎮 ${T('Ойындар мен викториналар','Игры и викторины')}</h1><p>${T('Сабақтың кез келген кезеңінде — тақтада, топпен. Оқушыларға телефон керек емес.','На любом этапе урока — на доске, командами. Телефоны ученикам не нужны.')}</p></div></div>
 <div class="gm-pick"><div class="gm-seg">${B().GRADES.map(g=>`<button data-g="${g}" class="${g===GS.g?'on':''}">${g} ${T('сынып','класс')}</button>`).join('')}</div>
 <div class="gm-seg">${[0,1,2,3,4].map(q=>`<button data-q="${q}" class="${q===GS.q?'on':''}">${q?QN[q-1]+' '+T('тоқсан','четв.'):T('Барлығы','Все')}</button>`).join('')}</div>
 <select id="gmc"><option value="">${T('Барлық оқу мақсаттары','Все цели обучения')} (${gl.length})</option>${gl.map(x=>`<option value="${x.c}" ${x.c===GS.c?'selected':''}>${x.c} — ${esc(x.d?x.d.t[l]:x.c)}</option>`).join('')}</select>
 <span class="gm-cnt">${P.length} ${T('сұрақ','вопросов')}</span></div>
 ${window.CHAMP?CHAMP.card():''}
 <div class="gm-pick gm-set"><div class="gm-seg"><button data-solo="0" class="${GS.solo?'':'on'}">👥 ${T('Екі топ','Две команды')}</button><button data-solo="1" class="${GS.solo?'on':''}">👤 ${T('Жеке','Один игрок')}</button></div><input id="tn0" value="${esc(TN(0))}" maxlength="18" aria-label="team 1" class="t0"><b>vs</b><input id="tn1" value="${esc(TN(1))}" maxlength="18" aria-label="team 2" class="t1"><span style="margin-inline-start:auto">${T('Сұрақ саны','Число вопросов')}:</span><div class="gm-seg">${[5,10,15,20].map(n=>`<button data-n="${n}" class="${n===GS.n?'on':''}">${n}</button>`).join('')}</div></div>
 <div class="gm-note" id="gmn" hidden></div>${[[true,T('Жаңа викториналар','Новые викторины')],[false,T('Сабақ сұрақтары бойынша ойындар','Игры по вопросам уроков')]].map(([nw,h])=>{const M=MODES.filter(m=>m[0]!=='champ'&&!!m[5]===nw&&!(GS.solo&&(m[0]==='tug'||m[0]==='cards'))&&(!m[5]||m[5](GS.g)));return M.length?`<h2 class="gm-h">${h}</h2><div class="gm-modes ${nw?'nw':''}">${M.map(m=>`<button data-m="${m[0]}" style="--c:${m[4]}"><i>${m[1]}</i><b>${esc(m[2][l])}</b><small>${esc(m[3][l])}</small></button>`).join('')}</div>`:''}).join('')}
 <p class="note" style="margin-top:14px"><a href="#quiz0">${T('Бұрынғы викторина (5–11 сынып тақырыптары бойынша) →','Прежняя викторина (по темам 5–11 классов) →')}</a></p></div></section>`;
 $$('[data-g]',app).forEach(b=>b.onclick=()=>{GS.g=+b.dataset.g;GS.c='';save();hub(app)});
 $$('[data-q]',app).forEach(b=>b.onclick=()=>{GS.q=+b.dataset.q;GS.c='';save();hub(app)});
 $('#gmc',app).onchange=e=>{GS.c=e.target.value;save();hub(app)};
 if(window.CHAMP)CHAMP.bind(app,()=>play(app,'champ',P));
 $$('[data-solo]',app).forEach(b=>b.onclick=()=>{GS.solo=b.dataset.solo==='1';save();hub(app)});$$('[data-n]',app).forEach(b=>b.onclick=()=>{GS.n=+b.dataset.n;save();hub(app)});[0,1].forEach(i=>$('#tn'+i,app).onchange=e=>{const v=e.target.value.trim();teamsN[i]=v===T((i+1)+'-топ',(i+1)+'-я команда')?'':v;save();e.target.value=TN(i)});
 $$('[data-m]',app).forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(m!=='find'&&!MODES.find(x=>x[0]===m)[5]&&P.length<4){const n=$('#gmn',app);n.hidden=false;n.textContent=T('Бұл таңдауда сұрақ аз. Тоқсанды немесе «Барлығы» таңдаңыз.','Мало вопросов. Выберите четверть или «Все».');n.scrollIntoView({block:'center'});return}play(app,m,P)})}
function frame(app,m,title){const l=LG()?1:0,M=MODES.find(x=>x[0]===m);
 app.innerHTML=`<section class="gm-play" style="--c:${M[4]}"><div class="gm-top"><button class="gm-back">← ${T('Ойындар','Игры')}</button><h2>${M[1]} ${esc(M[2][l])}</h2><span class="gm-sub">${esc(title||'')}</span><button class="gm-fs" title="Full screen">⛶</button></div><div class="gm-area" id="gma"></div></section>`;
 $('.gm-back',app).onclick=()=>{stopAll();hub(app)};const pl=$('.gm-play',app),fs=$('.gm-fs',app),rq=pl.requestFullscreen||pl.webkitRequestFullscreen;if(!rq)fs.hidden=true;fs.onclick=()=>{try{const p=fsEl()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):rq.call(pl);if(p&&p.catch)p.catch(()=>{})}catch(e){}};window.scrollTo(0,0);return $('#gma',app)}
const stopAll=()=>{RUN++;timers.forEach(f=>f());timers=[];$$('.gm-conf').forEach(x=>x.remove());if(curV){try{curV.dispose()}catch(e){}curV=null}};let curV=null;
const X={};
function play(app,m,P){stopAll();const gl=goals(),title=GS.c?GS.c:`${GS.g} ${T('сынып','класс')}${GS.q?' · '+(B().QN||[])[GS.q-1]+' '+T('тоқсан','четв.'):''}`;const A=frame(app,m,title);const Q=shuf(P);(({tug,cards,tf,match,wheel,mill,ana,find})[m]||X[m])(A,(m==='match'||m==='ana')?Q:Q.slice(0,GS.n),Q)}
/* 1. Екі топ жарысы */
function tug(A,P){let k=0,pos=0,sc=[0,0];const N=5;
 const draw=()=>{if(Math.abs(pos)>=N||k>=P.length){const w=pos<0?0:pos>0?1:(sc[0]>sc[1]?0:sc[1]>sc[0]?1:-1);if(w>=0)later(confetti,100);A.innerHTML=`<div class="gm-win">🏆<h2>${w<0?T('Тең түсті!','Ничья!'):esc(TN(w))+' '+T('жеңді!','– победа!')}</h2><p>${esc(TN(0))}: ${sc[0]} · ${esc(TN(1))}: ${sc[1]}</p><button class="gm-btn" id="again">↺ ${T('Қайта ойнау','Играть снова')}</button></div>`;$('#again',A).onclick=()=>tug(A,shuf(P));return}
  const q=mix(P[k]),qb=mix(P[k]);let lock=[false,false],done=false;
  A.innerHTML=`<div class="tg-q">${tag(q)}<small>${k+1}</small>${esc(q.q)}</div>
  <div class="tg-rope"><span class="tg-t a">${esc(TN(0))} · ${sc[0]}</span><div class="tg-line"><i style="left:${50+pos/N*45}%">🪢</i>${Array.from({length:2*N+1},(_,i)=>`<b class="${i===N?'mid':''}" style="left:${i/(2*N)*90+5}%"></b>`).join('')}</div><span class="tg-t b">${sc[1]} · ${esc(TN(1))}</span></div>
  <div class="tg-sides">${[q,qb].map((x,s)=>`<div class="tg-side s${s}">${x.o.map((o,i)=>`<button data-s="${s}" data-i="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}</div>`).join('')}</div><div class="gm-msg" id="msg"></div>`;
  $$('.tg-side button',A).forEach(b=>b.onclick=()=>{if(done)return;const s=+b.dataset.s,i=+b.dataset.i,x=s?qb:q;if(lock[s])return;
   if(i===x.a){done=true;snd('ok');b.classList.add('ok');sc[s]++;pos+=s?1:-1;$('#msg',A).innerHTML=`✅ ${esc(TN(s))}! ${T('Дұрыс жауап','Верный ответ')}: <b>${esc(x.ans)}</b> <button class="gm-btn" id="nx">${T('Келесі','Далее')} →</button>`;$('#nx',A).onclick=()=>{k++;draw()}}
   else{snd('no');b.classList.add('no');lock[s]=true;$$(`.tg-side.s${s}`,A).forEach(d=>d.classList.add('lock'));if(lock[0]&&lock[1]){done=true;$('#msg',A).innerHTML=`${T('Екі топ та қателесті. Дұрысы','Обе ошиблись. Верно')}: <b>${esc(q.ans)}</b> <button class="gm-btn" id="nx">${T('Келесі','Далее')} →</button>`;$('#nx',A).onclick=()=>{k++;draw()}}}})};
 A.insertAdjacentHTML('beforebegin','');draw()}
/* 2. Карточкалар */
function cards(A,P){P=P.slice(0,Math.min(20,P.length));const done=new Set(),sc=[0,0];const cols=['#4c6b58','#5f7d9c','#4f8f6c','#c47653','#b0677f','#d3a550','#4c6b58'];
 const grid=()=>{if(done.size>=P.length){const w=sc[0]>sc[1]?0:sc[1]>sc[0]?1:-1;if(w>=0)later(confetti,100);A.innerHTML=`<div class="gm-win">🏆<h2>${w<0?T('Тең түсті!','Ничья!'):esc(TN(w))+' '+T('жеңді!','– победа!')}</h2><p>${esc(TN(0))}: ${sc[0]} · ${esc(TN(1))}: ${sc[1]}</p><button class="gm-btn" id="again">↺ ${T('Қайта ойнау','Играть снова')}</button></div>`;$('#again',A).onclick=()=>cards(A,shuf(P));return}
  A.innerHTML=`<div class="cd-score">${[0,1].map(i=>`<span class="t${i}">${esc(TN(i))}: <b>${sc[i]}</b></span>`).join('')}</div><div class="cd-grid">${P.map((_,i)=>`<button data-i="${i}" class="${done.has(i)?'done':''}" style="--k:${cols[i%cols.length]}">${i+1}</button>`).join('')}</div>`;
  $$('.cd-grid button',A).forEach(b=>b.onclick=()=>open(+b.dataset.i))};
 const open=i=>{const q=mix(P[i]);A.innerHTML=`<div class="cd-card"><div class="cd-in"><div class="cd-f"><small>№${i+1}${q.sec?' · '+esc(q.sec):''}</small><h2>${esc(q.q)}</h2><ol type="A">${q.o.map(o=>`<li>${esc(o)}</li>`).join('')}</ol><button class="gm-btn" id="flip">🔄 ${T('Жауабын көрсету','Показать ответ')}</button></div>
  <div class="cd-b"><small>${T('Жауабы','Ответ')}</small><h2>${'ABCD'[q.a]}. ${esc(q.ans)}</h2><div class="row">${[0,1].map(t=>`<button class="gm-btn t${t}" data-t="${t}">+1 ${esc(TN(t))}</button>`).join('')}<button class="gm-btn o" data-t="-1">${T('Ешкім','Никто')}</button></div></div></div></div>`;
  $('#flip',A).onclick=()=>{const c=$('.cd-card',A);if(c.classList.contains('fl'))return;c.classList.add('fl');snd('tick')};$$('[data-t]',A).forEach(b=>b.onclick=()=>{const t=+b.dataset.t;if(t>=0){sc[t]++;snd('ok')}done.add(i);grid()})};grid()}
/* 3. Дұрыс па, бұрыс па */
function tf(A,P){let k=0,sc=0;const N=Math.min(15,P.length);
 const next=()=>{if(k>=N){if(sc>=N*.7)later(confetti,100);A.innerHTML=`<div class="gm-win">🎉<h2>${sc} / ${N}</h2><p>${T('сынып дұрыс таныды','класс определил верно')}</p><button class="gm-btn" id="again">↺ ${T('Қайта','Снова')}</button></div>`;$('#again',A).onclick=()=>tf(A,shuf(P));return}
  const p=P[k],truth=Math.random()<.5,opt=truth?p.o[0]:p.o[1+(Math.random()*(p.o.length-1)|0)];
  A.innerHTML=`<div class="tf-prog">${k+1} / ${N} · ${T('ұпай','баллы')}: ${sc}</div><div class="tf-card">${tag(p)}<p>${esc(p.q.replace(/[:?]\s*$/,''))}</p><h2>→ ${esc(opt)}</h2></div><p class="note" style="text-align:center">${T('Оқушылар: 👍 дұрыс, 👎 бұрыс. Көпшілік жауабын басыңыз.','Ученики: 👍 верно, 👎 неверно. Нажмите ответ большинства.')}</p>
  <div class="tf-btns"><button data-v="1" class="y">👍 ${T('Дұрыс','Верно')}</button><button data-v="0" class="n">👎 ${T('Бұрыс','Неверно')}</button></div><div class="gm-msg" id="msg"></div>`;
  $$('.tf-btns button',A).forEach(b=>b.onclick=()=>{if($('#nx',A))return;const ok=(b.dataset.v==='1')===truth;if(ok)sc++;snd(ok?'ok':'no');b.classList.add(ok?'ok':'no');
   $('#msg',A).innerHTML=`${ok?'✅ '+T('Дұрыс!','Верно!'):'❌ '+T('Қате.','Ошибка.')} ${truth?'':T('Дұрыс жауап','Правильно')+': <b>'+esc(p.o[0])+'</b>'} <button class="gm-btn" id="nx">${T('Келесі','Далее')} →</button>`;$('#nx',A).onclick=()=>{k++;next()}})};next()}
/* 4. Сәйкестендіру */
function match(A,P){const nr=innerWidth<700,short=P.filter(p=>p.o[0].length<=(nr?34:48)&&p.q.length<=(nr?70:110));const src=(short.length>=5?short:P);let round=0;
 const go=()=>{const S=[],n0=src.length;for(let j=0;j<n0&&S.length<5;j++){const p=src[(round*5+j)%n0];if(!S.some(x=>x.o[0]===p.o[0]||x.q===p.q))S.push(p)}const R=shuf(S.map((p,i)=>({i,t:p.o[0]})));let sel=null,ok=0,t0=Date.now(),miss=0;
  A.innerHTML=`<div class="mt-top"><span id="mtt">⏱ 0 ${T('сек','сек')}</span><span>${T('Қате','Ошибок')}: <b id="mtm">0</b></span></div><div class="mt-cols"><div>${S.map((p,i)=>`<button class="mt-l" data-i="${i}">${esc(p.q)}</button>`).join('')}</div><div>${R.map(r=>`<button class="mt-r" data-i="${r.i}">${esc(r.t)}</button>`).join('')}</div></div><div class="gm-msg" id="msg"></div>`;
  const tm=every(()=>{const e=$('#mtt',A);if(!e)return;e.textContent='⏱ '+Math.round((Date.now()-t0)/1000)+' '+T('сек','сек')},500);
  $$('.mt-l',A).forEach(b=>b.onclick=()=>{if(b.classList.contains('ok'))return;$$('.mt-l',A).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=b});
  $$('.mt-r',A).forEach(b=>b.onclick=()=>{if(!sel||b.classList.contains('ok'))return;if(b.dataset.i===sel.dataset.i){const c=['#4f8f6c','#5f7d9c','#4c6b58','#c47653','#b0677f'][ok%5];[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('ok');x.style.setProperty('--m',c)});sel=null;ok++;snd('ok');
    if(ok===S.length){clearInterval(tm);later(confetti,200);$('#msg',A).innerHTML=`🎉 ${T('Бәрі жалғанды!','Все пары найдены!')} ${Math.round((Date.now()-t0)/1000)} ${T('сек','сек')} <button class="gm-btn" id="nx">${T('Келесі раунд','Следующий раунд')} →</button>`;$('#nx',A).onclick=()=>{round++;go()}}}
   else{miss++;snd('no');$('#mtm',A).textContent=miss;b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),450)}})};go()}
/* 5. Сәттілік дөңгелегі */
function wheel(A,P){const N=Math.min(12,P.length),used=new Set();let ang=0,spinning=false;const cols=['#5f7d9c','#b0677f','#4f8f6c','#d3a550','#4c6b58','#c47653','#4c6b58','#c0565a','#7d9c89','#4c6b58','#dcb468','#2f9e44'];
 A.innerHTML=`<div class="wh"><div class="wh-w"><canvas width="560" height="560"></canvas><i class="wh-pin">▼</i><button class="wh-go">${T('АЙНАЛДЫР','КРУТИ')}</button></div><div class="wh-q" id="whq"><p class="note">${T('Дөңгелекті айналдырыңыз — түскен нөмірдегі сұраққа топ жауап береді.','Крутите колесо — команда отвечает на выпавший вопрос.')}</p></div></div>`;
 const cv=$('canvas',A),x=cv.getContext('2d');
 const draw=()=>{x.clearRect(0,0,560,560);const s=Math.PI*2/N;for(let i=0;i<N;i++){x.beginPath();x.moveTo(280,280);x.arc(280,280,270,ang+i*s,ang+(i+1)*s);x.closePath();x.fillStyle=used.has(i)?'#cfd8d6':cols[i%cols.length];x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.stroke();
   x.save();x.translate(280,280);x.rotate(ang+(i+.5)*s);x.fillStyle='#fff';x.font='900 40px Inter,sans-serif';x.textAlign='right';x.textBaseline='middle';x.fillText(i+1,240,0);x.restore()}
  x.beginPath();x.arc(280,280,46,0,7);x.fillStyle='#fff';x.fill()};draw();
 $('.wh-go',A).onclick=()=>{if(spinning)return;if(used.size>=N)used.clear();spinning=true;const s=Math.PI*2/N;let target;do{target=Math.random()*N|0}while(used.has(target));
  const want=-Math.PI/2-(target+.5)*s;let end=want+Math.PI*2*(6+Math.random()*2);while(end<ang+Math.PI*(calm()?4:10))end+=Math.PI*2;const a0=ang,t0=performance.now(),D=calm()?1500:3600;
  const step=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,4);ang=a0+(end-a0)*e;draw();if(p<1)raf(step);else{spinning=false;snd('ok');used.add(target);ang=ang%(Math.PI*2);draw();show(target)}};raf(step)};
 const show=i=>{const q=mix(P[i]);const w=$('#whq',A);later(()=>{if(innerWidth<820)w.scrollIntoView({block:'nearest',behavior:'smooth'})},50);w.innerHTML=`<div class="wh-card" style="--k:${cols[i%cols.length]}"><small>№${i+1}${q.sec?' · '+esc(q.sec):''}</small><h2>${esc(q.q)}</h2><ol type="A">${q.o.map(o=>`<li>${esc(o)}</li>`).join('')}</ol><button class="gm-btn" id="sh">${T('Жауабы','Ответ')}</button><div id="an" hidden><b>${'ABCD'[q.a]}. ${esc(q.ans)}</b></div></div>`;$('#sh',w).onclick=()=>{$('#an',w).hidden=false;$$('li',w)[q.a].classList.add('ok')}}}
/* 6. Миллионер */
function mill(A,P){const L=[100,200,300,500,1000,2000,4000,8000,16000,32000].slice(0,Math.min(10,P.length));let k=0,h50=true,ht=true;
 const next=()=>{if(k>=L.length){win(L[L.length-1],true);return}const q=mix(P[k]);let sec=30,over=false;
  A.innerHTML=`<div class="ml"><div class="ml-main"><div class="ml-help"><button id="h50" ${h50?'':'disabled'}>50:50</button><button id="ht" ${ht?'':'disabled'}>+30 ${T('сек','сек')}</button><span id="tm" class="ml-tm">30</span></div><div class="ml-q">${tag(q)}${esc(q.q)}</div><div class="ml-o">${q.o.map((o,i)=>`<button data-i="${i}"><b>${'ABCD'[i]}:</b> ${esc(o)}</button>`).join('')}</div><div class="gm-msg" id="msg"></div></div>
  <ol class="ml-lad" reversed>${L.slice().reverse().map((v,j)=>`<li class="${L.length-1-j===k?'on':''} ${L.length-1-j<k?'pass':''}">${v.toLocaleString()}</li>`).join('')}</ol></div>`;
  const tmr=every(()=>{const e=$('#tm',A);if(!e||over)return;sec--;e.textContent=sec;if(sec<=5)e.classList.add('hot');if(sec<=0){over=true;clearInterval(tmr);$$('.ml-o button',A).forEach(x=>x.disabled=true);$$('.ml-o button',A)[q.a].classList.add('ok');$('#msg',A).textContent=T('Уақыт бітті','Время вышло');snd('no');later(()=>lose(q),2200)}},1000);
  $('#h50',A).onclick=()=>{if(over)return;h50=false;$('#h50',A).disabled=true;shuf(q.o.map((_,i)=>i).filter(i=>i!==q.a)).slice(0,Math.max(0,q.o.length-2)).forEach(i=>{$$('.ml-o button',A)[i].style.visibility='hidden'})};
  $('#ht',A).onclick=()=>{if(over)return;ht=false;$('#ht',A).disabled=true;sec+=30};
  $$('.ml-o button',A).forEach(b=>b.onclick=()=>{if(over)return;over=true;clearInterval(tmr);$$('.ml-o button',A).forEach(x=>x.disabled=true);const i=+b.dataset.i;b.classList.add('pick');later(()=>{if(i===q.a){snd('ok');b.classList.add('ok');k++;later(next,1100)}else{snd('no');b.classList.add('no');$$('.ml-o button',A)[q.a].classList.add('ok');later(()=>lose(q),2200)}},900)})};
 const lose=q=>win(k?L[k-1]:0,false);
 const win=(v,all)=>{if(all||v>=1000)later(confetti,100);A.innerHTML=`<div class="gm-win">${all?'🏆':'💰'}<h2>${v.toLocaleString()} ${T('ұпай','баллов')}</h2><p>${all?T('Барлық сұраққа дұрыс жауап берілді!','Все ответы верны!'):T('Ойын аяқталды','Игра окончена')}</p><button class="gm-btn" id="again">↺ ${T('Қайта ойнау','Играть снова')}</button></div>`;$('#again',A).onclick=()=>mill(A,shuf(P))};next()}
/* 7. Сөз құрастыр */
function ana(A,P){const W=[];P.forEach(p=>{const w=p.o[0].trim();if(/^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі-]{4,14}$/.test(w)&&!W.find(x=>x.w.toLowerCase()===w.toLowerCase()))W.push({w,q:p.q,sec:p.sec})});
 if(W.length<2){A.innerHTML=`<p class="gm-msg">${T('Бұл таңдауда бір сөзді жауаптар аз. «Барлығы» немесе басқа тоқсанды таңдаңыз.','Мало однословных ответов. Выберите «Все» или другую четверть.')}</p>`;return}
 let k=0,sc=0;const L=shuf(W).slice(0,10);
 const next=()=>{if(k>=L.length){A.innerHTML=`<div class="gm-win">🔤<h2>${sc} / ${L.length}</h2><button class="gm-btn" id="again">↺ ${T('Қайта','Снова')}</button></div>`;$('#again',A).onclick=()=>ana(A,P);return}
  const w=L[k].w.toUpperCase(),letters=w.split('');let sh;do{sh=shuf(letters.map((c,i)=>({c,i})))}while(sh.map(x=>x.c).join('')===w&&w.length>2);let got=[],hint=0,fin=false;
  const r=()=>{A.innerHTML=`<div class="an"><div class="tf-prog">${k+1} / ${L.length} · ${T('ұпай','баллы')}: ${sc}</div>${tag(L[k])}<p class="an-clue">💡 ${esc(L[k].q)}</p><div class="an-slots">${letters.map((_,i)=>`<span class="${i<hint?'h':''}">${got[i]?got[i].c:''}</span>`).join('')}</div>
   <div class="an-tiles">${sh.map((x,j)=>`<button data-j="${j}" ${got.includes(x)?'disabled':''}>${x.c}</button>`).join('')}</div><div class="row" style="justify-content:center"><button class="gm-btn o" id="bk">⌫</button><button class="gm-btn o" id="hn">${T('Көмек','Подсказка')}</button><button class="gm-btn o" id="sk">${T('Жауабы','Ответ')}</button></div><div class="gm-msg" id="msg"></div></div>`;
   $$('.an-tiles button',A).forEach(b=>b.onclick=()=>{if(fin||b.disabled||got.length>=letters.length)return;got.push(sh[+b.dataset.j]);if(got.length===letters.length)check();else r()});
   $('#bk',A).onclick=()=>{if(fin||got.length>=letters.length)return;if(got.length>hint){got.pop();r()}};
   $('#hn',A).onclick=()=>{if(fin||got.length>=letters.length)return;if(hint>=letters.length-1){fin=true;show(false);return}got=[];for(let i=0;i<=hint&&i<letters.length;i++){const t=sh.find(x=>x.c===letters[i]&&!got.includes(x));got.push(t)}hint=got.length;r()};
   $('#sk',A).onclick=()=>{if(fin)return;fin=true;show(false)}};
  const check=()=>{const ok=got.map(x=>x.c).join('')===w;if(ok){fin=true;sc++;snd('ok');show(true)}else{r();$('.an-slots',A).classList.add('shake');later(()=>{got=got.slice(0,hint);r()},700)}};
  const show=ok=>{$$('.an-tiles button',A).forEach(b=>b.disabled=true);A.querySelector('.an-slots').innerHTML=letters.map(c=>`<span class="ok">${c}</span>`).join('');$('#msg',A).innerHTML=`${ok?'✅ '+T('Дұрыс!','Верно!'):''} <button class="gm-btn" id="nx">${T('Келесі','Далее')} →</button>`;$('#nx',A).onclick=()=>{k++;next()}};r()};next()}
/* 8. 3D модельден тап */
function find(A){const ms=model();if(!ms.length){A.innerHTML=`<p class="gm-msg">${T('Бұл таңдауда 3D модель жоқ.','Для выбора нет 3D-модели.')}</p>`;return}
 let mi=0,sc=[0,0],turn=0;
 A.innerHTML=`<div class="fd"><div class="fd-bar"><select id="fdm">${ms.map((m,i)=>`<option value="${i}">${esc(m[2])}</option>`).join('')}</select><div class="cd-score">${(GS.solo?[0]:[0,1]).map(i=>`<span class="t${i}">${esc(TN(i))}: <b id="s${i}">0</b></span>`).join('')}</div></div><div class="fd-ask" id="ask"></div><div class="stage fd-st" id="fst"></div></div>`;
 let gen=0;const load=async()=>{const n=RUN,my=++gen;if(curV){try{curV.dispose()}catch(e){}curV=null}const h=$('#fst',A);h.innerHTML='';$('#ask',A).textContent=T('Модель жүктелуде…','Модель загружается…');
  try{const v=curV=Viewer(h,LG()?1:0);await v.set(ms[mi][0],ms[mi][1]);if(v.ready)await v.ready();if(n!==RUN||my!==gen){try{v.dispose()}catch(e){}return}later(()=>{if(my===gen)start()},600)}
  catch(e){if(n===RUN&&my===gen)$('#ask',A).textContent=T('Бұл модель ашылмады. Тізімнен басқасын таңдаңыз.','Эта модель не открылась. Выберите другую из списка.')}};
 const start=()=>{const L=(curV.list()||[]).filter(l=>!l.dis&&!l.ex);const my=gen;if(!L.length){$('#ask',A).innerHTML=T('Бұл модельде белгі жоқ','У модели нет подписей');return}const so=i=>curV.stepOf?curV.stepOf(L[i]):0,order=shuf(L.map((_,i)=>i)).sort((a,b)=>so(a)-so(b));let k=0,miss=0,busy=false;const all=curV.list();
  const ask=()=>{if(my!==gen||!curV)return;busy=false;if(k>=order.length){curV.quiz(null);$('#ask',A).innerHTML=`🏆 ${esc(TN(0))}: ${sc[0]} · ${esc(TN(1))}: ${sc[1]} <button class="gm-btn" id="rs">↺</button>`;$('#rs',A).onclick=()=>{sc=[0,0];[0,1].forEach(i=>{const e=$('#s'+i,A);if(e)e.textContent=0});start()};return}
   const lb=L[order[k]];if(curV.aim)curV.aim(lb);$('#ask',A).innerHTML=`<span class="fd-t t${turn}">${esc(TN(turn))}</span> ${T('тауып көрсет','найди и покажи')}: <b>${esc(lb.t[LG()?1:0])}</b>`};
  curV.quiz((i,lb)=>{if(busy||my!==gen||k>=order.length)return;const want=L[order[k]];if(lb===want||all[i]===want||lb.t[0]===want.t[0]){if(!miss){sc[turn]++;$('#s'+turn,A).textContent=sc[turn]}snd('ok');curV.flash(lb,true);busy=true;miss=0;k++;turn=GS.solo?0:1-turn;later(ask,700)}else{miss++;snd('no');curV.flash(lb,false);if(miss>=2){busy=true;miss=0;k++;turn=GS.solo?0:1-turn;later(ask,700)}}});ask()};
 $('#fdm',A).onchange=e=>{mi=+e.target.value;load()};load()}
window.GM={$,$$,T,LG,esc,shuf,snd,confetti,later,every,calm,GS,goals,TN,
 add(id,ic,n,d,col,has,fn){MODES.push([id,ic,n,d,col,has]);X[id]=fn}};
window.vGames=function(app){stopAll();try{const pre=sessionStorage.getItem('bios_gpre');if(pre){sessionStorage.removeItem('bios_gpre');const [g,c]=pre.split('|');GS.g=+g;GS.q=0;GS.c=c;save()}}catch(e){}hub(app)};
window.addEventListener('hashchange',()=>{if(location.hash!=='#quiz')stopAll()});
})();

/* Ойындар мен викториналар: 8 режим, 5–11 сыныптың оқу мақсаттары бойынша (OG, KTPL, TB) */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const B=()=>window.BS,LG=()=>B().lg(),esc=s=>B().esc(s),T=(k,r)=>LG()?r:k;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let AC=null;const snd=k=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.connect(g);g.connect(AC.destination);
 const seq={ok:[[660,0],[880,.09],[1320,.18]],no:[[220,0],[180,.12]],win:[[523,0],[659,.12],[784,.24],[1047,.36],[1319,.5]],tick:[[900,0]]}[k]||[[440,0]];o.type=k==='no'?'sawtooth':'triangle';
 seq.forEach(([f,d])=>o.frequency.setValueAtTime(f,t+d));const e=seq[seq.length-1][1]+.22;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(k==='tick'?.05:.18,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+e);o.start(t);o.stop(t+e+.05)}catch(e){}};
const confetti=()=>{const c=document.createElement('canvas');c.className='gm-conf';c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);const x=c.getContext('2d');const P=Array.from({length:160},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,v:2+Math.random()*4,a:Math.random()*6,s:6+Math.random()*8,c:['#ffd36e','#12b886','#3b82f6','#e64980','#7c5cff','#f0643f'][Math.random()*6|0]}));let n=0;
 const f=()=>{x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.y+=p.v;p.x+=Math.sin(p.a+n/20)*1.5;x.save();x.translate(p.x,p.y);x.rotate(p.a+n/10);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++n<220)requestAnimationFrame(f);else c.remove()};f();snd('win')};
const GS={g:8,q:0,c:'',mode:null,n:10};
try{Object.assign(GS,JSON.parse(localStorage.getItem('bios_games')||'{}'));GS.mode=null}catch(e){}
const save=()=>{try{localStorage.setItem('bios_games',JSON.stringify({g:GS.g,q:GS.q,c:GS.c,n:GS.n,t:teamsN}))}catch(e){}};
function goals(){const L=B().ogList(GS.g);return GS.q?L.filter(x=>x.q===GS.q):L}
function pool(){const G=((window.OG||{})[GS.g]||{}).goals||{},l=LG()?1:0,out=[],seen=new Set();
 const gs=GS.c?[GS.c]:goals().map(x=>x.c);
 gs.forEach(c=>{const x=G[c];if(!x)return;const qs=(x.q||[]).slice();if(x.tb&&window.TB&&TB[x.tb])qs.push(...TB[x.tb]);
  qs.forEach(r=>{if(!r||!r[2+l]||r[2+l].length<2)return;const q=String(r[l]||r[0]),o=r[2+l].map(String);if(seen.has(q))return;seen.add(q);out.push({q,o,c})})});
 if(GS.c&&out.length<12){const me=B().ogList(GS.g).find(x=>x.c===GS.c);const near=B().ogList(GS.g).filter(x=>me&&x.q===me.q&&x.c!==GS.c);
  for(const n of near){if(out.length>=16)break;const x=G[n.c];if(!x)continue;(x.q||[]).concat(x.tb&&window.TB&&TB[x.tb]?TB[x.tb]:[]).forEach(r=>{if(!r||!r[2+l]||out.length>=16)return;const q=String(r[l]||r[0]);if(seen.has(q))return;seen.add(q);out.push({q,o:r[2+l].map(String),c:n.c})})}}
 return out}
function model(){const G=((window.OG||{})[GS.g]||{}).goals||{};const gs=GS.c?[GS.c]:goals().map(x=>x.c);const ms=[];gs.forEach(c=>{const x=G[c];if(x&&x.m&&!ms.find(m=>m[0]===x.m))ms.push([x.m,x.s||'',x.t?x.t[LG()?1:0]:c])});return ms}
const mix=q=>{const idx=shuf([0,1,2,3].slice(0,q.o.length));return {q:q.q,o:idx.map(i=>q.o[i]),a:idx.indexOf(0),ans:q.o[0]}};
const MODES=[
 ['tug','⚔️',['Екі топ жарысы','Битва двух команд'],['Бір тақтада екі топ: кім бірінші дұрыс басады — арқан соған тартылады','Две команды на одной доске: кто первым ответит верно — тянет канат'],'#3b82f6'],
 ['cards','🃏',['Сұрақ карточкалары','Карточки с вопросами'],['Нөмірлі карточканы таңдап, аударып, жауабын тексеру','Выбираешь карточку, отвечаешь, переворачиваешь'],'#7c5cff'],
 ['tf','✅',['Дұрыс па, бұрыс па?','Верно или неверно?'],['Тұжырымды оқып, қол көтеріп жауап беру','Читаем утверждение, отвечаем поднятием руки'],'#12b886'],
 ['match','🔗',['Сәйкестендіру','Найди пару'],['Сұрақты жауабымен жалғау — уақытқа','Соедини вопрос с ответом — на время'],'#f0643f'],
 ['wheel','🎡',['Сәттілік дөңгелегі','Колесо удачи'],['Дөңгелекті айналдыр — сұрақ кездейсоқ түседі','Крути колесо — вопрос выпадает случайно'],'#e64980'],
 ['mill','💰',['Миллионер','Миллионер'],['10 сұрақ, ұпай баспалдағы, «50/50» көмегі','10 вопросов, лестница баллов, подсказка «50/50»'],'#f2a516'],
 ['ana','🔤',['Сөз құрастыр','Собери слово'],['Шашылған әріптерден биологиялық терминді құрау','Собери биологический термин из букв'],'#0f8f83'],
 ['find','🧊',['3D модельден тап','Найди на 3D-модели'],['Топтар кезекпен мүшенің бөлігін 3D-де көрсетеді','Команды по очереди находят часть органа в 3D'],'#0b3f46']];
let teamsN=['1-топ','2-топ'];try{const o=JSON.parse(localStorage.getItem('bios_games')||'{}');if(Array.isArray(o.t)&&o.t.length===2)teamsN=o.t}catch(e){}
function hub(app){const l=LG()?1:0,QN=B().QN||['I','II','III','IV'];const gl=goals();if(GS.c&&!gl.find(x=>x.c===GS.c))GS.c='';const P=pool();
 app.innerHTML=`<section class="band"><div class="wrap"><div class="gm-head"><div><h1>🎮 ${T('Ойындар мен викториналар','Игры и викторины')}</h1><p>${T('Сабақтың кез келген кезеңінде — тақтада, топпен. Оқушыларға телефон керек емес.','На любом этапе урока — на доске, командами. Телефоны ученикам не нужны.')}</p></div></div>
 <div class="gm-pick"><div class="gm-seg">${B().GRADES.map(g=>`<button data-g="${g}" class="${g===GS.g?'on':''}">${g} ${T('сынып','класс')}</button>`).join('')}</div>
 <div class="gm-seg">${[0,1,2,3,4].map(q=>`<button data-q="${q}" class="${q===GS.q?'on':''}">${q?QN[q-1]+' '+T('тоқсан','четв.'):T('Барлығы','Все')}</button>`).join('')}</div>
 <select id="gmc"><option value="">${T('Барлық оқу мақсаттары','Все цели обучения')} (${gl.length})</option>${gl.map(x=>`<option value="${x.c}" ${x.c===GS.c?'selected':''}>${x.c} — ${esc(x.d?x.d.t[l]:x.c)}</option>`).join('')}</select>
 <span class="gm-cnt">${P.length} ${T('сұрақ','вопросов')}</span></div>
 <div class="gm-pick gm-set"><span>👥</span><input id="tn0" value="${esc(teamsN[0])}" maxlength="18" aria-label="team 1" class="t0"><b>vs</b><input id="tn1" value="${esc(teamsN[1])}" maxlength="18" aria-label="team 2" class="t1"><span style="margin-inline-start:auto">${T('Сұрақ саны','Число вопросов')}:</span><div class="gm-seg">${[5,10,15,20].map(n=>`<button data-n="${n}" class="${n===GS.n?'on':''}">${n}</button>`).join('')}</div></div>
 <div class="gm-modes">${MODES.map(m=>`<button data-m="${m[0]}" style="--c:${m[4]}"><i>${m[1]}</i><b>${esc(m[2][l])}</b><small>${esc(m[3][l])}</small></button>`).join('')}</div>
 <p class="note" style="margin-top:14px"><a href="#quiz0">${T('Бұрынғы викторина (5–11 сынып тақырыптары бойынша) →','Прежняя викторина (по темам 5–11 классов) →')}</a></p></div></section>`;
 $$('[data-g]',app).forEach(b=>b.onclick=()=>{GS.g=+b.dataset.g;GS.c='';save();hub(app)});
 $$('[data-q]',app).forEach(b=>b.onclick=()=>{GS.q=+b.dataset.q;GS.c='';save();hub(app)});
 $('#gmc',app).onchange=e=>{GS.c=e.target.value;save();hub(app)};
 $$('[data-n]',app).forEach(b=>b.onclick=()=>{GS.n=+b.dataset.n;save();hub(app)});[0,1].forEach(i=>$('#tn'+i,app).onchange=e=>{teamsN[i]=e.target.value.trim()||(i+1)+'-топ';save()});
 $$('[data-m]',app).forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(m!=='find'&&P.length<4){alert(T('Бұл таңдауда сұрақ аз. Тоқсанды немесе «Барлығы» таңдаңыз.','Мало вопросов. Выберите четверть или «Все».'));return}play(app,m,P)})}
function frame(app,m,title){const l=LG()?1:0,M=MODES.find(x=>x[0]===m);
 app.innerHTML=`<section class="gm-play" style="--c:${M[4]}"><div class="gm-top"><button class="gm-back">← ${T('Ойындар','Игры')}</button><h2>${M[1]} ${esc(M[2][l])}</h2><span class="gm-sub">${esc(title||'')}</span><button class="gm-fs" title="Full screen">⛶</button></div><div class="gm-area" id="gma"></div></section>`;
 $('.gm-back',app).onclick=()=>{stopAll();hub(app)};$('.gm-fs',app).onclick=()=>{const s=$('.gm-play',app);try{document.fullscreenElement?document.exitFullscreen():s.requestFullscreen()}catch(e){}};return $('#gma',app)}
let timers=[];const stopAll=()=>{timers.forEach(clearInterval);timers=[];if(curV){try{curV.dispose()}catch(e){}curV=null}};let curV=null;
function play(app,m,P){stopAll();const gl=goals(),title=GS.c?GS.c:`${GS.g} ${T('сынып','класс')}${GS.q?' · '+(B().QN||[])[GS.q-1]+' '+T('тоқсан','четв.'):''}`;const A=frame(app,m,title);const Q=shuf(P);({tug,cards,tf,match,wheel,mill,ana,find})[m](A,(m==='match'||m==='ana')?Q:Q.slice(0,GS.n))}
/* 1. Екі топ жарысы */
function tug(A,P){let k=0,pos=0,sc=[0,0];const N=5;
 const draw=()=>{if(Math.abs(pos)>=N||k>=P.length){const w=pos<0?0:pos>0?1:(sc[0]>sc[1]?0:sc[1]>sc[0]?1:-1);if(w>=0)setTimeout(confetti,100);A.innerHTML=`<div class="gm-win">🏆<h2>${w<0?T('Тең түсті!','Ничья!'):esc(teamsN[w])+' '+T('жеңді!','победила!')}</h2><p>${esc(teamsN[0])}: ${sc[0]} · ${esc(teamsN[1])}: ${sc[1]}</p><button class="gm-btn" id="again">↺ ${T('Қайта ойнау','Играть снова')}</button></div>`;$('#again',A).onclick=()=>tug(A,shuf(P));return}
  const q=mix(P[k]),qb=mix(P[k]);let lock=[false,false],done=false;
  A.innerHTML=`<div class="tg-q"><small>${k+1}</small>${esc(q.q)}</div>
  <div class="tg-rope"><span class="tg-t a">${esc(teamsN[0])} · ${sc[0]}</span><div class="tg-line"><i style="left:${50+pos/N*45}%">🪢</i>${Array.from({length:2*N+1},(_,i)=>`<b class="${i===N?'mid':''}" style="left:${i/(2*N)*90+5}%"></b>`).join('')}</div><span class="tg-t b">${sc[1]} · ${esc(teamsN[1])}</span></div>
  <div class="tg-sides">${[q,qb].map((x,s)=>`<div class="tg-side s${s}">${x.o.map((o,i)=>`<button data-s="${s}" data-i="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}</div>`).join('')}</div><div class="gm-msg" id="msg"></div>`;
  $$('.tg-side button',A).forEach(b=>b.onclick=()=>{if(done)return;const s=+b.dataset.s,i=+b.dataset.i,x=s?qb:q;if(lock[s])return;
   if(i===x.a){done=true;snd('ok');b.classList.add('ok');sc[s]++;pos+=s?1:-1;$('#msg',A).innerHTML=`✅ ${esc(teamsN[s])}! ${T('Дұрыс жауап','Верный ответ')}: <b>${esc(x.ans)}</b> <button class="gm-btn" id="nx">${T('Келесі','Далее')} →</button>`;$('#nx',A).onclick=()=>{k++;draw()}}
   else{snd('no');b.classList.add('no');lock[s]=true;$$(`.tg-side.s${s}`,A).forEach(d=>d.classList.add('lock'));if(lock[0]&&lock[1]){done=true;$('#msg',A).innerHTML=`${T('Екі топ та қателесті. Дұрысы','Обе ошиблись. Верно')}: <b>${esc(q.ans)}</b> <button class="gm-btn" id="nx">${T('Келесі','Далее')} →</button>`;$('#nx',A).onclick=()=>{k++;draw()}}}})};
 A.insertAdjacentHTML('beforebegin','');draw()}
/* 2. Карточкалар */
function cards(A,P){P=P.slice(0,Math.min(20,P.length));const done=new Set(),sc=[0,0];const cols=['#7c5cff','#3b82f6','#12b886','#f0643f','#e64980','#f2a516','#0f8f83'];
 const grid=()=>{A.innerHTML=`<div class="cd-score">${teamsN.map((n,i)=>`<span class="t${i}">${esc(n)}: <b>${sc[i]}</b></span>`).join('')}</div><div class="cd-grid">${P.map((_,i)=>`<button data-i="${i}" class="${done.has(i)?'done':''}" style="--k:${cols[i%cols.length]}">${i+1}</button>`).join('')}</div>`;
  $$('.cd-grid button',A).forEach(b=>b.onclick=()=>open(+b.dataset.i))};
 const open=i=>{const q=mix(P[i]);A.innerHTML=`<div class="cd-card"><div class="cd-in"><div class="cd-f"><small>№${i+1}</small><h2>${esc(q.q)}</h2><ol type="A">${q.o.map(o=>`<li>${esc(o)}</li>`).join('')}</ol><button class="gm-btn" id="flip">🔄 ${T('Жауабын көрсету','Показать ответ')}</button></div>
  <div class="cd-b"><small>${T('Жауабы','Ответ')}</small><h2>${'ABCD'[q.a]}. ${esc(q.ans)}</h2><div class="row">${teamsN.map((n,t)=>`<button class="gm-btn t${t}" data-t="${t}">+1 ${esc(n)}</button>`).join('')}<button class="gm-btn o" data-t="-1">${T('Ешкім','Никто')}</button></div></div></div></div>`;
  $('#flip',A).onclick=()=>{$('.cd-card',A).classList.add('fl');snd('tick')};$$('[data-t]',A).forEach(b=>b.onclick=()=>{const t=+b.dataset.t;if(t>=0){sc[t]++;snd('ok')}if(done.size+1>=P.length&&(sc[0]||sc[1]))setTimeout(confetti,300);done.add(i);grid()})};grid()}
/* 3. Дұрыс па, бұрыс па */
function tf(A,P){let k=0,sc=0;const N=Math.min(15,P.length);
 const next=()=>{if(k>=N){if(sc>=N*.7)setTimeout(confetti,100);A.innerHTML=`<div class="gm-win">🎉<h2>${sc} / ${N}</h2><p>${T('сынып дұрыс таныды','класс определил верно')}</p><button class="gm-btn" id="again">↺ ${T('Қайта','Снова')}</button></div>`;$('#again',A).onclick=()=>tf(A,shuf(P));return}
  const p=P[k],truth=Math.random()<.5,opt=truth?p.o[0]:p.o[1+(Math.random()*(p.o.length-1)|0)];
  A.innerHTML=`<div class="tf-prog">${k+1} / ${N} · ${T('ұпай','баллы')}: ${sc}</div><div class="tf-card"><p>${esc(p.q.replace(/[:?]\s*$/,''))}</p><h2>→ ${esc(opt)}</h2></div><p class="note" style="text-align:center">${T('Оқушылар: 👍 дұрыс, 👎 бұрыс. Көпшілік жауабын басыңыз.','Ученики: 👍 верно, 👎 неверно. Нажмите ответ большинства.')}</p>
  <div class="tf-btns"><button data-v="1" class="y">👍 ${T('Дұрыс','Верно')}</button><button data-v="0" class="n">👎 ${T('Бұрыс','Неверно')}</button></div><div class="gm-msg" id="msg"></div>`;
  $$('.tf-btns button',A).forEach(b=>b.onclick=()=>{if($('#nx',A))return;const ok=(b.dataset.v==='1')===truth;if(ok)sc++;snd(ok?'ok':'no');b.classList.add(ok?'ok':'no');
   $('#msg',A).innerHTML=`${ok?'✅ '+T('Дұрыс!','Верно!'):'❌ '+T('Қате.','Ошибка.')} ${truth?'':T('Дұрыс жауап','Правильно')+': <b>'+esc(p.o[0])+'</b>'} <button class="gm-btn" id="nx">${T('Келесі','Далее')} →</button>`;$('#nx',A).onclick=()=>{k++;next()}})};next()}
/* 4. Сәйкестендіру */
function match(A,P){const short=P.filter(p=>p.o[0].length<=48&&p.q.length<=110);const src=(short.length>=5?short:P);let round=0;
 const go=()=>{const S=src.slice(round*5,round*5+5);if(S.length<3){round=0;return go()}const R=shuf(S.map((p,i)=>({i,t:p.o[0]})));let sel=null,ok=0,t0=Date.now(),miss=0;
  A.innerHTML=`<div class="mt-top"><span id="mtt">⏱ 0 ${T('сек','сек')}</span><span>${T('Қате','Ошибок')}: <b id="mtm">0</b></span></div><div class="mt-cols"><div>${S.map((p,i)=>`<button class="mt-l" data-i="${i}">${esc(p.q)}</button>`).join('')}</div><div>${R.map(r=>`<button class="mt-r" data-i="${r.i}">${esc(r.t)}</button>`).join('')}</div></div><div class="gm-msg" id="msg"></div>`;
  const tm=setInterval(()=>{const e=$('#mtt',A);if(!e)return clearInterval(tm);e.textContent='⏱ '+Math.round((Date.now()-t0)/1000)+' '+T('сек','сек')},500);timers.push(tm);
  $$('.mt-l',A).forEach(b=>b.onclick=()=>{if(b.classList.contains('ok'))return;$$('.mt-l',A).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=b});
  $$('.mt-r',A).forEach(b=>b.onclick=()=>{if(!sel||b.classList.contains('ok'))return;if(b.dataset.i===sel.dataset.i){const c=['#12b886','#3b82f6','#7c5cff','#f0643f','#e64980'][ok%5];[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('ok');x.style.setProperty('--m',c)});sel=null;ok++;snd('ok');
    if(ok===S.length){clearInterval(tm);setTimeout(confetti,200);$('#msg',A).innerHTML=`🎉 ${T('Бәрі жалғанды!','Все пары найдены!')} ${Math.round((Date.now()-t0)/1000)} ${T('сек','сек')} <button class="gm-btn" id="nx">${T('Келесі раунд','Следующий раунд')} →</button>`;$('#nx',A).onclick=()=>{round++;if(round*5>=src.length)round=0;go()}}}
   else{miss++;snd('no');$('#mtm',A).textContent=miss;b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),450)}})};go()}
/* 5. Сәттілік дөңгелегі */
function wheel(A,P){const N=Math.min(12,P.length),used=new Set();let ang=0,spinning=false;const cols=['#3b82f6','#e64980','#12b886','#f2a516','#7c5cff','#f0643f','#0f8f83','#e5484d','#22c3a6','#5b3fd1','#ff9f5a','#2f9e44'];
 A.innerHTML=`<div class="wh"><div class="wh-w"><canvas width="560" height="560"></canvas><i class="wh-pin">▼</i><button class="wh-go">${T('АЙНАЛДЫР','КРУТИ')}</button></div><div class="wh-q" id="whq"><p class="note">${T('Дөңгелекті айналдырыңыз — түскен нөмірдегі сұраққа топ жауап береді.','Крутите колесо — команда отвечает на выпавший вопрос.')}</p></div></div>`;
 const cv=$('canvas',A),x=cv.getContext('2d');
 const draw=()=>{x.clearRect(0,0,560,560);const s=Math.PI*2/N;for(let i=0;i<N;i++){x.beginPath();x.moveTo(280,280);x.arc(280,280,270,ang+i*s,ang+(i+1)*s);x.closePath();x.fillStyle=used.has(i)?'#cfd8d6':cols[i%cols.length];x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.stroke();
   x.save();x.translate(280,280);x.rotate(ang+(i+.5)*s);x.fillStyle='#fff';x.font='900 40px Inter,sans-serif';x.textAlign='right';x.textBaseline='middle';x.fillText(i+1,240,0);x.restore()}
  x.beginPath();x.arc(280,280,46,0,7);x.fillStyle='#fff';x.fill()};draw();
 $('.wh-go',A).onclick=()=>{if(spinning)return;if(used.size>=N)used.clear();spinning=true;const s=Math.PI*2/N;let target;do{target=Math.random()*N|0}while(used.has(target));
  const want=-Math.PI/2-(target+.5)*s;let end=want+Math.PI*2*(6+Math.random()*2);while(end<ang+Math.PI*12)end+=Math.PI*2;const a0=ang,t0=performance.now(),D=4200;
  const step=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,4);ang=a0+(end-a0)*e;draw();if(p<1)requestAnimationFrame(step);else{spinning=false;snd('ok');used.add(target);ang=ang%(Math.PI*2);draw();show(target)}};requestAnimationFrame(step)};
 const show=i=>{const q=mix(P[i]);const w=$('#whq',A);w.innerHTML=`<div class="wh-card" style="--k:${cols[i%cols.length]}"><small>№${i+1}</small><h2>${esc(q.q)}</h2><ol type="A">${q.o.map(o=>`<li>${esc(o)}</li>`).join('')}</ol><button class="gm-btn" id="sh">${T('Жауабы','Ответ')}</button><div id="an" hidden><b>${'ABCD'[q.a]}. ${esc(q.ans)}</b></div></div>`;$('#sh',w).onclick=()=>{$('#an',w).hidden=false;$$('li',w)[q.a].classList.add('ok')}}}
/* 6. Миллионер */
function mill(A,P){const L=[100,200,300,500,1000,2000,4000,8000,16000,32000].slice(0,Math.min(10,P.length));let k=0,h50=true,ht=true;
 const next=()=>{if(k>=L.length){win(L[L.length-1],true);return}const q=mix(P[k]);let sec=30;
  A.innerHTML=`<div class="ml"><div class="ml-main"><div class="ml-help"><button id="h50" ${h50?'':'disabled'}>50:50</button><button id="ht" ${ht?'':'disabled'}>+30 ${T('сек','сек')}</button><span id="tm" class="ml-tm">30</span></div><div class="ml-q">${esc(q.q)}</div><div class="ml-o">${q.o.map((o,i)=>`<button data-i="${i}"><b>${'ABCD'[i]}:</b> ${esc(o)}</button>`).join('')}</div><div class="gm-msg" id="msg"></div></div>
  <ol class="ml-lad" reversed>${L.slice().reverse().map((v,j)=>`<li class="${L.length-1-j===k?'on':''} ${L.length-1-j<k?'pass':''}">${v.toLocaleString()}</li>`).join('')}</ol></div>`;
  const tmr=setInterval(()=>{const e=$('#tm',A);if(!e)return clearInterval(tmr);sec--;e.textContent=sec;if(sec<=5)e.classList.add('hot');if(sec<=0){clearInterval(tmr);lose(q)}},1000);timers.push(tmr);
  $('#h50',A).onclick=()=>{h50=false;$('#h50',A).disabled=true;shuf([0,1,2,3].filter(i=>i!==q.a)).slice(0,2).forEach(i=>{$$('.ml-o button',A)[i].style.visibility='hidden'})};
  $('#ht',A).onclick=()=>{ht=false;$('#ht',A).disabled=true;sec+=30};
  $$('.ml-o button',A).forEach(b=>b.onclick=()=>{clearInterval(tmr);$$('.ml-o button',A).forEach(x=>x.disabled=true);const i=+b.dataset.i;b.classList.add('pick');setTimeout(()=>{if(i===q.a){snd('ok');b.classList.add('ok');k++;setTimeout(next,1100)}else{snd('no');b.classList.add('no');$$('.ml-o button',A)[q.a].classList.add('ok');setTimeout(()=>lose(q),1500)}},900)})};
 const lose=q=>win(k?L[k-1]:0,false);
 const win=(v,all)=>{if(all||v>=1000)setTimeout(confetti,100);A.innerHTML=`<div class="gm-win">${all?'🏆':'💰'}<h2>${v.toLocaleString()} ${T('ұпай','баллов')}</h2><p>${all?T('Барлық сұраққа дұрыс жауап берілді!','Все ответы верны!'):T('Ойын аяқталды','Игра окончена')}</p><button class="gm-btn" id="again">↺ ${T('Қайта ойнау','Играть снова')}</button></div>`;$('#again',A).onclick=()=>mill(A,shuf(P))};next()}
/* 7. Сөз құрастыр */
function ana(A,P){const W=[];P.forEach(p=>{const w=p.o[0].trim();if(/^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі-]{4,14}$/.test(w)&&!W.find(x=>x.w.toLowerCase()===w.toLowerCase()))W.push({w,q:p.q})});
 if(W.length<2){A.innerHTML=`<p class="gm-msg">${T('Бұл таңдауда бір сөзді жауаптар аз. «Барлығы» немесе басқа тоқсанды таңдаңыз.','Мало однословных ответов. Выберите «Все» или другую четверть.')}</p>`;return}
 let k=0,sc=0;const L=shuf(W).slice(0,10);
 const next=()=>{if(k>=L.length){A.innerHTML=`<div class="gm-win">🔤<h2>${sc} / ${L.length}</h2><button class="gm-btn" id="again">↺ ${T('Қайта','Снова')}</button></div>`;$('#again',A).onclick=()=>ana(A,P);return}
  const w=L[k].w.toUpperCase(),letters=w.split('');let sh;do{sh=shuf(letters.map((c,i)=>({c,i})))}while(sh.map(x=>x.c).join('')===w&&w.length>2);let got=[],hint=0;
  const r=()=>{A.innerHTML=`<div class="an"><div class="tf-prog">${k+1} / ${L.length} · ${T('ұпай','баллы')}: ${sc}</div><p class="an-clue">💡 ${esc(L[k].q)}</p><div class="an-slots">${letters.map((_,i)=>`<span class="${i<hint?'h':''}">${got[i]?got[i].c:''}</span>`).join('')}</div>
   <div class="an-tiles">${sh.map((x,j)=>`<button data-j="${j}" ${got.includes(x)?'disabled':''}>${x.c}</button>`).join('')}</div><div class="row" style="justify-content:center"><button class="gm-btn o" id="bk">⌫</button><button class="gm-btn o" id="hn">${T('Көмек','Подсказка')}</button><button class="gm-btn o" id="sk">${T('Жауабы','Ответ')}</button></div><div class="gm-msg" id="msg"></div></div>`;
   $$('.an-tiles button',A).forEach(b=>b.onclick=()=>{got.push(sh[+b.dataset.j]);if(got.length===letters.length)check();else r()});
   $('#bk',A).onclick=()=>{if(got.length>hint){got.pop();r()}};
   $('#hn',A).onclick=()=>{got=[];for(let i=0;i<=hint&&i<letters.length;i++){const t=sh.find(x=>x.c===letters[i]&&!got.includes(x));got.push(t)}hint=got.length;r()};
   $('#sk',A).onclick=()=>{got=letters.map(c=>({c}));show(false)}};
  const check=()=>{const ok=got.map(x=>x.c).join('')===w;if(ok){sc++;snd('ok');show(true)}else{r();$('.an-slots',A).classList.add('shake');setTimeout(()=>{got=got.slice(0,hint);r()},700)}};
  const show=ok=>{A.querySelector('.an-slots').innerHTML=letters.map(c=>`<span class="ok">${c}</span>`).join('');$('#msg',A).innerHTML=`${ok?'✅ '+T('Дұрыс!','Верно!'):''} <button class="gm-btn" id="nx">${T('Келесі','Далее')} →</button>`;$('#nx',A).onclick=()=>{k++;next()}};r()};next()}
/* 8. 3D модельден тап */
function find(A){const ms=model();if(!ms.length){A.innerHTML=`<p class="gm-msg">${T('Бұл таңдауда 3D модель жоқ.','Для выбора нет 3D-модели.')}</p>`;return}
 let mi=0,sc=[0,0],turn=0;
 A.innerHTML=`<div class="fd"><div class="fd-bar"><select id="fdm">${ms.map((m,i)=>`<option value="${i}">${esc(m[2])}</option>`).join('')}</select><div class="cd-score">${teamsN.map((n,i)=>`<span class="t${i}">${esc(n)}: <b id="s${i}">0</b></span>`).join('')}</div></div><div class="fd-ask" id="ask"></div><div class="stage fd-st" id="fst"></div></div>`;
 const load=async()=>{if(curV){try{curV.dispose()}catch(e){}}const h=$('#fst',A);h.innerHTML='';curV=Viewer(h,LG()?1:0);await curV.set(ms[mi][0],ms[mi][1]);setTimeout(start,600)};
 const start=()=>{const L=(curV.list()||[]).filter(l=>!l.dis);if(!L.length){$('#ask',A).innerHTML=T('Бұл модельде белгі жоқ','У модели нет подписей');return}const order=shuf(L.map((_,i)=>i));let k=0,miss=0;const all=curV.list();
  const ask=()=>{if(k>=order.length){curV.quiz(null);$('#ask',A).innerHTML=`🏆 ${esc(teamsN[0])}: ${sc[0]} · ${esc(teamsN[1])}: ${sc[1]} <button class="gm-btn" id="rs">↺</button>`;$('#rs',A).onclick=()=>{sc=[0,0];[0,1].forEach(i=>$('#s'+i,A).textContent=0);start()};return}
   const lb=L[order[k]];$('#ask',A).innerHTML=`<span class="fd-t t${turn}">${esc(teamsN[turn])}</span> ${T('тауып көрсет','найди и покажи')}: <b>${esc(lb.t[LG()?1:0])}</b>`};
  curV.quiz((i,lb)=>{const want=L[order[k]];if(lb===want||all[i]===want){if(!miss){sc[turn]++;$('#s'+turn,A).textContent=sc[turn]}snd('ok');curV.flash(lb,true);miss=0;k++;turn=1-turn;setTimeout(ask,700)}else{miss++;snd('no');curV.flash(lb,false);if(miss>=2){miss=0;k++;turn=1-turn;setTimeout(ask,700)}}});ask()};
 $('#fdm',A).onchange=e=>{mi=+e.target.value;load()};load()}
window.vGames=function(app){stopAll();try{const pre=sessionStorage.getItem('bios_gpre');if(pre){sessionStorage.removeItem('bios_gpre');const [g,c]=pre.split('|');GS.g=+g;GS.q=0;GS.c=c;save()}}catch(e){}hub(app)};
window.addEventListener('hashchange',()=>{if(location.hash!=='#quiz')stopAll()});
})();

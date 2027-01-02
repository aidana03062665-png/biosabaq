/* 6 жаңа викторина (7–11 сынып): «Мен кіммін?», «Миф пе, шындық па?», «Артығын тап», «Ретімен қой», «Суреттен таны», «Өз ойыны».
   Мазмұны – quizd7–11.js (QZD[сынып].w/m/o/s/p). Ортақ құрал – games.js ішіндегі GM.
   Әр ойын bout() арқылы жүреді: кезек, ұпай, түсіндірме, «Келесі», қорытынды бір жерде. Бір тапсырма бір-ақ рет аяқталады (end). */
(function(){
'use strict';
const {$,$$,T,LG,esc,shuf,snd,confetti,later,calm,GS,goals,TN}=GM;
const l=()=>LG()?1:0,has=g=>!!(window.QZD&&QZD[g]);
/* ---- Тапсырма таңдау: алдымен таңдалған мақсат, сосын тоқсан, сосын сынып; бұрын шықпағандары бірінші ---- */
const used=new Set();
function pick(kind,n){const all=(QZD[GS.g]||{})[kind]||[],q=new Set(goals().map(x=>x.c));
 const tier=x=>GS.c&&x.c===GS.c?0:q.has(x.c)?1:2,min=Math.min(n,5),out=[];
 for(let t=GS.c?0:1;t<3;t++){if(t===2&&out.length>=min)break;if(t===1&&GS.c&&out.length>=min)break;
  const L=shuf(all.filter(x=>tier(x)===t));L.sort((a,b)=>used.has(a)-used.has(b));out.push(...L.slice(0,(t===2||t===1&&GS.c?min:n)-out.length))}
 return out}
const seen=x=>{used.add(x);return x};
/* ---- Ұпай тақтасы ---- */
const score=st=>`<div class="cd-score qx-sc">${(GS.solo?[0]:[0,1]).map(i=>`<span class="t${i} ${!GS.solo&&st.turn===i?'now':''}">${GS.solo?T('Ұпай','Очки'):esc(TN(i))}: <b>${st.sc[i]}</b></span>`).join('')}</div>`;
const paint=(A,st)=>{const e=$('.qx-sc',A);if(e)e.outerHTML=score(st)};
function final(A,st,max,again){const [a,b]=st.sc;let h;
 if(GS.solo){const p=max?a/max:0;h=`<div class="gm-win">${p>=.8?'🏆':p>=.5?'🎉':'📘'}<h2>${a} / ${max}</h2><p>${p>=.8?T('Керемет нәтиже!','Отличный результат!'):p>=.5?T('Жақсы! Тағы бір рет көріңіз.','Хорошо! Попробуйте ещё раз.'):T('Тақырыпты қайталап, тағы бір рет көріңіз.','Повторите тему и попробуйте ещё раз.')}</p>`;if(p>=.5)later(confetti,100)}
 else{const w=a>b?0:b>a?1:-1;h=`<div class="gm-win">🏆<h2>${w<0?T('Тең түсті!','Ничья!'):esc(TN(w))+' '+T('жеңді!','– победа!')}</h2><p>${esc(TN(0))}: ${a} · ${esc(TN(1))}: ${b}</p>`;if(a||b)later(confetti,100)}
 A.innerHTML=h+`<button class="gm-btn" id="again">↺ ${T('Қайта ойнау','Играть снова')}</button></div>`;$('#again',A).onclick=again}
/* ---- Бір тапсырма: draw(box,x,ctx). ctx.end(ұпай, жауап, түсіндірме) бір рет қана жұмыс істейді ---- */
function item(A,box,x,st,max,draw,next,nextT){let over=false;const own=st.turn;
 const ctx={max,get team(){return st.turn},pass(){if(!GS.solo){st.turn=1-st.turn;paint(A,st)}},
  end(p,ans,why){if(over)return;over=true;if(p>0)st.sc[st.turn]+=p;const who=st.turn;snd(p>0?'ok':'no');
   const f=document.createElement('div');f.className='qx-fb '+(p>0?'y':'n');
   f.innerHTML=`<b>${p>0?`✅ ${GS.solo?T('Дұрыс!','Верно!'):esc(TN(who))} +${p}`:`❌ ${T('Дұрыс жауабы төменде','Правильный ответ ниже')}`}</b>${ans?`<h3>${esc(ans)}</h3>`:''}${why?`<p>${esc(why)}</p>`:''}<button class="gm-btn" id="nx">${nextT||T('Келесі','Дальше')} →</button>`;
   box.appendChild(f);if(!GS.solo)st.turn=1-own;paint(A,st);const nx=$('#nx',f);nx.onclick=()=>{nx.disabled=true;next()};
   later(()=>f.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'}),60)},get over(){return over}};
 draw(box,x,ctx)}
function bout(A,kind,n,max,draw,again){const L=pick(kind,n),st={sc:[0,0],turn:0};let k=0;
 const step=()=>{if(k>=L.length){final(A,st,L.length*max,again);return}
  A.innerHTML=`<div class="qx"><div class="qx-top"><span class="qx-n">${k+1} / ${L.length}</span><i class="qx-bar"><em style="width:${k/L.length*100}%"></em></i>${score(st)}</div><div class="qx-box"></div></div>`;
  const x=seen(L[k++]);item(A,$('.qx-box',A),x,st,max,draw,()=>{step();const t=$('.qx',A);if(t&&t.getBoundingClientRect().top<0)window.scrollTo(0,0)})};step()}
const opts=(x)=>shuf([x.a[l()]].concat(x.d[l()]));
const optB=O=>`<div class="qx-opts">${O.map((o,i)=>`<button data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
/* ---- Айғақ пен сурет: қате болса, келесі айғақ ашылып, кезек ауысады ---- */
function hunt(box,x,ctx,start,show,why){const O=opts(x),ok=x.a[l()],N=4,pts=i=>Math.max(1,Math.round(ctx.max*(N-i)/N));let s=start;const val=()=>ctx.fix||pts(s);
 box.insertAdjacentHTML('beforeend',`<div class="qx-row"><span class="qx-val"></span><button class="gm-btn o" id="more"></button></div>${optB(O)}`);
 const upd=()=>{show(s);$('.qx-val',box).textContent=`${T('Қазір дұрыс жауап','Верный ответ сейчас')}: +${val()}`;const m=$('#more',box);m.hidden=s>=N-1||ctx.over;m.textContent=x.img?T('🔍 Көбірек ашу','🔍 Открыть больше'):T('💡 Тағы бір айғақ','💡 Ещё одна подсказка')};
 const fin=p=>{s=N-1;show(s);$('#more',box).hidden=true;$('.qx-row',box).hidden=true;$$('.qx-opts button',box).forEach(b=>{b.disabled=true;if(O[+b.dataset.i]===ok)b.classList.add('ok')});ctx.end(p,ok,why||'')};
 $('#more',box).onclick=()=>{if(ctx.over||s>=N-1)return;s++;upd()};
 $$('.qx-opts button',box).forEach(b=>b.onclick=()=>{if(ctx.over||b.disabled)return;if(O[+b.dataset.i]===ok){fin(val());return}
  b.disabled=true;b.classList.add('no');const left=$$('.qx-opts button',box).filter(z=>!z.disabled).length;if(left<2){fin(0);return}snd('no');if(s<N-1)s++;ctx.pass();upd()});upd()}
const drawW=st0=>(box,x,ctx)=>{box.innerHTML=`<h2 class="qx-h">${T('Мен кіммін? Мен немін?','Кто я? Что я?')}</h2><ol class="qx-clues"></ol>`;const ol=$('.qx-clues',box);
 hunt(box,x,ctx,st0,s=>{const H=x.h[l()];ol.innerHTML=H.map((h,i)=>i<=s?`<li>${esc(h)}</li>`:`<li class="q">…</li>`).join('')})};
const Z=[3.6,2.3,1.5,1];
const drawP=st0=>(box,x,ctx)=>{box.innerHTML=`<h2 class="qx-h">${T('Бұл не?','Что это?')}</h2><div class="qx-pic"><img alt="" draggable="false"></div>`;const im=$('img',box);
 im.onerror=()=>{im.onerror=null;$('.qx-pic',box).innerHTML=`<p>${T('Сурет жүктелмеді. Интернетті тексеріңіз.','Картинка не загрузилась. Проверьте интернет.')}</p>`};im.src='thumbs/'+x.img+'.webp';
 hunt(box,x,ctx,st0,s=>{im.style.transform=`scale(${Z[s]})`})};
const drawM=(box,x,ctx)=>{const i=l();box.innerHTML=`<h2 class="qx-say">«${esc(x.t[i].replace(/\.$/,''))}»</h2><div class="tf-btns"><button class="y" data-v="1">${T('Шындық','Правда')}</button><button class="n" data-v="0">${T('Миф','Миф')}</button></div>`;
 $$('.tf-btns button',box).forEach(b=>b.onclick=()=>{if(ctx.over)return;const good=+b.dataset.v===x.v;$$('.tf-btns button',box).forEach(z=>{z.disabled=true;if(+z.dataset.v!==x.v)z.classList.add('dim')});ctx.end(good?ctx.max:0,x.v?T('Бұл – шындық','Это правда'):T('Бұл – миф','Это миф'),x.e[i])})};
const drawO=(box,x,ctx)=>{const i=l(),bad=x.i[i][0],O=shuf(x.i[i]);box.innerHTML=`<h2 class="qx-h">${T('Төртеуінің қайсысы артық?','Что здесь лишнее?')}</h2><div class="qx-tiles">${O.map((o,j)=>`<button data-j="${j}">${esc(o)}</button>`).join('')}</div>`;
 $$('.qx-tiles button',box).forEach(b=>b.onclick=()=>{if(ctx.over)return;const good=O[+b.dataset.j]===bad;$$('.qx-tiles button',box).forEach(z=>{z.disabled=true;if(O[+z.dataset.j]===bad)z.classList.add('ok')});if(!good)b.classList.add('no');ctx.end(good?ctx.max:0,bad,x.e[i])})};
const drawS=(box,x,ctx)=>{const i=l(),S=x.i[i],n=S.length;let O;do{O=shuf(S.map((_,j)=>j))}while(O.every((v,j)=>v===j));let k=0,miss=0;
 box.innerHTML=`<h2 class="qx-h">${esc(x.t[i])}</h2><p class="qx-sub">${T('Дұрыс ретімен басыңыз. Екі қатеге дейін болады.','Нажимайте по порядку. Допускается не больше двух ошибок.')} <b id="ms"></b></p><div class="qx-ord"><ol>${S.map(()=>'<li></li>').join('')}</ol><div class="qx-chips">${O.map(j=>`<button data-j="${j}">${esc(S[j])}</button>`).join('')}</div></div>`;
 const li=$$('.qx-ord li',box),put=(j,c)=>{li[j].textContent=S[j];li[j].className=c};
 $$('.qx-chips button',box).forEach(b=>b.onclick=()=>{if(ctx.over||b.disabled)return;const j=+b.dataset.j;
  if(j===k){put(j,'ok');b.disabled=true;k++;if(k===n)ctx.end(ctx.max-miss,'','');else snd('tick');return}
  miss++;$('#ms',box).textContent='✗'.repeat(miss);b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');
  if(miss>=3){for(let q=k;q<n;q++)put(q,'show');$$('.qx-chips button',box).forEach(z=>z.disabled=true);ctx.end(0,'',T('Дұрыс реті жоғарыда көрсетілді.','Правильный порядок показан выше.'))}else snd('no')})};
/* ---- Өз ойыны ---- */
const drawQ=(box,x,ctx)=>{const i=l(),O=shuf(x[2+i]),ok=x[2+i][0];box.innerHTML=`<h2 class="qx-h">${esc(x[i])}</h2>${optB(O)}`;
 $$('.qx-opts button',box).forEach(b=>b.onclick=()=>{if(ctx.over)return;const good=O[+b.dataset.i]===ok;$$('.qx-opts button',box).forEach(z=>{z.disabled=true;if(O[+z.dataset.i]===ok)z.classList.add('ok')});if(!good)b.classList.add('no');ctx.end(good?ctx.max:0,ok,x[4+i]||'')})};
function own(A){const V=[100,200,300,400,500],st={sc:[0,0],turn:0},done=new Set();
 const oq=shuf([].concat(...(((window.OLY||{})[GS.g]||{}).tp||[]).map(t=>t.q||[]))).filter(q=>q[0].length<190).slice(0,5);
 const C=[['🕵️',T('Мен кіммін?','Кто я?'),pick('w',99),v=>drawW([0,1,2,2,3][5-v/100])],['🧨',T('Миф пе?','Миф или правда'),pick('m',99),()=>drawM],['🧩',T('Артығын тап','Лишний'),pick('o',99),()=>drawO],
  ['🖼️',T('Сурет','Картинка'),pick('p',99),v=>drawP([0,1,2,2,3][5-v/100])],['🏅',T('Білгірлерге','Для знатоков'),oq,()=>drawQ]].filter(c=>c[2].length>=5);
 const total=C.length*5;
 const board=()=>{if(done.size>=total){final(A,st,C.length*1500,()=>own(A));return}
  A.innerHTML=`<div class="qx">${score(st)}<div class="qx-own" style="--n:${C.length}">${C.map(c=>`<div class="hd"><i>${c[0]}</i><span>${esc(c[1])}</span></div>`).join('')}${V.map((v,r)=>C.map((c,j)=>{const id=j+'_'+r;return done.has(id)?'<i class="gone"></i>':`<button data-j="${j}" data-r="${r}">${v}</button>`}).join('')).join('')}</div><p style="text-align:center"><button class="gm-btn o" id="fin">${T('Аяқтап, нәтижені көрсету','Закончить и показать итог')}</button></p></div>`;
  $('#fin',A).onclick=()=>{let m=0;done.forEach(d=>m+=V[+d.split('_')[1]]);final(A,st,m||1,()=>own(A))};
  $$('.qx-own button',A).forEach(b=>b.onclick=()=>{const j=+b.dataset.j,r=+b.dataset.r,v=V[r],c=C[j];done.add(j+'_'+r);
   A.innerHTML=`<div class="qx"><div class="qx-top"><span class="qx-n">${c[0]} ${esc(c[1])} · ${v}</span>${score(st)}</div><div class="qx-box"></div></div>`;window.scrollTo(0,0);
   const x=c[2][r],d=c[3](v);if(j<4)seen(x);item(A,$('.qx-box',A),x,st,v,(bx,y,ctx)=>{ctx.fix=v;d(bx,y,ctx)},board,T('Тақтаға','К табло'))})};board()}
const run=(kind,max,draw)=>function f(A){bout(A,kind,GS.n,max,draw,()=>f(A))};
GM.add('own','🎯',['Өз ойыны','Своя игра'],['5 санат, 100-ден 500 ұпайға дейін: топ сұрақты өзі таңдайды','5 категорий, от 100 до 500 очков: команда сама выбирает вопрос'],'#d3a550',has,own);
GM.add('who','🕵️',['Мен кіммін?','Кто я?'],['4 айғақ бар: неғұрлым ерте тапсаң, ұпай соғұрлым көп','4 подсказки: чем раньше угадаешь, тем больше очков'],'#5f7d9c',has,run('w',4,drawW(0)));
GM.add('pic','🖼️',['Суреттен таны','Угадай по картинке'],['Сурет біртіндеп ашылады: бұл не екенін тап','Картинка открывается постепенно: догадайся, что это'],'#4f8f6c',has,run('p',4,drawP(0)));
GM.add('myth','🧨',['Миф пе, шындық па?','Миф или правда?'],['Көпшілік сенетін тұжырымдар және олардың ғылыми түсіндірмесі','Утверждения, в которые многие верят, и научное объяснение'],'#c47653',has,run('m',1,drawM));
GM.add('odd','🧩',['Артығын тап','Четвёртый лишний'],['Төрт ұғымның бірі артық. Қайсысы және неге?','Одно понятие из четырёх лишнее. Какое и почему?'],'#b0677f',has,run('o',1,drawO));
GM.add('ord','🪜',['Ретімен қой','Расставь по порядку'],['Биологиялық процестің кезеңдерін дұрыс ретімен жина','Собери этапы биологического процесса в верном порядке'],'#2a66a3',has,run('s',3,drawS));
})();

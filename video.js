/* Бейнесабақтар ойнатқышы: 3D сахна + үлкен субтитр + мұғалімнің дауысы (VOICE) + WebM-ге жазу */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const B=()=>window.BS,LG=()=>B().lg(),L=()=>LG()?1:0,esc=s=>B().esc(s),T=(k,r)=>LG()?r:k;
const lines=f=>{const o=[];f.sc.forEach((s,i)=>s.l.forEach((t,j)=>o.push({s:i,j,t})));return o};
const dur=t=>Math.max(5,t.length/13);
const fmt=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
let P=null;const stop=()=>{if(P){P.dead=true;if(P.mus)P.mus.pause();clearTimeout(P.to);if(P.au){P.au.pause();P.au=null}try{speechSynthesis.cancel()}catch(e){}if(P.v){try{P.v.dispose()}catch(e){}}if(P.rec&&P.rec.state!=='inactive')P.rec.stop();P=null}};
window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#fv-'))stop()});
function list(app){stop();const F=window.FILMS||[];
 app.innerHTML=`<section class="band"><div class="wrap"><div class="gm-head"><h1>🎬 ${T('Бейнесабақтар','Видеоуроки')}</h1><p>${T('Күрделі тақырыптар 3D фильм түрінде: үлкен субтитрлер, кезең-кезеңімен. 🎙 батырмасымен өз дауысыңызды жазып қойсаңыз, фильм сіздің дауысыңызбен жүреді.','Сложные темы в виде 3D-фильмов: крупные субтитры, по шагам. Запишите свой голос кнопкой 🎙 — и фильм пойдёт с вашей озвучкой.')}</p></div>
 <div class="vd-grid">${F.map(f=>{const ls=f.sm?SM.films[f.sm].cues.map(c=>({t:c[2]})):lines(f),d=f.sm?SM.films[f.sm].dur:ls.reduce((a,x)=>a+dur(x.t[L()]),0);const th=f.th||f.sc[0].img||('thumbs/'+f.sc[0].m+(f.sc[0].s?'_'+f.sc[0].s:'')+'.webp');
  return `<a class="vd-card" href="#fv-${f.id}"><div class="vd-th" style="background-image:url('${th}')"><span>${f.e}</span><em>▶</em><small>~${fmt(d)}</small></div><div class="vd-tx"><b>${esc(f.n[L()])}</b><small>${f.g?f.g+' '+T('сынып','класс')+' · ':''}${esc(f.d[L()])}</small><i>${f.sm?T('Стоп-моушн','Стоп-моушн'):f.sc.length+' '+T('сахна','сцен')} · ${ls.length} ${T('субтитр','субтитров')}</i></div></a>`}).join('')}</div>
 <div class="vd-help"><b>💡 ${T('Кеңес','Совет')}</b> ${T('Фильмді «Дауыс жазу» режимінде ашып, әр субтитрді бір рет оқып шығыңыз — жазба осы құрылғыда сақталады. «Бейнеге жазу» батырмасы фильмді субтитр мен дауысымен бірге видеофайл (WebM) етіп сақтайды — оны әріптестерге жіберуге болады.','Откройте фильм в режиме «Запись голоса» и один раз прочитайте каждый субтитр — запись сохранится на этом устройстве. Кнопка «Записать видео» сохранит фильм с субтитрами и голосом в видеофайл (WebM) — его можно отправить коллегам.')}</div></div></section>`}
function play(app,id){stop();const f=(window.FILMS||[]).find(x=>x.id===id);if(!f){location.hash='video';return}if(f.sm)return playSM(app,f);const ls=lines(f);
 app.innerHTML=`<section class="vd-play"><div class="gm-top"><a class="gm-back" href="#video">← ${T('Бейнесабақтар','Видеоуроки')}</a><h2>${f.e} ${esc(f.n[L()])}</h2><label class="vd-tg"><input type="checkbox" id="vtts"> ${T('Робот дауыс','Синтез речи')}</label><label class="vd-tg"><input type="checkbox" id="vrm"> 🎙 ${T('Дауыс жазу режимі','Режим записи голоса')}</label><button class="gm-btn" id="vexp">⏺ ${T('Бейнеге жазу','Записать видео')}</button><button class="gm-fs" id="vfs">⛶</button></div>
 <div class="vd-scr" id="vscr"><div class="vd-st stage" id="vst" data-rec="1"></div><div class="vd-img" id="vimg" hidden></div><div class="vd-sub" id="vsub"></div><div class="vd-big" id="vbig">▶</div></div>
 <div class="vd-ctl"><button id="vpr">⏮</button><button id="vpp" class="pp">▶</button><button id="vnx">⏭</button><div class="vd-bar" id="vbar">${ls.map((x,i)=>`<i data-i="${i}" style="flex:${dur(x.t[L()])}" class="${x.j===0?'ns':''}"><b></b></i>`).join('')}</div><span id="vtm">0 / ${ls.length}</span><span id="vmic"></span></div>
 <div class="vd-lines" id="vls" hidden>${ls.map((x,i)=>`<div class="vd-ln" data-i="${i}"><em>${x.s+1}.${x.j+1}</em><span>${esc(x.t[L()])}</span></div>`).join('')}</div></section>`;
 P={f,ls,i:0,on:false,cur:null,v:null,dead:false};const me=P;
 const st=$('#vst',app),img=$('#vimg',app),sub=$('#vsub',app);
 const setScene=async si=>{const sc=f.sc[si];const key=sc.img?'img:'+sc.img:sc.m+'|'+(sc.s||'');if(me.cur===key)return;me.cur=key;
  if(sc.img){st.hidden=true;img.hidden=false;img.innerHTML=`<img src="${sc.img}" alt="">`}else{img.hidden=true;st.hidden=false;if(!me.v)me.v=Viewer(st,L());await me.v.set(sc.m,sc.s||'')}};
 const mark=()=>{$$('#vbar i',app).forEach((e,j)=>{e.classList.toggle('done',j<me.i);e.classList.toggle('cur',j===me.i)});$('#vtm',app).textContent=(me.i+1)+' / '+ls.length;
  $$('.vd-ln',app).forEach((e,j)=>e.classList.toggle('cur',j===me.i));const m=$('#vmic',app);m.innerHTML='';if($('#vrm',app).checked&&window.VOICE)m.appendChild(VOICE.button(ls[me.i].t[L()]))};
 const show=async i=>{me.i=Math.max(0,Math.min(ls.length-1,i));clearTimeout(me.to);if(me.au){me.au.pause();me.au=null}try{speechSynthesis.cancel()}catch(e){}
  await setScene(ls[me.i].s);if(me.dead)return;sub.classList.remove('in');void sub.offsetWidth;sub.textContent=ls[me.i].t[L()];sub.classList.add('in');mark();if(me.on)speak()};
 const speak=async()=>{const t=ls[me.i].t[L()],k=me.i;const next=()=>{if(me.dead||!me.on||me.i!==k)return;if(me.i>=ls.length-1){me.on=false;ui();if(me.done)me.done();return}show(me.i+1)};
  const b=window.VOICE&&await VOICE.src(t);if(me.dead||me.i!==k)return;
  if(b){me.au=new Audio(b);if(me.dst){try{const sn=me.ac.createMediaElementSource(me.au);sn.connect(me.dst);sn.connect(me.ac.destination)}catch(e){}}let dn=false;const nx2=ms=>{if(dn)return;dn=true;me.to=setTimeout(next,ms)};me.au.onended=()=>nx2(700);me.au.onerror=()=>nx2(dur(t)*1000);me.au.play().catch(()=>nx2(dur(t)*1000));return}
  const lc=L()?'ru':'kz';if(f.narr&&f.narr.includes(lc)){me.au=new Audio(`video/narr/${f.id}_${lc}_${k}.m4a`);if(me.dst){try{const sn=me.ac.createMediaElementSource(me.au);sn.connect(me.dst);sn.connect(me.ac.destination)}catch(e){}}let done=false;const nx=ms=>{if(done)return;done=true;me.to=setTimeout(next,ms)};me.au.onended=()=>nx(600);me.au.onerror=()=>nx(dur(t)*1000);me.au.play().catch(()=>nx(dur(t)*1000));return}
  if($('#vtts',app).checked&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(t);u.lang=L()?'ru-RU':'kk-KZ';const vs=speechSynthesis.getVoices().filter(v=>v.lang.startsWith(L()?'ru':'kk'));if(vs[0])u.voice=vs[0];u.onend=()=>{me.to=setTimeout(next,500)};speechSynthesis.speak(u);me.to=setTimeout(next,dur(t)*1000+8000);return}
  me.to=setTimeout(next,dur(t)*1000)};
 const ui=()=>{$('#vpp',app).textContent=me.on?'⏸':'▶';$('#vbig',app).hidden=me.on};
 const toggle=()=>{me.on=!me.on;ui();if(me.on){if(me.i>=ls.length-1&&!me.au)show(0);else speak()}else{clearTimeout(me.to);if(me.au)me.au.pause();try{speechSynthesis.cancel()}catch(e){}}};
 $('#vpp',app).onclick=toggle;$('#vbig',app).onclick=toggle;$('#vpr',app).onclick=()=>show(me.i-1);$('#vnx',app).onclick=()=>show(me.i+1);
 $$('#vbar i',app).forEach(e=>e.onclick=()=>show(+e.dataset.i));$$('.vd-ln',app).forEach(e=>e.onclick=()=>show(+e.dataset.i));
 $('#vrm',app).onchange=e=>{$('#vls',app).hidden=!e.target.checked;mark()};
 $('#vfs',app).onclick=()=>{const s=$('#vscr',app);try{document.fullscreenElement?document.exitFullscreen():s.requestFullscreen()}catch(e){}};
 $('#vexp',app).onclick=()=>record(app,me,show,ui);
 show(0)}

/* Стоп-моушн ойнатқышы: уақыт бойынша, субтитр — DOM, дауыс — әр субтитрдің басында */
function playSM(app,f){const F=SM.films[f.sm],cues=F.cues;
 app.innerHTML=`<section class="vd-play"><div class="gm-top"><a class="gm-back" href="#video">← ${T('Бейнесабақтар','Видеоуроки')}</a><h2>${f.e} ${esc(f.n[L()])}</h2><label class="vd-tg"><input type="checkbox" id="vmus" checked> ♪ ${T('Әуен','Музыка')}</label><label class="vd-tg"><input type="checkbox" id="vrm"> 🎙 ${T('Дауыс жазу режимі','Режим записи голоса')}</label><button class="gm-btn" id="vexp">⏺ ${T('Бейнеге жазу','Записать видео')}</button><button class="gm-fs" id="vfs">⛶</button></div>
 <div class="vd-scr" id="vscr"><div class="vd-st" id="vst"><canvas id="smc" width="1280" height="720" style="width:100%;height:100%;display:block"></canvas></div><div class="vd-img" id="vimg" hidden></div><div class="vd-sub" id="vsub" hidden></div><div class="vd-big" id="vbig">▶</div></div>
 <div class="vd-ctl"><button id="vpr">⏮</button><button id="vpp" class="pp">▶</button><button id="vnx">⏭</button><div class="vd-bar" id="vbar">${cues.map((c,i)=>`<i data-i="${i}" style="flex:${c[1]-c[0]}"><b></b></i>`).join('')}</div><span id="vtm">0:00</span><span id="vmic"></span></div>
 <div class="vd-lines" id="vls" hidden>${cues.map((c,i)=>`<div class="vd-ln" data-i="${i}"><em>${fmt(c[0])}</em><span>${esc(c[2][L()])}</span></div>`).join('')}</div></section>`;
 const cv=$('#smc',app),x=cv.getContext('2d'),sub=$('#vsub',app);const mus=new Audio('video/music.m4a');mus.loop=true;mus.volume=.35;
 P={f,ls:cues.map(c=>({t:c[2]})),i:0,t:0,on:false,dead:false,mus};const me=P;let last=performance.now(),ci=-1,raf=0;
 const cueAt=t=>{let k=cues.findIndex(c=>t>=c[0]&&t<c[1]);return k<0?cues.length-1:k};
 const frame=now=>{if(me.dead){mus.pause();return}const dt=(now-last)/1000;last=now;if(me.on){me.t+=dt;if(me.t>=F.dur){me.t=F.dur-.01;me.on=false;ui();if(me.done)me.done()}}
  SM.render(f.sm,x,me.t,L());const k=cueAt(me.t);if(k!==ci){ci=k;me.i=k;const s=cues[k][2][L()];sub.hidden=me.t<7&&k===0;sub.classList.remove('in');void sub.offsetWidth;sub.textContent=s;sub.classList.add('in');mark();if(me.on)voice(s)}
  $('#vtm',app).textContent=fmt(me.t)+' / '+fmt(F.dur);raf=requestAnimationFrame(frame)};
 const voice=async s=>{if(me.au){me.au.pause();me.au=null}const b=window.VOICE&&await VOICE.src(s);if(!b||!me.on||me.dead)return;me.au=new Audio(b);if(me.dst){try{const sn=me.ac.createMediaElementSource(me.au);sn.connect(me.dst);sn.connect(me.ac.destination)}catch(e){}}mus.volume=.12;me.au.onended=()=>{mus.volume=.35};me.au.play().catch(()=>{})};
 const mark=()=>{$$('#vbar i',app).forEach((e,j)=>{e.classList.toggle('done',j<me.i);e.classList.toggle('cur',j===me.i)});$$('.vd-ln',app).forEach((e,j)=>e.classList.toggle('cur',j===me.i));const m=$('#vmic',app);m.innerHTML='';if($('#vrm',app).checked&&window.VOICE)m.appendChild(VOICE.button(cues[me.i][2][L()]))};
 const ui=()=>{$('#vpp',app).textContent=me.on?'⏸':'▶';$('#vbig',app).hidden=me.on;if(me.on&&$('#vmus',app).checked){mus.play().catch(()=>{})}else mus.pause()};
 const seek=k=>{me.t=cues[Math.max(0,Math.min(cues.length-1,k))][0]+.01;ci=-1};
 const toggle=()=>{me.on=!me.on;if(me.on&&me.t>=F.dur-.05){me.t=0;ci=-1}if(me.on)ci=-1;else if(me.au)me.au.pause();ui()};
 $('#vpp',app).onclick=toggle;$('#vbig',app).onclick=toggle;$('#vpr',app).onclick=()=>seek(me.i-1);$('#vnx',app).onclick=()=>seek(me.i+1);
 $$('#vbar i',app).forEach(e=>e.onclick=()=>seek(+e.dataset.i));$$('.vd-ln',app).forEach(e=>e.onclick=()=>seek(+e.dataset.i));
 $('#vmus',app).onchange=ui;$('#vrm',app).onchange=e=>{$('#vls',app).hidden=!e.target.checked;mark()};
 $('#vfs',app).onclick=()=>{const s=$('#vscr',app);try{document.fullscreenElement?document.exitFullscreen():s.requestFullscreen()}catch(e){}};
 $('#vexp',app).onclick=()=>record(app,me,async()=>{me.t=0;ci=-1;if($('#vmus',app).checked&&me.ac){try{const sn=me.ac.createMediaElementSource(mus);sn.connect(me.dst);sn.connect(me.ac.destination)}catch(e){}}},ui);
 raf=requestAnimationFrame(frame)}
/* Фильмді WebM файлға жазу: 3D/сурет + субтитр + дауыс */
async function record(app,me,show,ui){if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){alert(T('Бұл құрылғыда видео жазу қолжетімсіз','Запись видео недоступна на этом устройстве'));return}
 if(me.rec){me.on=false;ui();me.rec.stop();return}
 const W=1280,H=720,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const ac=new (window.AudioContext||window.webkitAudioContext)(),dst=ac.createMediaStreamDestination();me.ac=ac;me.dst=dst;try{const o=ac.createOscillator(),gn=ac.createGain();gn.gain.value=0;o.connect(gn);gn.connect(dst);o.start()}catch(e){}if(ac.state==='suspended')ac.resume();
 const stream=cv.captureStream(30);dst.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
 const mt=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';
 const rec=new MediaRecorder(stream,mt?{mimeType:mt,videoBitsPerSecond:5e6}:{}),ch=[];me.rec=rec;rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
 const btn=$('#vexp',app);btn.classList.add('rec');btn.textContent='⏹ '+T('Тоқтату','Стоп');
 let raf=0;const wrap=(t,mw)=>{const w=t.split(' '),o=[];let s='';w.forEach(z=>{const n=s?s+' '+z:z;if(x.measureText(n).width>mw&&s){o.push(s);s=z}else s=n});if(s)o.push(s);return o};
 const draw=()=>{if(!me.rec)return;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3a7f9c');g.addColorStop(1,'#0e2c3c');x.fillStyle=g;x.fillRect(0,0,W,H);
  const im=$('#vimg img',app),c3=$('#vst canvas',app);const src=!$('#vimg',app).hidden&&im&&im.complete?im:(!$('#vst',app).hidden?c3:null);
  if(src){const sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height;if(sw&&sh){const k=Math.max(W/sw,H/sh);x.drawImage(src,(W-sw*k)/2,(H-sh*k)/2,sw*k,sh*k)}}
  const t=me.ls[me.i].t[L()];x.font='700 34px Inter,Arial,sans-serif';const ln=wrap(t,W-160);const bh=ln.length*46+30;x.fillStyle='rgba(6,20,28,.78)';x.beginPath();(x.roundRect||x.rect).call(x,60,H-bh-30,W-120,bh,18);x.fill();
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';ln.forEach((s,i)=>x.fillText(s,W/2,H-bh-30+15+23+i*46));
  x.font='800 20px Inter,Arial,sans-serif';const wm='BioSabaq · '+me.f.n[L()],ww=x.measureText(wm).width+28;x.fillStyle='rgba(6,20,28,.75)';x.beginPath();(x.roundRect||x.rect).call(x,W-ww-20,16,ww,38,19);x.fill();x.textAlign='left';x.fillStyle='#ffd36e';x.fillText(wm,W-ww-6,36);raf=requestAnimationFrame(draw)};
 me.done=()=>{if(me.rec&&me.rec.state!=='inactive')me.rec.stop()};
 rec.onstop=()=>{cancelAnimationFrame(raf);me.rec=null;me.done=null;me.dst=null;try{ac.close()}catch(e){}btn.classList.remove('rec');btn.textContent='⏺ '+T('Бейнеге жазу','Записать видео');
  const b=new Blob(ch,{type:'video/webm'});if(b.size<1000)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='BioSabaq_'+me.f.id+'.webm';document.body.appendChild(a);a.click();a.remove()};
 rec.start(1000);draw();me.on=true;ui();await show(0)}
window.vVideo=list;window.vFilm=play;
})();

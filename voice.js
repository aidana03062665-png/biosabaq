/* Мұғалімнің өз дауысы: мәтінге дауыс жазып қою (IndexedDB), SPEAK алдымен жазбаны ойнатады */
(function(){
 const DB='bios_voice',ST='v';let dbp=null;
 const db=()=>dbp||(dbp=new Promise((ok,no)=>{try{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}));
 const key=t=>{t=String(t||'').trim();let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)+'_'+t.length};
 const tx=(m,f)=>db().then(d=>new Promise((ok,no)=>{const x=d.transaction(ST,m),s=x.objectStore(ST);const r=f(s);x.oncomplete=()=>ok(r&&r.result);x.onerror=()=>no(x.error)}));
 const get=t=>tx('readonly',s=>s.get(key(t))).catch(()=>null);
 const put=(t,b)=>tx('readwrite',s=>s.put(b,key(t)));
 const del=t=>tx('readwrite',s=>s.delete(key(t)));
 let au=null;
 const stop=()=>{if(au){au.pause();au=null}try{speechSynthesis.cancel()}catch(e){}};
 /* Алдын ала жазылған табиғи дауыс (Piper, voice/<key>.m4a, тізімі window.NARR) */
 const pre=t=>{const k=key(t);const n=window.NARR&&NARR[k];return n?(n===2?'voice/l/':'voice/')+k+'.m4a':null};
 async function src(t){const b=await get(t);if(b)return URL.createObjectURL(b);return pre(t)}
 async function playWait(t){const s=await src(t);if(!s)return false;stop();const a=au=new Audio(s);return new Promise(res=>{let last=-1,n=0;const w=setInterval(()=>{if(a.currentTime===last){if(++n>=8)fin(a.currentTime>0)}else{last=a.currentTime;n=0}},1000);const fin=v=>{clearInterval(w);res(v)};a.onended=()=>fin(true);a.onerror=()=>fin(false);a.play().catch(()=>fin(false))})}
 async function play(t){const s=await src(t);if(!s)return false;stop();const a=au=new Audio(s);try{await a.play();return true}catch(e){if(au===a)au=null;return false}}
 let rec=null,recT=null,chunks=[];
 async function start(t,btn){if(rec){finish();return}
  if(!navigator.mediaDevices||!window.MediaRecorder){alert('Бұл құрылғыда дыбыс жазу қолжетімсіз / Запись звука недоступна');return}
  let s;try{s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){alert('Микрофонға рұқсат беріңіз / Разрешите доступ к микрофону');return}
  stop();chunks=[];const mt=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(m=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))||'';
  rec=new MediaRecorder(s,mt?{mimeType:mt}:{});rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=async()=>{s.getTracks().forEach(x=>x.stop());const b=new Blob(chunks,{type:rec.mimeType||'audio/webm'});rec=null;clearTimeout(recT);if(btn){btn.classList.remove('rec');mark(btn,t)}if(b.size>800){await put(t,b);if(btn)mark(btn,t);toast2('✓ Дауыс сақталды / Голос сохранён')}};
  rec.start();if(btn)btn.classList.add('rec');recT=setTimeout(finish,120000)}
 function finish(){if(rec&&rec.state!=='inactive')rec.stop()}
 async function mark(btn,t){const has=!!(await get(t));btn.classList.toggle('has',has);btn.title=has?'Қайта жазу / Перезаписать':'Дауыс жазу / Записать голос'}
 function toast2(m){const d=document.createElement('div');d.className='vtoast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
 /* Батырма: 🎙 басу — жазу, қайта басу — тоқтату; жазба бар болса жасыл нүкте; ұзақ басу — өшіру */
 function button(t){const b=document.createElement('button');b.className='vrec';b.type='button';b.setAttribute('aria-label','record');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  let lp=null;b.onpointerdown=()=>{lp=setTimeout(async()=>{lp=-1;if(await get(t)&&confirm('Жазбаны өшіру? / Удалить запись?')){await del(t);mark(b,t)}},900)};
  b.onpointerup=b.onpointerleave=()=>{if(lp>0)clearTimeout(lp)};
  b.onclick=e=>{e.stopPropagation();if(lp===-1){lp=null;return}start(t,b)};mark(b,t);return b}
 window.VOICE={get,put,del,play,playWait,stop,button,key,src,pre};
})();

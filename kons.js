/* Жаңа конспект: схема + кесте + сурет, оқушы дәптеріне, басып шығаратын жұмыс парағы.
   Деректер: window.KN[код] = {
     def:[[[терм kz,ru],[анықтама kz,ru]],…],
     sch:{k:'chain'|'branch'|'cycle', c:[kz,ru], i:[[kz,ru],…]},      // схема (c – орталық/тақырып)
     tb:{h:[[kz,ru],…], r:[[[kz,ru],…],…]},                         // кесте
     mem:[[kz,ru],…],                                               // Есте сақта!
     nb:[[kz,ru],…],                                                // дәптерге қысқаша
     q:[[kz,ru],…]                                                  // сұрақтар
   } */
window.KN=window.KN||{};
window.KNR=(function(){
 /* ықшам жазу: def элементі [tk,tr,dk,dr]; кесте ұяшығы жол болса – екі тілге бірдей */
 const N=k=>{if(!k||k._n)return k;k._n=1;if(k.def)k.def=k.def.map(z=>z.length===4?[[z[0],z[1]],[z[2],z[3]]]:z);const two=c=>typeof c==='string'?[c,c]:c;if(k.tb){k.tb.h=k.tb.h.map(two);k.tb.r=k.tb.r.map(r=>r.map(two))}if(k.sch)k.sch.i=k.sch.i.map(two);return k};
 const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const C=['#0ea5a4','#2563eb','#7c3aed','#db2777','#ea580c','#16a34a','#0891b2','#ca8a04'];
 /* мәтінді жолдарға бөлу (SVG үшін) */
 function wrap(t,n){const w=String(t).split(/\s+/),o=[];let l='';w.forEach(x=>{if((l+' '+x).trim().length>n&&l){o.push(l);l=x}else l=(l+' '+x).trim()});if(l)o.push(l);return o.slice(0,4)}
 function box(x,y,w,h,t,col,blank,fs){const L=blank?[]:wrap(t,Math.max(8,Math.floor((w-14)/(fs*.62))));const lh=fs*1.18,y0=y+h/2-(L.length-1)*lh/2+fs*.35;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${blank?'#fff':col+'1f'}" stroke="${col}" stroke-width="2"${blank?' stroke-dasharray="6 5"':''}/>`+L.map((s,i)=>`<text x="${x+w/2}" y="${y0+i*lh}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#0f2a3a">${E(s)}</text>`).join('')}
 const arr=(x1,y1,x2,y2,c)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c||'#64748b'}" stroke-width="2.5" marker-end="url(#ah)"/>`;
 const defs='<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker></defs>';
 function svg(sch,L,blank){if(!sch)return'';const it=sch.i.map(z=>z[L]),c=sch.c?sch.c[L]:'';let W=460,o='';
  if(sch.k==='chain'){const n=it.length,per=n<=3?n:(n===4?2:3),rows=Math.ceil(n/per),bw=(W-(per-1)*34)/per,bh=per===3?104:84,H=rows*bh+(rows-1)*44+(c?40:6);
   if(c)o+=`<text x="${W/2}" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#0e7490">${E(c)}</text>`;
   it.forEach((t,i)=>{const r=Math.floor(i/per),k=r%2?per-1-(i%per):i%per,x=k*(bw+34),y=(c?40:6)+r*(bh+44);o+=box(x,y,bw,bh,t,C[i%C.length],blank&&i>0,per===3?15:17);
    if(i<n-1){const r2=Math.floor((i+1)/per);if(r2===r){const k2=r%2?k-1:k+1;o+=r%2?arr(x-2,y+bh/2,x-32,y+bh/2):arr(x+bw+2,y+bh/2,x+bw+32,y+bh/2)}else o+=arr(x+bw/2,y+bh+2,x+bw/2,y+bh+42)}});
   return `<svg class="kn-svg" viewBox="-10 -4 ${W+20} ${H+12}">${defs}${o}</svg>`}
  if(sch.k==='cycle'){const n=it.length,R=150,cx=W/2,cy=200,bw=150,bh=72;o+=`<text x="${cx}" y="${cy+6}" text-anchor="middle" font-size="18" font-weight="800" fill="#0e7490">${E(c)}</text>`;
   const P=it.map((t,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[cx+Math.cos(a)*R*1.45,cy+Math.sin(a)*R]});
   P.forEach((p,i)=>{const q=P[(i+1)%n],dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);const s=.33,e=.67;o+=`<path d="M${p[0]+dx*s} ${p[1]+dy*s} Q ${(p[0]+q[0])/2+(cx-(p[0]+q[0])/2)*-.25} ${(p[1]+q[1])/2+(cy-(p[1]+q[1])/2)*-.25} ${p[0]+dx*e} ${p[1]+dy*e}" fill="none" stroke="#64748b" stroke-width="2.5" marker-end="url(#ah)"/>`});
   P.forEach((p,i)=>{o+=box(p[0]-bw/2,p[1]-bh/2,bw,bh,it[i],C[i%C.length],blank&&i>0,16)});
   return `<svg class="kn-svg" viewBox="${cx-R*1.45-bw/2-6} ${cy-R-bh/2-6} ${R*2.9+bw+12} ${R*2+bh+12}">${defs}${o}</svg>`}
  /* branch */
  const n=it.length;
  if(n<=3){const bw=(W-(n-1)*14)/n,bh=n===3?110:90,top=70,H=top+40+bh+6;o+=box(W/2-170,0,340,58,c,'#0e7490',false,19);
   it.forEach((t,i)=>{const x=i*(bw+14),y=top+40;o+=`<path d="M${W/2} 58 V ${top+12} H ${x+bw/2} V ${y-3}" fill="none" stroke="#94a3b8" stroke-width="2.5" marker-end="url(#ah)"/>`;o+=box(x,y,bw,bh,t,C[i%C.length],blank,n===3?15:17)});
   return `<svg class="kn-svg" viewBox="-10 -4 ${W+20} ${H+10}">${defs}${o}</svg>`}
  const bh=64,gap=14,top=74,H=top+n*(bh+gap);o+=box(0,0,W*.8,58,c,'#0e7490',false,19);
  o+=`<line x1="34" y1="58" x2="34" y2="${top+(n-1)*(bh+gap)+bh/2}" stroke="#94a3b8" stroke-width="2.5"/>`;
  it.forEach((t,i)=>{const y=top+i*(bh+gap);o+=arr(34,y+bh/2,72,y+bh/2);o+=box(76,y,W-76,bh,t,C[i%C.length],blank,17)});
  return `<svg class="kn-svg" viewBox="-10 -4 ${W+20} ${H+10}">${defs}${o}</svg>`}
 function table(tb,L,blank){if(!tb)return'';return `<div class="kn-tw"><table class="kn-tb"><thead><tr>${tb.h.map(h=>`<th>${E(h[L])}</th>`).join('')}</tr></thead><tbody>${tb.r.map(r=>`<tr>${r.map((c,j)=>`<td>${blank&&j>0?'&nbsp;':E(c[L])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
 function pics(d,L){const ms=[[d.m,d.s||'',null]].concat(d.m2||[]).filter((z,i,a)=>z[0]&&a.findIndex(y=>y[0]===z[0]&&(y[1]||'')===(z[1]||''))===i).slice(0,4);
  return `<div class="kn-pics">${ms.map(z=>{const nm=z[2]?z[2][L]:((window.REAL&&REAL.has(z[0]))?REAL.name(z[0]):((window.MODELS||{})[z[0]]||{n:['','']}).n)[L];return `<button class="kn-pic" data-m2="${z[0]}" data-s2="${z[1]||''}"><img src="thumbs/${z[0]}${z[1]?'_'+z[1]:''}.webp" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${E(nm)}</span><i>3D ▸</i></button>`}).join('')}</div>`}
 function html(code,d,L,old){const k=N(KN[code]);if(!k)return'';const T=(a,b)=>L?b:a,g=+code.split('.')[0],full=window.KFR&&g>6&&KFR.has(code)?KFR.html(code,d,L,RK):'';
  return `<div class="kn">
  <div class="kn-tabs">${full?`<button class="on" data-kt="f">📘 ${T('Толық конспект','Полный конспект')}</button>`:''}<button class="${full?'':'on'}" data-kt="v">🧩 ${full?T('Қысқаша','Кратко'):T('Конспект','Конспект')}</button><button data-kt="n">📓 ${T('Дәптерге','В тетрадь')}</button><button data-kt="p">🖨 ${T('Жұмыс парағы','Рабочий лист')}</button>${old?`<button data-kt="o">📖 ${T('Оқулық бойынша','По учебнику')}</button>`:''}</div>
  ${full?`<div class="kn-v" data-kp="f">${full}</div>`:''}<div class="kn-v" data-kp="v"${full?' hidden':''}>
   <div class="kn-sec"><h4>📌 ${T('Негізгі ұғымдар','Основные понятия')}</h4>${(k.def||[]).map((z,i)=>`<div class="kn-def" style="--c:${C[i%C.length]}"><b>${E(z[0][L])}</b><span>${E(z[1][L])}</span></div>`).join('')}</div>
   ${k.sch?`<div class="kn-sec"><h4>🗺 ${T('Схема','Схема')}</h4>${svg(k.sch,L)}</div>`:''}
   <div class="kn-sec"><h4>🖼 ${T('Суреттер – басып, 3D-де қара','Рисунки – нажми и смотри в 3D')}</h4>${pics(d,L)}</div>
   ${k.tb?`<div class="kn-sec"><h4>📊 ${T('Кесте','Таблица')}</h4>${table(k.tb,L)}</div>`:''}
   ${k.mem&&k.mem.length?`<div class="kn-mem"><b>⚡ ${T('Есте сақта!','Запомни!')}</b><ul>${k.mem.map(z=>`<li>${E(z[L])}</li>`).join('')}</ul></div>`:''}
  </div>
  <div class="kn-v" data-kp="n" hidden>
   <div class="kn-nb"><div class="kn-nbh">${E(d.t[L])}</div><ol>${(k.nb||[]).map(z=>`<li>${E(z[L])}</li>`).join('')}</ol>
   ${k.q&&k.q.length?`<div class="kn-nbq"><b>${T('Сұрақтар','Вопросы')}:</b><ol>${k.q.map(z=>`<li>${E(z[L])}</li>`).join('')}</ol></div>`:''}</div>
   <div class="row" style="margin-top:10px"><button class="btn o s" data-kcopy>📋 ${T('Көшіру','Копировать')}</button></div>
  </div>
  <div class="kn-v" data-kp="p" hidden>
   <p class="note">${T('Оқушыға арналған А4 жұмыс парағы: бос орындарды толтырады, схема мен кестені аяқтайды, сұрақтарға жауап береді. Жауаптар парағы бөлек басылады.','Рабочий лист А4 для ученика: заполнить пропуски, дополнить схему и таблицу, ответить на вопросы. Лист с ответами печатается отдельно.')}</p>
   <div class="row"><button class="btn s" data-kpr="0">🖨 ${T('Жұмыс парағын басу','Печать рабочего листа')}</button><button class="btn o s" data-kpr="1">🔑 ${T('Жауаптары бар парақ','Лист с ответами')}</button></div>
   <div class="kn-prev">${sheet(code,d,L,false,true)}</div>
  </div>${old?`<div class="kn-v" data-kp="o" hidden>${old}</div>`:''}</div>`}
 /* бос орындар: анықтамадағы терминді ____ етіп жасыру */
 function gap(def,L){const t=def[0][L].replace(/\s*\(.*?\)\s*/g,' ').trim(),s=def[1][L];return `<b class="ws-gap">${'_'.repeat(Math.max(10,Math.min(22,t.length+4)))}</b> – ${E(s)}`}
 function sheet(code,d,L,ans,mini){const k=N(KN[code]);if(!k)return'';const T=(a,b)=>L?b:a;
  return `<div class="ws${mini?' mini':''}"><div class="ws-h"><b>${E(code)} · ${E(d.t[L])}</b><span>${T('Аты-жөні','Ф.И.')}: ____________________ ${T('Сынып','Класс')}: ____ ${T('Күні','Дата')}: ________</span></div>
  <div class="ws-s"><h5>1. ${T('Бос орынды толтыр','Заполни пропуски')}</h5>${ans?'':`<p class="ws-bank"><i>${T('Сөздер','Слова')}:</i> ${(k.def||[]).map(z=>z[0][L].replace(/\s*\(.*?\)\s*/g,' ').trim()).sort().map(E).join(' · ')}</p>`}${(k.def||[]).map(z=>`<p>${ans?`<b>${E(z[0][L])}</b> – ${E(z[1][L])}`:gap(z,L)}</p>`).join('')}</div>
  ${k.sch?`<div class="ws-s"><h5>2. ${T('Схеманы толықтыр','Дополни схему')}</h5>${svg(k.sch,L,!ans)}</div>`:''}
  ${k.tb?`<div class="ws-s"><h5>3. ${T('Кестені толтыр','Заполни таблицу')}</h5>${table(k.tb,L,!ans)}</div>`:''}
  ${k.q&&k.q.length?`<div class="ws-s"><h5>4. ${T('Сұрақтарға жауап бер','Ответь на вопросы')}</h5>${k.q.map((z,i)=>`<p>${i+1}) ${E(z[L])}</p>${ans?'':'<div class="ws-l"></div><div class="ws-l"></div>'}`).join('')}</div>`:''}
  <div class="ws-f">${T('Өзіңді бағала','Оцени себя')}: 😀 ☐ &nbsp; 🙂 ☐ &nbsp; 😐 ☐ &nbsp;&nbsp; BioSabaq</div></div>`}
 const CSS=`body{font-family:Arial,Helvetica,sans-serif;margin:0;color:#0f2a3a}@page{size:A4;margin:12mm}.ws{max-width:186mm;margin:0 auto}.ws-h{display:flex;flex-direction:column;gap:6px;border-bottom:2px solid #0e7490;padding-bottom:8px;margin-bottom:10px;font-size:13pt}.ws-h span{font-size:10.5pt}.ws-s{margin:10px 0;page-break-inside:avoid}.ws-s h5{font-size:12pt;margin:6px 0;color:#0e7490}.ws-s p{font-size:11pt;line-height:1.55;margin:5px 0}.ws-gap{letter-spacing:1px;font-weight:400}.ws-l{border-bottom:1px solid #94a3b8;height:22px}.kn-svg{width:100%;max-height:250px}.kn-tb{border-collapse:collapse;width:100%;font-size:10.5pt}.kn-tb th,.kn-tb td{border:1px solid #64748b;padding:6px;height:22px;vertical-align:top}.kn-tb th{background:#e0f2f1}.ws-bank{background:#f1f5f9;border-radius:6px;padding:4px 8px}.ws-f{margin-top:12px;font-size:10pt;color:#475569}`;
 function print(code,d,L,ans){if(!TEACH.print(sheet(code,d,L,ans),CSS,code))alert(L?'Печать доступна на компьютере: откройте сайт BioSabaq':'Басып шығару компьютерде: BioSabaq сайтын ашыңыз')}
 function text(code,d,L){const k=N(KN[code]);return d.t[L]+'\n'+(k.nb||[]).map((z,i)=>(i+1)+'. '+z[L]).join('\n')+(k.q&&k.q.length?'\n\n'+(L?'Вопросы':'Сұрақтар')+':\n'+k.q.map((z,i)=>(i+1)+') '+z[L]).join('\n'):'')}
 function bind(root,code,d,L,openModel){root.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>{root.querySelectorAll('[data-kt]').forEach(x=>x.classList.toggle('on',x===b));root.querySelectorAll('[data-kp]').forEach(p=>p.hidden=p.dataset.kp!==b.dataset.kt)});
  if(window.KFR&&root.querySelector('.kf'))KFR.bind(root,code,d,L,RK);
  root.querySelectorAll('[data-kpr]').forEach(b=>b.onclick=()=>print(code,d,L,b.dataset.kpr==='1'));
  const cp=root.querySelector('[data-kcopy]');if(cp)cp.onclick=()=>{COPY(text(code,d,L)).then(ok=>{cp.textContent=ok?'✓':'✗'})};
  root.querySelectorAll('.kn-pic').forEach(b=>b.onclick=()=>openModel&&openModel(b.dataset.m2,b.dataset.s2))}
 const RK={norm:c=>N(KN[c]),svg,table,pics,C};
 return {html,bind,sheet,svg,has:c=>!!KN[c]};
})();

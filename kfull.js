/* Толық конспект және оқулықтың нақты беті (7–11 сынып).
   KFULL(мәтін) – мақсатқа толық түсіндірме (kf7*.js, kf9*.js …), жолмен жазылады, екі тіл « | » арқылы:
     @ код            = бөлім тақырыбы kz | ru            - абзац kz | ru
     ? сұрақ kz | ru | жауап kz | ru     (өзіңді тексер)
   KFR.html – «Толық конспект» беті: түсіндірме (KF) + ұғымдар, схема, кесте (KN) + оқулық фактілері (KBOOK) не § (KONS) + сұрақтар + тапсырмалар.
   Оқулық сайтқа көшірілмейді: KFR.book тек okulyk.kz файлындағы бетке сілтеме жасайды (#page=N). */
window.KF=window.KF||{};
window.KFULL=function(src){let b=null;src.split('\n').forEach(ln=>{ln=ln.trim();if(!ln)return;const f=ln[0],a=ln.slice(1).split('|').map(x=>x.trim());
 if(f==='@')b=KF[a[0]]={s:[],q:[]};else if(f==='=')b.s.push({h:a,p:[]});else if(f==='-')b.s[b.s.length-1].p.push(a);else if(f==='?')b.q.push({q:[a[0],a[1]],a:[a[2],a[3]]})})};
window.KFR=(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 8 сынып: § басталатын бет (қазақша 311, орысша 346) */
const P8=['4 7 15 17 21 25 30 34 39 44 50 54 58 62 65 71 76 80 85 88 91 95 100 104 108 111 115 118 122 126 129 133 137 140 143 148 152 155 160 164 167 170 175 177 181 184 189 194 198 203 206 209 214 218 224 227 231 234 239 242','4 7 15 17 21 24 28 32 37 41 45 49 53 57 60 66 70 75 80 83 86 89 94 98 103 106 109 113 117 121 124 128 132 134 138 143 147 150 155 159 162 165 171 173 177 180 185 189 193 197 200 203 207 212 218 221 225 228 233 237'].map(s=>s.split(' ').map(Number));
/* [okulyk нөмірі kz, ru], §-дан бастап; PDF беті мен баспа бетінің айырмасы */
const BK={7:[[1,1476,1520]],9:[[1,402,450]],10:[[1,501,527],[61,502,528]],11:[[1,700,702],[35,712,713]]},OFF={1520:-2,700:-1};
function book(code,L){const g=+code.split('.')[0];
 if(g===8)return (((window.KONSG||{})[8]||{})[code]||[]).filter(n=>P8[L][n-1]).map(n=>({s:n,p:P8[L][n-1],f:P8[L][n-1],id:L?346:311}));
 const b=(window.KBOOK||{})[code];if(!b||!BK[g])return [];
 const p=parseInt(b.p.split('/')[L]||b.p,10),n=parseInt(b.s,10)||1,k=BK[g].filter(z=>z[0]<=n).pop(),id=k[1+L];if(!p)return [];
 return [{s:/^\d/.test(b.s)?b.s:'',p,f:p+(OFF[id]||0),id}]}
const url=z=>`https://books.okulyk.com/${z.id}/${z.id}.pdf#page=${z.f}`;
function link(code,L){const T=(a,b)=>L?b:a,b=book(code,L);if(!b.length)return'';
 return `<div class="kf-bk"><b>📖 ${T('Оқулық осы бетте ашылады','Открыть учебник на этой странице')}</b><span class="kf-bl">${b.map(z=>`<a class="btn s" href="${url(z)}" target="_blank" rel="noopener noreferrer">${z.s?'§'+E(z.s)+' · ':''}${z.p}${T('-бет','-я страница')} ↗</a>`).join('')}${book(code,1-L).slice(0,1).map(z=>`<a class="kf-alt" href="${url(z)}" target="_blank" rel="noopener noreferrer">${T('орысша кітап','книга на казахском')} ↗</a>`).join('')}</span><small>${T('okulyk.kz файлы, интернет қажет. Телефон кітапты басынан ашса, көрсетілген бетке өтіңіз','Файл okulyk.kz, нужен интернет. Если телефон откроет книгу с начала, перейдите на указанную страницу')}${b[0].f!==b[0].p?T(' (файлда '+b[0].f+'-бет)',' (в файле '+b[0].f+'-я)'):''}.</small></div>`}
const task=(lv,q,a,L,min)=>`<div class="og-task"><span class="lv">${E(lv)}</span>${E(q)}<button class="tmb" data-min="${min}" data-lbl="${E(lv)}">⏱ ${min}′</button>${a?`<button class="tmb sh" data-ans>👁 ${L?'Ответ':'Жауап'}</button><div class="ans">${E(a)}</div>`:''}</div>`;
/* мәтін бөлімдері: KF, болмаса 8 сынып § мазмұны */
function secs(code,L){const g=+code.split('.')[0],k=KF[code];if(k)return k.s.map(z=>({h:z.h[L],p:z.p.map(y=>y[L])}));
 const D=Object.assign({},(window.KONS||{})[g],L?(window.KONSR||{})[g]:null),o=[];((((window.KONSG||{})[g]||{})[code])||[]).forEach(n=>{const z=D[n];if(z)z.b.forEach(y=>o.push({h:y[0],u:y[1]}))});return o}
function facts(code,L){const b=(window.KBOOK||{})[code];return b?b.t.map(z=>z[L]):[]}
function html(code,d,L,R){const T=(a,b)=>L?b:a,k=R.norm(code),S=secs(code,L),F=facts(code,L),b=(window.KBOOK||{})[code],mid=[];
 if(k){mid.push(`<div class="kn-sec"><h4>🖼 ${T('Суреттер – басып, 3D-де қара','Рисунки – нажми и смотри в 3D')}</h4>${R.pics(d,L)}</div>`);
  if(k.sch)mid.push(`<div class="kn-sec"><h4>🗺 ${T('Схема','Схема')}</h4>${R.svg(k.sch,L)}</div>`);if(k.tb)mid.push(`<div class="kn-sec"><h4>📊 ${T('Кесте','Таблица')}</h4>${R.table(k.tb,L)}</div>`)}
 const sec=(z,i)=>`<section class="kf-s"><h4><i>${i+1}</i>${E(z.h)}</h4>${z.p?z.p.map(y=>`<p>${E(y)}</p>`).join(''):`<ul>${z.u.map(y=>`<li>${E(y)}</li>`).join('')}</ul>`}</section>`;
 const at=S.length>3?[0,Math.floor(S.length/2),S.length-1]:[0,1,2];let body='';S.forEach((z,i)=>{body+=sec(z,i);at.forEach((n,j)=>{if(n===i&&mid[j]){body+=mid[j];mid[j]=''}})});body+=mid.filter(Boolean).join('');
 const q=(KF[code]?KF[code].q:[]).concat(b?b.q:[]);
 return `<div class="kf">${link(code,L)}
 ${k&&k.def?`<div class="kn-sec"><h4>📌 ${T('Негізгі ұғымдар','Основные понятия')}</h4>${k.def.map((z,i)=>`<div class="kn-def" style="--c:${R.C[i%R.C.length]}"><b>${E(z[0][L])}</b><span>${E(z[1][L])}</span></div>`).join('')}</div>`:''}
 ${body}
 ${F.length?`<section class="kf-s kf-f"><h4>📖 ${T('Оқулықтағы маңызды фактілер','Важные факты из учебника')}</h4><ul>${F.map(y=>`<li>${E(y)}</li>`).join('')}</ul></section>`:''}
 ${b&&b.pr?`<section class="kf-s"><h4>🧪 ${T('Өзің жаса','Сделай сам')}</h4><p>${E(b.pr[L])}</p></section>`:''}
 ${k&&k.mem&&k.mem.length?`<div class="kn-mem"><b>⚡ ${T('Есте сақта!','Запомни!')}</b><ul>${k.mem.map(z=>`<li>${E(z[L])}</li>`).join('')}</ul></div>`:''}
 ${q.length?`<h4 class="ks-t">❓ ${T('Өзіңді тексер','Проверь себя')}</h4>${q.map((z,i)=>task(i+1,z.q[L],z.a[L],L,2)).join('')}`:''}
 ${d.ta&&d.ta.length?`<h4 class="ks-t">✍️ ${T('Тақырып бойынша тапсырмалар','Задания по теме')}</h4>${d.ta.map(z=>task(z.lv,z.q[L],z.a&&z.a[L],L,z.min||3)).join('')}`:''}
 <div class="row" style="margin-top:12px"><button class="btn o s" data-kfc>📋 ${T('Көшіру','Копировать')}</button><button class="btn s" data-kfp>🖨 ${T('Толық конспектіні басу','Печать полного конспекта')}</button></div></div>`}
function text(code,d,L,R){const k=R.norm(code),b=(window.KBOOK||{})[code],o=[code+' '+d.t[L]];if(k&&k.def)o.push(k.def.map(z=>z[0][L]+' – '+z[1][L]).join('\n'));
 secs(code,L).forEach((z,i)=>o.push((i+1)+'. '+z.h+'\n'+(z.p||z.u.map(y=>'• '+y)).join('\n')));const F=facts(code,L);if(F.length)o.push(F.map(y=>'• '+y).join('\n'));
 const q=(KF[code]?KF[code].q:[]).concat(b?b.q:[]);if(q.length)o.push(q.map((z,i)=>(i+1)+') '+z.q[L]).join('\n'));return o.join('\n\n')}
const CSS=`body{font:12pt/1.45 Arial,Helvetica,sans-serif;margin:0;color:#111}@page{size:A4;margin:14mm}h2{font-size:15pt;margin:0 0 8px}h4{font-size:12.5pt;margin:12px 0 4px}p{margin:4px 0}ul{margin:4px 0 6px 18px;padding:0}.kf-bk,.kn-pics,button,.row,.ans{display:none}.kn-sec:has(.kn-pics){display:none}.kn-def{margin:3px 0}.kn-def b:after{content:' – '}.kn-svg{width:100%;max-height:230px}.kn-tb{border-collapse:collapse;width:100%;font-size:10.5pt}.kn-tb th,.kn-tb td{border:1px solid #777;padding:4px 6px;text-align:left}.kf-s h4 i{font-style:normal;margin-right:6px}.kf-s h4 i:after{content:'.'}.og-task{margin:6px 0}.og-task .lv{font-weight:700;margin-right:6px}.kn-mem{border:1px solid #777;padding:6px 10px;margin:8px 0}.kn-sec,.kn-mem,.og-task{page-break-inside:avoid}`;
function bind(root,code,d,L,R){const c=root.querySelector('[data-kfc]'),p=root.querySelector('[data-kfp]');
 if(c)c.onclick=()=>COPY(text(code,d,L,R)).then(ok=>{c.textContent=ok?'✓':'✗'});
 if(p)p.onclick=()=>{if(!TEACH.print(`<h2>${E(code)} ${E(d.t[L])}</h2>`+root.querySelector('.kf').innerHTML,CSS,code))alert(L?'Печать доступна на компьютере: откройте сайт BioSabaq':'Басып шығару компьютерде: BioSabaq сайтын ашыңыз')}}
return{html,bind,link,book,has:c=>!!KF[c]||!!(window.KBOOK||{})[c]||!!((window.KONSG||{})[+c.split('.')[0]]||{})[c]};
})();

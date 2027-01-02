/* ҚМЖ құрастырғыш: сабақтың тапсырмалары (жеке, жұптық, топтық), суреттері және сабақты тақтада өткізу.
   window.KPLAN: init(H) – app.js құралдары; bank(f) – сабақтың барлық дайын тапсырмасы (OG мақсаттары + KN конспектісінен);
   build(f,o) – толық ҚМЖ; edit(box,f,k,redraw) – «Тапсырмалар» мен «Суреттер» тақтасы; player(app,id) – #kl-<сабақ>~<қадам>.
   Тапсырма: {id,type,m:'i'|'p'|'g',fix,lv,min,n:[kz,ru],q,a,d:[дескрипторлар],x:деректері}. type: txt, match, order, tree, gap, cards, jig, poster.
   Мұғалімнің өзгертулері Store 'kpl' ішінде: {сабақ:{t:[{id,m,min,q,a,own}],p:[суреттер],e:{кілт:мәтін}}}; өз фотолары IndexedDB «bios_pics». */
window.KPLAN=(function(){
 let H=null,C={};const L=()=>H.lg(),T=(a,b)=>L()?b:a,tx=x=>x==null?'':typeof x==='string'?x:(x[L()]||x[0]||''),E=s=>H.esc(s),br=s=>E(s).replace(/\n/g,'<br>');
 const SITE='https://aidana03062665-png.github.io/biosabaq/';
 const MODE={i:{n:['Жеке','Индивидуально'],h:['Әркім дәптеріне өзі орындайды.','Каждый выполняет в своей тетради.'],s:['Тапсырманы жеке орындап, дескриптор бойынша өзін тексереді.','Выполняет самостоятельно и проверяет себя по дескрипторам.']},
  p:{n:['Жұптық','В парах'],h:['Алдымен әркім 1 минут өзі ойланады, сосын жұбымен салыстырып, ортақ жауап жазады.','Сначала каждый думает 1 минуту сам, затем пара сравнивает ответы и записывает общий.'],s:['Жұбымен талқылап, ортақ жауап дайындайды, көрші жұппен тексереді.','Обсуждают в паре, готовят общий ответ, проверяют с соседней парой.']},
  g:{n:['Топтық','В группах'],h:['4–5 адамнан топ құрыңыз. Рөлдер: жетекші, хатшы, уақыт бақылаушы, баяндаушы. Соңында баяндаушы 1 минут қорғайды.','Группы по 4–5 человек. Роли: лидер, секретарь, хранитель времени, докладчик. В конце докладчик защищает работу за 1 минуту.'],s:['Топта рөл бөлісіп, бірлесіп орындайды, баяндаушы нәтижені қорғайды, басқа топтар бағалайды.','Распределяют роли, выполняют вместе, докладчик защищает результат, другие группы оценивают.']}};
 const LT=()=>L()?['А','Б','В','Г','Д','Е','Ж','З']:['А','Ә','Б','В','Г','Ғ','Д','Е'];
 const GL=g=>((window.OG||{})[g]||{}).goals||{};
 const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 const mix=(n,seed)=>{const a=Array.from({length:n},(_,i)=>i);let h=hash(seed);for(let i=n-1;i>0;i--){h=Math.imul(h^h>>>15,2246822519)+1>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}if(n>1&&a.every((v,i)=>v===i))a.push(a.shift());return a};
 const two=c=>typeof c==='string'?[c,c]:c;
 function kn(c){const k=(window.KN||{})[c];if(!k)return{};return {def:(k.def||[]).map(z=>typeof z[0]==='string'?[[z[0],z[1]],[z[2],z[3]]]:z),sch:k.sch?{k:k.sch.k,c:two(k.sch.c||['','']),i:k.sch.i.map(two)}:null,tb:k.tb?{h:k.tb.h.map(two),r:k.tb.r.map(r=>r.map(two))}:null,q:(k.q||[]).map(two)}}

 /* ---------- Дайын тапсырмалар ---------- */
 function bank(f){if(f.bank)return f.bank;const out=[],g=f.g,cs=f.les?f.les[4].filter(c=>GL(g)[c]):[];
  const N={A:['Негізгі білім','Базовые знания'],B:['Қолдану','Применение'],C:['Ойлан да, дәлелде','Подумай и докажи']};
  cs.forEach((c,ci)=>{const d=GL(g)[c],k=kn(c),p=cs.length>1?c+' ':'',cr=i=>[((d.cr||[[]])[0]||[])[i],((d.cr||[[],[]])[1]||[])[i]],top=two(d.t);
   (d.ta||[]).forEach((z,i)=>{const own=cr(Math.min(i,((d.cr||[[]])[0]||[]).length-1));out.push({id:ci+z.lv+(d.ta.findIndex(y=>y.lv===z.lv)===i?'':i),type:'txt',m:{A:'i',B:'p'}[z.lv]||'g',lv:z.lv,min:+z.min||4,n:N[z.lv]||N.A,q:z.q,a:z.a,d:own[0]?[own,['жауабын дәлелмен түсіндіреді','обосновывает свой ответ']]:[['жауабын дәлелмен түсіндіреді','обосновывает свой ответ']]})});
   if(k.def&&k.def.length>=3)out.push({id:ci+'match',type:'match',m:'i',min:3,n:['Сәйкестендір','Установи соответствие'],q:['Ұғымды анықтамасымен сәйкестендіріңіз.','Соотнесите понятие с его определением.'],x:{l:k.def,o:mix(k.def.length,c+'m')},d:[[`әр дұрыс жұпқа – 1 балл (барлығы ${k.def.length})`,`за каждую верную пару – 1 балл (всего ${k.def.length})`]]});
   if(k.tb){let n=0;k.tb.r.forEach(r=>n+=r.length-1);if(n>=4)out.push({id:ci+'gap',type:'gap',m:'p',fix:1,min:5,n:['Кестені бірге толтыр','Заполните таблицу вместе'],q:['Екеуіңізде бір кестенің әр бөлігі бар. Карточкаңызды көрсетпей, бір-біріңізге сұрақ қойып, бос ұяшықтарды толтырыңыз.','У вас разные части одной таблицы. Не показывая карточку, задавайте друг другу вопросы и заполните пустые клетки.'],x:k.tb,d:[['жұбына нақты сұрақ қояды','задаёт напарнику точные вопросы'],['бос ұяшықтарды дұрыс толтырады','верно заполняет пустые клетки']]})}
   if(k.sch&&k.sch.k!=='branch'&&k.sch.i.length>=3)out.push({id:ci+'order',type:'order',m:'g',min:6,n:['Ретімен қой','Расставьте по порядку'],q:[`Карточкаларды дұрыс ретпен қойып, әр кезеңде не болатынын түсіндіріңіз${k.sch.c[0]?': «'+k.sch.c[0]+'»':''}.`,`Разложите карточки по порядку и объясните, что происходит на каждом этапе${k.sch.c[1]?': «'+k.sch.c[1]+'»':''}.`],x:{i:k.sch.i,o:mix(k.sch.i.length,c+'o'),cy:k.sch.k==='cycle'},d:[['карточкаларды дұрыс ретпен қояды','располагает карточки в верном порядке'],['кезеңдердің байланысын түсіндіреді','объясняет связь между этапами']]});
   if(k.sch&&k.sch.k==='branch'&&k.sch.i.length>=3)out.push({id:ci+'tree',type:'tree',m:'g',min:6,n:['Кластер құрастыр','Составьте кластер'],q:[`«${k.sch.c[0]}» ұғымына ${k.sch.i.length} тармақты кластер құрастырыңыз. Әр тармаққа мысал не түсіндірме жазыңыз.`,`Составьте кластер «${k.sch.c[1]}» из ${k.sch.i.length} ветвей. К каждой ветви запишите пример или пояснение.`],x:{c:k.sch.c,i:k.sch.i},d:[['кластердің барлық тармағын табады','находит все ветви кластера'],['әр тармаққа мысал не түсіндірме келтіреді','приводит пример или пояснение к каждой ветви']]});
   const ex=k.def&&k.def.length>=3?k.def:k.tb&&k.tb.r.length>=3?k.tb.r.map(r=>[r[0],[0,1].map(l=>r.slice(1).map((v,j)=>k.tb.h[j+1]?k.tb.h[j+1][l]+': '+v[l]:v[l]).join('; '))]):null;
   if(ex)out.push({id:ci+'jig',type:'jig',m:'g',fix:1,min:8,n:['Сарапшылар тобы','Группы экспертов'],q:['Әр топ бір карточканы зерттеп, сарапшы болады: мағынасын ашады, сызбасын салады, мысал келтіреді. Сосын басқа топтарға үйретеді.','Каждая группа изучает одну карточку и становится экспертом: раскрывает смысл, рисует схему, приводит пример. Затем обучает остальных.'],x:{i:ex.slice(0,6)},d:[['өз ұғымын дұрыс түсіндіреді','верно объясняет своё понятие'],['сызба мен мысал қолданады','использует схему и пример']]});
   out.push({id:ci+'poster',type:'poster',m:'g',min:10,n:['Постер қорғау','Защита постера'],q:[`Тақырып бойынша постер жасап, қорғаңыз: «${top[0]}».`,`Создайте и защитите постер по теме: «${top[1]}».`],x:{i:((d.cr||[[]])[0]||[]).map((_,i)=>cr(i)).concat([['сурет не сызба қолданады','использует рисунок или схему'],['қорытынды жасайды','делает вывод']])},d:[['постерде барлық талап орындалған','на постере выполнены все требования'],['нәтижені түсінікті қорғайды','понятно защищает результат']]});
   out.forEach(z=>{if(z.c===undefined){z.c=c;z.p=p}})});
  const Q=pool(f);if(Q.length>=10)out.push({id:'cards',type:'cards',m:'p',fix:1,min:4,n:['Сұрақ – жауап','Вопрос – ответ'],p:'',q:['Карточканы алып, кезекпен бір-біріңізге сұрақ қойыңыз. Жауабы сұрақ қоюшының карточкасында жазылған.','Возьмите карточки и по очереди задавайте друг другу вопросы. Ответ записан на карточке того, кто спрашивает.'],x:Q.slice(-6),d:[['3 сұрақтың кемінде 2-уіне дұрыс жауап береді','верно отвечает не менее чем на 2 вопроса из 3'],['жұбының жауабын түзетіп, түсіндіреді','исправляет и поясняет ответ напарника']]});
  if(!cs.length&&f.ct)f.ct.forEach((z,i)=>out.push({id:'c'+i,type:'txt',m:['i','p','g'][i]||'g',lv:z.lv,min:[4,5,6][i]||5,n:N[z.lv]||N.A,p:'',q:z.q,a:'',d:[z.d]}));
  return f.bank=out}
 /* сабақ сұрақтары: алдыңғылары – қорытынды тестке, соңғылары – жұптық карточкаға */
 function pool(f){const g=f.g,cs=f.les?f.les[4].filter(c=>GL(g)[c]):[],P=cs.map(c=>{const d=GL(g)[c];return (d.q||[]).concat((window.TB||{})[d.tb]||[])}),out=[],seen={};for(let k=0;k<40&&out.length<40;k++)P.forEach(p=>{const q=p[k];if(q&&!seen[q[0]]){seen[q[0]]=1;out.push(q)}});return out}
 /* әдепкі таңдау: жеке + жұптық + топтық (+ тағы біреуі уақыт жетсе). Сабақ сайын түрі ауысып отырады */
 function defs(f){const B=bank(f),n=f.les?hash(String(f.tp.id)):0,by=m=>B.filter(z=>z.m===m),out=[],add=z=>{if(z&&!out.includes(z))out.push(z)};if(!B.length)return[];
  add(B.find(z=>z.lv==='A')||by('i')[0]);const b=B.find(z=>z.lv==='B'),P=[b,...B.filter(z=>z.type==='gap'||z.type==='cards')].filter(Boolean);add(P[n%P.length]);
  const G=B.filter(z=>['order','tree','jig'].includes(z.type));add(G.length?G[(n>>>3)%G.length]:by('g')[0]);
  const x=out.includes(b)?B.find(z=>z.lv==='C'):b;const nx=x&&!out.includes(x);if(nx&&out.reduce((s,z)=>s+z.min,0)+x.min<=19)add(x);
  return out.map(z=>{const r={id:z.id};if(nx&&z===x)r.m='i';return r})}

 /* ---------- Мұғалімнің таңдауы ---------- */
 const cfg=f=>{let c=C[f.tp.id];if(!c||!c.t)c=C[f.tp.id]=Object.assign({p:defPics(f),e:{}},c||{},{t:defs(f)});return c};
 const keep=()=>H.Store.set('kpl',C);
 const load=()=>H.Store.get('kpl',{}).then(v=>{C=v&&typeof v==='object'?v:{}});
 /* таңдалған тапсырмалар толық түрінде */
 function tasks(f){const B=bank(f);return cfg(f).t.map((r,i)=>{const z=r.own?{type:'txt',m:'i',min:5,p:'',n:['Мұғалім тапсырмасы','Задание учителя'],d:[['тапсырманы толық орындайды','выполняет задание полностью'],['жауабын дәлелдейді','обосновывает ответ']]}:B.find(b=>b.id===r.id);if(!z)return null;
   return Object.assign({},z,{key:'t'+(r.own||r.id),ref:r,m:z.fix?z.m:r.m||z.m,min:+r.min||z.min,q:r.q!==undefined?r.q:z.q||'',a:r.a!==undefined?r.a:z.a})}).filter(Boolean)}
 const head=(t,i)=>`${i+1}-${T('тапсырма','е задание')} · ${tx(MODE[t.m].n)}`;
 const desc=t=>t.d.map(tx).concat(t.m==='g'?[T('топтағы рөлін орындайды','выполняет свою роль в группе')]:[]);
 const ans=t=>{const x=t.x;if(t.type==='match')return x.o.map((k,j)=>[k,j]).sort((a,b)=>a[0]-b[0]).map(([k,j])=>`${k+1}–${LT()[j]}`).join(', ');if(t.type==='order')return x.i.map(tx).join(' → ');if(t.type==='tree')return x.i.map(tx).join('; ');if(t.type==='jig')return x.i.map(z=>tx(z[0])+' – '+tx(z[1])).join('\n');return tx(t.a)};

 /* ---------- Қағаздағы түрі: блоктар → HTML, Word ---------- */
 const B4=(h,r)=>({tb:r,h});
 function blocks(t){const x=t.x;if(t.type==='match')return[B4([T('Ұғым','Понятие'),T('Анықтама','Определение')],x.l.map((z,i)=>[`${i+1}. ${tx(z[0])}`,`${LT()[i]}) ${tx(x.l[x.o[i]][1])}`])),{p:T('Жауабы: ','Ответ: ')+x.l.map((_,i)=>`${i+1}–___`).join('   ')}];
  if(t.type==='order'){const c=x.o.map(i=>tx(x.i[i])),r=[];for(let i=0;i<c.length;i+=3){const w=c.slice(i,i+3);while(w.length<3)w.push('');r.push(w)}return[{p:T('✂ Карточкаларды қиып алыңыз:','✂ Вырежьте карточки:')},B4(null,r)]}
  if(t.type==='tree')return[B4([`№`,T('Тармақ','Ветвь'),T('Мысал не түсіндірме','Пример или пояснение')],x.i.map((_,i)=>[String(i+1),' ',' \n ']))];
  if(t.type==='gap')return[0,1].map(p=>[{h:`✂ ${p?T('Ә карточкасы','Карточка Б'):T('А карточкасы','Карточка А')}`},B4(x.h.map(tx),x.r.map((r,i)=>r.map((c,j)=>j&&(i+j)%2===p?' \n ':tx(c))))]).flat();
  if(t.type==='cards')return[0,1].map(p=>[{h:`✂ ${p?T('Ә карточкасы','Карточка Б'):T('А карточкасы','Карточка А')}`},B4([T('Сұрақ','Вопрос'),T('Жауабы','Ответ')],x.filter((_,i)=>i%2===p).map(q=>{const o=mix(4,q[0]),n=L();return[q[n]+'\n'+o.map(i=>'• '+q[2+n][i]).join('\n'),q[2+n][0]]}))]).flat();
  if(t.type==='jig')return[B4([T('Топ','Группа'),T('Карточка','Карточка'),T('Сызба, мысал','Схема, пример')],x.i.map((z,i)=>[String(i+1),tx(z[0]),' \n \n ']))];
  if(t.type==='poster')return[{p:T('Постер талаптары:','Требования к постеру:')+'\n'+x.i.map(z=>'☐ '+tx(z)).join('\n')}];
  return[{ln:4}]}
 const html1=b=>b.tb?`<table class="kt">${b.h?`<tr>${b.h.map(c=>`<th>${E(c)}</th>`).join('')}</tr>`:''}${b.tb.map(r=>`<tr>${r.map(c=>`<td>${br(c)}</td>`).join('')}</tr>`).join('')}</table>`:b.h?`<h5>${E(b.h)}</h5>`:b.ln?'<div class="kl"></div>'.repeat(b.ln):`<p>${br(b.p)}</p>`;
 const CSS='@page{size:A4;margin:11mm}body{margin:0;font:14px/1.4 Arial,sans-serif;color:#111}.kx{break-inside:avoid;border:1.5px solid #333;border-radius:8px;padding:10px 12px;margin:0 0 12px}.kx h4{margin:0 0 6px;font-size:16px}.kx h5{margin:10px 0 5px;font-size:13px}.kx p{margin:0 0 7px}.kt{border-collapse:collapse;width:100%}.kt td,.kt th{border:1px solid #555;padding:6px 8px;text-align:left;vertical-align:top}.kl{border-bottom:1px solid #999;height:24px}.kd{font-size:12px;color:#333;margin-top:8px}.ki img{max-height:150px;max-width:48%;border:1px solid #999;margin:0 8px 6px 0}.kn{display:flex;gap:20px;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:10px;font-size:13px}.ka{break-before:page}';
 async function sheet(f,one){const ts=tasks(f),ps=await pics(f),S=ts.filter(t=>!one||t.key===one);return `<div class="kn"><b>${E(f.tp.t[L()])}</b><span>${T('Аты-жөні','Имя')}: ______________________</span><span>${T('Сынып','Класс')}: ______</span></div>`+S.map(t=>`<div class="kx"><h4>${E(head(t,ts.indexOf(t)))} (${t.min} ${T('мин','мин')})</h4><p>${br(tx(t.q))}</p><div class="ki">${ps.filter(p=>p.at===t.key&&p.src).map(p=>`<img src="${p.src}" alt="">`).join('')}</div>${blocks(t).map(html1).join('')}<div class="kd"><b>${T('Дескриптор','Дескриптор')}:</b> ${desc(t).map(E).join('; ')}</div></div>`).join('')+(one?'':`<div class="ka"><h4>${T('Жауаптары (мұғалімге)','Ответы (для учителя)')}</h4>${ts.map((t,i)=>`<p><b>${i+1}.</b> ${br(ans(t)||(t.type==='gap'?T('Кестесі:','Таблица:'):t.type==='cards'?T('Жауаптары карточкада жазылған.','Ответы записаны на карточках.'):'—'))}</p>${t.type==='gap'?html1(B4(t.x.h.map(tx),t.x.r.map(r=>r.map(tx)))):''}`).join('')}</div>`)}

 /* ---------- Суреттер ---------- */
 let dbp=null;const mem={};const idb=()=>dbp||(dbp=new Promise((ok,no)=>{try{const r=indexedDB.open('bios_pics',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}));
 const put=(id,v)=>{mem[id]=v;return idb().then(d=>new Promise((ok,no)=>{const t=d.transaction('p','readwrite');t.objectStore('p').put(v,id);t.oncomplete=()=>ok(1);t.onerror=t.onabort=()=>no(t.error)})).catch(()=>H.toast(T('Сурет осы терезеде ғана сақталды','Картинка сохранена только в этом окне')))};
 const getP=id=>mem[id]?Promise.resolve(mem[id]):idb().then(d=>new Promise(ok=>{const q=d.transaction('p').objectStore('p').get(id);q.onsuccess=()=>ok(mem[id]=q.result||'');q.onerror=()=>ok('')})).catch(()=>'');
 const delP=id=>{delete mem[id];return idb().then(d=>d.transaction('p','readwrite').objectStore('p').delete(id)).catch(()=>{})};
 /* сабаққа ұсынылатын суреттер: нақты фото (KPHOTO), микроскоп фотосы, 3D модель суреттері */
 function offer(f){const out=[],seen={},ms=[],add=p=>{const k=p.f||p.m+'|'+p.s;if(!seen[k]){seen[k]=1;out.push(p)}};
  const gl=f.les?f.les[4].map(c=>GL(f.g)[c]).filter(Boolean):[];gl.forEach(d=>{ms.push([d.m,d.s||'',null]);(d.m2||[]).forEach(a=>ms.push([a[0],a[1]||'',a[2]||null]))});if(!gl.length)ms.push([f.tp.m,f.tp.s||'',null]);
  const ks=ms.map(a=>a[0]),main=gl.map(d=>d.m);(window.KPHOTO||[]).filter(p=>p.g?p.g.some(c=>f.les&&f.les[4].includes(c)):p.m.some(k=>ks.includes(k))).sort((a,b)=>b.m.some(k=>main.includes(k))-a.m.some(k=>main.includes(k))).forEach(p=>add({f:p.f,c:p.n,a:p.a}));
  ms.forEach(a=>add({m:a[0],s:a[1],c:a[2]||H.mNames(a[0])}));return out}
 const srcOf=p=>p.o?'':p.f?(p.f.includes('/')?'':'photo/')+p.f:H.TH(p.m,p.s);
 const defPics=f=>{const o=offer(f),ph=o.filter(p=>p.f),th=o.filter(p=>!p.f);return [...ph.slice(0,1),...th.slice(0,ph.length?1:2)].map(p=>Object.assign({at:'new'},p))};
 const pics=f=>Promise.all(cfg(f).p.map(async p=>Object.assign({},p,{src:p.o?await getP(p.o):srcOf(p),cap:tx(p.c)})));
 function shrink(blob){return new Promise((ok,no)=>{const u=URL.createObjectURL(blob),i=new Image();i.onload=()=>{const k=Math.min(1,1400/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,i.naturalWidth*k|0);c.height=Math.max(1,i.naturalHeight*k|0);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.84))};i.onerror=()=>{URL.revokeObjectURL(u);no()};i.src=u})}
 /* Word үшін: кез келген сурет → JPEG байттары */
 const jpeg=src=>new Promise(ok=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1000/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=i.naturalWidth*k|0;c.height=i.naturalHeight*k|0;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);const b=atob(c.toDataURL('image/jpeg',.86).split(',')[1]),u=new Uint8Array(b.length);for(let n=0;n<b.length;n++)u[n]=b.charCodeAt(n);ok({u,w:c.width,h:c.height})};i.onerror=()=>ok(null);i.src=src});

 /* ---------- ҚМЖ құру ---------- */
 async function build(f,o,k){const S=k.st,ts=tasks(f),ps=await pics(f),c=cfg(f),x=k.x||{};const sum=ts.reduce((s,t)=>s+t.min,0),tst=x.Q&&x.Q.length?4:0,nw=Math.max(8,Math.min(15,40-5-4-tst-sum));let at=0;const tm=m=>{const a=at;at+=m;return `${a}–${at} ${T('мин','мин')}`};
  const mid=T('Сабақтың ортасы','Середина урока'),st=[];
  st.push(Object.assign({},S[0],{key:'start',n:`${T('Сабақтың басы','Начало урока')}\n${tm(5)}`,min:5,go:'start'}));
  st.push(Object.assign({},S[1],{key:'new',n:`${mid}\n${T('Жаңа тақырып','Новая тема')}\n${tm(nw)}`,min:nw,go:'new'}));
  ts.forEach((t,i)=>{const a=ans(t),cardy=t.type!=='txt'&&t.type!=='poster';st.push({key:t.key,task:1,go:t.key,min:t.min,ttl:`${head(t,i)}. «${tx(t.p)}${tx(t.n)}»`,n:`${mid}\n${i+1}-${T('тапсырма','е задание')}\n${tx(MODE[t.m].n)}\n${tm(t.min)}`,tA:tx(t.q)+'\n'+tx(MODE[t.m].h),sA:tx(MODE[t.m].s),as:T('Дескриптор:','Дескрипторы:')+'\n'+desc(t).map(z=>'– '+z+(/балл/.test(z)?'':T(' – 1 балл',' – 1 балл'))).join('\n')+(a&&t.type!=='jig'?'\n'+T('Жауабы: ','Ответ: ')+a:''),r:(cardy?T('Карточкалар (қосымшада), ','Карточки (в приложении), '):'')+T('BioSabaq: тапсырма беті','BioSabaq: страница задания')+(t.type==='poster'?T(', А3 қағаз, маркер',', бумага А3, маркеры'):'')})});
  if(tst)st.push(Object.assign({},S[2],{key:'test',n:`${mid}\n${T('Қорытынды тест','Итоговый тест')}\n${tm(tst)}`,min:tst,go:'test'}));
  st.push(Object.assign({},S[S.length-1],{key:'end',n:`${T('Сабақтың соңы','Конец урока')}\n${tm(4)}`,min:4,go:'end'}));
  st.forEach(s=>{s.pics=ps.filter(p=>p.src&&(p.at||'new')===s.key).map(p=>({src:p.src,cap:p.cap}))});
  const has=m=>ts.some(t=>t.m===m);const n=Object.assign({},k,{st,pid:f.tp.id,min:at,diff:T('Тапсырма түрлері: ','Формы работы: ')+['i','p','g'].filter(has).map(m=>tx(MODE[m].n).toLowerCase()).join(', ')+T('. A–B–C деңгейлері; тірек сөздер; қосымша уақыт.','. Уровни A–B–C; опорные слова; дополнительное время.')});delete n.x;n.cred=ps.filter(p=>p.a&&p.src).map(p=>p.cap+' – '+p.a).join('; ');
  /* мұғалім қолмен түзеткен ұяшықтар */Object.keys(c.e).forEach(p=>{const [a,b]=p.split('.'),[lg,key]=a.split(':');if(+lg!==L())return;if(b){const s=st.find(s=>s.key===key);if(s)s[b]=c.e[p]}else if(key in n)n[key]=c.e[p]});return n}

 /* ---------- Өңдеу тақтасы ---------- */
 function edit(box,f,k,redraw){const c=cfg(f),ts=tasks(f),B=bank(f),tot=k.min,ch=()=>{keep();redraw()};
  const at=p=>[['new',T('Жаңа тақырып','Новая тема')],['start',T('Сабақтың басы','Начало урока')],...ts.map((t,i)=>[t.key,`${i+1}-${T('тапсырма','е задание')}`]),['end',T('Сабақтың соңы','Конец урока')]].map(([v,n])=>`<option value="${v}" ${(p.at||'new')===v?'selected':''}>${n}</option>`).join('');
  const free=B.filter(b=>!c.t.some(r=>r.id===b.id));
  box.innerHTML=`<div class="card kp-box"><div class="kp-h"><h3>${T('Тапсырмалар','Задания')}</h3><span class="kp-min ${tot>40?'over':''}">${T('Сабақ','Урок')}: ${tot} ${T('мин','мин')}${tot>40?' – '+T(`${tot-40} минут артық`,`на ${tot-40} мин больше`):''}</span></div>
   <div class="kp-bar">${k.st.map(s=>`<i class="${s.task?'t':''}" style="flex:${s.min}">${s.min}</i>`).join('')}</div>
   ${ts.map((t,i)=>`<div class="kp-t" data-i="${i}"><div class="kp-tt"><b>${i+1}. ${E(tx(t.p)+tx(t.n))}</b><span class="kp-a"><button data-up ${i?'':'disabled'} title="${T('Жоғары','Выше')}" aria-label="${T('Жоғары','Выше')}">↑</button><button data-x title="${T('Алып тастау','Убрать')}" aria-label="${T('Алып тастау','Убрать')}">✕</button></span></div>
    <div class="row kp-c">${['i','p','g'].map(m=>`<button class="chip ${t.m===m?'on':''}" data-m="${m}" ${t.type&&bFix(f,t)&&t.m!==m?'disabled':''}>${tx(MODE[m].n)}</button>`).join('')}<label class="kp-mn"><input type="number" min="1" max="30" value="${t.min}" data-min-i> ${T('мин','мин')}</label></div>
    <p class="kp-q">${br(tx(t.q))}</p>
    <div class="kp-e" hidden><label class="f">${T('Тапсырма мәтіні','Текст задания')}<textarea data-q>${E(tx(t.q))}</textarea></label>${t.type==='txt'?`<label class="f">${T('Жауабы','Ответ')}<textarea data-a>${E(tx(t.a))}</textarea></label>`:''}<button class="btn s" data-ok>${T('Дайын','Готово')}</button></div>
    <div class="row"><button class="btn s" data-go>▶ ${T('Тақтада ашу','Открыть на доске')}</button><button class="btn o s" data-sw>${T('Басқасын таңдау','Выбрать другое')}</button><button class="btn o s" data-ed>${T('Өзгерту','Изменить')}</button><button class="btn o s" data-pr>🖨 ${T('Карточкасы','Карточка')}</button></div></div>`).join('')||`<p class="note">${T('Тапсырма жоқ. Төмендегі түймемен қосыңыз.','Заданий нет. Добавьте кнопкой ниже.')}</p>`}
   <div class="row kp-add"><button class="btn g" data-add="i">+ ${tx(MODE.i.n)}</button><button class="btn g" data-add="p">+ ${tx(MODE.p.n)}</button><button class="btn g" data-add="g">+ ${tx(MODE.g.n)}</button><button class="btn o" data-own>+ ${T('Өз тапсырмам','Своё задание')}</button></div>
   <div class="kp-pick" hidden></div></div>
  <div class="card kp-box"><div class="kp-h"><h3>${T('Суреттер','Картинки')}</h3></div><div class="kp-ps"></div>
   <div class="row kp-add"><button class="btn g" data-pp>+ ${T('Дайын суреттен','Из готовых')}</button><label class="btn o kp-f">+ ${T('Өз фотом','Своё фото')}<input type="file" accept="image/*" multiple hidden></label></div><p class="note">${T('Компьютерде көшірілген суретті Ctrl+V арқылы да қоюға болады.','На компьютере скопированную картинку можно вставить через Ctrl+V.')}</p><div class="kp-pick" hidden></div></div>`;
  const $=s=>box.querySelector(s),$$=s=>[...box.querySelectorAll(s)],P1=$$('.kp-pick')[0],P2=$$('.kp-pick')[1];
  const pick=(list,cb)=>{P1.hidden=false;P1.innerHTML=(list.length?list.map((b,i)=>`<button class="kp-o" data-k="${i}"><b>${E(tx(b.p)+tx(b.n))}</b><small>${tx(MODE[b.m].n)}${b.lv?' · '+b.lv:''} · ${b.min} ${T('мин','мин')}</small><span>${E(tx(b.q))}</span></button>`).join(''):`<p class="note">${T('Дайын тапсырмалардың бәрі қосылған. «Өз тапсырмамды» қосыңыз.','Все готовые задания уже добавлены. Добавьте своё.')}</p>`)+`<button class="btn o s" data-cl>${T('Жабу','Закрыть')}</button>`;P1.querySelectorAll('[data-k]').forEach(z=>z.onclick=()=>cb(list[+z.dataset.k]));P1.querySelector('[data-cl]').onclick=()=>{P1.hidden=true};P1.scrollIntoView({behavior:'smooth',block:'nearest'})};
  /* басқа түрге ауыстыруға келетіндер де ұсынылады, бірақ өз түріндегілер бірінші тұрады */
  const cand=m=>[...free.filter(b=>b.m===m),...free.filter(b=>b.m!==m&&!b.fix)];
  const own=()=>{c.n=(c.n||0)+1;return 'own'+Date.now().toString(36)+c.n};
  $$('.kp-t').forEach(el=>{const i=+el.dataset.i,t=ts[i],r=t.ref,q=s=>el.querySelector(s),j=c.t.indexOf(r);
   q('[data-x]').onclick=()=>{c.t.splice(j,1);c.p.forEach(p=>{if(p.at===t.key)p.at='new'});ch()};q('[data-up]').onclick=()=>{const a=c.t.indexOf(ts[i-1].ref);[c.t[a],c.t[j]]=[c.t[j],c.t[a]];ch()};
   el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{r.m=b.dataset.m;ch()});q('[data-min-i]').onchange=e=>{r.min=Math.max(1,Math.min(30,+e.target.value||t.min));ch()};
   q('[data-sw]').onclick=()=>pick(cand(t.m),b=>{c.t[j]={id:b.id};if(!b.fix&&b.m!==t.m)c.t[j].m=t.m;c.p.forEach(p=>{if(p.at===t.key)p.at='t'+b.id});ch()});
   q('[data-ed]').onclick=()=>{const e=q('.kp-e');e.hidden=!e.hidden;if(!e.hidden)q('[data-q]').focus()};q('[data-ok]').onclick=()=>{const v=q('[data-q]').value.trim(),a=q('[data-a]');if(v!==tx(t.q))r.q=v;if(a&&a.value.trim()!==tx(t.a))r.a=a.value.trim();ch()};
   q('[data-go]').onclick=()=>{location.hash='kl-'+f.tp.id+'~'+t.key};q('[data-pr]').onclick=async()=>H.doPrint(await sheet(f,t.key),CSS,f.tp.t[L()]);
   if(r.own&&!tx(t.q)){q('.kp-e').hidden=false}});
  $$('[data-add]').forEach(b=>b.onclick=()=>pick(cand(b.dataset.add),z=>{const r={id:z.id};if(!z.fix&&z.m!==b.dataset.add)r.m=b.dataset.add;c.t.push(r);ch()}));
  $('[data-own]').onclick=()=>{c.t.push({own:own(),m:'i',min:5,q:'',a:''});ch();setTimeout(()=>{const a=[...document.querySelectorAll('.kp-t')].pop();if(a){a.scrollIntoView({behavior:'smooth',block:'center'});const q=a.querySelector('[data-q]');if(q)q.focus()}},60)};
  /* суреттер */
  pics(f).then(ps=>{const w=$('.kp-ps');if(!w)return;w.innerHTML=ps.map((p,i)=>`<figure data-i="${i}">${p.src?`<img src="${p.src}" alt="">`:`<div class="kp-no">${T('Сурет бұл құрылғыда жоқ','Картинки нет на этом устройстве')}</div>`}<input value="${E(p.cap)}" aria-label="${T('Сурет атауы','Подпись')}" placeholder="${T('Сурет атауы','Подпись')}"><select aria-label="${T('Орны','Место')}">${at(p)}</select><button data-x aria-label="${T('Алып тастау','Убрать')}">✕</button></figure>`).join('')||`<p class="note">${T('Сурет қосылмаған.','Картинок нет.')}</p>`;
   w.querySelectorAll('figure').forEach(el=>{const p=c.p[+el.dataset.i];el.querySelector('input').onchange=e=>{p.c=e.target.value;ch()};el.querySelector('select').onchange=e=>{p.at=e.target.value;ch()};el.querySelector('[data-x]').onclick=()=>{c.p.splice(+el.dataset.i,1);if(p.o)delP(p.o);ch()}})});
  $('[data-pp]').onclick=()=>{const O=offer(f).filter(o=>!c.p.some(p=>p.f?p.f===o.f:p.m===o.m&&(p.s||'')===(o.s||'')&&!o.f));P2.hidden=!P2.hidden;P2.innerHTML=O.length?`<div class="kp-g">${O.map((o,i)=>`<button data-k="${i}"><img src="${srcOf(o)}" alt="" loading="lazy" onerror="this.parentNode.remove()"><span>${E(tx(o.c))}</span></button>`).join('')}</div>`:`<p class="note">${T('Осы тақырыптың барлық суреті қосылған.','Все картинки этой темы уже добавлены.')}</p>`;P2.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{c.p.push(Object.assign({at:'new'},O[+b.dataset.k]));ch()})};
  const addF=async fs=>{let n=0;for(const b of fs){if(!/^image\//.test(b.type))continue;try{const id=own();await put(id,await shrink(b));c.p.push({o:id,c:(b.name||'').replace(/\.\w+$/,'').replace(/^(image|IMG[_-]?\d*|photo.*|\d+)$/i,''),at:'new'});n++}catch(e){H.toast(T('Бұл сурет ашылмады','Эта картинка не открылась'))}}if(n)ch()};
  $('input[type=file]').onchange=e=>addF([...e.target.files]);
  document.onpaste=e=>{if(!document.body.contains(box)){document.onpaste=null;return}const fs=[...(e.clipboardData&&e.clipboardData.files||[])];if(fs.length){e.preventDefault();addF(fs)}}}
 const bFix=(f,t)=>{const b=bank(f).find(b=>b.id===t.ref.id);return !!(b&&b.fix)};
 /* Кестедегі мәтінді сол жерде түзету: data-ed="кілт" немесе "кезең.баған" */
 function cells(box,f,k){box.querySelectorAll('[data-ed]').forEach(el=>{el.contentEditable='true';el.spellcheck=false;const was=el.innerText;el.onblur=()=>{const v=el.innerText.replace(/\u00a0/g,' ').trim();if(v===was.trim())return;const p=L()+':'+el.dataset.ed,[a,b]=el.dataset.ed.split('.');cfg(f).e[p]=v;if(b)k.st.find(s=>s.key===a)[b]=v;else k[a]=v;keep();H.toast(T('Өзгеріс сақталды','Изменение сохранено'))}})}
 const reset=f=>{delete C[f.tp.id];keep()};
 const snap=f=>JSON.parse(JSON.stringify(cfg(f))),restore=(id,c)=>{C[id]=c;keep()};

 /* ---------- Сабақты өткізу: толық экран, қадамдар ---------- */
 const grp={};
 async function player(app,raw){const [id,stp]=raw.split('~'),f=H.find(id);if(!f){location.hash='ksp';return}await load();const k=await H.plan(f),x=k.raw,ts=tasks(f),ps=await pics(f);if(!location.hash.startsWith('#kl-'+id))return;
  const g=f.g,D=f.les?f.les[4].map(c=>GL(g)[c]).filter(Boolean):[],d0=D[0]||{};
  const S=[['title',T('Тақырып','Тема')],...(x.pq&&x.pq.length||d0.key?[['start',T('Еске түсіру','Повторение')]]:[]),['new',T('Жаңа тақырып','Новая тема')],...ts.map((t,i)=>[t.key,`${i+1}-${T('тапсырма','е задание')}`]),...(x.Q&&x.Q.length?[['test',T('Тест','Тест')]]:[]),['end',T('Рефлексия','Рефлексия')],['hw',T('Үй жұмысы','Домашнее')]];
  let n=Math.max(0,S.findIndex(s=>s[0]===stp)),rk=d0.rf||'light';
  app.innerHTML=`<section class="kl"><div class="kl-top"><a class="btn o s" href="#ksp" data-back>← ${T('ҚМЖ','Планы')}</a><div class="kl-nav">${S.map((s,i)=>`<button data-n="${i}">${E(s[1])}</button>`).join('')}</div></div><div class="kl-b"></div><div class="kl-bt"><button class="btn o" data-pv>← ${T('Артқа','Назад')}</button><button class="btn" data-nx></button></div></section>`;
  const $=s=>app.querySelector(s),box=$('.kl-b');
  const im=(a,m)=>{const p=ps.filter(p=>p.src&&(p.at||'new')===a).slice(0,m||9);return p.length?`<div class="kl-im n${Math.min(3,p.length)}">${p.map(p=>`<figure><img src="${p.src}" alt=""><figcaption>${E(p.cap)}</figcaption></figure>`).join('')}</div>`:''};
  const rev=(a,lab)=>`<button class="btn o kl-rv">👁 ${lab||T('Жауабы','Ответ')}</button><div class="kl-an" hidden>${br(a)}</div>`;
  const qz=(q,i)=>{const o=mix(4,q[0]),l=L();return `<div class="kl-q"><b>${i+1}. ${E(q[l])}</b><div class="kl-op">${o.map((a,j)=>`<button data-r="${a?0:1}"><em>${LT()[j]}</em>${E(q[2+l][a])}</button>`).join('')}</div></div>`};
  function task(t,i){const x=t.x,M=MODE[t.m];let b='';
   if(t.type==='match')b=`<div class="kl-mt"><div>${x.l.map((z,i)=>`<button data-l="${i}">${E(tx(z[0]))}</button>`).join('')}</div><div>${x.o.map(j=>`<button data-rr="${j}">${E(tx(x.l[j][1]))}</button>`).join('')}</div></div>`;
   else if(t.type==='order')b=`<div class="kl-od">${x.o.map(j=>`<button data-o="${j}"><em></em>${E(tx(x.i[j]))}</button>`).join('')}</div><p class="note">${T('Дұрыс ретпен басыңыз.','Нажимайте в верном порядке.')}</p>`;
   else if(t.type==='tree')b=`<div class="kl-tr"><b>${E(tx(x.c))}</b><div>${x.i.map(z=>`<button class="kl-hid" data-h>${E(tx(z))}</button>`).join('')}</div></div>`;
   else if(t.type==='gap')b=`<div class="scroll"><table class="kl-tb"><tr>${x.h.map(h=>`<th>${E(tx(h))}</th>`).join('')}</tr>${x.r.map(r=>`<tr>${r.map((c,j)=>j?`<td><button class="kl-hid" data-h>${E(tx(c))}</button></td>`:`<td><b>${E(tx(c))}</b></td>`).join('')}</tr>`).join('')}</table></div>`;
   else if(t.type==='cards')b=`<p class="note">${T('Карточкаларды таратыңыз. Соңында сұрақтарды бірге тексеріңіз:','Раздайте карточки. В конце проверьте вопросы вместе:')}</p>`+x.map(qz).join('');
   else if(t.type==='jig')b=`<div class="kl-jg">${x.i.map((z,i)=>`<div><small>${i+1}-${T('топ','я группа')}</small><b>${E(tx(z[0]))}</b><button class="kl-hid" data-h>${E(tx(z[1]))}</button></div>`).join('')}</div>`;
   else if(t.type==='poster')b=`<ul class="kl-ls">${x.i.map(z=>`<li>${E(tx(z))}</li>`).join('')}</ul>`;
   else b=tx(t.a)?rev(tx(t.a)):'';
   return `<div class="kl-hd"><span class="og-code">${tx(M.n)}</span><h1>${i+1}. ${E(tx(t.n))}</h1><button class="tmb" data-min="${t.min}" data-lbl="${i+1}-${T('тапсырма','е задание')}">⏱ ${t.min}′</button></div><div class="kl-2 ${im(t.key)?'':'one'}"><div><p class="kl-qq ${t.type==='txt'?'big':''}">${br(tx(t.q))}</p><p class="kl-how">${E(tx(M.h))}</p>${b}</div>${im(t.key)}</div>
    <div class="kl-ds"><b>${T('Бағалау','Оценивание')}</b>${desc(t).map(z=>`<span>✓ ${E(z)}</span>`).join('')}</div><div class="row">${t.type!=='txt'&&t.type!=='poster'?`<button class="btn o s" data-prt>🖨 ${T('Карточкаларды шығару','Печать карточек')}</button>`:''}${t.m==='g'?`<button class="btn o s" data-grp>${T('Сыныпты топқа бөлу','Разделить класс на группы')}</button>`:''}</div><div class="kl-gr"></div>`}
  async function groups(el){const c=await H.Store.get('class',{students:[],att:{}}),day=(c.att||{})[new Date().toISOString().slice(0,10)]||{},st=(c.students||[]).filter(s=>day[s.id]!=='a').map(s=>s.n||s.name||''),G=grp[id]||(grp[id]={n:4,l:null,s:[]});
   const roll=()=>{const a=st.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}G.l=Array.from({length:G.n},(_,i)=>a.filter((_,j)=>j%G.n===i))};if(!G.l||G.l.length!==G.n)roll();
   const dr=()=>{el.innerHTML=`<div class="row">${[2,3,4,5,6].map(n=>`<button class="chip ${G.n===n?'on':''}" data-gn="${n}">${n} ${T('топ','гр.')}</button>`).join('')}${st.length?`<button class="chip" data-gr>↻ ${T('Қайта араластыру','Перемешать')}</button>`:''}</div>${st.length?'':`<p class="note">${T(`Оқушылар тізімі «Сынып» бөлімінде толтырылса, аттары өзі бөлінеді. Әзірге оқушылар 1-ден ${G.n}-ге дейін санап, сандары бойынша топқа отырады.`,`Если заполнить список в разделе «Класс», имена распределятся сами. Пока ученики рассчитываются от 1 до ${G.n} и садятся по номерам.`)}</p>`}<div class="kl-gs">${G.l.map((m,i)=>`<div><div class="kl-gh"><b>${i+1}-${T('топ','я группа')}</b><span><button data-s="${i}" data-v="-1" aria-label="−1">−</button><em>${G.s[i]||0}</em><button data-s="${i}" data-v="1" aria-label="+1">+</button></span></div>${m.map(z=>`<span>${E(z)}</span>`).join('')}</div>`).join('')}</div>`;
    el.querySelectorAll('[data-gn]').forEach(b=>b.onclick=()=>{G.n=+b.dataset.gn;G.s=[];roll();dr()});const r=el.querySelector('[data-gr]');if(r)r.onclick=()=>{roll();dr()};el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const i=+b.dataset.s;G.s[i]=Math.max(0,(G.s[i]||0)+ +b.dataset.v);dr()})};dr()}
  function draw(){const s=S[n][0];H.unstage();let h='';const t=ts.find(t=>t.key===s);
   if(s==='title')h=`<div class="kl-2 ${im('new',1)?'':'one'}"><div><span class="og-code">${g} ${T('сынып','класс')} · ${E(k.klass||'')}</span><h1 class="kl-tt">${E(k.topic)}</h1><h3>${T('Оқу мақсаты','Цель обучения')}</h3><p>${br(k.goals)}</p>${D.length?`<h3>${T('Бағалау критерийі','Критерии оценивания')}</h3><ul class="kl-ls">${D.flatMap(d=>(d.cr||[[],[]])[L()]||[]).slice(0,5).map(z=>`<li>${E(z)}</li>`).join('')}</ul>`:''}</div>${im('new',1)}</div>`;
   else if(s==='start')h=`<h1>${T('Өткенді еске түсірейік','Вспомним пройденное')}</h1>${im('start')}${(x.pq||[]).map(qz).join('')}${d0.key?`<div class="kl-key"><b>${T('Негізгі сұрақ','Ключевой вопрос')}</b><p>${E(tx(d0.key))}</p></div>`:''}`;
   else if(s==='new')h=`<h1>${E(k.topic)}</h1><div class="kl-3d"><div id="st"></div></div>${x.df&&x.df.length?`<div class="kl-jg">${x.df.map(z=>`<div><b>${E(tx(z[0]))}</b><p>${E(tx(z[1]))}</p></div>`).join('')}</div>`:''}${im('new')}<div class="row">${f.les?f.les[4].filter(c=>GL(g)[c]).map(c=>`<a class="btn o s" href="#og-${c}">${T('Конспект','Конспект')} ${c}</a>`).join(''):''}${(x.lb||[]).map(l=>`<a class="btn o s" href="#vl-${l.id}">${T('Зертхана','Лаборатория')}: ${E(l.n[L()])}</a>`).join('')}</div>`;
   else if(t)h=task(t,ts.indexOf(t));
   else if(s==='test')h=`<div class="kl-hd"><h1>${T('Өзіңді тексер','Проверь себя')}</h1><button class="tmb" data-min="4" data-lbl="${T('Тест','Тест')}">⏱ 4′</button></div>${x.Q.map(qz).join('')}`;
   else if(s==='end')h=`<h1>${T('Рефлексия','Рефлексия')}</h1>${im('end')}<div class="rf-box rf-big">${H.rfHTML(rk,Object.assign({c:id},d0))}</div>`;
   else h=`<h1>${T('Үй жұмысы','Домашнее задание')}</h1><p class="kl-qq big">${br(k.hw)}</p>`;
   box.innerHTML=h;app.querySelectorAll('.kl-nav button').forEach((b,i)=>b.classList.toggle('on',i===n));const on=$('.kl-nav .on'),nv=$('.kl-nav');nv.scrollLeft=on.offsetLeft-nv.clientWidth/2+on.offsetWidth/2;$('[data-pv]').disabled=!n;$('[data-nx]').textContent=n<S.length-1?S[n+1][1]+' →':T('Сабақты аяқтау','Завершить урок');
   history.replaceState(null,'','#kl-'+id+'~'+s);scrollTo(0,0);
   if(s==='new')H.stage(box.querySelector('#st'),d0.m||f.tp.m,d0.s||'',d0.m&&f.les?f.les[4].find(c=>GL(g)[c]):'');
   if(s==='end')H.rfBind(box,id,draw);
   const A=(q,fn)=>box.querySelectorAll(q).forEach(b=>b.onclick=()=>fn(b));
   A('.kl-rv',b=>{b.nextElementSibling.hidden=!b.nextElementSibling.hidden});A('[data-h]',b=>b.classList.toggle('open'));
   A('[data-r]',b=>{const w=b.parentNode;if(b.dataset.r==='1'){b.classList.add('ok');w.classList.add('done')}else if(!w.classList.contains('done'))b.classList.add('no')});
   let sel=null;const no=b=>{b.classList.add('no');setTimeout(()=>b.classList.remove('no'),600)};
   const pr=b=>{const l=b.dataset.l!==undefined;if(b.classList.contains('ok'))return;if(!sel||(sel.dataset.l!==undefined)===l){if(sel)sel.classList.remove('sel');sel=b;b.classList.add('sel');return}const a=l?b.dataset.l:sel.dataset.l,r=l?sel.dataset.rr:b.dataset.rr;sel.classList.remove('sel');if(a===r){[sel,b].forEach(z=>{z.classList.add('ok');z.dataset.num=+a+1})}else{no(sel);no(b)}sel=null};A('[data-l],[data-rr]',pr);
   let nx=0;A('[data-o]',b=>{if(b.classList.contains('ok'))return;if(+b.dataset.o===nx){nx++;b.classList.add('ok');b.querySelector('em').textContent=nx;b.style.order=nx-100}else no(b)});
   A('[data-prt]',async()=>H.doPrint(await sheet(f,t.key),CSS,k.topic));A('[data-grp]',()=>{const e=box.querySelector('.kl-gr');if(e.innerHTML)e.innerHTML='';else groups(e)})}
  app.querySelectorAll('.kl-nav button').forEach(b=>b.onclick=()=>{n=+b.dataset.n;draw()});
  const mv=d=>{if(n+d<0)return;if(n+d>=S.length){location.hash='ksp';return}n+=d;draw()};$('[data-pv]').onclick=()=>mv(-1);$('[data-nx]').onclick=()=>mv(1);
  $('[data-back]').onclick=()=>H.back(f);
  const key=e=>{if(!document.body.contains(box)){removeEventListener('keydown',key);return}if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||document.querySelector('.presw'))return;if(e.key==='PageDown'||e.key==='ArrowRight'&&S[n][0]!=='new')mv(1);if(e.key==='PageUp'||e.key==='ArrowLeft'&&S[n][0]!=='new')mv(-1)};addEventListener('keydown',key);
  draw()}
 return {init:h=>{H=h},load,bank,tasks,pool,cfg,build,edit,cells,reset,snap,restore,player,sheet,CSS,jpeg,pics,blocks,head,desc,ans,offer,SITE}})();

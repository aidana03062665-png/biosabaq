/* 5, 6, 10, 11 сынып мазмұнын оқитын шағын талдағыш (g5a–c.js, g6a–c.js, g10*.js, g11*.js).
   Мәтін жолдары: бірінші белгі – өріс түрі, бөлгіш « | », екі тіл әрқашан қатар: қазақша | орысша.
   # тоқсан | бөлім kz | бөлім ru
   @ код | 3D модель | күй | қосымша модельдер «кілт:күй:kz=ru; …»
   T мақсат            L сабақ тақырыбы (бірнешеу болуы мүмкін)   K бағалау критерийі
   A/B/C минут | сұрақ kz | ru | жауап kz | ru
   Q сұрақ kz | ru | дұрыс; қате; қате; қате (kz) | ru       H үй жұмысы      Z негізгі сұрақ
   D термин kz | ru | анықтама kz | ru        S chain/branch/cycle | атауы kz | ru | kz=ru; kz=ru
   V кесте: ұяшықтар kz=ru | kz=ru (бірінші V – тақырып жолы)      M есте сақта kz | ru
   Нәтижесі goals8.js, ktp.js, kons.js форматына сай: OG, KTPL, KTPG, KN, сонымен бірге CURR (сабақтар) және TB (тест). */
(function(){
const P=s=>s.split('|').map(x=>x.trim()),pair=s=>{const a=s.split('=').map(x=>x.trim());return [a[0],a.length>1?a[1]:a[0]]},list=s=>s.split(';').map(x=>x.trim()).filter(Boolean);
window.GTXT=function(g,src){
 window.OG=window.OG||{};const O=OG[g]=OG[g]||{goals:{}};window.KTPL=window.KTPL||{};const L=KTPL[g]=KTPL[g]||[];
 window.KTPG=window.KTPG||{};const KG=KTPG[g]=KTPG[g]||{};window.KN=window.KN||{};window.TB=window.TB||{};
 const C=window.CURR&&CURR[g];if(C&&!C.g399){C.g399=1;C.secs=[]}
 let q=1,sec=['',''],s=null,x=null,k=null,code='',les=0,bank=null;
 src.split('\n').forEach(ln=>{ln=ln.trim();if(!ln)return;const f=ln[0],a=P(ln.slice(1).trim());
  if(f==='#'){q=+a[0];sec=[a[1],a[2]];s=C?{n:sec,tp:[]}:null;if(s)C.secs.push(s);return}
  if(f==='@'){code=a[0];les=0;x=O.goals[code]={t:['',''],m:a[1],s:a[2]||'',cr:[[],[]],ta:[],q:[],hw:['','']};k=KN[code]={def:[],mem:[],q:[]};
   if(a[3])x.m2=list(a[3]).map(z=>{const b=z.split(':');return [b[0],b[1]||'',pair(b[2]||'3D')]});return}
  if(f==='T'){x.t=a;KG[code]=a[0]}
  else if(f==='L'){L.push([L.length+1,q,sec[0],a[0],[code],'',a[1],sec[1]]);
   if(s){const id=g+'-g'+code.split('.').slice(1).join('')+(les?'-'+(les+1):'');s.tp.push({id,t:a,m:x.m,s:x.s,g:[code,x.t[0],x.t[1]]});if(!les)bank=TB[id]=x.q}les++}
  else if(f==='K'){x.cr[0].push(a[0]);x.cr[1].push(a[1])}
  else if(f==='A'||f==='B'||f==='C'){x.ta.push({lv:f,min:+a[0],q:[a[1],a[2]],a:a[3]?[a[3],a[4]]:null});if(k.q.length<3)k.q.push([a[1],a[2]])}
  else if(f==='Q')x.q.push([a[0],a[1],list(a[2]),list(a[3])]);
  else if(f==='H')x.hw=a;else if(f==='Z')x.key=a;
  else if(f==='D')k.def.push([[a[0],a[1]],[a[2],a[3]]]);
  else if(f==='S')k.sch={k:a[0],c:[a[1],a[2]],i:list(a[3]).map(pair)};
  else if(f==='V'){const r=a.map(pair);if(k.tb)k.tb.r.push(r);else k.tb={h:r,r:[]}}
  else if(f==='M')k.mem.push(a)});
 /* дәптерге: анықтамалар + есте сақта */
 for(const c in O.goals){const n=KN[c];if(n&&!n.nb)n.nb=n.def.map(d=>[d[0][0]+' – '+d[1][0],d[0][1]+' – '+d[1][1]]).concat(n.mem)}
};
/* Оқулық бойынша конспект (kb5*.js, kb6*.js). Мәтін өз сөзімізбен, кітаптан көшірілмейді. Жолдар:
   @ код | § | бөлім | бет (екі тілде бөлек болса – kz/ru)      - сөйлем kz | ru      P өзің жаса kz | ru      ? сұрақ kz | ru | жауап kz | ru
   Q – GTXT-тегідей, мақсаттың тестіне қосылады */
window.KBOOK=window.KBOOK||{};window.KBN=window.KBN||{};
window.GBOOK=function(g,name,src){if(name)KBN[g]=name;const G=((window.OG||{})[g]||{goals:{}}).goals;let b=null,c='';
 src.split('\n').forEach(ln=>{ln=ln.trim();if(!ln)return;const f=ln[0],a=P(ln.slice(1).trim());
  if(f==='@'){c=a[0];b=KBOOK[c]={g,s:a[1],v:a[2],p:a[3],t:[],q:[]}}
  else if(f==='-')b.t.push(a);else if(f==='P')b.pr=a;
  else if(f==='?')b.q.push({q:[a[0],a[1]],a:[a[2],a[3]]});
  else if(f==='Q'&&G[c])G[c].q.push([a[0],a[1],list(a[2]),list(a[3])])})};
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const SG=(s,L)=>/^\d/.test(s)?'§'+E(s):E(s.split('/')[L]||s); /* параграфы жоқ бөлімде зертханалық жұмыс атауы тұрады */
window.KBH={has:c=>!!KBOOK[c],
 qs:(c,L)=>{const b=KBOOK[c];return b?b.q.map((z,i)=>`<div class="og-task"><span class="lv">${SG(b.s,L)}</span>${E(z.q[L])}<button class="tmb" data-min="2" data-lbl="${SG(b.s,L)}">⏱ 2′</button><button class="tmb sh" data-ans>👁 ${L?'Ответ':'Жауап'}</button><div class="ans">${E(z.a[L])}</div></div>`).join(''):''},
 html:(c,L)=>{const b=KBOOK[c];if(!b)return'';return `<p class="note ks-src">📖 ${E(KBN[b.g][L])}. ${L?(b.g>6?'Глава':'Часть'):'Бөлім'} ${b.v}, ${SG(b.s,L)}, ${L?'с.':''} ${b.p.split('/')[L]||b.p}${L?'':'-бет'}. ${L?'Пересказ своими словами.':'Өз сөзімізбен қысқаша.'}</p>
  <div class="ks"><h4 class="ks-t">${L?'Главное из параграфа':'Параграфтың негізгісі'}</h4><div class="ks-b"><ul>${b.t.map(z=>`<li>${E(z[L])}</li>`).join('')}</ul></div></div>
  ${b.pr?`<div class="ks"><h4 class="ks-t">🧪 ${L?'Сделай сам':'Өзің жаса'}</h4><p>${E(b.pr[L])}</p></div>`:''}
  <h4 class="ks-t">❓ ${L?'Вопрос к параграфу':'Параграф сұрағы'}</h4>${KBH.qs(c,L)}
  <div class="row" style="margin-top:10px"><button class="btn o s" id="kscp">📋 ${L?'Копировать':'Көшіру'}</button><button class="btn o s" id="kspr">🖨 ${L?'Печать':'Басып шығару'}</button></div>`},
 text:(c,L)=>{const b=KBOOK[c];return b?SG(b.s,L)+'\n'+b.t.map(z=>'• '+z[L]).join('\n')+(b.pr?`\n\n${L?'Сделай сам':'Өзің жаса'}: ${b.pr[L]}`:'')+'\n\n'+b.q.map(z=>z.q[L]+'\n→ '+z.a[L]).join('\n'):''}};
})();

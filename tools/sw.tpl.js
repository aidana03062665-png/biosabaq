/* Автоматты жасалады: tools/mksw.py. Интернетсіз жұмыс.
   Әр файл «аты?h=хэші» кілтімен бір кэште (STO) тұрады: жаңартуда өзгергені ғана жүктеледі, ештеңе көшірілмейді.
   CORE – бет ашылуына керегі (жаңарту содан кейін бірден іске қосылады), SOFT – суреттер (бет ашылған соң), REST – 3D мен дауыс (тек орнатылған қосымша мен компьютерде). */
const V='bios-@VER@',STO='bios2',MF='__hashes';
const CORE=@CORE@;
const SOFT=@SOFT@;
const REST=@REST@;
const ALL=Object.assign({},CORE,SOFT,REST);
const key=f=>f+'?h='+ALL[f];
let LEG=null;/* бұрынғы нұсқаның кэштері (bios-…): керегі содан алынады, соңында өшіріледі */
const legacy=()=>LEG||(LEG=(async()=>{const r=[];for(const k of await caches.keys())if(k.startsWith('bios-')){const c=await caches.open(k),m=await c.match(MF).catch(()=>0);let j={};try{if(m)j=await m.json()}catch(e){}r.push([c,j,k])}return r})());
const fromOld=async f=>{for(const [o,m] of await legacy())if(m[f]===ALL[f]){const r=await o.match(f);if(r)return r}return null};
const sha=async r=>{try{const d=await crypto.subtle.digest('SHA-1',await r.arrayBuffer());return Array.from(new Uint8Array(d).slice(0,4)).map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return ''}};
/* желіден алып, хэшін тексереді: сервердің ескі көшірмесі жаңа нұсқаға араласпасын */
async function net(f){let r=await fetch(f,{cache:'no-cache'});if(r.ok){const h=await sha(r.clone());if(h&&h!==ALL[f]){r=await fetch(key(f),{cache:'reload'});if(r.ok){const q=await sha(r.clone());if(q&&q!==ALL[f])throw new Error(f+' hash')}}}if(!r.ok)throw new Error(f+' '+r.status);return r}
async function put(c,f){if(await c.match(key(f)))return;await c.put(key(f),await fromOld(f)||await net(f))}
async function each(L,n,fn){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<L.length)await fn(L[i++])}))}
let t0=0;
self.addEventListener('install',e=>{t0=Date.now();e.waitUntil((async()=>{const c=await caches.open(STO);await each(Object.keys(CORE),8,f=>put(c,f));await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{await self.clients.claim();
 const was=(await legacy()).length;
 /* ескі дизайны жаңа ғана ашылған басты бетті бірден жаңартады; сабақ ашық болса, тимейді */
 if(was&&t0&&Date.now()-t0<20000)for(const w of await self.clients.matchAll({type:'window'})){const u=new URL(w.url);if((!u.hash||u.hash==='#home')&&w.navigate)w.navigate(w.url).catch(()=>{})}
 const c=await caches.open(STO),ok=new Set(Object.keys(ALL).map(f=>new URL(key(f),self.registration.scope).href));
 for(const q of await c.keys())if(/\?h=[0-9a-f]{8}$/.test(q.url)&&!ok.has(q.url))await c.delete(q)})())});
/* ескі кэште қалған өзгермеген файлдарды көшіріп, ескісін өшіреді */
async function tidy(c){for(const [o,m,k] of await legacy()){try{for(const q of await o.keys()){const f=decodeURIComponent(q.url.replace(self.registration.scope,''));if(ALL[f]&&m[f]===ALL[f]){if(!await c.match(key(f)))await c.put(key(f),await o.match(q))}else if(/voice\/l\//.test(f)&&!await c.match(q))await c.put(q,await o.match(q));await o.delete(q)}}catch(e){}await caches.delete(k)}LEG=Promise.resolve([])}
let bs=null,bf=null;
const soft=()=>bs||(bs=(async()=>{const c=await caches.open(STO);await tidy(c);await each(Object.keys(SOFT),3,f=>put(c,f).catch(()=>{}))})().finally(()=>{bs=null}));
const fill=()=>bf||(bf=(async()=>{await soft();const c=await caches.open(STO);await each(Object.keys(REST),1,f=>put(c,f).catch(()=>{}))})().finally(()=>{bf=null}));
self.addEventListener('message',e=>{if(e.data==='fill')e.waitUntil(fill());if(e.data==='soft')e.waitUntil(soft())});
/* iPhone дыбысты бөліп сұрайды (Range): кэштегі файлдан керек бөлігін береді */
async function part(res,h){const m=/bytes=(\d*)-(\d*)/.exec(h||'');if(!m||res.status!==200)return res;const b=await res.blob(),n=b.size,a=m[1]?+m[1]:Math.max(0,n-+m[2]),z=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;if(a>z)return res;
 return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mp4','Content-Length':String(z-a+1),'Content-Range':'bytes '+a+'-'+z+'/'+n,'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const rg=r.headers.get('range');if(rg&&!/\.m4a|\.mp3/.test(r.url))return;
 const u=new URL(r.url),S=self.registration.scope;if(!u.href.startsWith(S))return;
 let f=decodeURIComponent(u.href.slice(S.length).split(/[?#]/)[0]);if(r.mode==='navigate'&&!ALL[f])f='index.html';
 const own=!!ALL[f];if(!own&&!/voice\/l\//.test(f))return;
 e.respondWith((async()=>{let c=null;const k=own?key(f):f;
  try{c=await caches.open(STO);let hit=await c.match(k);if(!hit&&own)hit=await fromOld(f);if(hit)return rg?part(hit,rg):hit}catch(x){}
  try{const res=await fetch(rg?f:r,rg?{}:undefined);if(c&&res.status===200){const cp=res.clone();e.waitUntil((async()=>{if(!own||await sha(cp.clone())===ALL[f])await c.put(k,cp)})().catch(()=>{}))}return rg?part(res,rg):res}catch(x){return Response.error()}})())});

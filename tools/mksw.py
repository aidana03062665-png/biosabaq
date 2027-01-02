import os,sys,hashlib,json
root=sys.argv[1];files=[];h=hashlib.sha1();FH={}
for dp,dn,fn in os.walk(root):
    dn[:]=[d for d in dn if d not in('tools','ktp','.git','android','node_modules','.github','assets','www','desktop')]
    for f in sorted(fn):
        rel=os.path.relpath(os.path.join(dp,f),root)
        if rel in('sw.js','CLAUDE.md','README.md','.gitignore','package.json','capacitor.config.json','package-lock.json') : continue
        if rel.endswith('.png') and not rel.startswith(('icons/','assets/')): continue  # .gitignore: сайтта жоқ
        if rel in('look/hero.mp4','look/hero.webp','look/diatom.webp','look/pollen.webp','look/volvox.webp','look/z9.webp','look/z10.webp','look/z11.webp'): continue  # бұрынғы дизайннан қалған, қолданылмайды
        files.append(rel);b=open(os.path.join(dp,f),'rb').read();FH[rel]=hashlib.sha1(b).hexdigest()[:8]
files.sort();[h.update((f+FH[f]).encode()) for f in files];ver=h.hexdigest()[:10]
BIG=lambda f:f.startswith(('m/','voice/','g/')) and f!='m/manifest.js'  # thumbs және m/manifest.js бірден сақталады: интернет үзілсе де беттер суретімен ашылсын
core=[f for f in files if not BIG(f)]
rest=[f for f in files if BIG(f) and not f.startswith('voice/l/')]  # voice/l – ұзақ сабақ дыбыстары: ойнатқанда кэштеледі
sw=f"""/* Автоматты жасалады: tools/mksw.py. Барлық файлды кэшке сақтайды — интернетсіз жұмыс.
   Жаңартуда өзгермеген файл (хэші бірдей) ескі кэштен көшіріледі – тек өзгергені жүктеледі.
   Ауыр файлдар (3D, дауыс) бет ашылғаннан кейін бір-бірлеп жүктеледі, сабақ кезінде желіні бөгемейді. */
const V='bios-{ver}',MF='__hashes';
const CORE={json.dumps({f:FH[f] for f in core},ensure_ascii=False,separators=(',',':'))};
const REST={json.dumps({f:FH[f] for f in rest},ensure_ascii=False,separators=(',',':'))};
const ALL=Object.assign({{}},CORE,REST);
const oldCaches=async()=>{{const r=[];for(const k of await caches.keys())if(k!==V&&k.startsWith('bios-')){{const c=await caches.open(k),m=await c.match(MF);r.push([c,m?await m.json():{{}}])}}return r}};
async function put(c,f,h,old){{if(await c.match(f))return;for(const [o,m] of old)if(m[f]===h){{const r=await o.match(f);if(r){{await c.put(f,r);return}}}}
 const r=await fetch(f,{{cache:'no-cache'}});if(!r.ok)throw new Error(f+' '+r.status);await c.put(f,r)}}
self.addEventListener('install',e=>{{e.waitUntil((async()=>{{const c=await caches.open(V),old=await oldCaches(),L=Object.keys(CORE);for(let i=0;i<L.length;i+=6)await Promise.all(L.slice(i,i+6).map(f=>put(c,f,CORE[f],old)));
 const ix=await c.match('index.html');if(ix)await c.put('./',ix);
 for(const f in REST)for(const [o,m] of old)if(m[f]===REST[f]&&!(await c.match(f))){{const r=await o.match(f);if(r)await c.put(f,r)}}
 for(const [o] of old)for(const q of await o.keys())if(/voice\\/l\\/|fonts\\./.test(q.url)&&!(await c.match(q)))await c.put(q,await o.match(q));
 await c.put(MF,new Response(JSON.stringify(ALL)));await self.skipWaiting()}})())}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))}});
let busy=null;const fill=()=>busy||(busy=(async()=>{{const c=await caches.open(V);for(const f in REST){{try{{await put(c,f,REST[f],[])}}catch(e){{}}}}}})().finally(()=>{{busy=null}}));
self.addEventListener('message',e=>{{if(e.data==='fill')e.waitUntil(fill())}});
self.addEventListener('fetch',e=>{{const r=e.request;if(r.method!=='GET'||r.headers.has('range')&&!/\\.m4a|\\.mp3/.test(r.url))return;const u=new URL(r.url);
 const font=/fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
 e.respondWith(caches.open(V).then(c=>c.match(r,{{ignoreSearch:true}})).then(hit=>hit||fetch(r).then(res=>{{if(res.status===200||res.type==='opaque'){{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp)).catch(()=>{{}})}}return res}}).catch(()=>r.mode==='navigate'?caches.match('index.html'):Response.error())))}});
"""
open(os.path.join(root,'sw.js'),'w').write(sw);print(ver,len(core),len(rest))

import os,sys,hashlib,json
root=sys.argv[1];files=[];h=hashlib.sha1()
for dp,dn,fn in os.walk(root):
    dn[:]=[d for d in dn if d not in('tools','ktp','.git','android','node_modules','.github','assets','www','desktop')]
    for f in sorted(fn):
        rel=os.path.relpath(os.path.join(dp,f),root)
        if rel in('sw.js','CLAUDE.md','README.md','.gitignore','package.json','capacitor.config.json','package-lock.json') : continue
        if rel.endswith('.png') and not rel.startswith(('icons/','assets/')): continue  # .gitignore: сайтта жоқ
        files.append(rel);h.update(open(os.path.join(dp,f),'rb').read())
files.sort();ver=h.hexdigest()[:10]
core=[f for f in files if not f.startswith(('m/','thumbs/','voice/','g/'))]
rest=[f for f in files if f.startswith(('m/','thumbs/','voice/','g/')) and not f.startswith('voice/l/')]  # voice/l – ұзақ сабақ дыбыстары: ойнатқанда кэштеледі
sw=f"""/* Автоматты жасалады: tools/mksw.py. Барлық файлды кэшке сақтайды — интернетсіз жұмыс. */
const V='bios-{ver}';
const CORE={json.dumps(['./']+core,ensure_ascii=False)};
const REST={json.dumps(rest,ensure_ascii=False)};
self.addEventListener('install',e=>{{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).then(()=>c.addAll(REST).catch(()=>{{}}))).then(()=>self.skipWaiting()))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 const font=/fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
 e.respondWith(caches.match(r,{{ignoreSearch:true}}).then(hit=>hit||fetch(r).then(res=>{{if(res.ok||res.type==='opaque'){{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}}return res}}).catch(()=>r.mode==='navigate'?caches.match('index.html'):undefined)))}});
"""
open(os.path.join(root,'sw.js'),'w').write(sw);print(ver,len(core),len(rest))

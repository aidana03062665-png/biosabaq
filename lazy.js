/* Бірінші ашылу жеңіл болсын: әр бетте керек емес файлдар бет іске қосылған соң фонда жүктеледі.
   Тізім – index.html ішіндегі LAZY.set({топ:[файлдар ретімен]}). Беттің қай топтарды қажет ететіні – PG.
   LAZY.of(h) – h беті ашылуға дайын болмаса, керек топтар (app.js → route()), LAZY.need([топ]) – жүктеп береді. */
window.LAZY=(function(){
const PG=[[/^og-8/,['notes','lect']],[/^(og-|ksp$|kl-|tests$|t-)/,['notes']],[/^lab$/,['lect']],[/^vl(ab$|-)/,['labs']],[/^quiz$/,['quiz']],[/^ol(y$|-|x-|d-)/,['oly']],[/^ent(-|$)/,['ent']],[/^(video$|fv-|about$)/,['film']]];
let G={};const ok={},on={},wait=ms=>new Promise(r=>setTimeout(r,ms));
const hint=f=>{const l=document.createElement('link');l.rel='preload';l.as='script';l.href=f;document.head.appendChild(l)};
const one=f=>new Promise((y,n)=>{const s=document.createElement('script');s.src=f;s.async=false;s.onload=y;s.onerror=()=>{s.remove();n(new Error(f))};document.body.appendChild(s)});
/* файлдар қатар жүктеледі, бірақ рет-ретімен іске қосылады; байланыс үзілсе, сол файлдан қайталайды */
async function run(k){const L=G[k]||[];L.forEach(hint);while(L.length){let e=null;for(let i=0;i<4;i++){try{await one(L[0]);e=null;break}catch(x){e=x;await wait(800*(i+1))}}if(e)throw e;L.shift()}ok[k]=1}
const load=k=>ok[k]?Promise.resolve():on[k]||(on[k]=run(k).then(()=>{delete on[k]},e=>{delete on[k];throw e}));
const need=a=>Promise.all(a.map(load));
const of=h=>{const p=PG.find(x=>x[0].test(h));return p?p[1].filter(k=>G[k]&&!ok[k]):[]};
async function rest(){for(const k of Object.keys(G))await load(k).catch(()=>{})}
addEventListener('load',()=>setTimeout(rest,1200));addEventListener('online',rest);
return{set:o=>{G=o},of,need,rest}})();

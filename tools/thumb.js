// Шағын суреттер: node tools/thumb.js kwork@4.6 'kwork|stone@3.6' … (сервер 8765 портта) → thumbs/<key>[_<state>].webp
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:640}});p.on('pageerror',e=>console.log(String(e)));
await p.addInitScript(()=>localStorage.setItem('bs_lite','0'));await p.goto('http://localhost:8765/index.html#about');await p.waitForFunction(()=>window.Viewer);
await p.evaluate(()=>{document.body.innerHTML='<div class="stage" id=h data-rec=1 style="position:fixed;inset:0;height:100vh;border-radius:0;background:var(--pic)!important"></div>';window.VV=Viewer(document.getElementById('h'),0);VV.spin(false);VV.labels(false)});
for(const x of process.argv.slice(2)){const [ks,pr]=x.split('@'),[k,s]=ks.split('|');await p.evaluate(async([k,s,pr])=>{await VV.set(k,s);if(pr!=null)VV.seek(+pr);VV.labels(false)},[k,s||'',pr]);await p.waitForTimeout(500);
 const png=(await p.screenshot()).toString('base64');const d=await p.evaluate(async u=>{const i=new Image();i.src='data:image/png;base64,'+u;await i.decode();const c=document.createElement('canvas');c.width=480;c.height=320;c.getContext('2d').drawImage(i,0,0,480,320);return c.toDataURL('image/webp',.82)},png);fs.writeFileSync('thumbs/'+k+(s?'_'+s:'')+'.webp',Buffer.from(d.split(',')[1],'base64'))}
await b.close()})()

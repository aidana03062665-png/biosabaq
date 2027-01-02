/* ҰБТ нұсқаларын тексеру (сервер 8765 портында тұруы керек): node tools/entq.js
   entq.js-тегі әр жол OG-дан табыла ма, 12 нұсқада қайталану, түсіндірмесіз сұрақ, нұсқалардың бас әрпі әртүрлі ме. */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.goto('http://localhost:8765/index.html#ent');await p.waitForFunction(()=>window.ENTX&&window.OG);
const r=await p.evaluate(()=>{const e=[],seen={};
 Object.keys(ENTQ).forEach(t=>{if(ENTQ[t].length!==17)e.push(t+': '+ENTQ[t].length+' жол');ENTQ[t].forEach(x=>{const n=ENTX.find(x).length;if(n!==1)e.push(`${t} ${x.c} «${x.h}»: ${n} рет табылды`);if(!x.ex[0]||!x.ex[1])e.push(x.h+': түсіндірме жоқ')})});
 const mix=o=>new Set(o.filter(s=>/^[а-яёәіңғүұқөһ]/i.test(s)&&!/^[а-я]РН/.test(s)).map(s=>s[0]===s[0].toUpperCase())).size>1;
 for(let v=1;v<=12;v++){const B=ENTX.build(v);if(B.length!==40)e.push(v+': '+B.length);B.forEach(z=>{const D=ENTX.get(z),k=D.q[0];if(seen[k]&&z.y!=='x')e.push(`${v}: қайталау «${k}»`);seen[k]=1;if(!D.ex)e.push(`${v}: түсіндірме жоқ «${k}»`);D.o.forEach(o=>mix(o)&&e.push(`${v}: бас әріп «${o.join('; ')}»`))})}
 return e});
console.log(r.join('\n')||'қате жоқ');await b.close();process.exit(r.length?1:0)})()

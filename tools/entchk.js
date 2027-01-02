/* ҰБТ банкін тексеру: node tools/entchk.js [1 – дұрыс жауабы көзге түсетін ұзын сұрақтарды көрсету] */
global.window=global;const fs=require('fs'),P=__dirname+'/../';
for(let i=1;i<=6;i++)if(fs.existsSync(P+`ent${i}.js`))(0,eval)(fs.readFileSync(P+`ent${i}.js`,'utf8'));
let lg=0,tot=0,err=0;const bad=(...a)=>{err++;console.log('ҚАТЕ',...a)};
const base=(x,k,n)=>{for(const l of [0,1]){const o=x.o[l];if(o.length!==n)bad(k,x.q[l],'нұсқа саны',o.length);if(new Set(o.map(s=>s.trim())).size!==o.length)bad(k,x.q[l],'қайталанған нұсқа');if(o.some(s=>!s.trim()))bad(k,x.q[l],'бос нұсқа');if(!x.q[l]||!x.ex[l])bad(k,x.q[0],'мәтін жоқ')}};
const len=x=>{for(const l of [0,1]){tot++;const n=x.o[l].map(s=>s.length),m=Math.max(...n.slice(1));if(n[0]>m*1.25&&n[0]-m>5){lg++;process.argv[2]&&console.log('ұзын',n+'',x.q[l].slice(0,70))}}};
for(const t of ENT.tp){t.h.forEach(h=>h.length!==4&&bad(t.id,h));
 t.q.forEach(x=>{base(x,t.id+' q',4);len(x)});t.mu.forEach(x=>{base(x,t.id+' m',6);x.n>3&&bad(x.q[0])});
 t.ma.forEach(x=>{base(x,t.id+' s',4);(x.l[0].length!==2||x.l[1].length!==2)&&bad(x.q[0])});
 t.cx.forEach(c=>{c.q.length!==5&&bad(t.id,'контекст',c.q.length);c.q.forEach(x=>{base(x,t.id+' x',4);len(x)});if(c.t)for(const T of c.t)if(new Set(T.map(r=>r.length)).size>1)bad(t.id,'кесте');if(!c.t&&!c.g&&!c.x[0])bad(t.id,'контекст бос')});
 console.log(t.id,t.n[1],'q',t.q.length,'m',t.mu.length,'s',t.ma.length,'c',t.cx.length)}
console.log(`қате ${err}; дұрыс жауабы тым ұзын: ${lg}/${tot}`);process.exit(err?1:0);

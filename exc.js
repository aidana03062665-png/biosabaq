/* Зәр шығару жүйесі: 6 көріністен тұратын 3D тізбек (Mozaik 3D стиліндегі өз модельдеріміз).
   exloc – денедегі орны; kidney (real.js) – жүйе; exproc – зәр түзілу үдерісі; kcut – бүйрек кесіндісі; nephs – нефрондар; nephron – нефронның құрылысы.
   Анатомиялық мүшелер: BodyParts3D © DBCLS, CC BY 4.0. Кесінді мен нефрон – процедуралық, суреттері canvas-та салынады. */
(function(){
const {T,V,C,PM,add,sm,rnd,seed,glow}=NH;
const L=(kz,ru,p,h,info,side,from,to)=>({t:[kz,ru],p,h:h?[].concat(h):[],info:info||null,side,from,to});
const I=(kz,ru)=>[kz,ru];
const TX=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=8;if('encoding' in t)t.encoding=T.sRGBEncoding;return t};
const TB=(g,pts,r,col,o,seg)=>{const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg||Math.max(24,pts.length*12),r,12,false),PM(col,Object.assign({r:.35},o||{})));g.add(m);return m};
const P=(x,y,z)=>V(x,y,z||0);
/* бөлшектер ағыны: қисық бойымен шарлар */
function flow(g,curve,n,col,r,speed,op){const mt=new T.MeshBasicMaterial({color:col,transparent:op!=null,opacity:op==null?1:op});const geo=new T.SphereGeometry(r,10,8);const ms=[];for(let i=0;i<n;i++){const m=new T.Mesh(geo,mt);m.visible=false;g.add(m);ms.push(m)}
 return {ms,set(t,on,k){ms.forEach((m,i)=>{m.visible=on;if(!on)return;const u=(i/n+t*(speed||.12))%1;m.position.copy(curve.getPointAt(Math.min(.999,u*(k==null?1:k))))})}}}
const wav=(a,b,n,amp,ax)=>{const pts=[];for(let i=0;i<=n;i++){const t=i/n;const p=a.clone().lerp(b,t);const s=Math.sin(t*Math.PI*(n/2))*amp*Math.sin(t*Math.PI);p.add((ax||V(1,0,0)).clone().multiplyScalar(s));pts.push(p)}return pts};

/* ================= 1. Денедегі орны ================= */
async function exloc(g){
 const fade=async(k,col,op)=>{const r=await REAL.load(k,{color:col,opacity:op});r.group.traverse(o=>{o.userData.noViv=1;o.renderOrder=1});g.add(r.group);return r};
 const [sk]=await Promise.all([fade('skeleton',0xdfe8f5,.2)]);
 await fade('digestive',0xe7a08f,.16);await fade('lungs',0xe58c96,.12);await fade('heart',0xd0505a,.2);
 const k=await REAL.load('kidney',{col:{kL:0xc0392b,kR:0xc0392b,ureter:0xf0b429,bladder:0xf2a23c,urethra:0xf2a23c,adrenal:0xf5c542,aorta:0xd63031,ivc:0x2e64c8,rA:0xe0453a,rV:0x3b6fd6}});
 k.group.traverse(o=>{o.renderOrder=3});g.add(k.group);
 const cen=m=>{m.geometry.computeBoundingSphere();return m.geometry.boundingSphere.center.clone()};const G=k.G;
 const kc=cen(G.kL),kr=cen(G.kR),bl=cen(G.bladder);const sp=cen(sk.G.spine);
 const u=G.ureter.geometry.attributes.position;let uy=null;for(let i=0;i<u.count;i+=7){const y=u.getY(i);if(Math.abs(y-(kc.y+bl.y)/2)<.02){uy=V(u.getX(i),y,u.getZ(i));break}}
 const sL=kc.x<0?-1:1;
 return {lead:1,noViv:1,still:1,view:[0,.05,1],focus:{p:kc.clone().lerp(bl,.4).setX(0),d:1.75},labels:[
  L("Бүйректер","Почки",kc,[G.kL,G.kR],I("Жұп мүше, бел тұсында омыртқа жотасының екі жағында (XII кеуде – II бел омыртқасы деңгейінде) орналасқан. Оң бүйрек бауырға байланысты сәл төмен тұрады.","Парный орган, расположен в поясничной области по обе стороны позвоночника (на уровне XII грудного – II поясничного позвонков). Правая почка из-за печени лежит чуть ниже."),sL),
  L("Бүйрек үсті бездері","Надпочечники",cen(G.adrenal),[G.adrenal],I("Ішкі секреция бездері, зәр шығару жүйесіне жатпайды – адреналин мен кортизол бөледі.","Железы внутренней секреции, к мочевыделительной системе не относятся – выделяют адреналин и кортизол."),-sL),
  L("Несепағарлар","Мочеточники",uy||kc.clone().lerp(bl,.5),[G.ureter],I("Ұзындығы 25–30 см түтікшелер, зәрді бүйректен қуыққа жеткізеді.","Трубки длиной 25–30 см, доставляют мочу из почек в мочевой пузырь."),-sL),
  L("Қуық","Мочевой пузырь",bl,[G.bladder],I("Жамбас қуысында орналасқан, зәр жиналатын қуыс мүше (300–500 мл).","Полый орган в полости таза, где накапливается моча (300–500 мл)."),sL),
  L("Несеп шығару өзегі","Мочеиспускательный канал",cen(G.urethra),[G.urethra],I("Зәрді сыртқа шығарады.","Выводит мочу наружу."),-sL),
  L("Құрсақ қолқасы","Брюшная аорта",cen(G.aorta),[G.aorta],I("Бүйрек артериялары қолқадан басталады.","Почечные артерии отходят от аорты."),sL),
  L("Омыртқа жотасы","Позвоночник",sp.clone().setY(kc.y+.12),[sk.G.spine],I("Бүйректер омыртқа жотасының екі жағында жатады.","Почки лежат по обе стороны позвоночника."),-sL)]}}

/* ================= 3. Зәр түзілу және шығару үдерісі ================= */
async function exproc(g){
 const k=await REAL.load('kidney',{col:{kL:0xb83a30,kR:0xb83a30,ureter:0xf0b429,bladder:0xf2a23c,urethra:0xf2a23c,adrenal:0xf5c542,aorta:0xd63031,ivc:0x2e64c8,rA:0xe0453a,rV:0x3b6fd6},op:{kL:.8,kR:.8,bladder:.75}});g.add(k.group);const G=k.G;
 const vs=m=>{const p=m.geometry.attributes.position,a=[];for(let i=0;i<p.count;i++)a.push(V(p.getX(i),p.getY(i),p.getZ(i)));return a};
 const avg=a=>a.reduce((s,v)=>s.add(v),V(0,0,0)).multiplyScalar(1/Math.max(1,a.length));
 const line=(a,key,n)=>{a=a.slice().sort((p,q)=>key(p)-key(q));const out=[];const b=Math.max(1,Math.floor(a.length/n));for(let i=0;i+b<=a.length;i+=b)out.push(avg(a.slice(i,i+b)));return out};
 const kL=avg(vs(G.kL)),kR=avg(vs(G.kR));const ao=avg(vs(G.aorta)),iv=avg(vs(G.ivc));
 const bp=avg(vs(G.bladder));G.bladder.geometry.translate(-bp.x,-bp.y,-bp.z);G.bladder.position.copy(bp);
 const side=(mesh,mid,ctr,dir)=>{const a=vs(mesh).filter(v=>(v.x-mid)*(ctr.x-mid)>0&&Math.abs(v.y-ctr.y)<.12);if(a.length<10)return null;const pts=line(a,v=>Math.abs(v.x-mid),8);if(dir<0)pts.reverse();return pts};
 const curves={a:[],v:[],u:[]};
 [kL,kR].forEach(kc=>{const pa=side(G.rA,ao.x,kc,1);if(pa)curves.a.push(new T.CatmullRomCurve3([ao.clone().setY(pa[0].y+.08),...pa,kc]));
  const pv=side(G.rV,iv.x,kc,-1);if(pv)curves.v.push(new T.CatmullRomCurve3([kc,...pv,iv.clone().setY(pv[pv.length-1].y+.08)]));
  const ua=vs(G.ureter).filter(v=>(v.x-bp.x)*(kc.x-bp.x)>0&&v.y<kc.y);if(ua.length>20){const pu=line(ua,v=>-v.y,12);curves.u.push(new T.CatmullRomCurve3([kc.clone().lerp(V(bp.x,kc.y,kc.z),.25),...pu,bp]))}});
 const ure=vs(G.urethra);const ue=line(ure,v=>-v.y,6);const cU=new T.CatmullRomCurve3([bp,...ue]);
 const FA=curves.a.map(c=>flow(g,c,16,0xb05048,.008,.18)),FV=curves.v.map(c=>flow(g,c,16,0x6f82b0,.008,.18)),FU=curves.u.map(c=>flow(g,c,18,0xd8bc62,.006,.14)),FO=flow(g,cU,10,0xd8bc62,.006,.25);
 const kid=[G.kL,G.kR];kid.forEach(m=>{m.material.emissive=new T.Color(0);m.material.emissiveIntensity=0});
 const steps=[I("Қан бүйрек артериясы арқылы бүйрекке келеді – тәулігіне шамамен 1700 л","Кровь по почечной артерии поступает в почку – около 1700 л в сутки"),I("Бүйрек нефрондарында қан сүзіліп, зәр түзіледі","В нефронах почки кровь фильтруется, образуется моча"),I("Тазарған қан бүйрек венасы арқылы төменгі қуыс венаға қайтады","Очищенная кровь по почечной вене возвращается в нижнюю полую вену"),I("Зәр несепағарлар арқылы толқынды жиырылумен қуыққа ағады","Моча по мочеточникам волнообразными сокращениями стекает в пузырь"),I("Қуық толады (300–500 мл), зәр несеп шығару өзегі арқылы сыртқа шығарылады","Пузырь наполняется (300–500 мл), моча выводится через мочеиспускательный канал")];
 const anim=(p,t)=>{FA.forEach(f=>f.set(t,p>=0));const on=p>=1&&p<2.2;kid.forEach(m=>{m.material.emissive.setHex(0xffc400);m.material.emissiveIntensity=on?.07+.05*Math.sin(t*5):0});
  FV.forEach(f=>f.set(t,p>=2));FU.forEach(f=>f.set(t,p>=3));const fill=sm(3.2,4.2,p)*(1-sm(4.6,5.4,p)*.5);G.bladder.scale.setScalar(.85+.35*fill);FO.set(t,p>=4.4)};
 return {lead:1,noViv:1,still:1,view:[0,.1,1],focus:{p:kL.clone().lerp(bp,.45).setX((kL.x+kR.x)/2),d:1.12},steps,anim,labels:[
  L("Бүйрек артериясы (артерия қаны)","Почечная артерия (артериальная кровь)",curves.a[0]?curves.a[0].getPointAt(.45):ao,[G.rA],I("Қолқадан басталып, «лас» (зат алмасу өнімдері бар) қанды бүйрекке әкеледі.","Отходит от аорты, приносит в почку кровь с продуктами обмена."),null,0),
  L("Бүйрек – сүзгі","Почка – фильтр",kL,kid,I("Әр бүйректе ~1 млн нефрон бар. Тәулігіне 150–180 л алғашқы зәр түзіліп, оның 1,5 л-і ғана соңғы зәр болып шығады.","В каждой почке ~1 млн нефронов. За сутки образуется 150–180 л первичной мочи, из них выводится лишь 1,5 л вторичной."),null,1),
  L("Бүйрек венасы (тазарған қан)","Почечная вена (очищенная кровь)",curves.v[0]?curves.v[0].getPointAt(.55):iv,[G.rV],null,null,2),
  L("Несепағар (зәр)","Мочеточник (моча)",curves.u[0]?curves.u[0].getPointAt(.5):bp,[G.ureter],null,null,3),
  L("Қуық","Мочевой пузырь",bp,[G.bladder],I("Толған кезде қабырғасындағы рецепторлар миға белгі жібереді – зәр шығару рефлексі.","При наполнении рецепторы стенки посылают сигнал в мозг – рефлекс мочеиспускания."),null,3),
  L("Несеп шығару өзегі","Мочеиспускательный канал",ue[Math.floor(ue.length/2)]||bp,[G.urethra],null,null,4),
  L("Қолқа","Аорта",ao,[G.aorta]),L("Төменгі қуыс вена","Нижняя полая вена",iv,[G.ivc])]}}

/* ================= 4. Бүйректің құрылысы (кесінді) ================= */
const KA=.8,KB=1.25;
function kr(th){const re=1/Math.sqrt(Math.cos(th)**2/KA**2+Math.sin(th)**2/KB**2);let d=Math.atan2(Math.sin(th-Math.PI),Math.cos(th-Math.PI));return re*(1-.4*Math.exp(-((d/.5)**2)))}
const kp=(th,f)=>V(Math.cos(th)*kr(th)*(f==null?1:f),Math.sin(th)*kr(th)*(f==null?1:f),0);
const PYR=[];for(let i=0;i<8;i++)PYR.push(Math.PI-.95-i*(2*Math.PI-1.9)/7);
function kcutTex(){const W=1400,H=2100,X=x=>(x+1.05)/2.1*W,Y=y=>(1.575-y)/3.15*H,S=s=>s/2.1*W;
 return TX(W,H,(c)=>{const path=(f)=>{c.beginPath();for(let i=0;i<=200;i++){const th=i/200*Math.PI*2,p=kp(th,f);i?c.lineTo(X(p.x),Y(p.y)):c.moveTo(X(p.x),Y(p.y))}c.closePath()};
  seed(5);path(1);c.fillStyle='#f1d2bf';c.fill();path(.965);c.fillStyle='#d77a4e';c.fill();
  c.save();path(.965);c.clip();
  for(let i=0;i<26000;i++){const x=rnd()*W,y=rnd()*H;c.fillStyle=rnd()<.5?'rgba(160,60,30,.4)':'rgba(255,200,150,.4)';c.fillRect(x,y,3+rnd()*4,3+rnd()*4)}
  // кортекстегі ұсақ қантамырлар (тармақтар)
  const vtwig=(x,y,a,l,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l;c.quadraticCurveTo(x+Math.cos(a+.4)*l*.5,y+Math.sin(a+.4)*l*.5,ex,ey);c.stroke();return[ex,ey]};
  // бүйрек синусы (май + түбекше)
  c.beginPath();for(let i=0;i<=120;i++){const th=Math.PI-1.15+i/120*(2.3-2*Math.PI)+0;const tt=Math.PI-1.1-(i/120)*(2*Math.PI-2.2);const p=kp(tt,.33);i?c.lineTo(X(p.x),Y(p.y)):c.moveTo(X(p.x),Y(p.y))}const h1=kp(Math.PI-.5,1),h2=kp(Math.PI+.5,1);c.lineTo(X(h2.x),Y(h2.y));c.lineTo(X(-1.1),Y(0));c.lineTo(X(h1.x),Y(h1.y));c.closePath();c.fillStyle='#f0d9a0';c.fill();
  for(let i=0;i<5000;i++){const x=X(-.9+rnd()*1.2),y=Y(-.9+rnd()*1.8);c.fillStyle='rgba(230,200,120,.25)';c.beginPath();c.arc(x,y,4+rnd()*6,0,7);c.fill()}
  // пирамидалар (милы зат)
  PYR.forEach((th,k)=>{const hw=.19,b1=kp(th+hw,.8),b2=kp(th-hw,.8),bm=kp(th,.86),ap=kp(th,.41),s1=kp(th+hw*.6,.52),s2=kp(th-hw*.6,.52);
   const gr=c.createLinearGradient(X(bm.x),Y(bm.y),X(ap.x),Y(ap.y));gr.addColorStop(0,'#9c2414');gr.addColorStop(.55,'#c8442a');gr.addColorStop(1,'#f0a27a');
   c.beginPath();c.moveTo(X(b1.x),Y(b1.y));c.quadraticCurveTo(X(bm.x),Y(bm.y),X(b2.x),Y(b2.y));c.quadraticCurveTo(X(s2.x),Y(s2.y),X(ap.x),Y(ap.y));c.quadraticCurveTo(X(s1.x),Y(s1.y),X(b1.x),Y(b1.y));c.closePath();c.fillStyle=gr;c.fill();
   c.save();c.clip();c.strokeStyle='rgba(255,190,160,.45)';c.lineWidth=2.4;for(let j=0;j<46;j++){const u=-hw+2*hw*j/45,bp=kp(th+u,.84);c.beginPath();c.moveTo(X(ap.x),Y(ap.y));c.lineTo(X(bp.x),Y(bp.y));c.stroke()}c.restore();
   c.strokeStyle='rgba(90,15,5,.75)';c.lineWidth=4;c.stroke()});
  // тостағаншалар мен түбекше
  const pel=V(-.3,-.02,0);c.strokeStyle='#e9cf8a';c.lineCap='round';
  PYR.forEach(th=>{const ap=kp(th,.41),mid=kp(th,.3);c.lineWidth=S(.055);c.beginPath();c.moveTo(X(ap.x),Y(ap.y));c.quadraticCurveTo(X(mid.x),Y(mid.y),X(pel.x),Y(pel.y));c.stroke();
   c.fillStyle='#ecd28f';c.beginPath();c.arc(X(ap.x+Math.cos(th)*-.02),Y(ap.y+Math.sin(th)*-.02),S(.06),0,7);c.fill()});
  c.fillStyle='#e9cf8a';c.beginPath();c.ellipse(X(pel.x),Y(pel.y),S(.16),S(.24),0,0,7);c.fill();c.beginPath();c.moveTo(X(-.45),Y(-.12));c.quadraticCurveTo(X(-.55),Y(-.4),X(-.5),Y(-.7));c.lineWidth=S(.13);c.stroke();
  // емізікшелер (пирамида ұштары) қайта
  PYR.forEach(th=>{const ap=kp(th,.41);c.fillStyle='#f8c39c';c.beginPath();c.arc(X(ap.x),Y(ap.y),S(.035),0,7);c.fill()});
  // артериялар мен веналар: бөлікаралық → доғалы → бөлікшеаралық
  const vessel=(col,off,w)=>{c.strokeStyle=col;c.lineCap='round';PYR.forEach((th,k)=>{[th+.22,th-.22].forEach((a,j)=>{if(j&&k<PYR.length-1)return;const s=kp(a,.4),m=kp(a,.62),e=kp(a,.8);c.lineWidth=w;c.beginPath();c.moveTo(X(pel.x),Y(pel.y+off));c.quadraticCurveTo(X(s.x),Y(s.y+off),X(m.x),Y(m.y+off));c.lineTo(X(e.x),Y(e.y+off));c.stroke()});
    c.lineWidth=w*.8;c.beginPath();for(let i=0;i<=20;i++){const a=th+.22-.44*i/20,p=kp(a,.81);i?c.lineTo(X(p.x),Y(p.y+off)):c.moveTo(X(p.x),Y(p.y+off))}c.stroke();
    for(let i=0;i<5;i++){const a=th+.18-.36*i/4,p=kp(a,.81),q=kp(a,.93);c.lineWidth=w*.45;c.beginPath();c.moveTo(X(p.x),Y(p.y+off));c.lineTo(X(q.x),Y(q.y+off));c.stroke();vtwig(X(q.x),Y(q.y+off),Math.atan2(-(q.y),q.x)+(i%2?.6:-.6),S(.05),col,w*.3)}})};
  vessel('#2f5fc4',.012,5);vessel('#d8261e',-.006,5.5);
  c.restore();path(1);c.strokeStyle='#efc9b3';c.lineWidth=8;c.stroke()})}
function kcut(g){seed(3);
 const N=220,sh=new T.Shape();for(let i=0;i<N;i++){const p=kp(i/N*Math.PI*2);i?sh.lineTo(p.x,p.y):sh.moveTo(p.x,p.y)}
 const fg=new T.ShapeGeometry(sh,4);const pa=fg.attributes.position,uv=new Float32Array(pa.count*2);for(let i=0;i<pa.count;i++){uv[i*2]=(pa.getX(i)+1.05)/2.1;uv[i*2+1]=(pa.getY(i)+1.575)/3.15}fg.setAttribute('uv',new T.BufferAttribute(uv,2));
 const face=new T.Mesh(fg,new T.MeshStandardMaterial({map:kcutTex(),roughness:.7,metalness:0,emissive:0x000000}));face.position.z=.001;g.add(face);
 // артқы дөңес бет
 const R=40,pos=[],idx=[];for(let k=0;k<=R;k++){const f=Math.cos(k/R*Math.PI/2),z=-.55*Math.sin(k/R*Math.PI/2);for(let i=0;i<N;i++){const p=kp(i/N*Math.PI*2);pos.push(p.x*f+.08*(1-f),p.y*f,z)}}
 for(let k=0;k<R;k++)for(let i=0;i<N;i++){const a=k*N+i,b=k*N+(i+1)%N,c2=(k+1)*N+i,d=(k+1)*N+(i+1)%N;idx.push(a,c2,b,b,c2,d)}
 const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(pos,3));bg.setIndex(idx);bg.computeVertexNormals();const back=new T.Mesh(bg,PM(0xa63a2c,{r:.45,ds:1}));g.add(back);
 // ірі қантамырлар және несепағар (3D)
 const aoX=-1.7,ivX=-2.05;const ao=TB(g,[P(aoX,1.6,-.2),P(aoX,-1.9,-.2)],.13,0xc0392b,{cc:.6});const iv=TB(g,[P(ivX,1.6,-.3),P(ivX,-1.9,-.3)],.15,0x2f5fb3,{cc:.6});
 const ra=TB(g,[P(aoX,-.05,-.15),P(-1.1,-.02,.02),P(-.55,.0,.06),P(-.32,-.03,.05)],.065,0xd0453a);const rv=TB(g,[P(ivX,.32,-.2),P(-1.2,.2,.03),P(-.55,.12,.07),P(-.3,.08,.05)],.08,0x3a68c0);
 const ur=TB(g,[P(-.36,-.12,.04),P(-.5,-.42,.05),P(-.52,-.9,.02),P(-.45,-1.9,0)],.06,0xe6cf94,{r:.3});
 const at=(th,f)=>kp(th,f).setZ(.02);const pM=PYR[3],pT=PYR[1];
 return {lead:1,noViv:1,still:1,view:[.18,.06,1],focus:{p:V(-.55,-.1,0),d:5.4},labels:[
  L("Бүйрек капсуласы","Почечная капсула",at(Math.PI/2-.55,.99),[back],I("Бүйректі сыртынан қаптайтын тығыз дәнекер ұлпалы қабық.","Плотная соединительнотканная оболочка, покрывающая почку снаружи."),1),
  L("Қыртысты зат","Корковое вещество",at(-.35,.9),[face],I("Сыртқы қабат (қалыңдығы ~5–7 мм). Мұнда нефрондардың бүйрек денешіктері (шумақтар) орналасқан – қан сүзіледі.","Наружный слой (~5–7 мм). Здесь лежат почечные тельца (клубочки) нефронов – идёт фильтрация крови."),1),
  L("Милы зат (бүйрек пирамидалары)","Мозговое вещество (почечные пирамиды)",at(pM,.66),[face],I("8–12 пирамидадан тұрады; жолақтылығын Генле ілмектері мен жинағыш түтікшелер береді.","Состоит из 8–12 пирамид; исчерченность создают петли Генле и собирательные трубочки."),1),
  L("Бүйрек бағаналары","Почечные столбы",at(pM+(PYR[2]-pM)/2,.66),[face],I("Пирамидалар арасына енетін қыртысты зат.","Корковое вещество, проникающее между пирамидами."),1),
  L("Бүйрек емізікшесі","Почечный сосочек",at(pT,.43),[face],I("Пирамиданың ұшы; осы жерден зәр кіші тостағаншаға тамшылайды.","Вершина пирамиды; отсюда моча каплями стекает в малую чашечку."),1),
  L("Бүйрек тостағаншалары","Почечные чашечки",at(PYR[5],.4),[face],I("Кіші тостағаншалар қосылып үлкен тостағаншаларды түзеді.","Малые чашечки сливаются в большие чашечки."),1),
  L("Бүйрек түбекшесі","Почечная лоханка",V(-.3,-.02,.03),[face,ur],I("Тостағаншалардан зәр жиналатын қуыс; несепағарға жалғасады.","Полость, куда собирается моча из чашечек; переходит в мочеточник."),-1),
  L("Несепағар","Мочеточник",V(-.52,-1.1,.02),[ur],I("Зәрді қуыққа жеткізеді.","Доставляет мочу в мочевой пузырь."),-1),
  L("Бүйрек артериясы","Почечная артерия",V(-1.05,-.02,.02),[ra],I("Қолқадан тармақталады; бүйрек ішінде бөлікаралық → доғалы → бөлікшеаралық артерияларға бөлінеді.","Отходит от аорты; в почке делится на междолевые → дуговые → междольковые артерии."),-1),
  L("Бүйрек венасы","Почечная вена",V(-1.15,.2,.03),[rv],I("Тазарған қанды төменгі қуыс венаға әкетеді.","Уносит очищенную кровь в нижнюю полую вену."),-1),
  L("Қолқа","Аорта",V(aoX,-1.2,-.05),[ao],null,-1),L("Төменгі қуыс вена","Нижняя полая вена",V(ivX,1.1,-.1),[iv],null,-1)]}}

/* ================= 5. Нефрондар (бүйрек бөлігі) ================= */
function wedgeTex(){const W=1024,H=1536;return TX(W,H,(c)=>{seed(9);
 const Y=y=>(1.6-y)/3.2*H,X=x=>(x+1.05)/2.1*W;c.fillStyle='#d77a4e';c.fillRect(0,0,W,H);
 for(let i=0;i<14000;i++){c.fillStyle=rnd()<.5?'rgba(160,60,30,.4)':'rgba(255,200,150,.4)';c.fillRect(rnd()*W,rnd()*Y(.45),3+rnd()*3,3+rnd()*3)}
 const gr=c.createLinearGradient(0,Y(.45),0,Y(-1.6));gr.addColorStop(0,'#9c2414');gr.addColorStop(.6,'#c8442a');gr.addColorStop(1,'#f0a27a');
 c.beginPath();c.moveTo(X(-1),Y(.45));c.lineTo(X(1),Y(.45));c.quadraticCurveTo(X(.75),Y(-.6),X(.12),Y(-1.6));c.lineTo(X(-.12),Y(-1.6));c.quadraticCurveTo(X(-.75),Y(-.6),X(-1),Y(.45));c.closePath();c.fillStyle=gr;c.fill();
 c.save();c.clip();c.strokeStyle='rgba(255,190,160,.4)';c.lineWidth=2.4;for(let j=0;j<60;j++){const x=-1+2*j/59;c.beginPath();c.moveTo(X(x),Y(.45));c.lineTo(X(x*.1),Y(-1.6));c.stroke()}c.restore()})}
function nephronPath(x,yg,depth,cd){// бір нефронның түтікшесі: капсула → проксимал → Генле ілмегі → дистал → жинағыш түтік
 const pct=[P(x+.08,yg-.06,.12),P(x+.2,yg-.02,.16),P(x+.25,yg-.14,.1),P(x+.14,yg-.2,.16),P(x+.24,yg-.3,.12),P(x+.16,yg-.38,.14)];
 const des=[P(x+.16,yg-.5,.12),P(x+.15,depth+.1,.12)],lp=[P(x+.08,depth,.12)],asc=[P(x+.02,depth+.1,.12),P(x+.0,yg-.4,.12)];
 const dct=[P(x-.06,yg-.25,.15),P(x-.14,yg-.12,.11),P(x-.07,yg-.02,.15),P(x-.17,yg+.04,.12),P(cd+.03,yg-.05,.1)];
 return {pct,loop:[pct[pct.length-1],...des,...lp,...asc,dct[0]],dct,all:[P(x,yg,.12),...pct,...des,...lp,...asc,...dct]}}
function nephs(g){seed(11);
 const face=new T.Mesh(new T.PlaneGeometry(2.1,3.2),new T.MeshStandardMaterial({map:wedgeTex(),roughness:.75}));g.add(face);
 const box=new T.Mesh(new T.BoxGeometry(2.1,3.2,.5),PM(0xa63a2c,{r:.5}));box.position.z=-.251;g.add(box);
 const glom=[],caps=[],tub=[],loops=[],cds=[];
 const cdx=[-.55,.15,.75];cdx.forEach((x,i)=>{const m=TB(g,[P(x,1.45,.1),P(x,.4,.1),P(x*.4,-.6,.1),P(0,-1.5,.1)],.035,0x7fd3ee,{op:.9});cds.push(m)});
 const NE=[[-.8,1.15,-.05,-.55],[-.35,1.3,.3,-.55],[.0,.75,-1.05,.15],[.4,1.2,.2,.15],[.62,.62,-.95,.75]];
 NE.forEach(([x,yg,dep,cd])=>{const n=nephronPath(x,yg,dep,cd);const gl=new T.Mesh(new T.SphereGeometry(.075,18,14),PM(0xe0262a,{r:.3}));gl.position.copy(P(x,yg,.12));g.add(gl);glom.push(gl);
  const cp=new T.Mesh(new T.SphereGeometry(.1,18,14),PM(0xfff3d6,{op:.45,ds:1}));cp.position.copy(gl.position);g.add(cp);caps.push(cp);
  tub.push(TB(g,n.pct,.022,0xf2c14e),TB(g,n.dct,.02,0x9fd65a));loops.push(TB(g,n.loop,.015,0xf7e08a))});
 const arc=TB(g,[P(-1.05,.47,.2),P(1.05,.47,.2)],.04,0xe0262a),arcv=TB(g,[P(-1.05,.4,.22),P(1.05,.4,.22)],.045,0x2e64c8);
 const il=[];NE.forEach(([x,yg])=>{il.push(TB(g,[P(x-.05,.47,.2),P(x-.06,yg-.05,.18),P(x-.02,yg+.02,.14)],.014,0xe0453a))});
 return {lead:1,noViv:1,still:1,view:[.12,0,1],labels:[
  L("Қыртысты зат","Корковое вещество",P(-.95,1.45,.02),[face],I("Нефрондардың бүйрек денешіктері осында жатады.","Здесь расположены почечные тельца нефронов."),-1),
  L("Милы зат (пирамида)","Мозговое вещество (пирамида)",P(-.45,-.3,.02),[face],null,-1),
  L("Нефрон","Нефрон",P(.42,.82,.12),[...tub,...loops],I("Бүйректің құрылымдық-қызметтік бірлігі. Әр бүйректе ~1 млн нефрон, ұзындығы 3–5 см.","Структурно-функциональная единица почки. В каждой почке ~1 млн нефронов, длина 3–5 см."),1),
  L("Бүйрек денешігі (шумақ + капсула)","Почечное тельце (клубочек + капсула)",glom[3].position,[...glom,...caps],I("Капиллярлар шумағы мен оны қоршаған Шумлянский–Боумен капсуласы.","Клубочек капилляров и окружающая его капсула Шумлянского–Боумена."),1),
  L("Генле ілмегі","Петля Генле",P(.15,-.85,.12),loops,I("Милы затқа түсетін U тәрізді бөлік – су мен тұздар қайта сіңіріледі.","U-образный участок в мозговом веществе – обратно всасываются вода и соли."),1),
  L("Жинағыш түтікшелер","Собирательные трубочки",P(.06,-1.2,.1),cds,I("Бірнеше нефронның зәрін жинап, емізікшеге апарады.","Собирают мочу многих нефронов и несут к сосочку."),1),
  L("Доғалы артерия","Дуговая артерия",P(-.8,.47,.2),[arc,...il],I("Қыртыс пен милы заттың шекарасында жатады, шумақтарға артериолалар береді.","Лежит на границе коры и мозгового вещества, отдаёт артериолы к клубочкам."),-1),
  L("Доғалы вена","Дуговая вена",P(.9,.4,.22),[arcv],null,1),
  L("Бүйрек емізікшесі","Почечный сосочек",P(0,-1.55,.05),[face],null,-1)]}}

/* ================= 6. Нефронның құрылысы ================= */
function nephron(g,st){seed(21);
 const GC=P(0,1.25,0);
 // шумақ: капиллярлар түйіні
 const gp=[];for(let i=0;i<=260;i++){const t=i/260*Math.PI*2;const r=.33+.05*Math.sin(t*9);gp.push(V(Math.sin(t*5)*Math.cos(t*3)*r,Math.sin(t*5)*Math.sin(t*3)*r*.95,Math.cos(t*5)*r*.9).add(GC))}
 const glom=TB(g,gp,.045,0xe0262a,{r:.3},900);
 const aff=TB(g,[P(-1.6,2.5,0),P(-.6,2.05,0),P(-.12,1.62,0),GC.clone().add(P(-.05,.2,0))],.085,0xe0453a);
 const eff=TB(g,[GC.clone().add(P(.06,.2,0)),P(.15,1.65,0),P(.55,2.0,0),P(1.1,1.9,.1),P(1.55,1.4,.25)],.06,0xb2304a);
 // капсула (ашық тостаған)
 const cap=new T.Mesh(new T.SphereGeometry(.55,40,28,0,Math.PI*2,.42,Math.PI-.42),PM(0xfff1cf,{op:.38,ds:1,r:.2}));cap.position.copy(GC);g.add(cap);
 // түтікшелер
 const pct=[GC.clone().add(P(.35,-.38,0)),P(.6,.62,.05),P(.95,.85,-.1),P(1.2,.6,.1),P(.9,.38,.15),P(1.15,.12,-.05),P(1.45,.25,.05),P(1.5,-.05,0)];
 const des=[P(1.5,-.05,0),P(1.45,-.8,0),P(1.4,-2.2,0),P(1.25,-2.75,0)];
 const asc=[P(1.25,-2.75,0),P(1.05,-2.6,0),P(.98,-1.6,0),P(.92,-.35,0),P(.6,.1,.05)];
 const dct=[P(.6,.1,.05),P(.2,.3,.2),P(-.35,.45,.1),P(-.65,.2,.2),P(-.45,-.05,.05),P(-.85,-.2,.15),P(-1.35,-.1,.05)];
 const cdP=[P(-1.45,2.4,0),P(-1.4,1,0),P(-1.38,-.1,0),P(-1.35,-1.5,0),P(-1.3,-3.1,0)];
 const mP=TB(g,pct,.11,0xf2c14e,{op:.92}),mD=TB(g,des,.06,0xf7e08a,{op:.92}),mA=TB(g,asc,.09,0xe9a23b,{op:.92}),mT=TB(g,dct,.09,0x9fd65a,{op:.92}),mC=TB(g,cdP,.15,0x7fd3ee,{op:.9});
 // перитубулярлық капиллярлар (қызылдан көкке)
 const cap1=TB(g,[P(1.55,1.4,.25),P(1.35,.7,.3),P(.8,.55,.3),P(1.25,.2,.3),P(1.62,-.2,.2),P(1.6,-1.5,.2),P(1.4,-2.6,.2),P(1.1,-2.95,.2),P(.85,-2.5,.2),P(.8,-1.2,.25),P(.6,-.25,.3),P(.1,.05,.35),P(-.6,-.35,.3),P(-1.0,.15,.3),P(-1.1,1.0,.3),P(-.95,2.3,.2)],.03,0xb04a8a);
 const vein=TB(g,[P(-.95,2.3,.2),P(-.7,2.7,.1),P(.3,2.85,0)],.08,0x2e64c8);
 // ағындар
 const cvA=new T.CatmullRomCurve3([P(-1.6,2.5,0),P(-.6,2.05,0),P(-.12,1.62,0),...gp.slice(0,60)]);
 const cvT=new T.CatmullRomCurve3([GC.clone(),...pct,...des.slice(1),...asc.slice(1),...dct.slice(1),P(-1.37,-.6,0),P(-1.33,-3,0)]);
 const cvP=new T.CatmullRomCurve3([P(1.55,1.4,.25),P(1.35,.7,.3),P(.8,.55,.3),P(1.25,.2,.3),P(1.62,-.2,.2),P(1.6,-1.5,.2),P(1.4,-2.6,.2),P(1.1,-2.95,.2),P(.85,-2.5,.2),P(.8,-1.2,.25),P(.6,-.25,.3),P(.1,.05,.35),P(-.6,-.35,.3),P(-1.0,.15,.3),P(-1.1,1.0,.3),P(-.95,2.3,.2),P(-.7,2.7,.1),P(.3,2.85,0)]);
 const cvU=new T.CatmullRomCurve3(cdP);
 const fB=flow(g,cvA,18,0xff3b30,.04,.15),fF=flow(g,cvT,40,0xffe066,.035,.05),fP=flow(g,cvP,30,0x8a5cf6,.03,.08),fU=flow(g,cvU,14,0xffb000,.05,.12);
 // кері сіңіру: глюкоза (жасыл), су (көк) түтікшеден капиллярға
 const reab=[];const pr=(n,col,from)=>{for(let i=0;i<n;i++){const m=new T.Mesh(new T.SphereGeometry(.035,10,8),new T.MeshBasicMaterial({color:col}));m.visible=false;m.userData.a=from[i%from.length];m.userData.o=i/n;g.add(m);reab.push(m)}};
 pr(14,0x2ee66b,pct);pr(14,0x38b6ff,des.concat(asc));
 const steps=[I("Әкелуші артериола қанды шумаққа әкеледі (әкетуші артериоладан жуан – қысым жоғары)","Приносящая артериола несёт кровь в клубочек (она шире выносящей – давление высокое)"),I("Сүзілу: қан плазмасы капсулаға өтеді – алғашқы зәр (тәулігіне 150–180 л). Ақуыздар мен қан жасушалары өтпейді","Фильтрация: плазма крови проходит в капсулу – первичная моча (150–180 л в сутки). Белки и клетки крови не проходят"),I("Кері сіңіру: проксимал түтікшеде глюкоза, амин қышқылдары, су, тұздар қанға қайтады","Обратное всасывание: в проксимальном канальце глюкоза, аминокислоты, вода, соли возвращаются в кровь"),I("Генле ілмегі мен дистал түтікше: су мен натрий сіңіріліп, зәр қоюланады","Петля Генле и дистальный каналец: всасываются вода и натрий, моча концентрируется"),I("Соңғы (екінші реттік) зәр жинағыш түтікшеге құйылады – тәулігіне ~1,5 л","Конечная (вторичная) моча поступает в собирательную трубочку – ~1,5 л в сутки")];
 const anim=(p,t)=>{fB.set(t,p>=0);glow([glom],p>=1&&p<2,t);fF.set(t,p>=1,p<2?.12+.88*sm(1.2,1.95,p):1);fP.set(t,p>=2);
  reab.forEach((m,i)=>{const isG=i<14;const on=isG?p>=2:p>=3;m.visible=on;if(!on)return;const u=(t*.35+m.userData.o)%1;const a=m.userData.a;m.position.set(a.x+u*.35,a.y,a.z+u*.32)});fU.set(t,p>=4)};
 return {lead:1,noViv:1,still:1,view:[0,0,1],steps,anim,labels:[
  L("Әкелуші артериола","Приносящая артериола",P(-.9,2.2,0),[aff],null,-1),
  L("Капиллярлар шумағы","Капиллярный клубочек",GC.clone().add(P(-.2,-.1,.3)),[glom],I("Мальпиги шумағы – мұнда қан сүзіледі.","Мальпигиев клубочек – здесь фильтруется кровь."),-1),
  L("Шумлянский–Боумен капсуласы","Капсула Шумлянского–Боумена",GC.clone().add(P(-.5,-.2,.15)),[cap],I("Шумақты қоршаған екі қабатты тостаған; ішіне алғашқы зәр жиналады.","Двустенная чаша вокруг клубочка; в неё собирается первичная моча."),-1),
  L("Әкетуші артериола","Выносящая артериола",P(.55,2.0,0),[eff],null,1),
  L("Проксимал (бірінші ретті) иірімді түтікше","Проксимальный извитой каналец",P(1.2,.6,.1),[mP],I("Ең ұзын бөлім: глюкоза, амин қышқылдары, судың көп бөлігі қайта сіңіріледі.","Самый длинный отдел: всасываются глюкоза, аминокислоты, большая часть воды."),1),
  L("Генле ілмегінің төмен түсетін бөлігі","Нисходящая часть петли Генле",P(1.43,-1.4,0),[mD],null,1),
  L("Генле ілмегінің жоғары көтерілетін бөлігі","Восходящая часть петли Генле",P(.97,-1.2,0),[mA],null,1),
  L("Дистал (екінші ретті) иірімді түтікше","Дистальный извитой каналец",P(-.65,.2,.2),[mT],null,-1),
  L("Жинағыш түтікше","Собирательная трубочка",P(-1.34,-1.6,0),[mC],I("Бірнеше нефронның соңғы зәрін жинайды.","Собирает конечную мочу нескольких нефронов."),-1),
  L("Капиллярлар торы","Сеть капилляров",P(1.6,-1.5,.2),[cap1],I("Түтікшелерді орап, сіңірілген заттарды қанға қайтарады.","Оплетают канальцы и возвращают всосавшиеся вещества в кровь."),1),
  L("Венула","Венула",P(-.7,2.7,.1),[vein],null,-1)]}}

const ST=k=>[{id:'',v:1}];
Object.assign(MODELS,{
 exloc:{n:["Зәр шығару жүйесінің орналасуы","Расположение выделительной системы"],view:[0,.05,1],build:exloc},
 exproc:{n:["Зәр түзілу және шығару үдерісі","Процесс образования и выделения мочи"],view:[0,.1,1],build:exproc},
 kcut:{n:["Бүйректің құрылысы","Строение почки"],view:[0,0,1],build:kcut},
 nephs:{n:["Нефрондар","Нефроны"],view:[.12,0,1],build:nephs},
 nephron:{n:["Нефронның құрылысы","Строение нефрона"],view:[0,0,1],build:nephron}});
})();

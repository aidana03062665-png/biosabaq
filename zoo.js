/* Зоология модельдері + ортақ көмекші функциялар (NH) */
(function(){
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),C=h=>new T.Color(h);
const PM=(c,o)=>{o=o||{};const p={color:o.vc?0xffffff:c,roughness:o.r!=null?o.r:.38,metalness:0,clearcoat:o.cc!=null?o.cc:.6,clearcoatRoughness:.3};if(o.vc)p.vertexColors=true;if(o.op!=null){p.transparent=true;p.opacity=o.op;p.depthWrite=o.op>.6}if(o.ds)p.side=T.DoubleSide;if(o.em!=null){p.emissive=C(o.em);p.emissiveIntensity=o.ei||.5}if(o.flat)p.flatShading=true;return new T.MeshPhysicalMaterial(p)};
const add=(g,geo,mat,p,s,r)=>{const m=new T.Mesh(geo,mat);if(p)m.position.copy(p);if(s!=null)Array.isArray(s)?m.scale.set(s[0],s[1],s[2]):m.scale.setScalar(s);if(r)m.rotation.set(r[0],r[1],r[2]);g.add(m);return m};
const sph=(g,r,c,p,s,o)=>add(g,new T.SphereGeometry(r,36,24),PM(c,o),p,s);
const cyl=(g,a,b,r1,r2,c,o,seg)=>{const d=b.clone().sub(a);const m=add(g,new T.CylinderGeometry(r2,r1,Math.max(1e-4,d.length()),seg||14),PM(c,o));m.position.copy(a.clone().add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m};
const tube=(g,pts,r,c,o,seg,rs)=>add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg||64,r,rs||10,false),PM(c,o));
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
/* тор ұяшығының 8 мәні кестеде сақталады: текстура салғанда көрші нүктелер бір ұяшыққа түседі, синусты қайта есептемейді */
const NK=new Int32Array(8192*3).fill(0x7fffffff),NV=new Float64Array(8192*8);
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
 const h=(Math.imul(X,73856093)^Math.imul(Y,19349663)^Math.imul(Z,83492791))&8191,k=h*3,v=h*8;
 if(NK[k]!==X||NK[k+1]!==Y||NK[k+2]!==Z){NK[k]=X;NK[k+1]=Y;NK[k+2]=Z;for(let i=0;i<8;i++)NV[v+i]=hash(X+(i>>2),Y+(i>>1&1),Z+(i&1))}
 const c1=1-c,b1=1-b;return ((NV[v]*c1+NV[v+1]*c)*b1+(NV[v+2]*c1+NV[v+3]*c)*b)*(1-a)+((NV[v+4]*c1+NV[v+5]*c)*b1+(NV[v+6]*c1+NV[v+7]*c)*b)*a}
const R={s:7};const rnd=()=>(R.s=(R.s*16807)%2147483647)/2147483647;const seed=n=>{R.s=n};
const L=(kz,ru,p,h,info,from,to)=>({t:[kz,ru],p,h:h?[].concat(h):[],info:info||null,from,to,ex:from!=null?1:0});
const mix=(a,b,t)=>C(a).lerp(C(b),Math.max(0,Math.min(1,t)));
function paint(geo,fn){const p=geo.attributes.position,n=p.count,a=new Float32Array(n*3),c=new T.Color(),v=V(0,0,0);for(let i=0;i<n;i++){v.fromBufferAttribute(p,i);const r=fn(v,i);if(r&&r.isColor)c.copy(r);else c.set(r);c.toArray(a,i*3)}geo.setAttribute('color',new T.BufferAttribute(a,3));return geo}
const latheX=(pr,seg,ps,pl)=>{const g=new T.LatheGeometry(pr.map(([x,r])=>new T.Vector2(Math.max(1e-4,r),x)),seg||48,ps||0,pl||Math.PI*2);g.rotateZ(-Math.PI/2);g.computeVertexNormals();return g};
const latheY=(pr,seg,ps,pl)=>{const g=new T.LatheGeometry(pr.map(([r,y])=>new T.Vector2(Math.max(1e-4,r),y)),seg||48,ps||0,pl||Math.PI*2);g.computeVertexNormals();return g};
function grid(n,m,f){const N=(n+1)*(m+1),pos=new Float32Array(N*3),uv=new Float32Array(N*2),idx=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const k=i*(m+1)+j,q=f(i/n,j/m);pos[k*3]=q[0];pos[k*3+1]=q[1];pos[k*3+2]=q[2];uv[k*2]=i/n;uv[k*2+1]=j/m}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;idx.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
function colorUV(g,fn){const uv=g.attributes.uv,a=new Float32Array(uv.count*3);for(let i=0;i<uv.count;i++){const c=fn(uv.getX(i),uv.getY(i));(c.isColor?c:C(c)).toArray(a,i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
function leafGeo(len,wid,o){o=o||{};const curl=o.curl!=null?o.curl:.25,droop=o.droop!=null?o.droop:.15,shp=o.shape||(u=>Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(u,.8))),.9));
 const g=grid(30,14,(u,v)=>{const w=v*2-1,s=shp(u);return[u*len,w*wid*s,curl*w*w*wid*s+droop*len*u*u+.05*Math.abs(w)*wid*s]});
 const c0=o.c0!=null?o.c0:0x2d8a4e,c1=o.c1!=null?o.c1:0x74c69d,cv=o.cv!=null?o.cv:0xc7f0d1;
 return colorUV(g,(u,v)=>{const w=Math.abs(v*2-1);const c=mix(c0,c1,u*.55+w*.35);if(o.vt)return c.multiplyScalar(1.28);const vein=w<.05||((((u*(o.nv||7)-w*2.2)%1)+1)%1<.06&&w<.92);if(vein)c.lerp(C(cv),.55);return c})}
function finGeo(bf,ef,n,m,c0,c1){const g=grid(n,m,(u,v)=>{const b=bf(u),e=ef(u);return[b.x+(e.x-b.x)*v,b.y+(e.y-b.y)*v,b.z+(e.z-b.z)*v]});return colorUV(g,(u,v)=>{const c=mix(c0,c1,v);if(Math.round(u*n)%2===0)c.multiplyScalar(.72);return c})}
function rbox(a,b,c,e,ps,pl){const g=new T.SphereGeometry(1,72,48,ps||0,pl||Math.PI*2),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=x=>Math.sign(x)*Math.pow(Math.abs(x),e||.4);p.setXYZ(i,f(p.getX(i))*a,f(p.getY(i))*b,f(p.getZ(i))*c)}g.computeVertexNormals();return g}
const glow=(ms,on,t)=>ms.forEach(m=>{if(!m.material||!m.material.emissive)return;if(m.userData.e0==null){m.userData.e0=m.material.emissive.getHex();m.userData.i0=m.material.emissiveIntensity}if(on){m.material.emissive.setHex(0x41e0c8);m.material.emissiveIntensity=.3+.2*Math.sin(t*5)}else{m.material.emissive.setHex(m.userData.e0);m.material.emissiveIntensity=m.userData.i0}});
const anchor=(g,p)=>{const o=new T.Object3D();o.position.copy(p);g.add(o);return o};
window.NH={T,V,C,PM,add,sph,cyl,tube,sm,noise,rnd,seed,L,mix,paint,latheX,latheY,grid,colorUV,leafGeo,finGeo,rbox,glow,anchor};

/* ---------- Балық ---------- */
function fish(g){seed(5);const x0=-2.2,Ln=4.4;
 const Rf=x=>{const t=Math.max(0,Math.min(1,(x-x0)/Ln));if(t<=0)return 0;return Math.max(.07,.82*Math.pow(Math.sin(Math.PI*Math.min(.999,Math.pow(t,.72))),.85)*(1-.5*Math.pow(t,2.2)))};
 const pr=[];for(let i=0;i<=96;i++){const x=x0+Ln*i/96;pr.push([x,Rf(x)])}pr.push([x0+Ln+.001,0]);
 const bg=latheX(pr,72);const bp=bg.attributes.position;for(let i=0;i<bp.count;i++){let y=bp.getY(i);y*=y<0?1.08:.95;bp.setXYZ(i,bp.getX(i),y,bp.getZ(i)*.5)}bg.computeVertexNormals();
 paint(bg,v=>{const r=Rf(v.x)||1e-3,k=v.y/r;const c=mix(0xf3f6f7,0x1f5359,sm(-.35,.55,k));const s=.5+.5*Math.sin(v.x*30+v.y*24)*Math.sin(v.x*30-v.y*24);c.multiplyScalar(.92+.12*s);c.lerp(C(0xe0b85a),.2*sm(-.05,.25,k)*(1-sm(.25,.55,k)));if(Math.abs(k-.12)<.035&&v.x>-1.3&&v.x<1.95)c.lerp(C(0x0c282c),.65);return c});
 const body=add(g,bg,PM(0,{vc:1,r:.25,cc:.95,ds:1}));
 const surfZ=(x,y)=>{const r=Rf(x);const ry=r*(y<0?1.08:.95);return .5*r*Math.sqrt(Math.max(0,1-(y/ry)*(y/ry)))};
 const DEF=[];const reg=m=>{DEF.push({g:m.geometry,b:Float32Array.from(m.geometry.attributes.position.array)});return m};reg(body);
 const FC=[0xf2a65a,0xa8441c];const fm=()=>PM(0,{vc:1,op:.88,ds:1,r:.4,cc:.3});
 const dorsal=reg(add(g,finGeo(u=>{const x=-.4+1.15*u;return V(x,Rf(x)*.9,0)},u=>{const x=-.4+1.15*u;return V(x+.32,Rf(x)*.9+.1+.62*Math.pow(1-u,1.1),0)},26,8,FC[0],FC[1]),fm()));
 const anal=reg(add(g,finGeo(u=>{const x=.8+.6*u;return V(x,-Rf(x)*1.0,0)},u=>{const x=.8+.6*u;return V(x+.25,-Rf(x)-.08-.38*Math.pow(1-u,1.2),0)},16,6,FC[0],FC[1]),fm()));
 const caudal=reg(add(g,finGeo(u=>V(2.1,(u-.5)*.22,0),u=>{const w=Math.abs(2*u-1);return V(3.05-.5*Math.pow(1-w,1.6),(u-.5)*2.3,0)},30,10,FC[0],FC[1]),fm()));
 const pecs=[],pelv=[];[1,-1].forEach(s=>{pecs.push(reg(add(g,finGeo(u=>V(-1.05+.12*u,-.28+.1*u,s*.33),u=>V(-.5+.12*u,-.53+.1*u,s*.72),14,6,FC[0],FC[1]),fm())));
  pelv.push(reg(add(g,finGeo(u=>V(.05+.15*u,-Rf(.1)*.98,s*.1),u=>V(.5+.15*u,-Rf(.1)-.32,s*.3),12,5,FC[0],FC[1]),fm())))});
 const lat=[];[1,-1].forEach(s=>{const pts=[];for(let x=-1.3;x<=1.95;x+=.1){const y=.12*Rf(x);pts.push(V(x,y,s*(surfZ(x,y)+.006)))}lat.push(reg(tube(g,pts,.012,0x0c282c,null,80,5)))});
 const eyes=[];[1,-1].forEach(s=>{const x=-1.72,y=.15,z=surfZ(x,y);eyes.push(sph(g,.12,0xd9b44a,V(x,y,s*(z-.03)),null,{r:.15,cc:1}));sph(g,.075,0x050505,V(x-.01,y,s*(z+.05)),null,{r:.05,cc:1});sph(g,.022,0xffffff,V(x-.04,y+.04,s*(z+.1)),null,{em:0xffffff,ei:1})});
 const oper=[];[1,-1].forEach(s=>{const pts=[];for(let i=0;i<=12;i++){const y=.42-.86*i/12,x=-1.22+.14*(1-Math.pow(y/.45,2));pts.push(V(x,y,s*(surfZ(x,y)+.01)))}oper.push(tube(g,pts,.018,0x173f44,null,40,5))});
 tube(g,[V(-2.1,-.05,-.09),V(-2.19,-.07,0),V(-2.1,-.05,.09)],.018,0x3a1d1d,null,12,5);
 const W=(x,t)=>.32*Math.pow(Math.max(0,Math.min(1,(x+.6)/2.8)),2)*Math.sin(t*4.2-x*2.1);
 const an={dor:anchor(g,V(.05,1.25,0)),tail:anchor(g,V(2.85,.8,0)),anal:anchor(g,V(1.2,-.85,0)),lat:anchor(g,V(.8,.08,.3)),scale:anchor(g,V(.3,.55,.25))};
 return{still:1,view:[.1,.15,1],labels:[L("Бас","Голова",V(-1.6,.55,.2),[],["Ауыз, көз, танау, желбезектер орналасқан.","Рот, глаза, ноздри, жабры."]),L("Көз","Глаз",eyes[0],eyes,["Қабақсыз; көз бұршағы шар тәрізді – су ішінде жақыннан көреді.","Без век; хрусталик шаровидный – видит вблизи в воде."]),L("Желбезек қақпағы","Жаберная крышка",V(-1.2,-.1,.4),oper,["Астында желбезектер: судағы еріген оттегімен тыныс алады.","Под ней жабры: дыхание растворённым в воде кислородом."]),
  L("Бүйір сызығы","Боковая линия",an.lat,lat,["Судың тербелісін, ағысын, кедергіні сезетін мүше.","Орган, воспринимающий колебания и течение воды."]),L("Арқа жүзбеқанаты","Спинной плавник",an.dor,[dorsal],["Денені тұрақты ұстайды, аударылуға жол бермейді.","Обеспечивает устойчивость тела."]),L("Құйрық жүзбеқанаты","Хвостовой плавник",an.tail,[caudal],["Негізгі қозғаушы мүше – алға жылжытады.","Главный движитель – толкает вперёд."]),
  L("Кеуде жүзбеқанаттары (жұп)","Грудные плавники (парные)",V(-.6,-.55,.65),pecs,["Бұрылу, тежеу, тереңдікті өзгерту.","Повороты, торможение, смена глубины."]),L("Құрсақ жүзбеқанаттары (жұп)","Брюшные плавники (парные)",V(.45,-.95,.25),pelv),L("Аналь жүзбеқанаты","Анальный плавник",an.anal,[anal]),L("Қабыршақтар","Чешуя",an.scale,[body],["Денені қорғайды; шырыш су кедергісін азайтады.","Защищает тело; слизь снижает сопротивление воды."])],
  update(t){for(const d of DEF){const p=d.g.attributes.position,b=d.b;for(let i=0;i<p.count;i++){p.array[i*3+2]=b[i*3+2]+W(b[i*3],t)}p.needsUpdate=true}body.geometry.computeVertexNormals();
   an.tail.position.z=W(2.85,t);an.dor.position.z=W(.05,t);an.anal.position.z=W(1.2,t);an.lat.position.z=.3+W(.8,t);an.scale.position.z=.25+W(.3,t)}}}
MODELS.fish={n:["Балық (сазан)","Рыба (сазан)"],build:fish};

/* ---------- Құс ---------- */
function feather(len,w,c0,c1){const g=new T.SphereGeometry(1,24,10);g.translate(1,0,0);g.scale(len/2,.022,w/2);return paint(g,v=>{const k=v.x/len;const c=mix(c0,c1,sm(.45,1,k));if(Math.abs(v.z)<w*.04)c.lerp(C(0xe9ecef),.35);return c})}
function bird(g){seed(9);
 const body=add(g,paint(new T.SphereGeometry(1,56,40),v=>{const c=mix(0x9aa5b2,0x4e5c6e,sm(-.45,.5,v.y));c.multiplyScalar(.93+.12*noise(v.x*7,v.y*7,v.z*7));return c}),PM(0,{vc:1,r:.9,cc:0}),V(0,0,0),[1.3,.8,.75]);
 const neck=add(g,paint(new T.SphereGeometry(1,48,32),v=>{const a=Math.atan2(v.z,v.y);return mix(0x2f7a5b,0x8a4fa3,.5+.5*Math.sin(a*2.2+v.x*3))}),PM(0,{vc:1,r:.3,cc:.9}),V(-.95,.55,0),[.52,.64,.52]);neck.rotation.z=-.5;
 const head=add(g,paint(new T.SphereGeometry(.43,48,32),v=>mix(0x6f7c8c,0x4a5666,sm(-.2,.3,v.y))),PM(0,{vc:1,r:.6,cc:.2}),V(-1.3,1.05,0));
 const beak=add(g,new T.ConeGeometry(.085,.44,24),PM(0x34373c,{r:.3,cc:.8}),V(-1.86,1.0,0),null,[0,0,Math.PI/2]);
 sph(g,.08,0xf4f4f2,V(-1.66,1.08,0),[1.3,.7,1.1],{r:.8,cc:0});
 const eyes=[];[1,-1].forEach(s=>{eyes.push(sph(g,.075,0xff7b00,V(-1.47,1.13,s*.33),null,{r:.15,cc:1}));sph(g,.042,0x060606,V(-1.49,1.14,s*.385),null,{cc:1});sph(g,.014,0xffffff,V(-1.51,1.16,s*.405),null,{em:0xffffff,ei:1})});
 const wings=[],prim=[],sec=[];[1,-1].forEach(s=>{const w=new T.Group();w.position.set(-.25,.42,s*.5);g.add(w);w.userData.s=s;wings.push(w);
  add(w,paint(new T.SphereGeometry(1,40,24),v=>mix(0x5d6a7b,0x48546a,v.z*s)),PM(0,{vc:1,r:.95,cc:0}),V(.3,0,s*.7),[.72,.1,.85]);
  add(w,new T.SphereGeometry(1,24,12),PM(0x22252b,{r:.6}),V(.6,.035,s*.62),[.09,.05,.7]);add(w,new T.SphereGeometry(1,24,12),PM(0x22252b,{r:.6}),V(.85,.03,s*.55),[.09,.05,.62]);
  for(let i=0;i<9;i++){const m=add(w,feather(1.1-.04*i,.21,0x5e6a7a,0x16181d),PM(0,{vc:1,ds:1,r:.9,cc:0}),V(.02+.06*i,-.01,s*(1.5-.08*i)));m.rotation.y=-s*(1.05-.075*i);prim.push(m)}
  for(let i=0;i<9;i++){const m=add(w,feather(.78,.22,0x748194,0x2a2f38),PM(0,{vc:1,ds:1,r:.9,cc:0}),V(.62,-.015,s*(.15+.1*i)));m.rotation.y=-s*(.12+.02*i);sec.push(m)}});
 const tail=new T.Group();tail.position.set(1.15,.05,0);tail.rotation.z=-.12;g.add(tail);const tf=[];for(let i=0;i<10;i++){const a=(i-4.5)/4.5*.5;const m=add(tail,feather(1.05,.24,0x66727f,0x17191e),PM(0,{vc:1,ds:1,r:.9,cc:0}),V(0,0,0));m.rotation.y=-a;m.position.y=-.004*i;tf.push(m)}
 const legs=[];[1,-1].forEach(s=>{const c=0xd25b67;legs.push(cyl(g,V(.15,-.6,s*.2),V(.12,-1.25,s*.24),.05,.04,c));const F=V(.12,-1.27,s*.24);[[-.4,s*-.06],[-.36,s*.14],[-.32,s*-.24],[.24,0]].forEach(([dx,dz])=>{legs.push(cyl(g,F,F.clone().add(V(dx,-.02,dz)),.03,.022,c));sph(g,.025,0x2b2b2b,F.clone().add(V(dx*1.05,-.02,dz*1.05)))})});
 return{still:1,view:[-.55,.75,.75],labels:[L("Тұмсық (мүйізді)","Клюв (роговой)",beak,[beak],["Тіссіз; жеңіл мүйізді қаптама – қоректі шоқып алады.","Без зубов; лёгкий роговой чехол – клюёт пищу."]),L("Көз","Глаз",eyes[0],eyes,["Құстың көру өткірлігі өте жоғары.","Острота зрения у птиц очень высокая."]),L("Бас","Голова",head,[head]),L("Мойын","Шея",neck,[neck],["Иілгіш: 14 омыртқа (сүтқоректілерде – 7).","Гибкая: 14 позвонков (у млекопитающих – 7)."]),
  L("Контурлы қауырсындар","Контурные перья",V(.2,.75,.3),[body],["Денені қаптап, ағынды пішін береді, жылуды сақтайды.","Покрывают тело, придают обтекаемую форму, сохраняют тепло."]),L("Қанат","Крыло",wings[0].children[0],wings.flatMap(w=>w.children.slice(0,3))),L("Ұшу қауырсындары","Маховые перья",prim[3],prim.concat(sec),["Қанаттағы ұзын қатты қауырсындар – көтеру күшін береді.","Длинные жёсткие перья крыла – создают подъёмную силу."]),
  L("Құйрық қауырсындары","Рулевые перья",tf[7],tf,["Бағытты өзгертеді, тежейді.","Меняют направление, тормозят."]),L("Аяқ (мүйізді қабыршақтар)","Нога (роговые чешуи)",legs[0],legs)],
  update(t){const a=Math.sin(t*4);wings.forEach(w=>{w.rotation.x=-w.userData.s*(.15+.6*a)});g.position.y=.05*Math.sin(t*4-1);tail.rotation.z=-.12+.04*Math.sin(t*4+1)}}}
MODELS.bird={n:["Құс (көгершін)","Птица (голубь)"],build:bird};

/* ---------- Құмырсқа ---------- */
function ant(g){seed(4);const RB=0x5c1d10,BK=0x1a0e0c;const tex=(c0,c1,f)=>v=>{const c=mix(c0,c1,sm(-.3,.6,v.y));c.multiplyScalar(.9+.14*noise(v.x*f,v.y*f,v.z*f));return c};
 const head=add(g,paint(rbox(1,1,1,.62),tex(0x7a2614,0x3a0f08,9)),PM(0,{vc:1,r:.22,cc:1}),V(-2.0,.6,0),[.56,.5,.52]);
 const mand=[];[1,-1].forEach(s=>{mand.push(tube(g,[V(-2.42,.34,s*.26),V(-2.75,.32,s*.2),V(-2.9,.3,s*.04)],.06,0x3a0f08,{r:.2,cc:1},20,8));for(let k=0;k<4;k++)add(g,new T.ConeGeometry(.025,.08,8),PM(0x2a0a05),V(-2.62-.07*k,.3,s*(.15-.035*k)),null,[0,0,Math.PI/2])});
 const eyes=[];[1,-1].forEach(s=>eyes.push(add(g,new T.IcosahedronGeometry(.1,2),PM(0x0a0a0a,{flat:1,r:.1,cc:1}),V(-1.98,.72,s*.47),[1,1.25,.55])));
 const ants=[];const antG=[];[1,-1].forEach(s=>{const A=new T.Group();A.position.set(-2.32,.86,s*.2);g.add(A);antG.push(A);ants.push(cyl(A,V(0,0,0),V(-.22,.72,s*.36),.035,.03,0x5a1d10));const st=V(-.22,.72,s*.36);let p=st;for(let i=1;i<=11;i++){const q=st.clone().add(V(-.085*i,-.045*i+.004*i*i,s*.03*i));const r=i>8?.05:.03;ants.push(cyl(A,p,q,r,r,0x5a1d10));ants.push(sph(A,r*1.05,0x4a160c,q));p=q}});
 const meso=add(g,paint(rbox(1,1,1,.7),tex(0x7a2614,0x3a0f08,10)),PM(0,{vc:1,r:.22,cc:1}),V(-.95,.62,0),[.7,.3,.27]);const pron=add(g,paint(new T.SphereGeometry(1,40,28),tex(0x7a2614,0x3a0f08,10)),PM(0,{vc:1,r:.22,cc:1}),V(-1.35,.68,0),[.32,.3,.3]);
 const pet=[sph(g,.16,RB,V(-.05,.62,0),[1,1.25,.9],{r:.22,cc:1}),sph(g,.19,RB,V(.28,.6,0),[1,1.1,1.05],{r:.22,cc:1})];cyl(g,V(-.3,.55,0),V(.42,.56,0),.08,.08,RB);
 const gas=add(g,paint(new T.SphereGeometry(1,56,40),v=>{const c=mix(0x3a2018,0x120a08,sm(-.5,.6,v.y));const b=((v.x+1)*2.2)%1;if(b<.08)c.multiplyScalar(.55);c.multiplyScalar(.9+.15*noise(v.x*8,v.y*8,v.z*8));return c}),PM(0,{vc:1,r:.12,cc:1}),V(1.25,.6,0),[.85,.62,.64]);
 const legs=[],legM=[];[[-1.3,-1],[-.92,.05],[-.55,1.1]].forEach(([x,dx],li)=>[1,-1].forEach(s=>{const Lg=new T.Group();Lg.position.set(x,.42,s*.12);g.add(Lg);const k=V(dx*.25,.05,s*.32),kn=V(dx*.65,.55,s*1.0),ak=V(dx*1.05,-.25,s*1.55),ft=V(dx*1.3,-.6,s*1.85);
  legM.push(cyl(Lg,V(0,0,0),k,.09,.08,RB),sph(Lg,.085,RB,k),cyl(Lg,k,kn,.08,.06,RB),sph(Lg,.065,RB,kn),cyl(Lg,kn,ak,.055,.04,RB));let p=ak;for(let i=1;i<=4;i++){const q=ak.clone().lerp(ft,i/4);legM.push(cyl(Lg,p,q,.035,.03,0x4a160c),sph(Lg,.035,0x4a160c,q));p=q}
  Lg.userData={s,ph:((li%2===0)===(s>0))?0:Math.PI};legs.push(Lg)}));
 return{still:0,view:[-.3,.45,1],labels:[L("Бас","Голова",head,[head],["Messor – дән жинаушы құмырсқа: басы үлкен, дәнді шағатын күшті бұлшықеттері бар.","Messor – муравей-жнец: крупная голова с мощными мышцами для раскусывания семян."]),L("Мұрттар (иіс, сипап сезу)","Усики (обоняние, осязание)",V(-3.1,1.25,.6),ants,["Тізе тәрізді бүгілген; иісті феромондармен «сөйлеседі».","Коленчатые; общаются запахами-феромонами."]),L("Фасеткалы көз","Фасеточный глаз",eyes[0],eyes,["Жүздеген ұсақ көздерден тұрады.","Состоит из сотен маленьких глазков."]),L("Жоғарғы жақтар (мандибулалар)","Жвалы (мандибулы)",V(-2.85,.3,.1),mand,["Кеміргіш ауыз мүшелері – дәнді шағады, тасиды.","Грызущий ротовой аппарат – раскусывают и носят семена."]),
  L("Көкірек","Грудь",meso,[meso,pron],["3 сегменттен тұрады, әрқайсысында бір жұп аяқ.","Состоит из 3 сегментов, на каждом пара ног."]),L("Аяқтар (3 жұп)","Ноги (3 пары)",V(-.9,-.15,1.4),legM,["Бунақденелілерде 6 аяқ; әр аяқ буындардан тұрады.","У насекомых 6 ног; каждая из члеников."]),L("Сабақша (петиоль)","Стебелёк (петиоль)",pet[0],pet,["Көкірек пен құрсақты байланыстырады.","Соединяет грудь и брюшко."]),L("Құрсақ","Брюшко",gas,[gas],["Ас қорыту, тыныс алу (кеңірдек) мүшелері; жұмысшыларда – улы без.","Органы пищеварения, дыхания (трахеи); у рабочих – ядовитая железа."])],
  update(t){const w=t*5;legs.forEach(Lg=>{const ph=w+Lg.userData.ph;Lg.rotation.y=.28*Math.sin(ph);Lg.rotation.x=-Lg.userData.s*.14*Math.max(0,Math.cos(ph))});antG.forEach((A,i)=>{A.rotation.x=.12*Math.sin(t*2+i*2);A.rotation.z=.08*Math.sin(t*1.6+i)});g.position.y=.02*Math.sin(w*2)}}}
MODELS.ant={n:["Құмырсқа (бунақденелі)","Муравей (насекомое)"],build:ant};

/* ---------- Жауын құрты ---------- */
function worm(g,st){seed(6);const inside=st==='in';const NS=240,NA=22,Lw=7;
 const R0=s=>{let r=.25*Math.pow(Math.min(1,s/.07),.55)*Math.pow(Math.min(1,(1-s)/.08),.5);r*=1+.16*sm(.25,.29,s)*(1-sm(.35,.39,s));return Math.max(.012,r)};
 const n=NS*NA,pos=new Float32Array(n*3),col=new Float32Array(n*3),idx=[];for(let i=0;i<NS-1;i++)for(let j=0;j<NA;j++){const a=i*NA+j,b=i*NA+(j+1)%NA,c=(i+1)*NA+j,d=(i+1)*NA+(j+1)%NA;idx.push(a,b,c,b,d,c)}
 const cc=new T.Color();for(let i=0;i<NS;i++){const s=i/(NS-1);for(let j=0;j<NA;j++){const th=j/NA*Math.PI*2,up=Math.cos(th);cc.copy(mix(0xe1a597,0x8e4038,sm(-.6,.8,up)));const cl=sm(.26,.29,s)*(1-sm(.35,.38,s));cc.lerp(C(0xd9784a),cl*.8);if(((s*120)%1)<.16)cc.multiplyScalar(.78);if(s<.03)cc.lerp(C(0xe59a8f),.5);cc.toArray(col,(i*NA+j)*3)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3));geo.setIndex(idx);
 const body=add(g,geo,PM(0,inside?{vc:1,r:.3,cc:.9,op:.3,ds:1}:{vc:1,r:.3,cc:1}));
 const AS=[.01,.32,.6,.995],anc=AS.map(()=>anchor(g,V(0,0,0)));
 const set=t=>{const amp=inside?.03:.14,wz=inside?0:.32;for(let i=0;i<NS;i++){const s=i/(NS-1),ph=2*Math.PI*(s*3-t*.55),f=1+amp*Math.sin(ph),gr=.94+.06*Math.pow(Math.abs(Math.sin(Math.PI*s*120)),.35),r=R0(s)*f*gr;const xc=-Lw/2+Lw*s+(inside?0:.1*Math.sin(ph)),zc=wz*Math.sin(2*Math.PI*(s*.7-t*.12));
   for(let j=0;j<NA;j++){const th=j/NA*Math.PI*2,k=(i*NA+j)*3;pos[k]=xc;pos[k+1]=r*Math.cos(th)*.92;pos[k+2]=zc+r*Math.sin(th)}
   AS.forEach((a,q)=>{if(Math.abs(a-s)<.5/NS)anc[q].position.set(xc,r*.9,zc)})}geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()};set(0);
 const labels=[L("Ауыз (алдыңғы ұшы)","Рот (передний конец)",anc[0],[],["Қорегі – шіріген өсімдік қалдықтары бар топырақ.","Питается почвой с перегноем."]),L("Белдеу","Поясок",anc[1],[],["Көбею кезінде пілә (кокон) түзеді. Құрт – гермафродит.","При размножении образует кокон. Червь – гермафродит."]),L("Буылтықтар (сегменттер)","Членики (сегменты)",anc[2],[body],["Денесі 100–180 буылтықтан тұрады; әрқайсысында қылтандар бар.","Тело из 100–180 члеников; на каждом щетинки."]),L("Артқы тесік","Анальное отверстие",anc[3],[])];
 if(inside){const tb=(a,b,r,c,y)=>tube(g,[V(a,y||0,0),V((a+b)/2,y||0,0),V(b,y||0,0)],r,c,null,40,10);
  const ph=add(g,new T.SphereGeometry(1,32,20),PM(0xe07a8f),V(-3.18,0,0),[.22,.1,.1]);const es=tb(-3.0,-2.55,.05,0xd98a7a);const cr=sph(g,1,0xc77d6e,V(-2.42,0,0),[.15,.12,.12]);const gz=sph(g,1,0x8a3b2e,V(-2.15,0,0),[.15,.13,.13]);
  const ig=add(g,new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:30},(_,i)=>V(-2.0+i*5.4/29,0,0))),120,.09,12,false),PM(0x8b5e3c,{r:.5}));
  const dv=tb(-3.3,3.4,.022,0xd62828,.165),vv=tb(-3.3,3.4,.016,0xa4161a,-.12);const nc=tb(-3.25,3.4,.018,0xffd166,-.17);const gang=[];for(let x=-3.1;x<3.3;x+=.3)gang.push(sph(g,.028,0xffc300,V(x,-.17,0)));const br=[sph(g,.05,0xffc300,V(-3.25,.12,.04)),sph(g,.05,0xffc300,V(-3.25,.12,-.04))];
  const hearts=[];for(let i=0;i<5;i++){const h=add(g,new T.TorusGeometry(.14,.022,8,28),PM(0xe63946,{em:0xe63946,ei:.2}),V(-2.95+.1*i,.0,0));h.rotation.y=Math.PI/2;hearts.push(h)}
  labels.push(L("Жұтқыншақ","Глотка",ph,[ph],null,null),L("Жемсау","Зоб",cr,[cr]),L("Қарын (бұлшықетті)","Мускульный желудок",gz,[gz],["Құм түйіршіктерімен қоректі ұнтақтайды.","Перетирает пищу с песчинками."]),L("Ішек","Кишечник",V(.8,.05,0),[ig]),L("Арқа қан тамыры","Спинной кровеносный сосуд",V(1.8,.17,0),[dv],["Қан айналымы тұйық.","Кровеносная система замкнутая."]),L("«Жүректер» (сақиналы тамырлар)","«Сердца» (кольцевые сосуды)",hearts[2],hearts,["5 жұп жиырылатын тамыр қанды айдайды.","5 пар пульсирующих сосудов перекачивают кровь."]),L("Құрсақ жүйке тізбегі","Брюшная нервная цепочка",V(2.4,-.18,0),[nc,...gang],["Әр буылтықта бір жүйке түйіні бар.","В каждом членике – нервный узел."]),L("Жұтқыншақ үсті жүйке түйіні","Надглоточный узел",br[0],br))}
 return{still:1,view:[0,.35,1],labels,update(t){set(t);if(inside){const hp=g.children.filter(o=>o.geometry&&o.geometry.type==='TorusGeometry');hp.forEach((h,i)=>{const s=1+.12*Math.max(0,Math.sin(t*4-i*.6));h.scale.set(s,s,1)})}}}}
MODELS.worm={n:["Жауын құрты","Дождевой червь"],states:[{id:'in',v:1,n:["Ішкі құрылысы","Внутреннее строение"],d:["Тері-бұлшықет қапшығы мөлдір көрсетілген: ас қорыту, қан айналым (тұйық) және жүйке жүйесі көрінеді.","Кожно-мускульный мешок показан прозрачным: видны пищеварительная, кровеносная (замкнутая) и нервная системы."]}],build:worm};

/* ---------- Гидра ---------- */
function hydra(g){seed(3);const P=[[.001,-2.45],[.4,-2.45],[.42,-2.35],[.26,-2.1],[.22,-1.6],[.28,-.9],[.42,-.1],[.47,.6],[.44,1.0],[.32,1.3],[.12,1.48],[.04,1.52]];
 const pts=new T.SplineCurve(P.map(p=>new T.Vector2(p[0],p[1]))).getPoints(90);const lay=(k,c,o)=>{const geo=new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(.001,p.x*k),p.y)),72,.3*Math.PI,1.4*Math.PI);geo.computeVertexNormals();return add(g,geo,PM(c,Object.assign({ds:1,r:.45,cc:.6},o||{})))};
 const ecto=lay(1,0x8fd17f),meso=lay(.9,0xf3e3a0),endo=lay(.84,0x3f8f56);
 const segs=[],cn=[];const N=7;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,base=V(Math.cos(a)*.27,1.34,Math.sin(a)*.27);const root=new T.Group();root.position.copy(base);root.quaternion.setFromUnitVectors(V(0,1,0),V(Math.cos(a)*.8,.6,Math.sin(a)*.8).normalize());g.add(root);let par=root;
  for(let k=0;k<15;k++){const sg=new T.Group();sg.position.y=k?.22:0;par.add(sg);const r1=.065-.0028*k,r2=r1-.0028;cyl(sg,V(0,0,0),V(0,.23,0),r1,r2,0x9fd88e,{r:.4});if(k>1)for(let q=0;q<2;q++)sph(sg,.03,0xffffff,V((q?1:-1)*r1*.9,.12,0),null,{r:.3}).userData.cn=1;sg.userData={k,i};segs.push(sg);par=sg}}
 segs.forEach(s=>s.traverse(o=>{if(o.userData.cn)cn.push(o)}));
 const bud=new T.Group();bud.position.set(.4,-.7,0);bud.rotation.z=-1.05;g.add(bud);const bg=new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(.001,p.x*.4),(p.y+2.45)*.25)),40);add(bud,bg,PM(0x8fd17f,{r:.45}));for(let i=0;i<4;i++){const a=i/4*Math.PI*2;cyl(bud,V(Math.cos(a)*.06,.98,Math.sin(a)*.06),V(Math.cos(a)*.2,1.25,Math.sin(a)*.2),.025,.015,0x9fd88e)}
 return{still:0,view:[.15,.15,1],labels:[L("Ауыз тесігі","Ротовое отверстие",V(0,1.55,0),[],["Қорек кіреді, қалдықтар да осы арқылы шығады.","Через него поступает пища и удаляются остатки."]),L("Қармалауыштар","Щупальца",segs[8],segs.flatMap(s=>s.children.filter(c=>!c.userData.cn))),L("Түйгіш (отынды) жасушалар","Стрекательные клетки",segs[40],cn,["Улы жіпшесін атып, олжаны салдандырады.","Выстреливают ядовитую нить и парализуют добычу."]),
  L("Эктодерма (сыртқы қабат)","Эктодерма (наружный слой)",V(-.45,.4,-.1),[ecto]),L("Мезоглея","Мезоглея",V(.38,-.2,.2),[meso],["Екі қабат арасындағы жасушасыз қабат.","Неклеточный слой между двумя слоями."]),L("Энтодерма (ішкі қабат)","Энтодерма (внутренний слой)",V(.3,.5,.25),[endo],["Қоректі қорытатын жасушалар.","Клетки, переваривающие пищу."]),L("Ішек қуысы","Кишечная полость",V(0,.2,0),[]),L("Табан","Подошва",V(0,-2.45,.3),[]),L("Бүршік (жыныссыз көбею)","Почка (бесполое размножение)",bud,bud.children)],
  update(t){segs.forEach(s=>{const {k,i}=s.userData;s.rotation.x=.1*Math.sin(t*1.1+k*.5+i*1.3);s.rotation.z=.11+.06*Math.sin(t*.8+k*.4+i*2.1)})}}}
MODELS.hydra={n:["Гидра (ішекқуыстылар)","Гидра (кишечнополостные)"],build:hydra};

/* ---------- Амеба ---------- */
function amoeba(g,st){seed(12);const geo=new T.SphereGeometry(1,72,48),p=geo.attributes.position,D=[];for(let i=0;i<p.count;i++)D.push(V(p.getX(i),p.getY(i),p.getZ(i)).normalize());const geo2=geo.clone();
 const ecto=add(g,geo,PM(0xa6dbe0,{op:.32,r:.12,cc:1,ds:1})),endo=add(g,geo2,PM(0xd9efe6,{op:.4,r:.3,cc:.6}));
 const eat=st==='eat',F=V(2.6,0,.5);const PS=[[V(1,0,.15).normalize(),1.1],[V(-.6,0,.8).normalize(),.9],[V(-.7,.1,-.7).normalize(),.8],[V(.3,0,-1).normalize(),.7]];if(eat)PS[0][0]=F.clone().normalize();let A0=1.1;
 const gr=new T.BufferGeometry().setFromPoints(Array.from({length:500},()=>{const v=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(Math.cbrt(rnd())*1.05);v.y*=.4;return v}));const gran=new T.Points(gr,new T.PointsMaterial({color:0x52796f,size:.035}));g.add(gran);
 const nu=sph(g,.32,0x6a4c93,V(.15,.05,-.25),null,{op:.92});sph(g,.12,0x3c1874,V(.2,.1,-.15));
 const cv=sph(g,.2,0xbde0fe,V(-.7,.12,.35),null,{op:.6,r:.1,cc:1});const fv=[];[[.5,0,.35],[-.35,.02,-.45],[.75,.05,-.2]].forEach(q=>{const v=sph(g,.15,0xf2e8cf,V(...q),null,{op:.5});sph(g,.07,0x52734d,V(...q));fv.push(v)});
 const food=new T.Group();food.position.copy(F);g.add(food);if(eat)for(let i=0;i<5;i++)sph(food,.09,0x2d6a4f,V((rnd()-.5)*.2,(rnd()-.5)*.12,(rnd()-.5)*.2));
 const fvac=sph(g,.22,0xf2e8cf,V(1.2,0,.25),null,{op:.45});fvac.visible=false;
 const tip=anchor(g,V(2,0,0));let EP=0;
 const upd=t=>{for(const [m,k] of [[ecto,1],[endo,.8]]){const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){const d=D[i];let r=1.35*(1+.22*(noise(d.x*1.8+t*.25,d.y*1.8,d.z*1.8+t*.2)-.5));PS.forEach(([pd,am],q)=>{const A=(q===0&&eat)?A0:am;r+=A*Math.pow(Math.max(0,d.dot(pd)),q===0&&eat?5:8)*(.6+.4*Math.sin(t*.5+q*1.7))});r*=k;a.setXYZ(i,d.x*r,d.y*r*.42,d.z*r)}a.needsUpdate=true;m.geometry.computeVertexNormals()}
  tip.position.copy(PS[0][0].clone().multiplyScalar(1.35+A0*.9));tip.position.y*=.42;const ph=(t*.35)%1;cv.scale.setScalar(ph<.85?.4+.6*ph/.85:1-(ph-.85)/.15*.8)};
 const labels=[L("Жалған аяқтар (псевдоподиялар)","Ложноножки (псевдоподии)",tip,[ecto],["Цитоплазма ағып, қозғалады және қоректі қармайды.","Перетекание цитоплазмы – движение и захват пищи."]),L("Эктоплазма","Эктоплазма",V(-1.3,.3,.4),[ecto]),L("Эндоплазма","Эндоплазма",V(-.4,.25,.6),[endo]),L("Ядро","Ядро",nu,[nu],["Бөліну арқылы көбейеді (жыныссыз).","Размножается делением (бесполое)."]),L("Жиырылғыш вакуоль","Сократительная вакуоль",cv,[cv],["Артық суды сыртқа шығарады.","Выводит избыток воды."]),L("Ас қорыту вакуолі","Пищеварительная вакуоль",fv[0],fv)];
 const res={still:1,view:[.1,.9,1],labels,update(t){upd(t)}};
 if(eat){res.steps=[["Амеба жалған аяқтарымен қозғалады","Амёба движется ложноножками"],["Жанында қорек – балдыр жасушалары","Рядом пища – клетки водорослей"],["Жалған аяқ қоректі қоршайды – фагоцитоз","Ложноножка обхватывает пищу – фагоцитоз"],["Қорек ас қорыту вакуоліне түседі","Пища попадает в пищеварительную вакуоль"],["Ферменттер қорыту жүргізеді, қалдықтар шығарылады","Ферменты переваривают, остатки выводятся"]];
  labels.push(L("Қорек (балдыр)","Пища (водоросль)",food,food.children,null,1),L("Фагоцитоз","Фагоцитоз",tip,[],null,2,2),L("Жаңа ас қорыту вакуолі","Новая пищеварительная вакуоль",fvac,[fvac],null,3));
  res.anim=(p,t)=>{A0=.4+1.3*sm(1,2.2,p)-1.1*sm(2.6,3.4,p);const inn=sm(2.4,3.3,p);food.position.copy(F.clone().lerp(V(1.1,0,.25),inn));fvac.visible=p>3;fvac.position.copy(food.position);const dg=1-.8*sm(3.6,4.6,p);food.scale.setScalar(dg);fvac.scale.setScalar(.6+.4*dg)}}
 return res}
MODELS.amoeba={n:["Амеба (қарапайымдылар)","Амёба (простейшие)"],states:[{id:'eat',v:1,n:["Қоректену (фагоцитоз)","Питание (фагоцитоз)"],d:["Амеба қорекпен жалған аяқтары арқылы қоректенеді – фагоцитоз.","Амёба захватывает пищу ложноножками – фагоцитоз."]}],build:amoeba};

/* ---------- Кірпікшелі кебісше ---------- */
function paramecium(g){seed(21);const x0=-2.3,Lp=4.6;const Rp=x=>{const t=(x-x0)/Lp;return .78*Math.pow(Math.max(0,Math.sin(Math.PI*t)),.55)*(1-.25*t)};
 const pr=[];for(let i=0;i<=80;i++){const x=x0+Lp*i/80;pr.push([x,Rp(x)])}const geo=latheX(pr,64);const pp=geo.attributes.position;
 for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i);let z=pp.getZ(i)*.72;const r=Rp(x)||1e-3;const d=.3*Math.exp(-Math.pow(x+.1,2)/.8)*sm(.1,.9,z/(r*.72))*sm(-.6,.2,-y/r+.2);z-=d;pp.setXYZ(i,x,y,z)}geo.computeVertexNormals();
 paint(geo,v=>{const c=C(0xe7dcf6);const l=Math.sin(v.x*26+Math.atan2(v.y,v.z)*6)*Math.sin(v.x*26-Math.atan2(v.y,v.z)*6);c.multiplyScalar(.92+.08*l);return c});
 const body=add(g,geo,PM(0,{vc:1,op:.42,r:.1,cc:1,ds:1}));
 const NC=900,cp=[],cn=[],ci=[];const nr=geo.attributes.normal;for(let i=0;i<NC;i++){const k=Math.floor(rnd()*pp.count);cp.push(V(pp.getX(k),pp.getY(k),pp.getZ(k)));cn.push(V(nr.getX(k),nr.getY(k),nr.getZ(k)))}
 const lg=new T.BufferGeometry();const la=new Float32Array(NC*6);lg.setAttribute('position',new T.BufferAttribute(la,3));const cil=new T.LineSegments(lg,new T.LineBasicMaterial({color:0xd8c8f0,transparent:true,opacity:.85}));g.add(cil);
 const mac=add(g,new T.SphereGeometry(1,40,28),PM(0x7b2cbf,{op:.9}),V(.1,0,-.05),[.58,.32,.3]),mic=sph(g,.1,0xc77dff,V(.5,.16,.1));
 const cvs=[];[[-1.35,.25],[1.25,.25]].forEach(([x,y],q)=>{const gp=new T.Group();gp.position.set(x,y,-.05);g.add(gp);const c=sph(gp,.13,0x90e0ef,V(0,0,0),null,{op:.7,cc:1});const can=[];for(let k=0;k<6;k++){const a=k/6*Math.PI*2;can.push(cyl(gp,V(Math.cos(a)*.12,0,Math.sin(a)*.12),V(Math.cos(a)*.42,0,Math.sin(a)*.42),.03,.012,0x90e0ef,{op:.7}))}gp.userData={c,can,q};cvs.push(gp)});
 const fvs=[];for(let i=0;i<7;i++){const v=sph(g,.12,0xffd6a5,V(0,0,0),null,{op:.75});v.userData.a=i/7*Math.PI*2;fvs.push(v)}
 const groove=anchor(g,V(-.1,-.05,.3)),cyto=sph(g,.07,0xf4a261,V(.1,-.1,.15));
 return{still:1,view:[.1,.35,1],labels:[L("Кірпікшелер","Реснички",V(-1.9,.6,.2),[],["Мыңдаған кірпікше толқын сияқты соғып, жүзуді қамтамасыз етеді.","Тысячи ресничек бьются волнообразно и обеспечивают плавание."]),L("Ауыз ойығы","Ротовая впадина",groove,[],["Кірпікшелер бактерияларды ауызға айдайды.","Реснички загоняют бактерий в рот."]),L("Жасушалық ауыз","Клеточный рот",cyto,[cyto]),L("Үлкен ядро (макронуклеус)","Большое ядро (макронуклеус)",mac,[mac],["Тіршілік процестерін басқарады.","Управляет процессами жизнедеятельности."]),L("Кіші ядро (микронуклеус)","Малое ядро (микронуклеус)",mic,[mic],["Жыныстық процеске (конъюгация) қатысады.","Участвует в половом процессе (конъюгации)."]),
  L("Жиырылғыш вакуольдер","Сократительные вакуоли",cvs[0],cvs.flatMap(c=>c.children),["Келтіруші өзекшелер суды жинап, сыртқа шығарады.","Приводящие канальцы собирают воду и выводят её."]),L("Ас қорыту вакуольдері","Пищеварительные вакуоли",fvs[0],fvs),L("Ұнтақтама (порошица)","Порошица",V(1.9,-.1,.1),[]),L("Пелликула","Пелликула",V(.6,.62,.2),[body],["Тығыз сыртқы қабық – тұрақты пішін береді.","Плотная оболочка – постоянная форма."])],
  update(t){for(let i=0;i<NC;i++){const p=cp[i],n=cn[i],w=Math.sin(t*9-p.x*4),k=i*6;la[k]=p.x;la[k+1]=p.y;la[k+2]=p.z;la[k+3]=p.x+n.x*.16+.08*w;la[k+4]=p.y+n.y*.16;la[k+5]=p.z+n.z*.16}lg.attributes.position.needsUpdate=true;
   cvs.forEach(c=>{const ph=((t*.4+c.userData.q*.5)%1);const fill=ph<.7?ph/.7:1-(ph-.7)/.3;c.userData.c.scale.setScalar(.4+.9*(ph<.7?1-fill*.6:fill));c.userData.can.forEach(m=>m.scale.set(1,.4+.6*(ph<.7?fill:0),1))});
   fvs.forEach(v=>{const a=v.userData.a+t*.25;v.position.set(1.45*Math.cos(a),.12*Math.sin(a*2),.28*Math.sin(a)-.05)});g.rotation.x=.25*Math.sin(t*.4)}}}
MODELS.paramecium={n:["Кірпікшелі кебісше","Инфузория-туфелька"],build:paramecium};
})();

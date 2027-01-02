/* `ear|work` (4-қадам) және `ear|noise`: кортий мүшесі – ұлудың ішіндегі есту рецепторлары, қолдан мүсінделген қима.
   Құлақтың өзі nreal.js-те қалады; бұл файл сондағы шағын «түкті жасушалар» сызбасын алмастырады. */
(function(){
const {T,V,C,PM,add,sm,rnd,seed,noise}=NH;const {L,I}=ZR;const {fl,cloud,ball}=PATH;const {inst,lump}=BIO;const {limb,G,quiet}=BOT3;
/* торларды біріктіру */
const mg=a=>{const P=[],N=[];a.forEach(g=>{const q=g.index?g.toNonIndexed():g;P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array)});const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));return o};
const tint=(g,f)=>{const p=g.attributes.position,c=[],v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=f(v);c.push(k.r,k.g,k.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g};
const lat=(pts,n)=>new T.LatheGeometry(new T.SplineCurve(pts.map(p=>new T.Vector2(p[0],p[1]))).getPoints(30).map(p=>new T.Vector2(Math.max(.0005,p.x),p.y)),n||26);
/* z бойымен созылған пішін: P – қима сұлбасы */
const slab=(P,z0,z1,c,am,o)=>{const s=new T.Shape(new T.SplineCurve(P.concat([P[0]]).map(p=>new T.Vector2(p[0],p[1]))).getPoints(P.length*9));const g=new T.ExtrudeGeometry(s,{depth:z1-z0,steps:22,bevelEnabled:false,curveSegments:4});g.translate(0,0,z0);const a=C(c);tint(g,v=>a.clone().multiplyScalar(1-am+2*am*(.6*noise(v.x*3,v.y*9,v.z*2.2)+.4*noise(v.x*14,v.y*22,v.z*9))));return {g,m:PM(0,Object.assign({vc:1,r:.55,cc:.2,ds:1},o||{}))}};
function corti(par){seed(311);const w=G(par),mv=G(w),q=G(w),R={};const Z0=-2.9,Z1=.34;const ex=(r,P,c,am,o)=>{const e=slab(P,Z0,Z1,c,am,o);return quiet(add(r,e.g,e.m))};
 /* сүйек табақша мен шиыршық байлам */const bone=ex(q,[[-3.9,-1.9],[-3.7,-.35],[-3.0,-.42],[-2.35,-.72],[-2.05,-1.02],[-2.4,-1.30],[-3.1,-1.50],[-3.4,-1.95]],0xcabd9e,.22);const limbus=ex(q,[[-3.75,-.42],[-3.65,.45],[-3.2,.88],[-2.55,.80],[-2.40,.42],[-2.62,.02],[-2.42,-.42],[-2.2,-.78],[-2.8,-.75]],0xb98f86,.24);const lig=ex(q,[[2.80,-1.65],[2.62,-1.05],[2.82,-.5],[2.98,.1],[3.12,.62],[3.38,.66],[3.42,-1.6]],0xb8887c,.25);
 /* негізгі жарғақ */const bm=ex(mv,[[-2.3,-.92],[-1.2,-.90],[.4,-.93],[1.8,-.95],[2.75,-.98],[2.75,-1.10],[1.8,-1.12],[.4,-1.09],[-1.2,-1.05],[-2.3,-1.06]],0xbfa878,.22);const fb=[];for(let i=0;i<34;i++)fb.push([V(.25,-1.095,Z0+.05+i*.094),[1,1,1]]);inst(mv,(()=>{const g=new T.CylinderGeometry(.012,.012,4.9,8);g.rotateZ(Math.PI/2);return g})(),PM(0xd8c79c,{r:.5}),fb);
 /* жасушалар: бағандар, z бойымен қатарлар */const row=[];for(let i=0;i<9;i++)row.push(.12-i*.36);
 const cell=(P,c,c2,op)=>{const a=C(c),b=C(c2);const g=tint(lat(P),v=>a.clone().lerp(b,sm(.35,.7,noise(v.x*9,v.y*6,v.z*9))).multiplyScalar(.78+.4*noise(v.x*24+3,v.y*20,v.z*24)));return [g,PM(0,{vc:1,r:.42,cc:.5,op:op||1})]};
 const put=(e,A)=>quiet(inst(mv,e[0],e[1],A));
 const sup=cell([[0,-.02],[.16,.02],[.19,.35],[.15,.7],[.17,.9],[.13,.99],[0,1.0]],0xb79488,0xa07c74);const nuS=[];const A=[];const addS=(x,y,k,r,t)=>row.forEach((z,i)=>{A.push([V(x+(i%2)*.03,y,z+(i%2)*.05),[r,k,r],[0,0,t||0]]);nuS.push([V(x+(i%2)*.03-(t||0)*k*.35,y+k*.33,z+(i%2)*.05+.13*r),[.075,.095,.075]])});
 [[-2.05,-.92,1.02,.95,.10],[-1.72,-.92,1.24,.9,.10],[-1.42,-.92,1.36,.75,.10]].forEach(e=>addS(...e));[[2.05,-.94,1.28,1,.16],[2.35,-.95,.98,1.05,.10],[2.62,-.96,.68,.95,.05]].forEach(e=>addS(...e));put(sup,A);
 /* Дейтерс жасушалары */const D=[];[.78,1.24,1.70].forEach(x=>row.forEach((z,i)=>{D.push([V(x+.10,-.94,z+(i%2)*.06),[1.02,.62,1.02],[0,0,.10]]);nuS.push([V(x+.09,-.70,z+(i%2)*.06+.13),[.075,.085,.075]])}));put(cell([[0,-.02],[.17,.02],[.2,.4],[.19,.75],[.12,.96],[0,.98]],0xc0a292,0xaa8a80),D);inst(mv,ball(1),PM(0x5d3d57,{r:.5}),nuS);
 /* баған тәрізді жасушалар – туннель */const pil=(x0,x1,s)=>row.concat(row.map(z=>z-.18)).forEach(z=>limb(mv,[V(x0,-.92,z),V(x0+(x1-x0)*.30,-.45,z),V(x0+(x1-x0)*.72,.14,z),V(x1,.50,z)],u=>.050+.055*Math.pow(Math.abs(u-.5)*2,3),v=>C(0xc7ab80).multiplyScalar(.8+.35*noise(v.x*12,v.y*5,v.z*12)),{n:22}));pil(-.62,-.10);pil(.50,.04);
 /* түкті жасушалар */const hx={i:[],o:[]};row.forEach((z,i)=>{hx.i.push({p:V(-.62,-.30,z),r:.20,x:0});[.62,1.08,1.54].forEach((x,k)=>hx.o.push({p:V(x+.03,-.40,z+(i%2)*.10-.03),r:.13,k}))});
 const gi=cell([[0,-.02],[.13,.02],[.215,.18],[.20,.42],[.125,.68],[.135,.86],[.14,.90],[0,.905]],0xb27c92,0x8f5f7c),go=cell([[0,-.02],[.09,.0],[.135,.10],[.13,.5],[.13,.86],[.135,.90],[0,.905]],0xb27c92,0x8f5f7c);
 const ci=cloud(mv,hx.i.length,gi[0],0xffffff,{mat:gi[1]}),co=cloud(mv,hx.o.length,go[0],0xffffff,{mat:go[1]});quiet(ci.im);quiet(co.im);const ni=[];hx.i.forEach(h=>ni.push([h.p.clone().add(V(.02,.24,.125)),[.095,.10,.095]]));hx.o.forEach(h=>ni.push([h.p.clone().add(V(.0,.16,.075)),[.066,.075,.066]]));const nu=inst(mv,ball(1),PM(0x4d2f58,{r:.45}),ni);
 /* торлы табақша */const rl=ex(mv,[[-1.6,.50],[-.9,.60],[0,.565],[.9,.545],[1.75,.50],[2.1,.36],[2.1,.31],[1.75,.44],[.9,.49],[0,.505],[-.9,.545],[-1.6,.44]],0xc9a698,.2);
 /* түкшелер */const hair=(a,h,r)=>{const c=new T.CylinderGeometry(r,r*.55,h,8,1);c.translate(a[0],h/2,a[1]);const s=new T.SphereGeometry(r,8,6);s.translate(a[0],h,a[1]);return mg([c,s])};const bo=[],bi=[];for(let j=-6;j<=6;j++)for(let k=0;k<3;k++){bo.push(hair([.052*k-.012*Math.abs(j)+.02,j*.0165],.30-.075*(2-k),.0095));bi.push(hair([.060*k-.05,j*.022],.30-.08*(2-k),.0125))}
 const hm=()=>PM(0xe9dcc6,{r:.4,cc:.4}),ho=cloud(mv,hx.o.length,mg(bo),0xffffff,{mat:hm()}),hi=cloud(mv,hx.i.length,mg(bi),0xffffff,{mat:hm()});quiet(ho.im);quiet(hi.im);
 /* жабын жарғақ */const tm=G(w),te=ex(tm,[[-3.1,.92],[-2.4,1.02],[-1.4,.96],[-.5,.94],[.8,.915],[1.75,.90],[2.12,.97],[2.02,1.14],[1.2,1.34],[.1,1.46],[-1.2,1.42],[-2.4,1.22],[-3.1,1.06]],0xc9cdbd,.16,{op:.62,r:.3,cc:.6});te.renderOrder=4;const sr=[];for(let i=0;i<24;i++)sr.push([V(-.35+.1*(rnd()-.5),1.18,Z0+.1+i*.13),[1,1,1],[0,0,-.03]]);const stv=inst(tm,(()=>{const g=new T.CylinderGeometry(.008,.008,4.2,6);g.rotateZ(Math.PI/2);return g})(),PM(0xe2e2d2,{r:.4,op:.5}),sr);stv.renderOrder=3;
 /* жүйке талшықтары */const nv=[],pa=[];row.slice(0,6).forEach((z,i)=>{const P=[V(-.60,-.32,z+.05),V(-.85,-.62,z+.10),V(-1.5,-.98,z+.12),V(-2.1,-1.17,z+.12),V(-3.0,-1.30,z+.12),V(-4.2,-1.45,z+.12)];pa.push(P);nv.push(limb(mv,P,u=>.030+.012*u,0xcdb465,{n:44}),limb(mv,P.map((p,j)=>p.clone().add(V(.05*(j<2?1:0),-.05,-.09))),u=>.024+.010*u,0xc2a95c,{n:44}));if(i<4)nv.push(limb(mv,[V(-1.2,-.90,z-.05),V(-.45,-.62,z-.05),V(.15,-.66,z-.05),V(.75,-.50,z-.05),V(1.6,-.52,z-.05)],()=>.014,0xc2a95c,{n:40}))});
 const im=pa.slice(0,3).map(P=>fl(mv,P.map(p=>p.clone().add(V(0,.0,.05))),9,ball(.036),0xf0dc98,{ei:.6,jit:.01}));
 const cN=C(0xffffff),cH=C(0xffe2a0),cD=C(0x6f655e),k=C();
 w.traverse(m=>{if(m.isMesh)m.userData.noNat=1});R.w=w;R.set=(p,t,mode)=>{const loud=mode==='noise'?(p<1?.45:1.5):1,a=Math.sin(t*7)*loud,de=mode==='noise'?p:0;mv.position.y=.045*a;tm.position.x=.055*a;const bend=(d)=>(-.10-.26*a*(1-d));
  ci.each((i,o)=>{const h=hx.i[i],d=sm(2.3+.05*i,2.9+.05*i,de)*(i%3===1?1:0);o.position.copy(h.p);o.rotation.set(0,0,.10);o.scale.set(1-.25*d,1-.2*d,1-.25*d);k.copy(cN).lerp(cH,Math.max(0,a)*.6*(1-d)).lerp(cD,d*.8);ci.im.setColorAt(i,k)});
  co.each((i,o)=>{const h=hx.o[i],d=sm(1.8+.03*i,2.3+.03*i,de)*(i%7===3?0:1);h.d=d;o.position.copy(h.p);o.rotation.set(0,0,.07);o.scale.set(1-.3*d,1-.35*d+.02*a*(1-d),1-.3*d);k.copy(cN).lerp(cH,Math.max(0,a)*.45*(1-d)).lerp(cD,d*.85);co.im.setColorAt(i,k)});if(ci.im.instanceColor)ci.im.instanceColor.needsUpdate=co.im.instanceColor.needsUpdate=true;
  hi.each((i,o)=>{const h=hx.i[i],d=sm(2.3+.05*i,2.9+.05*i,de)*(i%3===1?1:0);o.position.set(h.p.x-.085,h.p.y+.90,h.p.z);o.rotation.set(0,0,bend(d)*1.0+1.1*d);o.scale.set(1,1-.35*d,1)});
  ho.each((i,o)=>{const h=hx.o[i],d=h.d||0;o.position.set(h.p.x-.065,h.p.y+.90-.28*d,h.p.z);o.rotation.set(.5*d*((i%2)*2-1),0,bend(d)+1.25*d*((i%3)-1||1));o.scale.set(1,1-.45*d,1-.3*d)});
  im.forEach(f=>f.set(t,de<3,.5*(mode==='noise'&&p>=2?.35:1)))};
 R.L=(at)=>{const X=(kz,ru,p,par2,h,info,sd)=>{const a=new T.Object3D();a.position.copy(p);par2.add(a);return Object.assign(L(kz,ru,a,h,info,sd),at)};return [
  X('Түкті жасушалар (үлкейтілген)','Волосковые клетки (увеличено)',V(1.10,.12,.35),mv,[ci.im,co.im],I('Ішкі бір қатары миға сигнал береді, сыртқы үш қатары дыбысты күшейтеді.','Внутренний ряд передаёт сигнал в мозг, три наружных усиливают звук.'),1),
  X('Түкшелер','Волоски',V(1.55,.66,.22),mv,[ho.im,hi.im],I('Иілгенде жасуша қозады. Сынса, қайта өспейді.','Сгибаются, и клетка возбуждается. Сломанные не вырастают заново.'),1),
  X('Жабын жарғақ','Покровная мембрана',V(-1.6,1.25,.36),tm,[te],null,-1),
  X('Негізгі жарғақ','Базилярная мембрана',V(1.9,-1.03,.36),mv,[bm],I('Ұлудың негізінде жоғары, төбесінде төмен дыбысқа тербеледі.','У основания улитки колеблется от высоких звуков, у вершины от низких.'),1),
  X('Жүйке талшықтары','Нервные волокна',V(-2.55,-1.23,.5),mv,nv,null,-1)]};return R}
const old=MODELS.ear.build;
MODELS.ear.build=async(g,st)=>{if(st!=='work'&&st!=='noise')return old(g,st);const A=new T.Group();g.add(A);const R=await old(A,st);const nar=innerWidth<700,W=st==='work',F=R.focus.p,k=R.focus.d/(nar?8.6:7.6),B=G(g);const c=corti(B);B.scale.setScalar(k);B.position.set(F.x,F.y+(W?.10:.06),F.z);B.rotation.set(.30,-.16,0);
 const HL=R.labels.filter(l=>/^Түкті/.test(l.t[0]))[0],HC=HL&&HL.h[0]&&HL.h[0].parent;R.labels=R.labels.filter(l=>l!==HL);const an=R.anim;
 if(W){R.labels.forEach(l=>{l.sh=l.sh||[0,1,2,4];if(!l.p.isObject3D){const a=new T.Object3D();a.position.copy(l.p);A.children[0].add(a);l.p=a}});R.labels=R.labels.concat(c.L({sh:[3]}));
  R.steps[3]=I('Ұлудағы сұйықтық тербеліп, негізгі жарғақ қозғалады. Түкті жасушалардың түкшелері иіліп, жасушалар қозады','Жидкость в улитке колеблется, базилярная мембрана движется. Волоски волосковых клеток сгибаются, и клетки возбуждаются')}
 else{A.visible=false;R.labels=c.L({});}
 R.still=1;R.flat=1;R.anim=(p,t)=>{if(HC)HC.visible=false;const s=W&&p>=2.97&&p<4;const b=!W||s;A.visible=!b;B.visible=b;if(b)c.set(p,t,st);else return an(p,t)};R.anim(0,0);return R};
window.EAR3={corti};
})();

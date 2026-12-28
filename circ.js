/* Қан айналым шеңберлері: адам денесінде орналасуы (нақты мүшелер мен тамырлар at_org, at_nerv, at_vess; қан тамыр ішімен ағады)
   Күйлер: '' — екі шеңбер, 'small' — кіші шеңбер, 'big' — үлкен шеңбер. Анатомия: BodyParts3D © DBCLS, CC BY 4.0 */
(function(){
const {T,V,PM}=NH;
const L=(kz,ru,p,h,info,side,from,to)=>({t:[kz,ru],p,h:h?[].concat(h):[],info:info||null,side,from,to});
const I=(kz,ru)=>[kz,ru];
const RED=0xa83c34,BLUE=0x44589a;
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* мөлдір дене: нақты тері пішіні (BodyParts3D) */
async function body(g){const r=await REAL.load('at_skin',{});r.group.traverse(o=>{if(!o.isMesh)return;o.userData.noViv=o.userData.noNat=1;o.renderOrder=0;o.material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(0xb9c8bc)}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c,.05+.55*pow(f,2.6));}'})});g.add(r.group)}
/* қылтамыр торы: артерия жағы қызғылт, вена жағы көкшіл */
function capNet(g,p,r,inv){const q=new T.Group();q.position.copy(p);g.add(q);const ms=[];for(let i=0;i<9;i++){const a=i*2.4,h=((i*.618)%1-.5)*1.5,pts=[V(-r,0,0),V(-r*.45,h*r*.7,Math.cos(a)*r*.45),V(r*.1,h*r+Math.sin(a)*r*.25,Math.sin(a)*r*.5),V(r*.55,h*r*.6,-Math.cos(a)*r*.35),V(r,0,0)];const m=BOT3.limb(q,pts,()=>r*.035,u=>new T.Color(0),{n:26,r:.5,cc:.3,op:.9});const P=m.geometry.attributes.position,c=new Float32Array(P.count*3),A=new T.Color(0x7c342c),B=new T.Color(0x3a466c),x=new T.Color();for(let k=0;k<P.count;k++){const u=sm(-.6,.6,P.getX(k)/r);x.copy(inv?B:A).lerp(inv?A:B,u);x.toArray(c,k*3)}m.geometry.setAttribute('color',new T.BufferAttribute(c,3));m.userData.noViv=m.userData.noNat=1;m.renderOrder=5;m.material.depthWrite=false;ms.push(m)}return {q,ms}}
const STEPS=[I('Жүрек — қан айналым жүйесінің орталығы: ол қанды үздіксіз айдайды','Сердце — центр системы кровообращения: оно непрерывно перекачивает кровь'),
  I('Кіші шеңбер: оң қарыншадан өкпе артериялары көктамыр қанын өкпеге апарады','Малый круг: из правого желудочка лёгочные артерии несут венозную кровь в лёгкие'),
  I('Өкпе қылтамырларында газ алмасу: қан CO₂ беріп, O₂-мен қаныққан','В капиллярах лёгких газообмен: кровь отдаёт CO₂ и насыщается O₂'),
  I('Өкпе веналары артерия қанын сол жүрекшеге әкеледі','Лёгочные вены приносят артериальную кровь в левое предсердие'),
  I('Үлкен шеңбер: сол қарыншадан қолқа арқылы қан миға, қолға, бүйрекке, ішекке, аяққа барады','Большой круг: из левого желудочка по аорте кровь идёт к мозгу, рукам, почкам, кишечнику, ногам'),
  I('Мүшелердің қылтамырларында қан O₂ мен қоректік заттарды беріп, CO₂ алады','В капиллярах органов кровь отдаёт O₂ и питательные вещества, забирает CO₂'),
  I('Қуыс веналар көктамыр қанын оң жүрекшеге қайтарады — шеңбер тұйықталады','Полые вены возвращают венозную кровь в правое предсердие — круг замыкается')];
/* тамыр ортасын табу: жуық жолды нақты тамыр торының осіне жапсырады */
function snap(mesh,pts,n){const P=mesh.geometry.attributes.position,c=new T.CatmullRomCurve3(pts,false,'centripetal').getSpacedPoints(n),q=V();const o=c.map(p=>{let d=1e9,b=-1;for(let i=0;i<P.count;i++){const e=(P.getX(i)-p.x)**2+(P.getY(i)-p.y)**2+(P.getZ(i)-p.z)**2;if(e<d){d=e;b=i}}q.fromBufferAttribute(P,b);const s=V();let k=0;for(let i=0;i<P.count;i++){const e=(P.getX(i)-q.x)**2+(P.getY(i)-q.y)**2+(P.getZ(i)-q.z)**2;if(e<.00012){s.x+=P.getX(i);s.y+=P.getY(i);s.z+=P.getZ(i);k++}}s.multiplyScalar(1/k);return d>.0025?p.clone():s});for(let r=0;r<3;r++)for(let i=1;i<o.length-1;i++)o[i].multiplyScalar(2).add(o[i-1]).add(o[i+1]).multiplyScalar(.25);return new T.CatmullRomCurve3(o)}
/* a = [x,y,үлкейту] әр қадамда; камера орнында, дене жақындайды */
function zoom(g,a,cy){let b0=null;return p=>{if(!b0)b0=g.position.clone();const i=Math.min(a.length-1,Math.max(0,Math.floor(p+1e-4))),u=i?sm(0,.32,p-i):1,A=a[Math.max(0,i-1)],B=a[i],k=A[2]*Math.pow(B[2]/A[2],u),x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u;g.scale.setScalar(k);g.position.set(b0.x-x*k,b0.y+cy-y*k,b0.z-.1*(k-1))}}
async function circ(g,st){st=st||'';
 const [O,N,W]=await Promise.all([REAL.load('at_org',{only:['heart','lungR','lungL','kidR','kidL','sint','lint','liver']}),REAL.load('at_nerv',{only:['hemi','cb']}),REAL.load('at_vess',{}),body(g).catch(()=>{})]);
 [O,N,W].forEach(r=>{r.group.traverse(x=>{x.userData.noViv=1});g.add(r.group)});const o=O.G,n=N.G,v=W.G;
 const mt=(m,c,op,ro)=>{if(!m)return;m.material=PM(c,{r:.5,cc:.3,em:c,ei:.0});m.material.transparent=op<1;m.material.opacity=op;m.material.depthWrite=op>.9;m.renderOrder=ro||2};
 ANATK.deliver(v.vein);[v.art,v.vein,v.pa,v.pv].forEach(m=>m&&ANATK.shards(m));const nk=ANATK.neck(g,v),nkA=[].concat(nk.a||[]),nkV=[].concat(nk.v||[]);
 mt(o.heart,0x7c342c,1,3);o.heart.material.polygonOffset=true;o.heart.material.polygonOffsetFactor=-6;o.heart.material.polygonOffsetUnits=-40;mt(o.lungR,0xb07a72,.22,6);mt(o.lungL,0xb07a72,.22,6);mt(o.kidR,0x5c2a24,1,3);mt(o.kidL,0x5c2a24,1,3);mt(o.sint,0xa87a6c,.30,2);mt(o.lint,0xa0705c,.14,2);mt(o.liver,0x6e342c,.18,2);mt(n.hemi,0xb09a90,.38,2);mt(n.cb,0xa89084,.4,2);
 mt(v.art,RED,1,4);mt(v.vein,BLUE,1,4);nkA.forEach(m=>mt(m,RED,1,4));nkV.forEach(m=>mt(m,BLUE,1,4));mt(v.pa,BLUE,1,4);mt(v.pv,RED,1,4);
 const showS=st!=='big',showB=st!=='small';
 const HC=V(.022,1.228,.125),lungR=V(-.066,1.24,.09),lungL=V(.078,1.25,.09),brain=V(.0,1.56,.08),kR=V(-.06,1.02,.09),kL=V(.062,1.038,.085),gut=V(.0,.93,.15),hand=[V(-.30,.74,.15),V(.30,.74,.15)],foot=[V(-.085,.0,.09),V(.085,.0,.09)];
 const AR=[V(.012,1.26,.115),V(-.006,1.315,.115),V(.012,1.345,.09),V(.022,1.31,.062)],DA=AR.concat([V(.018,1.2,.062),V(.012,1.08,.07)]),TR=DA.concat([V(.008,.95,.08)]);
 const nq=innerWidth<700?34:46;const S_=(m,a)=>snap(m,a,nq),mx=a=>a.map(p=>V(-p.x,p.y,p.z));
 const armA=[V(.05,1.365,.085),V(.12,1.345,.085),V(.18,1.22,.065),V(.225,1.02,.075),V(.26,.88,.11),V(.285,.78,.14)],legA=[V(.03,.90,.09),V(.07,.80,.12),V(.09,.62,.09),V(.085,.42,.055),V(.08,.2,.055),V(.075,.02,.06)];
 const A=[S_(v.art,AR.slice(0,3).concat([V(.03,1.40,.09),V(.035,1.47,.09),V(.03,1.52,.08),V(.02,1.555,.09)])),S_(v.art,AR.slice(0,3).concat(armA)),S_(v.art,AR.slice(0,2).concat([V(-.03,1.36,.095)],mx(armA).slice(1))),S_(v.art,DA.concat([V(.03,1.035,.08),kL])),S_(v.art,DA.concat([V(-.03,1.02,.08),kR])),S_(v.art,TR.slice(0,-1).concat([V(.008,1.0,.10),gut])),S_(v.art,TR.concat(legA)),S_(v.art,TR.concat(mx(legA)))];
 const CV=[V(-.018,1.05,.085),V(-.024,1.16,.10),V(-.02,1.215,.12)],SV=[V(-.022,1.34,.105),V(-.022,1.28,.115),V(-.012,1.24,.125)];
 const E=[S_(v.vein,[V(-.02,1.55,.07),V(-.035,1.48,.08),V(-.035,1.40,.09)].concat(SV)),S_(v.vein,armA.slice().reverse().map(p=>p.clone().add(V(.004,0,-.008))).concat([V(.01,1.35,.115)],SV)),S_(v.vein,mx(armA).reverse().map(p=>p.clone().add(V(-.004,0,-.008))).concat(SV)),S_(v.vein,[kL,V(.02,1.04,.09)].concat(CV)),S_(v.vein,[kR,V(-.03,1.03,.085)].concat(CV)),S_(v.vein,[gut,V(-.01,1.0,.11),V(-.02,1.08,.13)].concat(CV.slice(1))),...[1,-1].map(s=>S_(v.vein,legA.slice().reverse().map(p=>V(p.x*s,p.y,p.z-.006)).concat([V(-.012,.95,.075)],CV)))];
 const PA=[[V(.03,1.25,.14),V(.018,1.30,.125),V(.0,1.305,.10),V(-.04,1.285,.09),lungR],[V(.03,1.25,.14),V(.02,1.30,.125),V(.035,1.31,.09),V(.055,1.29,.085),lungL]].map(a=>S_(v.pa,a)),PV=[[lungR,V(-.04,1.255,.085),V(-.005,1.25,.085),V(.012,1.24,.09)],[lungL,V(.05,1.255,.08),V(.03,1.25,.085),V(.015,1.24,.09)]].map(a=>S_(v.pv,a));
 const rb=BLOOD3.rbcG(.0042),flw=(a,c,k)=>a.map(cu=>{const f=PATH.fl(g,cu.points,k,rb,c,{ei:.18,jit:.001});return f});
 const fPA=flw(PA,0x66789c,12),fPV=flw(PV,0xb0584c,12),fA=flw(A,0xb0584c,24),fV=flw(E,0x66789c,24);
 /* қан тамыр ішінде көріну үшін тамырлар жартылай мөлдір болады */
 const caps=[[lungR,.050,1],[lungL,.046,1],[brain,.040,0],[kL,.022,0],[kR,.022,0],[gut,.050,0],...hand.map(h=>[h,.022,0]),...foot.map(f=>[f,.024,0])].map(([p,r,q])=>Object.assign(capNet(g,p,r,q),{sm:q}));
 const stepsAll=STEPS,steps=st==='small'?stepsAll.slice(0,4):st==='big'?[stepsAll[0]].concat(stepsAll.slice(4)):stepsAll;
 const ph=st==='small'?[0,1,2,3,9,9,9]:st==='big'?[0,9,9,9,1,2,3]:[0,1,2,3,4,5,6];
 const NR=innerWidth<700,CH=[.005,1.235,NR?3.2:3.5],FB=[0,.785,.95],TB=NR?[0,1.24,1.62]:FB,LB=NR?[0,.69,1.24]:FB;/* телефонда: алдымен кеуде мен бас, соңғы қадамда аяқ */const Z=zoom(g,st==='small'?[CH,CH,[0,1.24,NR?3.4:3.9],CH]:st==='big'?[[.005,1.2,3.4],TB,TB,LB]:[CH,CH,[0,1.24,NR?3.4:3.9],CH,TB,TB,LB],.785);
 const op=(m,x)=>{if(!m)return;m.visible=x>.01;m.material.opacity=x;const tr=x<.99;if(m.material.transparent!==tr){m.material.transparent=tr;m.material.needsUpdate=true}m.material.depthWrite=!tr};
 const hc=(o.heart.geometry.computeBoundingSphere(),o.heart.geometry.boundingSphere.center.clone());
 const anim=(p,t)=>{if(p<0)p=0;Z(p);const on=k=>p>=ph[k],cur=k=>p>=ph[k]&&p<ph[k]+1,sml=p<4&&st!=='big'||st==='big'&&p<1;const b=Math.pow(Math.max(0,Math.sin(t*5.6)),6),k=1+.035*b;o.heart.scale.setScalar(k);o.heart.position.copy(hc).multiplyScalar(1-k);
  const s1=showS&&sml&&p>=1&&st!=='big',big=showB&&!sml;fPA.forEach(f=>f.set(t,showS&&on(1)&&sml,.13));fPV.forEach(f=>f.set(t,showS&&on(3)&&sml,.13));fA.forEach((f,i)=>f.set(t+i,showB&&on(4),.06));fV.forEach((f,i)=>f.set(t+i,showB&&on(6),.06));
  op(o.heart,s1?.62:1);op(v.pa,s1?.62:big?.35:1);op(v.pv,s1?.62:big?.35:1);op(v.art,big?(on(4)?.62:1):st==='small'||s1?.12:1);op(v.vein,big?(on(6)?.62:.9):st==='small'||s1?.12:1);[o.sint,o.lint,o.liver].forEach((m,i)=>op(m,sml?0:[.34,.14,.16][i]));op(o.lungR,s1?.34:big?.14:.12);op(o.lungL,s1?.34:big?.14:.12);op(o.kidR,s1?.16:1);op(o.kidL,s1?.16:1);op(n.hemi,big?.4:.3);
  nkA.forEach(m=>op(m,v.art.material.opacity));nkV.forEach(m=>op(m,v.vein.material.opacity));v.pa.material.emissiveIntensity=cur(1)&&s1?.22+.12*Math.sin(t*5):0;v.pv.material.emissiveIntensity=cur(3)&&s1?.22+.12*Math.sin(t*5):0;v.art.material.emissiveIntensity=big&&cur(4)?.16+.10*b:0;v.vein.material.emissiveIntensity=big&&cur(6)?.16+.08*Math.sin(t*4):0;
  caps.forEach(c=>{const act=c.sm?(showS&&on(2)&&sml):(big&&on(4)),hot=c.sm?cur(2):cur(5);c.q.visible=act;c.ms.forEach(m=>m.material.opacity=hot?1:.55);c.q.scale.setScalar(hot?1.08+.06*Math.sin(t*5):1)})};
 const BF=st===''?4:0,q4=st===''?4:1,OA=NR?[0,q4]:[],OV=NR?[q4+2,9]:[],OI=NR?[q4+2,9]:[BF],OC=NR?[q4+1,q4+1]:[BF],ST=st===''?[0,3]:[0,9];
 const lab=[L('Жүрек','Сердце',V(.035,1.215,.175),[o.heart],I('Төрт камералы бұлшықетті мүше. Оң жағы — көктамыр қаны, сол жағы — артерия қаны.','Четырёхкамерный мышечный орган. Справа — венозная кровь, слева — артериальная.'),1)];
 if(showS)lab.push(L('Өкпе','Лёгкие',V(-.095,1.20,.13),[o.lungR,o.lungL],I('Кіші шеңбердің соңы: альвеолалар қылтамырларында қан оттегімен қанығады.','Конец малого круга: в капиллярах альвеол кровь насыщается кислородом.'),-1,...ST),
  L('Өкпе артериялары (көктамыр қаны)','Лёгочные артерии (венозная кровь)',PA[0].getPointAt(.62),[v.pa],I('Артерия — жүректен шығатын тамыр. Бұл жерде ішінде көктамыр қаны ағады!','Артерия — сосуд, идущий от сердца. Здесь в ней течёт венозная кровь!'),-1,...ST),
  L('Өкпе веналары (артерия қаны)','Лёгочные вены (артериальная кровь)',PV[1].getPointAt(.35),[v.pv],I('Вена — жүрекке келетін тамыр. Өкпе веналарында оттегіге бай қан ағады.','Вена — сосуд, идущий к сердцу. В лёгочных венах течёт кровь, богатая кислородом.'),1,...ST));
 if(showB)lab.push(L('Қолқа','Аорта',A[0].getPointAt(.2),[v.art],I('Ең ірі артерия: сол қарыншадан басталып, қанды барлық мүшелерге таратады.','Самая крупная артерия: начинается из левого желудочка и разносит кровь ко всем органам.'),1,...OA),
  L('Жоғарғы қуыс вена','Верхняя полая вена',E[0].getPointAt(.75),[v.vein],I('Бас пен қолдан көктамыр қанын оң жүрекшеге әкеледі.','Несёт венозную кровь от головы и рук в правое предсердие.'),-1,...OV),
  L('Төменгі қуыс вена','Нижняя полая вена',V(-.018,1.10,.095),[v.vein],I('Дененің төменгі бөлігінен көктамыр қанын оң жүрекшеге әкеледі.','Несёт венозную кровь от нижней части тела в правое предсердие.'),-1,...OI),
  L('Ми қылтамырлары','Капилляры мозга',V(.03,1.58,.12),[n.hemi],I('Ми денедегі оттегінің ~20%-ын жұмсайды.','Мозг потребляет ~20% кислорода тела.'),1,...OC),
  L('Бүйрек','Почки',kL,[o.kidL,o.kidR],I('Бүйрек арқылы тәулігіне ~1700 л қан өтіп, тазарады.','Через почки за сутки проходит ~1700 л крови.'),1,...OC),
  L('Ішек қылтамырлары','Капилляры кишечника',gut,[o.sint],I('Ішекте қанға қоректік заттар сіңеді.','В кишечнике в кровь всасываются питательные вещества.'),1,...OC),
  L('Аяқ-қол қылтамырлары','Капилляры конечностей',foot[1],[],I('Бұлшықеттер оттегі мен глюкозаны осы жерден алады.','Мышцы получают здесь кислород и глюкозу.'),1,...OI));
 return {lead:1,noViv:1,still:0,lit:.62,view:[0,.03,1],focus:{p:V(0,NR?.86:.785,0),d:NR?2.95:2.35},steps,anim,labels:lab}}
Object.assign(window.MODELS,{circ:{n:['Қан айналым шеңберлері','Круги кровообращения'],view:[0,.08,1],
 about:['Адам денесіндегі кіші және үлкен қан айналым шеңберлері: тамырлардың орналасуы, қанның ағу бағыты, газ алмасу','Малый и большой круги кровообращения в теле человека: расположение сосудов, направление тока крови, газообмен'],
 states:[{id:'small',n:['Кіші шеңбер','Малый круг'],d:['Оң қарынша → өкпе → сол жүрекше','Правый желудочек → лёгкие → левое предсердие'],v:1},{id:'big',n:['Үлкен шеңбер','Большой круг'],d:['Сол қарынша → мүшелер → оң жүрекше','Левый желудочек → органы → правое предсердие'],v:1}],
 build:circ}});
})();

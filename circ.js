/* Қан айналым шеңберлері: адам денесінде орналасуы (нақты жүрек, өкпе, ми, бүйрек + жарқыраған тамырлар, ағып жатқан қан)
   Күйлер: '' — екі шеңбер, 'small' — кіші шеңбер, 'big' — үлкен шеңбер. Анатомия: BodyParts3D © DBCLS, CC BY 4.0 */
(function(){
const {T,V,PM}=NH;
const L=(kz,ru,p,h,info,side,from,to)=>({t:[kz,ru],p,h:h?[].concat(h):[],info:info||null,side,from,to});
const I=(kz,ru)=>[kz,ru];
const RED=0xff2d3a,BLUE=0x2f7bff,PUR=0xb04cff;
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function tube(g,pts,r,col,op){const c=new T.CatmullRomCurve3(pts);c.curveType='centripetal';
 const m=new T.Mesh(new T.TubeGeometry(c,Math.max(40,pts.length*16),r,10,false),new T.MeshPhysicalMaterial({color:col,emissive:col,emissiveIntensity:.35,roughness:.3,clearcoat:.8,transparent:true,opacity:op==null?.92:op}));
 m.userData.noViv=1;m.renderOrder=4;g.add(m);return {c,m}}
function flow(g,curve,n,col,r,speed){const geo=new T.SphereGeometry(r,10,8),mt=new T.MeshBasicMaterial({color:col});const im=new T.InstancedMesh(geo,mt,n);im.renderOrder=6;im.frustumCulled=false;g.add(im);const M=new T.Matrix4();
 return {im,set(t,on,dim){im.visible=on;if(!on)return;for(let i=0;i<n;i++){const u=(i/n+t*speed)%1;const p=curve.getPointAt(u);const s=1+.25*Math.sin(i*3.7);M.makeScale(s,s*.75,s);M.setPosition(p.x,p.y,p.z);im.setMatrixAt(i,M)}im.instanceMatrix.needsUpdate=true;mt.opacity=dim?.35:1;mt.transparent=!!dim}}}
function glowBall(g,p,r,col){const m=new T.Mesh(new T.SphereGeometry(r,20,14),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.0,depthWrite:false,blending:T.AdditiveBlending}));m.position.copy(p);m.renderOrder=7;g.add(m);return m}
/* мөлдір дене пішіні */
function body(g){const mat=new T.MeshPhysicalMaterial({color:0x9fd8ff,transparent:true,opacity:.07,roughness:.2,depthWrite:false,side:T.DoubleSide,emissive:0x5fb8ff,emissiveIntensity:.12});
 const add=(geo,x,y,z,sx,sy,sz,rz)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z||0);m.scale.set(sx,sy,sz||sx);if(rz)m.rotation.z=rz;m.renderOrder=0;m.userData.noViv=1;g.add(m);return m};
 const S=new T.SphereGeometry(1,32,24),Cy=new T.CylinderGeometry(1,1,1,28,1,true);
 add(S,0,1.66,.0,.105,.13,.115);add(Cy,0,1.5,0,.05,.1,.05);
 const pr=[[.0,.8],[.15,.81],[.175,.86],[.165,.95],[.14,1.03],[.15,1.14],[.17,1.27],[.185,1.37],[.19,1.42],[.12,1.46],[.055,1.48],[.0,1.48]].map(a=>new T.Vector2(a[0],a[1]));
 const tor=new T.Mesh(new T.LatheGeometry(pr,40),mat);tor.scale.set(1.2,1,.68);tor.renderOrder=0;tor.userData.noViv=1;g.add(tor);
 [-1,1].forEach(s=>{const arm=(a,b,r)=>{const d=b.clone().sub(a),m=new T.Mesh(T.CapsuleGeometry?new T.CapsuleGeometry(r,d.length(),8,16):new T.CylinderGeometry(r,r,d.length(),16,1,true),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.renderOrder=0;m.userData.noViv=1;g.add(m)};
  add(S,s*.23,1.42,0,.05,.05,.05);arm(V(s*.24,1.42,0),V(s*.31,1.1,0),.042);arm(V(s*.31,1.1,0),V(s*.36,.82,.04),.038);arm(V(s*.1,.84,0),V(s*.11,.42,.01),.07);arm(V(s*.11,.42,.01),V(s*.12,.05,-.01),.05)})}
async function circ(g,st){st=st||'';
 const ld=async(k,o)=>{const r=await REAL.load(k,o);r.group.traverse(x=>{x.userData.noViv=1});g.add(r.group);return r};
 body(g);
 const [H,Lu,Br,Kd,Dg]=await Promise.all([ld('heart',{}),ld('lungs',{col:{segR:0xf48fb1,segL:0xf48fb1,trachea:0xe8c8d0,br:0xf0b8c8,diaph:0xd9a0a0,pa:0x3b6fd6},op:{segR:st==='small'?.55:.32,segL:st==='small'?.55:.32,trachea:.4,br:.35,diaph:.06,pa:.5}}),
  ld('brain',{color:0xf2c4d0,opacity:.32}),ld('kidney',{only:['kL','kR'],col:{kL:0xb83a30,kR:0xb83a30},op:{kL:.75,kR:.75}}),ld('digestive',{only:['jej','ile','colon','stom'],color:0xf0b896,opacity:.16})]);
 H.group.traverse(x=>{if(x.isMesh)x.renderOrder=5});
 // негізгі нүктелер (метр, BodyParts3D координаты)
 const RV=V(-.01,1.24,.1),LV=V(.08,1.23,.06),RA=V(-.05,1.31,.06),LA=V(.04,1.31,-.04),AO=V(.02,1.44,0);
 const lungR=V(-.14,1.38,-.01),lungL=V(.15,1.37,-.01),brain=V(0,1.68,.0),kR=V(-.11,1.17,-.05),kL=V(.13,1.2,-.06),gut=V(.02,.86,.09),hand=[V(-.36,.84,.05),V(.36,.84,.05)],foot=[V(-.12,.08,0),V(.12,.08,0)];
 const T_=[];const art=[],ven=[];
 // кіші шеңбер
 const pa=[tube(g,[RV,V(0,1.36,.09),V(-.04,1.42,.02),V(-.1,1.4,0),lungR],.011,BLUE),tube(g,[RV,V(0,1.36,.09),V(.05,1.42,.02),V(.11,1.4,0),lungL],.011,BLUE)];
 const pv=[tube(g,[lungR,V(-.09,1.33,-.05),V(-.02,1.31,-.06),LA],.01,RED),tube(g,[lungL,V(.1,1.33,-.05),V(.06,1.31,-.06),LA],.01,RED)];
 // үлкен шеңбер: артериялар
 const arch=[LV,V(.04,1.36,.05),AO,V(.02,1.48,-.02),V(-.01,1.47,-.05),V(.01,1.42,-.07),V(.02,1.3,-.07)];
 const desc=arch.concat([V(.02,1.1,-.06),V(.015,.95,-.05)]);
 const A=[tube(g,[LV,V(.04,1.36,.05),AO,V(.0,1.5,0),V(-.01,1.56,.01),brain],.009,RED),
  tube(g,[LV,V(.04,1.36,.05),AO,V(.06,1.47,0),V(.2,1.44,0),V(.3,1.15,0),hand[1]],.008,RED),
  tube(g,[LV,V(.04,1.36,.05),AO,V(-.04,1.47,0),V(-.2,1.44,0),V(-.3,1.15,0),hand[0]],.008,RED),
  tube(g,desc.concat([V(.06,1.18,-.06),kL]),.009,RED),tube(g,desc.slice(0,-1).concat([V(-.04,1.16,-.06),kR]),.009,RED),
  tube(g,desc.concat([V(.02,.92,.02),gut]),.009,RED),
  tube(g,desc.concat([V(.05,.85,-.03),V(.1,.5,0),foot[1]]),.009,RED),tube(g,desc.concat([V(-.03,.85,-.03),V(-.1,.5,0),foot[0]]),.009,RED)];
 // веналар
 const svc=[V(-.04,1.5,.02),V(-.045,1.42,.03),RA],ivcTop=[V(-.03,1.0,-.03),V(-.035,1.15,-.02),V(-.04,1.25,.02),RA];
 const Vn=[tube(g,[brain.clone().add(V(-.02,-.03,-.02)),V(-.04,1.56,.0)].concat(svc),.009,BLUE),
  tube(g,[hand[1].clone().add(V(0,0,-.03)),V(.28,1.13,-.03),V(.18,1.42,-.02),V(.0,1.48,.0)].concat(svc.slice(1)),.008,BLUE),
  tube(g,[hand[0].clone().add(V(0,0,-.03)),V(-.28,1.13,-.03),V(-.18,1.42,-.02),V(-.06,1.47,.01)].concat(svc.slice(1)),.008,BLUE),
  tube(g,[kL.clone().add(V(-.01,-.02,.03)),V(.03,1.16,-.02)].concat(ivcTop.slice(1)),.009,BLUE),tube(g,[kR.clone().add(V(.01,-.02,.03)),V(-.06,1.14,-.02)].concat(ivcTop.slice(1)),.009,BLUE),
  tube(g,[gut.clone().add(V(-.03,.0,-.02)),V(-.02,.97,.0)].concat(ivcTop),.009,BLUE),
  tube(g,[foot[1].clone().add(V(-.02,0,-.02)),V(.08,.5,-.02),V(.0,.86,-.04)].concat(ivcTop),.009,BLUE),tube(g,[foot[0].clone().add(V(.02,0,-.02)),V(-.08,.5,-.02),V(-.04,.86,-.04)].concat(ivcTop),.009,BLUE)];
 // қылтамыр торлары (жарқыраған шарлар)
 const caps=[[lungR,.07,1],[lungL,.07,1],[brain,.06,0],[kL,.04,0],[kR,.04,0],[gut,.07,0],...hand.map(h=>[h,.035,0]),...foot.map(f=>[f,.04,0])].map(([p,r,sm_])=>({m:glowBall(g,p,r,sm_?0x9b6bff:0xb04cff),sm:sm_}));
 const heartGlow=glowBall(g,V(.03,1.28,.04),.12,0xff5060);
 // ағындар
 const F=(arr,col,n,sp)=>arr.map(o=>flow(g,o.c,n,col,.0085,sp));
 const fPA=F(pa,0x5c9bff,10,.11),fPV=F(pv,0xff4250,10,.11),fA=F(A,0xff4250,16,.07),fV=F(Vn,0x5c9bff,16,.07);
 const showS=st!=='big',showB=st!=='small';
 [...pa,...pv].forEach(o=>o.m.visible=showS);[...A,...Vn].forEach(o=>o.m.visible=showB);
 const stepsAll=[I('Жүрек — қан айналым жүйесінің орталығы: ол қанды үздіксіз айдайды','Сердце — центр системы кровообращения: оно непрерывно перекачивает кровь'),
  I('Кіші шеңбер: оң қарыншадан өкпе артериялары көктамыр қанын өкпеге апарады','Малый круг: из правого желудочка лёгочные артерии несут венозную кровь в лёгкие'),
  I('Өкпе қылтамырларында газ алмасу: қан CO₂ беріп, O₂-мен қаныққан','В капиллярах лёгких газообмен: кровь отдаёт CO₂ и насыщается O₂'),
  I('Өкпе веналары артерия қанын сол жүрекшеге әкеледі','Лёгочные вены приносят артериальную кровь в левое предсердие'),
  I('Үлкен шеңбер: сол қарыншадан қолқа арқылы қан миға, қолға, бүйрекке, ішекке, аяққа барады','Большой круг: из левого желудочка по аорте кровь идёт к мозгу, рукам, почкам, кишечнику, ногам'),
  I('Мүшелердің қылтамырларында қан O₂ мен қоректік заттарды беріп, CO₂ алады','В капиллярах органов кровь отдаёт O₂ и питательные вещества, забирает CO₂'),
  I('Қуыс веналар көктамыр қанын оң жүрекшеге қайтарады — шеңбер тұйықталады','Полые вены возвращают венозную кровь в правое предсердие — круг замыкается')];
 const steps=st==='small'?stepsAll.slice(0,4):st==='big'?[stepsAll[0]].concat(stepsAll.slice(4)):stepsAll;
 const ph=st==='small'?[0,1,2,3,9,9,9]:st==='big'?[0,9,9,9,1,2,3]:[0,1,2,3,4,5,6];
 const anim=(p,t)=>{const beat=Math.pow(Math.max(0,Math.sin(t*7.5)),6);heartGlow.material.opacity=(p<1?.25:.08)+.18*beat;
  const on=k=>p>=ph[k];const cur=k=>p>=ph[k]&&p<ph[k]+1;
  fPA.forEach(f=>f.set(t,showS&&on(1),false));fPV.forEach(f=>f.set(t,showS&&on(3),false));fA.forEach(f=>f.set(t,showB&&on(4),false));fV.forEach(f=>f.set(t,showB&&on(6),false));
  caps.forEach(c=>{const act=c.sm?(showS&&on(2)):(showB&&on(5));const hot=c.sm?cur(2):cur(5);c.m.material.opacity=act?(hot?.35+.2*Math.sin(t*6):.18):0});
  [...pa,...pv].forEach(o=>o.m.material.emissiveIntensity=(cur(1)||cur(3))?.6+.3*Math.sin(t*5):.3);[...A,...Vn].forEach(o=>o.m.material.emissiveIntensity=(cur(4)||cur(6))?.6+.3*Math.sin(t*5):.3)};
 const lab=[L('Жүрек','Сердце',V(.03,1.25,.12),[H.G.vent],I('Төрт камералы бұлшықетті мүше. Оң жағы — көктамыр қаны, сол жағы — артерия қаны.','Четырёхкамерный мышечный орган. Справа — венозная кровь, слева — артериальная.'))];
 if(showS)lab.push(L('Өкпе','Лёгкие',lungR,[Lu.G.segR,Lu.G.segL],I('Кіші шеңбердің соңы: альвеолалар қылтамырларында қан оттегімен қанығады.','Конец малого круга: в капиллярах альвеол кровь насыщается кислородом.'),-1),
  L('Өкпе артериялары (көктамыр қаны)','Лёгочные артерии (венозная кровь)',V(-.07,1.42,.02),pa.map(o=>o.m),I('Артерия — жүректен шығатын тамыр. Бұл жерде ішінде көктамыр қаны ағады!','Артерия — сосуд, идущий от сердца. Здесь в ней течёт венозная кровь!'),-1),
  L('Өкпе веналары (артерия қаны)','Лёгочные вены (артериальная кровь)',V(.1,1.33,-.05),pv.map(o=>o.m),I('Вена — жүрекке келетін тамыр. Өкпе веналарында оттегіге бай қан ағады.','Вена — сосуд, идущий к сердцу. В лёгочных венах течёт кровь, богатая кислородом.'),1));
 if(showB)lab.push(L('Қолқа','Аорта',AO,A.map(o=>o.m),I('Ең ірі артерия: сол қарыншадан басталып, қанды барлық мүшелерге таратады.','Самая крупная артерия: начинается из левого желудочка и разносит кровь ко всем органам.'),1),
  L('Жоғарғы қуыс вена','Верхняя полая вена',V(-.045,1.45,.03),Vn.slice(0,3).map(o=>o.m),I('Бас пен қолдан көктамыр қанын оң жүрекшеге әкеледі.','Несёт венозную кровь от головы и рук в правое предсердие.'),-1),
  L('Төменгі қуыс вена','Нижняя полая вена',V(-.035,1.08,-.02),Vn.slice(3).map(o=>o.m),I('Дененің төменгі бөлігінен көктамыр қанын оң жүрекшеге әкеледі.','Несёт венозную кровь от нижней части тела в правое предсердие.'),-1),
  L('Ми қылтамырлары','Капилляры мозга',brain,[Br.group.children[0]],I('Ми денедегі оттегінің ~20%-ын жұмсайды.','Мозг потребляет ~20% кислорода тела.'),1),
  L('Бүйрек','Почки',kL,[Kd.G.kL,Kd.G.kR],I('Бүйрек арқылы тәулігіне ~1700 л қан өтіп, тазарады.','Через почки за сутки проходит ~1700 л крови.'),1),
  L('Ішек қылтамырлары','Капилляры кишечника',gut,[],I('Ішекте қанға қоректік заттар сіңеді.','В кишечнике в кровь всасываются питательные вещества.'),1),
  L('Аяқ-қол қылтамырлары','Капилляры конечностей',foot[1],[],I('Бұлшықеттер оттегі мен глюкозаны осы жерден алады.','Мышцы получают здесь кислород и глюкозу.'),1));
 const focus=st==='small'?{p:V(0,1.34,0),d:1.25}:{p:V(0,.93,0),d:3.4};
 return {lead:1,noViv:1,still:0,view:[0,.08,1],focus,steps,anim,labels:lab}}
Object.assign(window.MODELS,{circ:{n:['Қан айналым шеңберлері','Круги кровообращения'],view:[0,.08,1],
 about:['Адам денесіндегі кіші және үлкен қан айналым шеңберлері: тамырлардың орналасуы, қанның ағу бағыты, газ алмасу','Малый и большой круги кровообращения в теле человека: расположение сосудов, направление тока крови, газообмен'],
 states:[{id:'small',n:['Кіші шеңбер','Малый круг'],d:['Оң қарынша → өкпе → сол жүрекше','Правый желудочек → лёгкие → левое предсердие'],v:1},{id:'big',n:['Үлкен шеңбер','Большой круг'],d:['Сол қарынша → мүшелер → оң жүрекше','Левый желудочек → органы → правое предсердие'],v:1}],
 build:circ}});
})();

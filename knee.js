/* Тізе рефлексі: нақты аяқ (BodyParts3D, m/at_leg.js) + рефлекс доғасы (рецептор → сезімтал нейрон → жұлын → қозғалтқыш нейрон → бұлшықет) */
(function(){
const {T,V}=NH;
const L=(kz,ru,p,h,info,side,on)=>({t:[kz,ru],p,h:h?[].concat(h):[],info:info||null,side,on});
const I=(kz,ru)=>[kz,ru];
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const bump=(f,a,b)=>sm(a,(a+b)/2,f)*(1-sm((a+b)/2,b,f));
const M=(c,o)=>new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.45,clearcoat:.4},o||{}));
const box=m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox.clone()};
async function knee(g){
 const BONE=0xefe4c9,r=await REAL.load('at_leg',{col:{femur:BONE,pat:BONE,shank:BONE,foot:BONE,hip:BONE,quad:0xd5473a,ham:0xa33328,calf:0xa8382c,shm:0xb3443a,thm:0xb5402f}});
 const G=r.G;r.group.traverse(x=>{x.userData.noViv=1});
 Object.values(G).forEach(m=>{m.material.roughness=.5;m.material.clearcoat=.35});
 ['thm','ham','shm','calf'].forEach(k=>{if(G[k]){G[k].material.transparent=true;G[k].material.opacity=.35;G[k].material.depthWrite=false}});
 const fb=box(G.femur),pb=box(G.pat),pc=pb.getCenter(V());
 const hipP=V(fb.max.x-.03,fb.max.y-.028,(fb.min.z+fb.max.z)/2),kneeP=V(pc.x,pc.y-.012,pc.z-.038);
 const thigh=new T.Group(),shank=new T.Group();thigh.position.copy(hipP);shank.position.copy(kneeP).sub(hipP);thigh.add(shank);g.add(thigh);
 const put=(m,par,piv)=>{if(!m)return;par.add(m);m.position.sub(piv)};
 ['femur','pat','quad','ham','thm'].forEach(k=>put(G[k],thigh,hipP));['shank','foot','calf','shm'].forEach(k=>put(G[k],shank,kneeP));
 if(G.hip){g.add(G.hip)}
 thigh.rotation.x=-Math.PI/2;const REST=Math.PI/2*.96;shank.rotation.x=REST;
 /* тізе тобығының сіңірі */
 const tend=new T.Mesh(new T.CylinderGeometry(.009,.011,.06,16),M(0xf3ead8,{emissive:0xffffff,emissiveIntensity:0}));tend.position.set(pc.x-kneeP.x,pc.y-.045-kneeP.y,pc.z-.006-kneeP.z);shank.add(tend);
 g.updateMatrixWorld(true);
 const W=(par,p)=>par.localToWorld(p.clone());
 const tendW=tend.getWorldPosition(V()),kneeW=shank.getWorldPosition(V());
 const footMin=new T.Box3().setFromObject(G.foot).min.y;
 /* орындық */
 const seatTop=hipP.y-.075,seat=new T.Mesh(new T.BoxGeometry(.38,.05,.42),M(0x6b4a33,{roughness:.7}));seat.position.set(hipP.x+.03,seatTop-.025,hipP.z+.13);g.add(seat);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const h=seatTop-.05-footMin;const l=new T.Mesh(new T.CylinderGeometry(.015,.015,h,10),M(0x553a28));l.position.set(seat.position.x+a*.16,footMin+h/2,seat.position.z+b*.18);g.add(l)});
 /* балға */
 const ham=new T.Group();g.add(ham);const hpiv=tendW.clone().add(V(0,.05,.25));ham.position.copy(hpiv);
 const handle=new T.Mesh(new T.CylinderGeometry(.006,.007,.24,12),M(0xc0c4cc,{metalness:.6,roughness:.3}));handle.position.set(0,0,-.12);handle.rotation.x=Math.PI/2;ham.add(handle);
 const head=new T.Mesh(new T.CylinderGeometry(.022,.022,.07,24),M(0xd23b3b,{roughness:.6}));head.position.set(0,-.012,-.245);head.rotation.z=Math.PI/2;ham.add(head);
 const aim=Math.atan2(hpiv.y-tendW.y,.245);
 /* жұлын (көлденең кесінді) */
 const cordP=hipP.clone().add(V(.02,.3,-.2));const cord=new T.Group();cord.position.copy(cordP);g.add(cord);
 const wm=new T.Mesh(new T.CylinderGeometry(.05,.05,.03,48),M(0xf4eee2));wm.scale.set(1,1,.78);wm.rotation.z=Math.PI/2;cord.add(wm);
 const sh=new T.Shape();sh.moveTo(0,-.008);[[.006,-.014],[.03,-.034],[.036,-.022],[.016,-.002],[.024,.022],[.03,.034],[.018,.03],[.006,.01],[0,.012],[-.006,.01],[-.018,.03],[-.03,.034],[-.024,.022],[-.016,-.002],[-.036,-.022],[-.03,-.034],[-.006,-.014]].forEach(q=>sh.lineTo(q[0],q[1]));sh.closePath();
 const gm=new T.Mesh(new T.ShapeGeometry(sh),M(0x9a8fb0,{side:T.DoubleSide,emissive:0x8f7cff,emissiveIntensity:0}));gm.rotation.y=-Math.PI/2;gm.rotation.z=Math.PI/2;gm.position.x=-.016;cord.add(gm);
 const cW=(z,y)=>cordP.clone().add(V(-.017,y,z));  // z>0 алды (вентраль), z<0 арты (дорсаль)
 const dorsal=cW(-.03,.0),ventral=cW(.028,-.004),ganglion=cordP.clone().add(V(-.03,-.02,-.085));
 const gang=new T.Mesh(new T.SphereGeometry(.012,18,14),M(0xf2c14e,{emissive:0xf2c14e,emissiveIntensity:.2}));gang.position.copy(ganglion);g.add(gang);
 /* рецептор (бұлшықет ұршығы) және жолдар */
 const qb=new T.Box3().setFromObject(G.quad),recW=qb.getCenter(V()).add(V(-.035,.025,.0)),motW=qb.getCenter(V()).add(V(-.035,.01,-.09));
 const sens=new T.CatmullRomCurve3([recW,recW.clone().add(V(-.01,.08,-.12)),ganglion.clone().add(V(0,-.06,-.02)),ganglion,dorsal,cW(0,-.002),ventral.clone().add(V(0,.004,-.01))]);
 const mot=new T.CatmullRomCurve3([ventral,cordP.clone().add(V(-.03,-.04,.07)),motW.clone().add(V(-.015,.12,-.08)),motW]);
 const tb=(cu,c)=>{const m=new T.Mesh(new T.TubeGeometry(cu,120,.0035,8,false),M(c,{emissive:c,emissiveIntensity:.25}));g.add(m);return m};
 const sT=tb(sens,0x3b82f6),mT=tb(mot,0xef4444);
 const rec=new T.Mesh(new T.SphereGeometry(.011,16,12),M(0x60a5fa,{emissive:0x60a5fa,emissiveIntensity:.3}));rec.position.copy(recW);g.add(rec);
 const syn=new T.Mesh(new T.SphereGeometry(.007,16,12),M(0xffffff,{emissive:0xfff3a0,emissiveIntensity:1}));syn.position.copy(cW(0,-.002));g.add(syn);
 const imp=(c)=>{const m=new T.Mesh(new T.SphereGeometry(.009,16,12),M(c,{emissive:c,emissiveIntensity:1.6}));g.add(m);m.visible=false;return m};
 const iS=imp(0x93c5fd),iM=imp(0xfca5a5);
 const steps=[I('Балғамен тізе тобығының астындағы сіңірді ұрамыз','Ударяем молоточком по сухожилию ниже надколенника'),
  I('Бұлшықет созылады, рецепторлар қозады – сезімтал нейрон импульсті жұлынға жеткізеді','Мышца растягивается, рецепторы возбуждаются – чувствительный нейрон проводит импульс в спинной мозг'),
  I('Жұлында (орталық) импульс синапс арқылы қозғалтқыш нейронға беріледі','В спинном мозге (центр) импульс через синапс передаётся двигательному нейрону'),
  I('Қозғалтқыш нейрон импульсті жұмыс мүшесіне – санның төрт басты бұлшықетіне жеткізеді','Двигательный нейрон проводит импульс к рабочему органу – четырёхглавой мышце бедра'),
  I('Бұлшықет жиырылады – балтыр алға серпіледі. Рефлекс уақыты ~0,02 с','Мышца сокращается – голень выпрямляется вперёд. Время рефлекса ~0,02 с')];
 const quadW=new T.Box3().setFromObject(G.quad).getCenter(V()).add(V(-.03,.03,0)),patW=new T.Box3().setFromObject(G.pat).getCenter(V());
 const labs=[L('Балға','Молоточек',head,[head],null,1,[0,1.6]),
  L('Тізе тобығының сіңірі','Связка надколенника',tend,[tend],I('Сіңірді ұрғанда бұлшықет кенет созылады.','При ударе по связке мышца резко растягивается.'),1),
  L('Рецептор (бұлшықет ұршығы)','Рецептор (мышечное веретено)',rec,[rec],I('Бұлшықеттің созылуын сезеді.','Воспринимает растяжение мышцы.'),-1),
  L('Сезімтал нейрон','Чувствительный нейрон',sens.getPoint(.25),[sT,gang],I('Денесі жұлын түйінінде орналасқан; импульсті жұлынға әкеледі.','Тело в спинномозговом узле; несёт импульс в спинной мозг.'),-1),
  L('Жұлын (рефлекс орталығы)','Спинной мозг (центр рефлекса)',wm,[wm,gm],I('Бел бөлімі (L2–L4). Сұр зат – нейрон денелері, ақ зат – өткізгіш жолдар.','Поясничный отдел (L2–L4). Серое вещество – тела нейронов, белое – проводящие пути.'),-1),
  L('Қозғалтқыш нейрон','Двигательный нейрон',mot.getPoint(.55),[mT],I('Алдыңғы мүйізден шығып, импульсті бұлшықетке жеткізеді.','Выходит из передних рогов, несёт импульс к мышце.'),1),
  L('Жұмыс мүшесі: санның төрт басты бұлшықеті','Рабочий орган: четырёхглавая мышца бедра',quadW,[G.quad],I('Жиырылып, аяқты тізеден жазады.','Сокращаясь, разгибает ногу в колене.'),1,[3,9]),
  L('Тізе тобығы','Надколенник',patW,[G.pat],null,1)];
 const anim=p=>{const s=Math.floor(p),f=p-s,t=performance.now()/1000;
  const hit=s===0?bump(f,.2,.75):0;ham.rotation.x=-aim+.55-.55*sm(.15,.45,s===0?f:1)+(s===0?.4*sm(.5,.9,f):.4);ham.visible=p<1.6;
  tend.material.emissiveIntensity=s===0?bump(f,.38,.6)*.8:0;
  rec.material.emissiveIntensity=s===1?.6+.4*Math.sin(t*12):.3;
  iS.visible=s===1;if(s===1)iS.position.copy(sens.getPoint(sm(0,1,f)));
  gm.material.emissiveIntensity=s===2?.25+.25*Math.sin(t*10):0;syn.scale.setScalar(s===2?1.3+.6*Math.sin(t*14):1);
  iM.visible=s===3;if(s===3)iM.position.copy(mot.getPoint(sm(0,1,f)));
  G.quad.material.emissive=new T.Color(0xff3020);G.quad.material.emissiveIntensity=s>=4?.35*bump(f,0,.9):0;
  shank.rotation.x=REST-(s>=4?.62*bump(f,.05,.95):0)};
 anim(0);
 return {lead:1,noViv:1,still:1,view:[-1,.12,.35],focus:{p:kneeW.clone().add(V(0,.08,-.1)),d:1.25},steps,anim,labels:labs}}
Object.assign(window.MODELS,{knee:{n:['Тізе рефлексі','Коленный рефлекс'],view:[-1,.12,.35],
 about:['Ең қарапайым рефлекс доғасы: 2 нейрон, 1 синапс. Нақты аяқ анатомиясы.','Простейшая рефлекторная дуга: 2 нейрона, 1 синапс. Реальная анатомия ноги.'],build:knee}});
})();

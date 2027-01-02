/* Шынайы адам анатомиясы: текстуралы нақты модельдер (g/h_*.glb, Objaverse/Sketchfab, CC BY – g/CREDITS.md)
   rbody: бұлшықеттер → қаңқа → ішкі мүшелер; rheart (сырты, ішкі 4 камера), rbrain, rkidney, rdigest, rlungs */
(function(){
const {T,V}=NH;
const L=(kz,ru,p,h,info,side,on)=>({t:[kz,ru],p,h:h?[].concat(h):[],info:info||null,side,on});
const I=(kz,ru)=>[kz,ru];
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* жүктеу + өлшемге келтіру: size – биіктік (fit:'h') немесе ең үлкен өлшем; rot – [x,y,z] */
/* қырлы (flat) торды тегістеу: бір нүктедегі нормальдарды орташалау (өткір қыр сақталады) */
const smo=g=>{if(g.userData.smo)return;g.userData.smo=1;const p=g.attributes.position,n=g.attributes.normal,H=new Map(),K=[];g.computeBoundingSphere();const e=2e4/g.boundingSphere.radius,v=V(),q=V();for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*e)+'_'+Math.round(p.getY(i)*e)+'_'+Math.round(p.getZ(i)*e);K.push(k);const a=H.get(k);if(a)a.push(i);else H.set(k,[i])}const r=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){q.fromBufferAttribute(n,i);let x=0,y=0,z=0;H.get(K[i]).forEach(j=>{v.fromBufferAttribute(n,j);if(v.dot(q)>.25){x+=v.x;y+=v.y;z+=v.z}});const l=Math.hypot(x,y,z)||1;r[i*3]=x/l;r[i*3+1]=y/l;r[i*3+2]=z/l}g.setAttribute('normal',new T.BufferAttribute(r,3))};
/* сығылған (int16) координаттарды қалыпқа келтіру: сәуле түсіру дәл болуы үшін */
const deq=g=>{['position','normal'].forEach(k=>{const a=g.attributes[k];if(!a||!a.normalized)return;const A=a.isInterleavedBufferAttribute?a.data.array:a.array,s=A instanceof Int16Array?1/32767:A instanceof Int8Array?1/127:A instanceof Uint16Array?1/65535:1/255,r=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){r[i*3]=Math.max(-1,a.getX(i)*s);r[i*3+1]=Math.max(-1,a.getY(i)*s);r[i*3+2]=Math.max(-1,a.getZ(i)*s)}g.setAttribute(k,new T.BufferAttribute(r,3))});g.boundingSphere=null;g.boundingBox=null};
function glb(par,url,o){o=o||{};return new Promise(res=>{GLBLOAD(url).then(gl=>{if(!gl){res(null);return}const s=gl.scene,w=new T.Group(),mats=[];if(o.rot){s.rotation.order='YXZ';s.rotation.set(o.rot[0],o.rot[1],o.rot[2])}w.add(s);
 s.traverse(m=>{if(m.isMesh){if(m.geometry.attributes.position.normalized)deq(m.geometry);if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();if(/h_(heart|brain|digest)/.test(url))smo(m.geometry);if(m.geometry.attributes.tangent)m.geometry.deleteAttribute('tangent');m.material=m.material.clone();if(m.geometry.userData.smo)m.material.flatShading=false;m.material.vertexTangents=false;['map','emissiveMap'].forEach(k=>{const tx=m.material[k];if(tx){tx.encoding=T.LinearEncoding;tx.needsUpdate=true}});m.userData.noViv=1;m.userData.noHR=1;mats.push(m.material)}});
 const b=new T.Box3().setFromObject(w),c=b.getCenter(V()),sz=b.getSize(V()),k=(o.size||1)/(o.fit==='h'?sz.y:o.fit==='xy'?Math.max(sz.x,sz.y):Math.max(sz.x,sz.y,sz.z));w.scale.setScalar(k);
 w.position.set(-c.x*k,o.feet?-b.min.y*k:-c.y*k,-c.z*k);if(o.at)w.position.add(o.at);par.add(w);
 w.userData.fade=op=>mats.forEach(M=>{const tr=op<.99;if(M.transparent!==tr){M.transparent=tr;M.needsUpdate=true}M.opacity=op;M.depthWrite=op>.55});w.visibleIf=v=>w.visible=v;res(w)}).catch(()=>res(null))})}
/* ескі мүше сұралса, мүсінделген жаңасы беріледі (жүрек, ми, бүйрек, ас қорыту, өкпе); жүктелмесе – ескісі */
const NEWG={'g/h_heart.glb':['hw'],'g/h_brain.glb':['bn'],'g/h_kidney.glb':['kd'],'g/h_digest.glb':['dg'],'g/lungs.glb':['lg','lf']},PRO={};
async function proto(url){const c=PRO[url];if(c&&performance.now()-c.t<9000)return c.p;const p=(async()=>{const g=new T.Group(),r=await Promise.all(NEWG[url].map(n=>PATH.sculpt(g,n,1)));if(!r.every(Boolean))return null;const cut=[];g.traverse(m=>{if(m.name==='cord'||m.name==='Cord'||m.name==='pus')cut.push(m)});cut.forEach(m=>m.parent.remove(m));return g})();PRO[url]={t:performance.now(),p};const g=await p;PRO[url].t=performance.now();return g}
async function glbN(par,url,o){if(!NEWG[url]||!window.PATH||!PATH.sculpt)return glb(par,url,o);o=o||{};const g=await proto(url);if(!g)return glb(par,url,o);const s=g.clone();s.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.userData.noNat=m.userData.noViv=m.userData.noHR=1}});if(o.rot){s.rotation.order='YXZ';s.rotation.set(...o.rot)}
 const w=new T.Group();w.add(s);w.updateMatrixWorld(true);const b=new T.Box3().setFromObject(w),z=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=(o.size||1)/(o.fit==='h'?z.y:Math.max(z.x,z.y,z.z));s.scale.multiplyScalar(k);s.position.set(-c.x*k,(o.feet?-b.min.y:-c.y)*k,-c.z*k);if(o.at)w.position.set(...(o.at.isVector3?o.at.toArray():o.at));par.add(w);const mats=[];s.traverse(m=>{if(m.isMesh)mats.push(m.material)});w.userData.fade=op=>mats.forEach(M=>{const tr=op<.99;if(M.transparent!==tr){M.transparent=tr;M.needsUpdate=true}M.opacity=op;M.depthWrite=op>.55});w.visibleIf=v=>w.visible=v;return w}
window.HGLB=glbN;
/* белгі: (x,y) нүктесінен модель бетіне сәуле түсіріп, беттегі нүктені табу */
const RC=new T.Raycaster();
function surf(objs,x,y,z0,dir){objs=[].concat(objs).filter(Boolean);objs.forEach(o=>o.updateMatrixWorld(true));RC.set(V(x,y,z0==null?50:z0),V(0,0,dir||-1));const h=RC.intersectObjects(objs,true);return h.length?h[0].point.clone():V(x,y,0)}
const lab=(objs,arr,on)=>arr.map(a=>{const p=surf(objs,a[1],a[2],a[5],a[6]);return L(a[0][0],a[0][1],p,[],a[3]||null,a[4]||(a[1]>=0?1:-1),on)});
const CR=I('Модель: ','Модель: ');

async function rbody(g,st){
 const mus=await glb(g,'g/h_ecorche.glb',{size:1.75,fit:'h',feet:1}),sk=await glb(g,'g/h_skeleton.glb',{size:1.75,fit:'h',feet:1});
 const lu=await glbN(g,'g/lungs.glb',{size:.335,fit:'h',at:V(0,1.355,-.005)}),he=await glbN(g,'g/h_heart.glb',{size:.14,fit:'h',at:V(.012,1.285,.035)}),
  di=await glbN(g,'g/h_digest.glb',{size:.455,fit:'h',at:V(0,1.075,.015)}),br=await glbN(g,'g/h_brain.glb',{size:.145,rot:[0,window.PATH&&PATH.sculpt?Math.PI/2:Math.PI,0],at:V(0,1.655,-.012)});
 const org=[lu,he,di,br].filter(Boolean);
 const steps=[I('Бұлшықет жүйесі: адамда 600-ден астам қаңқа бұлшықеті бар – дене салмағының ~40%','Мышечная система: у человека более 600 скелетных мышц – около 40% массы тела'),
  I('Бұлшықеттердің астында – қаңқа: 206 сүйек. Тірек, қорғаныш, қозғалыс','Под мышцами – скелет: 206 костей. Опора, защита, движение'),
  I('Қаңқаның ішінде – ішкі мүшелер: ми, өкпе, жүрек, ас қорыту мүшелері','Внутри скелета – внутренние органы: мозг, лёгкие, сердце, органы пищеварения')];
 const labs=[].concat(
  lab(mus,[[I('Дельта тәрізді бұлшықет','Дельтовидная мышца'),.2,1.43],[I('Үлкен кеуде бұлшықеті','Большая грудная мышца'),-.1,1.37],[I('Иықтың екі басты бұлшықеті','Двуглавая мышца плеча'),.235,1.22],
   [I('Іштің тік бұлшықеті','Прямая мышца живота'),-.04,1.08],[I('Санның төрт басты бұлшықеті','Четырёхглавая мышца бедра'),.1,.65],[I('Төс-бұғана-емізік тәрізді бұлшықет','Грудино-ключично-сосцевидная мышца'),-.04,1.52],[I('Сіңірлер (ақ түсті)','Сухожилия (белые)'),.09,.43]],[0,1]),
  lab(sk,[[I('Бас сүйек','Череп'),.05,1.66],[I('Кеуде қуысы: қабырғалар, төс','Грудная клетка: рёбра, грудина'),-.12,1.3],[I('Омыртқа жотасы','Позвоночник'),0,1.02,null,-1,-50,1],[I('Жамбас','Таз'),.12,.95],
   [I('Ортан жілік','Бедренная кость'),-.1,.7],[I('Асықты жілік','Большеберцовая кость'),.09,.3],[I('Тоқпан жілік','Плечевая кость'),-.2,1.28]],[1,2]),
  [L('Ми','Головной мозг',V(0,1.64,.05),[],null,1,[2,9]),L('Өкпе','Лёгкие',V(-.08,1.3,.05),[],null,-1,[2,9]),L('Жүрек','Сердце',V(.03,1.28,.1),[],null,1,[2,9]),
   L('Бауыр','Печень',V(-.05,1.18,.08),[],null,-1,[2,9]),L('Асқазан','Желудок',V(.075,1.17,.08),[],null,1,[2,9]),L('Ішек','Кишечник',V(0,1.0,.08),[],null,1,[2,9])]);
 const anim=p=>{const a=sm(.6,1.3,p),b=sm(1.97,2.5,p);if(mus){mus.userData.fade(1-.9*a);mus.visible=a<.995}if(sk)sk.userData.fade(1-.78*b);org.forEach(o=>{o.visible=p>1.97;o.userData.fade(Math.max(.05,sm(1.97,2.5,p)))})};
 anim(0);return {lead:1,lit:.68,noViv:1,still:0,view:[0,.08,1],focus:{p:V(0,.93,0),d:2.85},steps,anim,labels:labs}}

async function rheart(g,st){
 if(st==='in'){const w=await glb(g,'g/h_heart4ch.glb',{size:1,rot:[0,0,Math.PI]});
  const labs=lab(w,[[I('Қарыншалар (қабырғасы қалың бұлшықет)','Желудочки (толстая мышечная стенка)'),.12,-.18],[I('Қарыншааралық перде','Межжелудочковая перегородка'),-.02,-.2],
   [I('Жармалы қақпақшалар','Створчатые клапаны'),.04,0],[I('Сіңірлі жіпшелер','Сухожильные нити'),.03,-.1],[I('Жүрекшелер','Предсердия'),-.2,.12],[I('Ірі қан тамыры','Крупный сосуд'),.2,.2]]);
  return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,0,0),d:2.1},labels:labs,
   steps:[I('Жүректің ішкі құрылысы: 4 камера – 2 жүрекше, 2 қарынша','Внутреннее строение сердца: 4 камеры – 2 предсердия, 2 желудочка'),I('Жармалы қақпақшалар қанды тек жүрекшеден қарыншаға өткізеді','Створчатые клапаны пропускают кровь только из предсердий в желудочки'),I('Сіңірлі жіпшелер қақпақшаның жүрекшеге қайырылуына жол бермейді','Сухожильные нити не дают клапанам вывернуться в предсердия')]}}
 const w=await glb(g,'g/h_heart.glb',{size:1});
 const labs=lab(w,[[I('Қолқа','Аорта'),.12,.36],[I('Жоғарғы қуыс вена','Верхняя полая вена'),-.14,.46],[I('Төменгі қуыс вена','Нижняя полая вена'),-.16,-.4],[I('Өкпе артериясы','Лёгочная артерия'),.3,.25],
  [I('Өкпе веналары','Лёгочные вены'),-.38,.12],[I('Оң жүрекше','Правое предсердие'),-.24,.04],[I('Оң қарынша','Правый желудочек'),-.06,-.15],[I('Сол қарынша','Левый желудочек'),.17,-.2],[I('Тәж (коронар) артериялар','Коронарные артерии'),.05,.02]]);
 const t0=performance.now();
 return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,0,0),d:2.2},labels:labs,anim:()=>{const t=(performance.now()-t0)/1000,b=1+.025*Math.max(0,Math.sin(t*7.5))*Math.max(0,Math.sin(t*3.75));if(w)w.scale.setScalar((w.userData.s0=w.userData.s0||w.scale.x)*b)},
  steps:[I('Жүрек – қуыс бұлшықетті мүше, жұдырықтай, ~300 г','Сердце – полый мышечный орган размером с кулак, ~300 г'),I('Қолқа – ең ірі артерия, үлкен қан айналым шеңберін бастайды','Аорта – самая крупная артерия, начинает большой круг'),I('Тәж артериялар жүрек бұлшықетін қанмен қамтамасыз етеді','Коронарные артерии снабжают кровью сам сердечную мышцу')]}}

async function rbrain(g){const w=await glb(g,'g/h_brain.glb',{size:1,rot:[0,Math.PI/2,0]});
 const labs=lab(w,[[I('Маңдай бөлігі','Лобная доля'),-.24,.16,I('Ойлау, ерікті қозғалыс, сөйлеу','Мышление, произвольные движения, речь')],[I('Төбе бөлігі','Теменная доля'),.08,.3,I('Тері сезімі','Кожная чувствительность')],
  [I('Самай бөлігі','Височная доля'),-.06,-.04,I('Есту, иіс','Слух, обоняние')],[I('Шүйде бөлігі','Затылочная доля'),.28,.1,I('Көру','Зрение')],[I('Мишық','Мозжечок'),.22,-.12,I('Қозғалыс үйлесімі, тепе-теңдік','Координация, равновесие')],
  [I('Ми бағаны','Ствол мозга'),-.1,-.26,I('Тыныс алу, жүрек соғуы','Дыхание, сердцебиение')],[I('Қатпарлар мен сайлар (қыртыс)','Извилины и борозды (кора)'),-.1,.3]]);
 return {lead:1,lit:.68,noViv:1,still:0,view:[0,.1,1],focus:{p:V(0,0,0),d:2.1},labels:labs}}

async function rkidney(g){const sc=await PATH.sculpt(g,'kd'),w=sc||await glb(g,'g/h_kidney.glb',{size:1});
 if(!sc)w.traverse(o=>{if(!o.isMesh)return;const a=/RED/.test(o.name),v=/BLUE/.test(o.name),m=o.material;m.metalness=0;m.roughness=.5;m.color.set(a?0xa81818:v?0x2f4c9c:0xd8d8d8);PATH.les(o,w).tone(a||v?.62:.56)});
 const labs=lab(w,[[I('Қыртыс қабаты','Корковое вещество'),sc?-0.36:-.34,sc?0.06:.3,I('Нефрондардың шумақтары – қан сүзіледі','Клубочки нефронов – фильтрация крови')],[I('Милы қабат (пирамидалар)','Мозговое вещество (пирамиды)'),sc?-0.23:-.16,sc?0.08:.1],
  [I('Бүйрек түбегі','Почечная лоханка'),-.04,-.06],[I('Несепағар','Мочеточник'),.14,-.4],[I('Бүйрек артериясы','Почечная артерия'),.38,-.06],[I('Бүйрек венасы','Почечная вена'),.26,-.12]]);
 return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,0,0),d:2.1},labels:labs}}

async function rdigest(g){const w=await glb(g,'g/h_digest.glb',{size:1});
 const labs=lab(w,[[I('Өңеш','Пищевод'),0,.3],[I('Бауыр','Печень'),-.06,.02],[I('Асқазан','Желудок'),.07,-.04],[I('Аш ішек','Тонкая кишка'),0,-.24],[I('Тоқ ішек','Толстая кишка'),.14,-.14],[I('Тік ішек','Прямая кишка'),0,-.42]]);
 return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,-.05,0),d:1.9},labels:labs}}

async function rlungs(g){const w=await glb(g,'g/lungs.glb',{size:1});w.traverse(o=>{if(o.isMesh)PATH.les(o,w).tone(.55)});
 const labs=lab(w,[[I('Кеңірдек','Трахея'),0,.34],[I('Бронхтар','Бронхи'),0,.12],[I('Оң өкпе (3 бөлік)','Правое лёгкое (3 доли)'),-.3,-.1],[I('Сол өкпе (2 бөлік)','Левое лёгкое (2 доли)'),.26,-.1]]);
 const t0=performance.now();
 return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,0,0),d:2.1},labels:labs,anim:()=>{const t=(performance.now()-t0)/1000;if(w)w.scale.setScalar((w.userData.s0=w.userData.s0||w.scale.x)*(1+.025*Math.sin(t*1.4)))}}}


const G2=(url,rx)=>({url,o:{size:1,fit:'xy',rot:[rx||0,0,0]}});
async function rblood(g){const w=await glb(g,'g/b_rbc.glb',{size:1,fit:'xy',rot:[.9,0,0]});
 const labs=lab(w,[[I('Эритроциттер (қызыл қан жасушалары)','Эритроциты (красные кровяные клетки)'),-.11,.07,I('Ядросыз, екі жағы ойыс диск; гемоглобин арқылы оттегі тасиды','Без ядра, двояковогнутый диск; переносят кислород с помощью гемоглобина')]]);
 return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,0,0),d:2},labels:labs}}
async function rteeth(g,st){if(st==='molar'){const w=await glb(g,'g/b_molar.glb',{size:1,fit:'xy'});
  return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,0,0),d:2},labels:lab(w,[[I('Тіс сауыты (эмальмен қапталған)','Коронка (покрыта эмалью)'),0,.32],[I('Тіс мойны','Шейка зуба'),.02,.1],[I('Тіс түбірлері','Корни зуба'),.08,-.29]])}}
 const w=await glb(g,'g/b_teeth.glb',{size:1,fit:'xy',rot:[.3,0,0]});
 return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,0,0),d:2},labels:lab(w,[[I('Күрек тістер (кеседі)','Резцы (откусывают)'),.03,-.08],[I('Сүйір тістер (жыртады)','Клыки (разрывают)'),-.16,-.02],[I('Кіші және үлкен азу тістер (шайнайды)','Малые и большие коренные (перетирают)'),-.38,.05]])}}
async function rphage(g){const w=await glb(g,'g/b_phage2.glb',{size:1,fit:'xy'});
 return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,0,0),d:2},labels:lab(w,[[I('Басы – ішінде ДНҚ','Головка – внутри ДНК'),-.01,.38],[I('Құйрық өзегі','Хвостовой стержень'),-.01,.08],[I('Құйрық жіпшелері (бактерияға бекиді)','Хвостовые нити (прикрепляются к бактерии)'),.18,-.14]]),
  steps:[I('Бактериофаг – бактерияны зақымдайтын вирус','Бактериофаг – вирус, поражающий бактерии'),I('Құйрық жіпшелерімен бактерияға бекіп, ДНҚ-сын ішіне енгізеді','Прикрепляется нитями и впрыскивает ДНК внутрь бактерии')]}}
async function reye(g){const w=await glb(g,'g/b_eye.glb',{size:1,fit:'xy'});
 return {lead:1,lit:.68,noViv:1,still:0,view:[0,.05,1],focus:{p:V(0,0,0),d:2},labels:lab(w,[[I('Нұрлы қабық (түсін береді)','Радужная оболочка (цвет глаза)'),-.12,.01],[I('Қарашық (жарықты өткізеді)','Зрачок (пропускает свет)'),0,0],[I('Ақ қабық','Белочная оболочка (склера)'),-.29,-.2],[I('Мөлдір қабық','Роговица'),.1,.19]])}}

const A=(kz,ru)=>[kz,ru];
Object.assign(window.MODELS,{
 rbody:{n:A('Шынайы адам анатомиясы','Реалистичная анатомия человека'),view:[0,.08,1],about:A('Текстуралы шынайы модельдер: бұлшықеттер (Diego Luján), қаңқа, ішкі мүшелер. CC BY 4.0','Текстурированные реалистичные модели: мышцы (Diego Luján), скелет, внутренние органы. CC BY 4.0'),build:rbody},
 rheart:{n:A('Жүрек','Сердце'),view:[0,.05,1],about:A('Нақты жүрек моделі, соғып тұр. Ішкі құрылысы – 4 камералы кесінді','Реалистичная модель сердца, бьётся. Внутреннее строение – 4-камерный разрез'),
  states:[{id:'in',n:A('Ішкі құрылысы (кесінді)','Внутреннее строение (разрез)'),d:A('Камералар, қақпақшалар, сіңірлі жіпшелер','Камеры, клапаны, сухожильные нити'),v:1}],build:rheart},
 rbrain:{n:A('Ми','Головной мозг'),view:[0,.1,1],about:A('Ми қыртысының бөліктері және олардың қызметі','Доли коры и их функции'),build:rbrain},
 rkidney:{n:A('Бүйрек кесіндісі','Разрез почки'),view:[0,.05,1],about:A('Қыртыс, милы қабат, бүйрек түбегі, тамырлар','Корковое и мозговое вещество, лоханка, сосуды'),build:rkidney},
 rdigest:{n:A('Ас қорыту жүйесі','Пищеварительная система'),view:[0,.05,1],about:A('Өңештен тік ішекке дейін','От пищевода до прямой кишки'),build:rdigest},
 rcell:{n:A('Жасуша','Клетка'),view:[0,.05,1],about:A('Жануар жасушасы, кесіндісі: органоидтер','Животная клетка в разрезе: органоиды'),states:[{id:'plant',n:A('Өсімдік жасушасы','Растительная клетка'),d:A('Жасуша қабырғасы, вакуоль, хлоропластар','Клеточная стенка, вакуоль, хлоропласты'),v:1}],build:()=>({labels:[]})}/* build: cell3.js */,
 rblood:{n:A('Эритроциттер','Эритроциты'),view:[0,.05,1],build:rblood},
 rteeth:{n:A('Тістер','Зубы'),view:[0,.05,1],about:A('Тұрақты тістер қатары','Постоянный зубной ряд'),states:[{id:'molar',n:A('Азу тістің құрылысы','Строение коренного зуба'),d:A('Сауыт, мойын, түбір','Коронка, шейка, корень'),v:1}],build:rteeth},
 rphage:{n:A('Бактериофаг (вирус)','Бактериофаг (вирус)'),view:[0,.05,1],build:rphage},
 reye:{n:A('Көз алмасы','Глазное яблоко'),view:[0,.05,1],build:reye},
 rlungs:{n:A('Өкпе','Лёгкие'),view:[0,.05,1],about:A('Кеңірдек, бронхтар, оң және сол өкпе','Трахея, бронхи, правое и левое лёгкое'),build:rlungs}});
})();

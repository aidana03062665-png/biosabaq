/* Процедуралық 3D модельдер (three.js r128). Әр модель: build(g) → {labels, update?} */
(function(){
const T = window.THREE;
const V = (x,y,z)=>new T.Vector3(x,y,z);
const M = (c,o)=>{o=o||{};return new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.38,metalness:0,clearcoat:.55,clearcoatRoughness:.3},o.op!=null?{transparent:true,opacity:o.op,depthWrite:o.op>.6}:{},o.em?{emissive:o.em,emissiveIntensity:o.ei||.6}:{},o.ds?{side:T.DoubleSide}:{},o.flat?{flatShading:true}:{}))};
function mesh(geo,mat,g,pos,scale,rot){const m=new T.Mesh(geo,mat);if(pos)m.position.copy(pos);if(scale)m.scale.set(scale[0],scale[1],scale[2]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);g.add(m);return m}
function sph(g,r,c,pos,sc,o){return mesh(new T.SphereGeometry(r,36,24),M(c,o),g,pos,sc)}
function tube(g,pts,r,c,o,seg){const cu=new T.CatmullRomCurve3(pts);return mesh(new T.TubeGeometry(cu,seg||64,r,12,false),M(c,o),g)}
function cylBetween(g,a,b,r,c,o){const d=b.clone().sub(a),L=d.length();const m=mesh(new T.CylinderGeometry(r,r,L,14),M(c,o),g);m.position.copy(a.clone().add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
function capsule(g,r,len,c,o){const p=[];for(let i=0;i<=10;i++){const a=-Math.PI/2+i*Math.PI/20;p.push(new T.Vector2(Math.cos(a)*r,Math.sin(a)*r-len/2))}for(let i=0;i<=10;i++){const a=i*Math.PI/20;p.push(new T.Vector2(Math.cos(a)*r,Math.sin(a)*r+len/2))}return mesh(new T.LatheGeometry(p,28),M(c,o),g)}
function bumpy(geo,amp,f){const p=geo.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*f)*Math.sin(v.y*f*1.3)*Math.sin(v.z*f*.9)+.5*Math.sin(v.x*f*2.1+v.z*f*1.7);v.multiplyScalar(1+amp*n);p.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();return geo}
function pts(g,n,c,box,size){const a=new Float32Array(n*3);for(let i=0;i<n;i++){let x,y,z;do{x=Math.random()*2-1;y=Math.random()*2-1;z=Math.random()*2-1}while(x*x+y*y+z*z>1);a[i*3]=x*box[0];a[i*3+1]=y*box[1];a[i*3+2]=z*box[2]}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(geo,new T.PointsMaterial({color:c,size:size||.06}));g.add(p);return p}
const L=(kz,ru,p,h,info)=>({t:[kz,ru],p,h:h?[].concat(h):[],info});
/* белгі қай қадамда көрінеді: on:[a,b] – аралық, sh:[0,2] – қадамдар тізімі */
const onV=(lb,pv)=>lb.sh?lb.sh.indexOf(Math.floor(pv+.02))>=0:pv>=lb.on[0]-.02&&pv<lb.on[1];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

const MODELS={
kidney:{n:["Зәр шығару жүйесі","Мочевыделительная система"],build(g){
 const kc=0x8e2f2f,ao=cylBetween(g,V(-.28,-2,0),V(-.28,3.2,0),.16,0xd62828),vc=cylBetween(g,V(.28,-2,0),V(.28,3.2,0),.18,0x3a6ea5);
 const kL=sph(g,1,kc,V(-1.45,1.2,0),[.55,1,.42]),kR=sph(g,1,kc,V(1.45,1.0,0),[.55,1,.42]);
 kL.rotation.z=-.15;kR.rotation.z=.15;
 const pL=sph(g,.28,0xe9b44c,V(-1.02,1.15,.12),[1,1.3,1]),pR=sph(g,.28,0xe9b44c,V(1.02,.95,.12),[1,1.3,1]);
 const raL=tube(g,[V(-.28,1.4,0),V(-.65,1.42,.05),V(-1.0,1.35,0)],.07,0xd62828),raR=tube(g,[V(-.28,1.25,0),V(.4,1.3,-.15),V(1.0,1.15,0)],.07,0xd62828);
 tube(g,[V(.28,1.1,.05),V(.65,1.05,.1),V(1.0,1.0,.02)],.08,0x3a6ea5);tube(g,[V(.28,1.3,.1),V(-.5,1.25,.2),V(-1.0,1.25,.05)],.08,0x3a6ea5);
 const uL=tube(g,[V(-1.0,.9,.15),V(-.95,0,.25),V(-.8,-1.2,.3),V(-.45,-2.25,.25)],.07,0xe9c46a),uR=tube(g,[V(1.0,.7,.15),V(.95,-.2,.25),V(.8,-1.2,.3),V(.45,-2.25,.25)],.07,0xe9c46a);
 const bl=sph(g,.75,0xf2d184,V(0,-2.7,.2),[1,.85,.9],{op:.85});
 const ur=cylBetween(g,V(0,-3.35,.2),V(0,-4.2,.2),.08,0xe9c46a);
 return {labels:[L("Бүйрек","Почка",V(-1.78,1.55,.27),[kL,kR],["Нефрондарда қаннан зәр түзіледі. Тәулігіне ~1700 л қан өтеді.","В нефронах из крови образуется моча. За сутки проходит ~1700 л крови."]),L("Бүйрек түбегі","Почечная лоханка",V(1.05,.95,.4),[pL,pR]),L("Несепағар","Мочеточник",V(-.85,-1.1,.35),[uL,uR],["Ұзындығы 25–30 см, зәрді қуыққа тасымалдайды.","Длина 25–30 см, переносит мочу в мочевой пузырь."]),L("Қуық","Мочевой пузырь",V(.6,-2.8,.6),bl,["Сыйымдылығы 300–500 мл.","Ёмкость 300–500 мл."]),L("Несеп шығару өзегі","Мочеиспускательный канал",V(0,-4.1,.25),ur),L("Қолқа","Аорта",V(-.3,2.9,0),ao),L("Төменгі қуыс вена","Нижняя полая вена",V(.3,2.6,0),vc),L("Бүйрек артериясы","Почечная артерия",V(-.65,1.45,.1),[raL,raR])]}}},
heart:{n:["Жүрек","Сердце"],build(g){
 const lv=sph(g,1,0xb02a2a,V(.35,-.35,0),[.9,1.25,.9]),rv=sph(g,1,0x9c2a2a,V(-.45,-.15,.3),[.8,1.05,.75]);
 const la=sph(g,.55,0xc0392b,V(.7,.95,-.25)),ra=sph(g,.62,0x7a3b5e,V(-.8,.85,.05));
 const ao=tube(g,[V(.1,.5,0),V(.15,1.8,0),V(-.2,2.5,0),V(-.85,2.2,-.1),V(-1.0,.6,-.45)],.24,0xd62828);
 cylBetween(g,V(-.05,2.4,0),V(-.05,3.0,0),.08,0xd62828);cylBetween(g,V(-.4,2.45,0),V(-.5,3.0,0),.08,0xd62828);
 const pa=tube(g,[V(-.35,.5,.45),V(-.15,1.6,.55),V(.5,1.95,.3),V(1.3,1.75,0)],.2,0x3a6ea5);
 tube(g,[V(.5,1.95,.3),V(-.6,2.0,.2),V(-1.4,1.7,0)],.15,0x3a6ea5);
 const svc=cylBetween(g,V(-.95,1.0,0),V(-.95,2.8,0),.2,0x2b4f81);
 const ivc=cylBetween(g,V(-.85,.4,-.2),V(-.85,-1.4,-.3),.2,0x2b4f81);
 tube(g,[V(.1,.4,.75),V(-.1,-.3,.85),V(.15,-1.2,.7)],.035,0xf4a261);tube(g,[V(.4,.3,.8),V(.8,-.4,.6),V(.6,-1.3,.4)],.035,0xf4a261);
 return {labels:[L("Сол қарынша","Левый желудочек",V(.95,-.7,.4),lv,["Ең қалың қабырға – қанды үлкен қан айналым шеңберіне айдайды.","Самая толстая стенка – выталкивает кровь в большой круг."]),L("Оң қарынша","Правый желудочек",V(-.75,-.4,.85),rv,["Қанды өкпеге (кіші шеңбер) айдайды.","Направляет кровь в лёгкие (малый круг)."]),L("Сол жүрекше","Левое предсердие",V(1.15,1.1,-.2),la),L("Оң жүрекше","Правое предсердие",V(-1.3,.9,.2),ra),L("Қолқа","Аорта",V(-.25,2.6,0),ao),L("Өкпе артериясы","Лёгочная артерия",V(1.2,1.85,.1),pa),L("Жоғарғы қуыс вена","Верхняя полая вена",V(-1.0,2.7,0),svc),L("Төменгі қуыс вена","Нижняя полая вена",V(-.9,-1.3,-.2),ivc),L("Тәж артериялары","Коронарные артерии",V(.75,-.5,.7))]}}},
lungs:{n:["Тыныс алу жүйесі","Дыхательная система"],build(g){
 const tr=cylBetween(g,V(0,1.3,0),V(0,3.2,0),.22,0xe8d5c4);for(let y=1.45;y<3.1;y+=.2){const r=mesh(new T.TorusGeometry(.23,.04,8,24),M(0xcdb4a0),g,V(0,y,0));r.rotation.x=Math.PI/2}
 const bL=tube(g,[V(0,1.3,0),V(-.5,1.0,0),V(-.9,.55,0)],.13,0xe8d5c4),bR=tube(g,[V(0,1.3,0),V(.5,1.05,0),V(.9,.6,0)],.13,0xe8d5c4);
 const lL=sph(g,1,0xe58b9a,V(-1.2,-.1,0),[.85,1.55,.8],{op:.72}),lR=sph(g,1,0xe58b9a,V(1.2,-.1,0),[.95,1.6,.85],{op:.72});
 [[-1,-.9],[1,.9]].forEach(([s,x])=>{for(let i=0;i<5;i++){const a=(i-2)*.45;tube(g,[V(x,.55,0),V(x+s*.35*Math.cos(a),.0-i*.25,.1),V(x+s*.55,-.7-i*.25+.5*Math.sin(a),.15)],.04,0xf3c3c9)}});
 const di=mesh(new T.SphereGeometry(2.2,40,16,0,Math.PI*2,0,Math.PI/2.6),M(0xa94f4f,{ds:true}),g,V(0,-2.4,0),[1,.35,.75]);
 const av=new T.Group();g.add(av);av.position.set(2.9,-.6,0);for(let i=0;i<14;i++){const a=i*2.399,r=.28*Math.sqrt(i);sph(av,.2,0xf4a6b4,V(Math.cos(a)*r,Math.sin(a)*r,(rnd()-.5)*.2),null,{op:.9})}
 tube(g,[V(2.1,-.2,0),V(2.4,-.4,0),V(2.65,-.55,0)],.05,0xf3c3c9);
 return {labels:[L("Кеңірдек (трахея)","Трахея",V(0,2.8,.25),tr,["Шеміршек жартылай сақиналары жолды ашық ұстайды.","Хрящевые полукольца держат путь открытым."]),L("Бронхтар","Бронхи",V(-.55,1.0,.1),[bL,bR]),L("Сол өкпе","Левое лёгкое",V(-1.6,.6,.6),lL),L("Оң өкпе","Правое лёгкое",V(1.6,.6,.6),lR,["Оң өкпе 3 бөліктен, сол өкпе 2 бөліктен тұрады.","Правое лёгкое из 3 долей, левое – из 2."]),L("Көкет","Диафрагма",V(0,-1.8,.6),di,["Жиырылғанда кеуде қуысы ұлғайып, ауа кіреді.","При сокращении грудная полость увеличивается – вдох."]),L("Альвеолалар (үлкейтілген)","Альвеолы (увеличено)",V(3.04,.35,.14),null,["Мұнда О₂ қанға, CO₂ ауаға өтеді. Ауданы ~70 м².","Здесь O₂ переходит в кровь, CO₂ – в воздух. Площадь ~70 м²."])]}}},
digestive:{n:["Ас қорыту жүйесі","Пищеварительная система"],build(g){
 const es=tube(g,[V(0,3.4,0),V(.05,2.5,0),V(.2,1.5,0),V(.35,1.25,0)],.12,0xd98f86);
 const st=tube(g,[V(.3,1.25,0),V(.95,1.25,0),V(1.35,.75,0),V(1.05,.15,0),V(.35,.25,0)],.38,0xd77a72,null,40);
 const lv=sph(g,1,0x7b2d26,V(-.75,1.05,.2),[1.3,.6,.75]);
 const gb=sph(g,.18,0x5a8f3d,V(-.4,.55,.55),[1,1.4,1]);
 const pc=tube(g,[V(-.2,.05,-.2),V(.5,.0,-.25),V(1.2,.15,-.25)],.13,0xe9c46a);
 const p=[];for(let i=0;i<=26;i++){const t=i/26;p.push(V(Math.sin(t*Math.PI*7)*.8*(1-.2*t),-.2-t*1.8,.15+Math.cos(t*Math.PI*9)*.2))}
 const si=tube(g,p,.12,0xe8a798,null,200);
 const li=tube(g,[V(-.4,-2.0,.1),V(-1.4,-2.05,0),V(-1.5,-.8,0),V(-1.35,.25,0),V(0,.35,.35),V(1.4,.25,0),V(1.5,-1.0,0),V(1.2,-2.3,0),V(.3,-2.6,0),V(0,-3.2,0)],.22,0xb5703c,null,160);
 const rc=cylBetween(g,V(0,-3.15,0),V(0,-3.8,0),.18,0xa0522d);
 return {labels:[L("Өңеш","Пищевод",V(.05,2.6,.15),es),L("Асқазан","Желудок",V(1.5,.9,.3),st,["Тұз қышқылы мен пепсин ақуызды ыдыратады.","Соляная кислота и пепсин расщепляют белки."]),L("Бауыр","Печень",V(-1.6,1.3,.4),lv,["Өт түзеді, улы заттарды залалсыздандырады.","Образует желчь, обезвреживает яды."]),L("Өт қабы","Желчный пузырь",V(-.4,.45,.75),gb),L("Ұйқы безі","Поджелудочная железа",V(.6,0,-.1),pc),L("Аш ішек","Тонкий кишечник",V(.3,-1.1,.5),si,["Ұзындығы 5–6 м; бүрлері арқылы қоректік заттар сіңеді.","Длина 5–6 м; через ворсинки всасываются питательные вещества."]),L("Тоқ ішек","Толстый кишечник",V(-1.55,-.8,.2),li),L("Тік ішек","Прямая кишка",V(0,-3.6,.2),rc)]}}},
brain:{n:["Ми және жұлын","Головной и спинной мозг"],build(g){
 const hL=mesh(bumpy(new T.SphereGeometry(1,64,48),.06,9),M(0xe9a6a6),g,V(-.52,.55,0),[.95,.82,1.35]);
 const hR=mesh(bumpy(new T.SphereGeometry(1,64,48),.06,9),M(0xe6a0a0),g,V(.52,.55,0),[.95,.82,1.35]);
 const cb=mesh(bumpy(new T.SphereGeometry(1,48,32),.05,18),M(0xd38585),g,V(0,-.4,-.95),[.85,.42,.5]);
 const bs=cylBetween(g,V(0,.0,-.35),V(0,-1.3,-.55),.24,0xdeb3a0);
 const sc=cylBetween(g,V(0,-1.3,-.55),V(0,-4,-.6),.13,0xf0d9b5);
 const nv=[];for(let y=-1.6;y>-3.9;y-=.35){nv.push(tube(g,[V(0,y,-.6),V(.5,y-.1,-.5),V(.9,y-.3,-.4)],.03,0xf4a261));nv.push(tube(g,[V(0,y,-.6),V(-.5,y-.1,-.5),V(-.9,y-.3,-.4)],.03,0xf4a261))}
 return {labels:[L("Үлкен ми сыңарлары","Большие полушария",V(-.9,1.3,.4),[hL,hR],["Қыртысында ойлау, сөйлеу, ерікті қозғалыс орталықтары.","В коре – центры мышления, речи, произвольных движений."]),L("Мишық","Мозжечок",V(.6,-.45,-1.1),cb,["Қозғалыс үйлесімділігі мен тепе-теңдікті реттейді.","Регулирует координацию движений и равновесие."]),L("Ми бағаны (сопақша ми)","Ствол мозга (продолговатый мозг)",V(.25,-.9,-.45),bs,["Тыныс алу, жүрек соғу орталықтары.","Центры дыхания и сердцебиения."]),L("Жұлын","Спинной мозг",V(.15,-2.6,-.6),sc),L("Жұлын жүйкелері","Спинномозговые нервы",V(.79,-2.18,-.40),nv)]}}},
neuron:{n:["Нейрон","Нейрон"],build(g){
 const so=mesh(bumpy(new T.SphereGeometry(.6,40,30),.08,6),M(0x9d7cd8),g,V(-2.6,0,0));
 const nu=sph(g,.24,0x4b2e83,V(-2.6,0,.38));
 const dd=[];function br(p,dir,len,r,d){const e=p.clone().add(dir.clone().multiplyScalar(len));dd.push(tube(g,[p,p.clone().lerp(e,.5).add(V((rnd()-.5)*.2,(rnd()-.5)*.2,0)),e],r,0xb39ddb,null,12));if(d>0)for(let k=0;k<2;k++){const nd=dir.clone().applyAxisAngle(V(0,0,1),(k?1:-1)*(.4+rnd()*.3)).applyAxisAngle(V(0,1,0),(rnd()-.5)*.6);br(e,nd,len*.65,r*.65,d-1)}}
 for(let i=0;i<6;i++){const a=Math.PI*.55+i*.32;br(V(-2.6+Math.cos(a)*.5,Math.sin(a)*.5,0),V(Math.cos(a),Math.sin(a),(rnd()-.5)*.4).normalize(),.8,.06,2)}
 const ax=tube(g,[V(-2.0,0,0),V(-.5,.15,0),V(1.2,-.1,0),V(2.8,.05,0)],.07,0xb39ddb,null,80);
 const my=[];for(let x=-1.7;x<2.5;x+=.72){const m=capsule(g,.17,.38,0xf1e3c6);m.rotation.z=Math.PI/2;m.position.set(x+.25,Math.sin(x)*.08,0);my.push(m)}
 const tm=[];for(let i=0;i<5;i++){const a=(i-2)*.35;const e=V(3.4+Math.cos(a)*.4,Math.sin(a)*.8,(rnd()-.5)*.3);tube(g,[V(2.8,.05,0),V(3.1,Math.sin(a)*.4,0),e],.035,0xb39ddb,null,10);tm.push(sph(g,.1,0xf15bb5,e))}
 return {labels:[L("Жасуша денесі","Тело нейрона",V(-2.6,.75,0),so),L("Ядро","Ядро",V(-2.6,-.05,.6),nu),L("Дендриттер","Дендриты",V(-3.9,1.0,0),dd,["Импульсті жасуша денесіне қарай өткізеді.","Проводят импульс к телу клетки."]),L("Аксон","Аксон",V(-1.0,.15,.2),ax,["Импульсті денеден алысқа өткізеді (1 м-ге дейін).","Проводит импульс от тела (до 1 м)."]),L("Миелин қабығы","Миелиновая оболочка",V(.7,.35,0),my,["Импульсті 100 м/с-қа дейін жылдамдатады.","Ускоряет импульс до 100 м/с."]),L("Ранвье үзіндісі","Перехват Ранвье",V(1.35,-.25,0)),L("Синапстық ұштар","Синаптические окончания",V(3.7,.7,0),tm)]}}},
cell_animal:{n:["Жануар жасушасы","Животная клетка"],build(g){
 const mb=sph(g,2.3,0xf4c095,V(0,0,0),[1.15,.9,1],{op:.16,ds:true});
 const nu=sph(g,.72,0x6c5b9e,V(-.2,.1,0),null,{op:.85});const nl=sph(g,.25,0x2f2557,V(-.05,.2,.55));
 const er=[];for(let i=0;i<4;i++){const t=mesh(new T.TorusGeometry(1.0+i*.17,.045,8,48,Math.PI*1.1),M(0x2a9d8f),g,V(-.2,.1,0));t.rotation.set(.3*i,.5,1.8+i*.1);er.push(t)}
 const go=[];for(let i=0;i<5;i++){const t=mesh(new T.TorusGeometry(.45-i*.05,.055,8,24,Math.PI),M(0xe9c46a),g,V(1.35,-.55+i*.12,.3));t.rotation.z=-.4;go.push(t)}
 const mi=[];[[1.6,.8,.2],[-1.7,-.6,.3],[.5,-1.2,.5],[-1.2,1.1,-.4],[1.0,.2,-1.0]].forEach((p,i)=>{const m=sph(g,1,0xe76f51,V(p[0],p[1],p[2]),[.22,.22,.5]);m.rotation.set(i,i*.7,0);mi.push(m)});
 const ly=[];[[.4,1.2,.6],[-.9,-1.2,-.3],[1.8,-.2,.6]].forEach(p=>ly.push(sph(g,.16,0x8ab17d,V(p[0],p[1],p[2]))));
 const rb=pts(g,350,0x264653,[2.4,1.8,2.1],.05);
 const ce=cylBetween(g,V(.6,.9,-.6),V(.6,1.2,-.6),.07,0x457b9d);cylBetween(g,V(.5,1.05,-.75),V(.8,1.05,-.75),.07,0x457b9d);
 return {labels:[L("Жасуша мембранасы","Клеточная мембрана",V(-2.5,.8,.3),mb,["Заттардың кіріп-шығуын реттейді (жартылай өткізгіш).","Регулирует вход и выход веществ (полупроницаема)."]),L("Ядро","Ядро",V(-.6,.75,.3),nu,["Тұқым қуалау ақпаратын (ДНҚ) сақтайды.","Хранит наследственную информацию (ДНК)."]),L("Ядрошық","Ядрышко",V(-.05,.2,.85),nl),L("Митохондрия","Митохондрия",V(1.6,.8,.6),mi,["АТФ түзеді – жасушаның энергия станциясы.","Синтезирует АТФ – энергетическая станция."]),L("Эндоплазмалық тор","Эндоплазматическая сеть",V(-1.3,-.5,.4),er),L("Гольджи кешені","Комплекс Гольджи",V(1.6,-.35,.5),go),L("Лизосома","Лизосома",V(.4,1.35,.7),ly),L("Рибосомалар","Рибосомы",V(1.2,1.2,-.3),null,["Ақуыз синтездейді.","Синтезируют белок."]),L("Жасуша орталығы","Клеточный центр",V(.65,1.25,-.6),ce)]}}},
cell_plant:{n:["Өсімдік жасушасы","Растительная клетка"],build(g){
 const bx=new T.BoxGeometry(4.2,2.6,2.6);const w=mesh(bx,M(0x52b788,{op:.18,ds:true}),g);const e=new T.LineSegments(new T.EdgesGeometry(bx),new T.LineBasicMaterial({color:0x1b4332}));g.add(e);
 const mb=mesh(new T.BoxGeometry(4.0,2.4,2.4),M(0xd8f3dc,{op:.1,ds:true}),g);
 const va=sph(g,1,0x90c2e7,V(.3,-.1,0),[1.45,.85,.85],{op:.55});
 const nu=sph(g,.42,0x6c5b9e,V(-1.45,.6,.55));
 const ch=[];[[-1.6,-.7,.6],[1.7,.8,.5],[1.6,-.8,-.6],[-1.5,.8,-.7],[.4,1.0,.8],[-.5,-1.0,-.8],[1.8,0,.9],[-1.8,0,-.4]].forEach((p,i)=>{const m=sph(g,1,0x2d6a4f,V(p[0],p[1],p[2]),[.3,.17,.17]);m.rotation.set(i,i*.5,i*.3);ch.push(m)});
 const mi=[sph(g,1,0xe76f51,V(-.9,1.0,.3),[.12,.12,.3]),sph(g,1,0xe76f51,V(1.0,-1.0,.6),[.12,.12,.3])];
 pts(g,200,0x264653,[2,1.2,1.2],.04);
 return {labels:[L("Жасуша қабырғасы","Клеточная стенка",V(-2.1,1.3,1.3),w,["Целлюлозадан тұрады, пішінін сақтайды.","Состоит из целлюлозы, сохраняет форму."]),L("Жасуша мембранасы","Клеточная мембрана",V(2.0,-1.2,1.2),mb),L("Вакуоль","Вакуоль",V(.4,.45,.6),va,["Жасуша шырынымен толы, тургорды сақтайды.","Заполнена клеточным соком, поддерживает тургор."]),L("Ядро","Ядро",V(-1.45,1.05,.6),nu),L("Хлоропласт","Хлоропласт",V(1.75,.9,.9),ch,["Фотосинтез жүреді; хлорофилл бар.","Идёт фотосинтез; содержит хлорофилл."]),L("Митохондрия","Митохондрия",V(-.9,1.2,.5),mi),L("Цитоплазма","Цитоплазма",V(-.9,-.6,1.0))]}}},
chloroplast:{n:["Хлоропласт","Хлоропласт"],build(g){
 const om=sph(g,1,0x95d5b2,V(0,0,0),[2.5,1.15,1.15],{op:.22,ds:true});
 const gr=[];[[-1.5,.1,.2],[-.8,-.2,-.3],[0,.2,.2],[.8,-.15,-.2],[1.5,.1,.1],[-.3,-.3,.5]].forEach(p=>{for(let k=0;k<6;k++)gr.push(mesh(new T.CylinderGeometry(.32,.32,.07,24),M(0x1b7f3a),g,V(p[0],p[1]-.22+k*.09,p[2])))});
 const la=[];for(let i=0;i<5;i++)la.push(cylBetween(g,V(-1.5+i*.75,.0,0),V(-.8+i*.75,-.05,0),.025,0x40916c));
 const st=sph(g,1,0xf8f9fa,V(.4,.55,-.3),[.35,.18,.2]);
 const dn=mesh(new T.TorusGeometry(.15,.02,6,24),M(0xf15bb5),g,V(-1.0,.55,.3));
 return {labels:[L("Сыртқы және ішкі мембрана","Наружная и внутренняя мембраны",V(-2.3,.7,0),om),L("Грана (тилакоидтар)","Грана (тилакоиды)",V(-1.5,.5,.3),gr,["Жарық фазасы: су ыдырап, О₂ бөлінеді, АТФ түзіледі.","Световая фаза: фотолиз воды, выделение O₂, синтез АТФ."]),L("Строма","Строма",V(1.2,.6,.4),null,["Қараңғы фаза (Кальвин циклі): глюкоза түзіледі.","Темновая фаза (цикл Кальвина): образуется глюкоза."]),L("Ламеллалар","Ламеллы",V(.4,-.5,.1),la),L("Крахмал дәні","Крахмальное зерно",V(.4,.85,-.3),st),L("Хлоропласт ДНҚ-сы","ДНК хлоропласта",V(-1.0,.85,.3),dn)]}}},
mito:{n:["Митохондрия","Митохондрия"],build(g){
 const om=sph(g,1,0xf4a261,V(0,0,0),[2.5,1.15,1.15],{op:.25,ds:true});
 const im=sph(g,1,0xe76f51,V(0,0,0),[2.35,1.0,1.0],{op:.18,ds:true});
 const cr=[];for(let i=0;i<9;i++){const x=-1.9+i*.48,f=Math.sqrt(Math.max(0,1-(x/2.35)**2));const m=mesh(new T.BoxGeometry(.06,1.5*f,1.4*f),M(0xe76f51),g,V(x,(i%2?.25:-.25)*f,0));cr.push(m)}
 const dn=mesh(new T.TorusGeometry(.14,.02,6,24),M(0x3a0ca3),g,V(.3,.55,.4));
 pts(g,80,0x264653,[2,.8,.8],.05);
 return {labels:[L("Сыртқы мембрана","Наружная мембрана",V(-2.2,.8,0),om),L("Ішкі мембрана","Внутренняя мембрана",V(2.2,-.5,.3),im),L("Кристалар","Кристы",V(-.6,.75,.2),cr,["Ішкі мембрана қатпарлары; АТФ-синтаза орналасқан.","Складки внутренней мембраны; здесь АТФ-синтаза."]),L("Матрикс","Матрикс",V(1.1,-.6,.4),null,["Кребс циклі жүреді.","Протекает цикл Кребса."]),L("Митохондрия ДНҚ-сы","ДНК митохондрии",V(.3,.8,.4),dn),L("Рибосомалар","Рибосомы",V(-1.4,-.6,.4))]}}},
dna:{n:["ДНҚ қос спиралі","Двойная спираль ДНК"],build(g){
 const N=40,col={A:0xe63946,T:0xffb703,G:0x2a9d8f,C:0x457b9d},pair={A:"T",T:"A",G:"C",C:"G"},s1=[],s2=[];const all=[];let at=null,gc=null;
 for(let i=0;i<N;i++){const a=i*2*Math.PI/10,y=(i-N/2)*.2,b=["A","T","G","C"][Math.floor(rnd()*4)],p1=V(Math.cos(a),y,Math.sin(a)),p2=V(Math.cos(a+Math.PI*.8),y,Math.sin(a+Math.PI*.8));s1.push(p1);s2.push(p2);
  const mid=p1.clone().lerp(p2,.5);const c1=cylBetween(g,p1,mid,.07,col[b]),c2=cylBetween(g,mid,p2,.07,col[pair[b]]);all.push(c1,c2);
  if(!at&&b==="A"&&i>8)at={p:p1.clone(),m:[c1,c2]};if(!gc&&b==="G"&&i>20)gc={p:p1.clone(),m:[c1,c2]};
  sph(g,.11,0xe9ecef,p1);sph(g,.11,0xe9ecef,p2)}
 const b1=tube(g,s1,.06,0xadb5bd,null,300),b2=tube(g,s2,.06,0xadb5bd,null,300);
 const grp=g;return {labels:[L("Қант-фосфат қаңқасы","Сахаро-фосфатный остов",V(1.1,3.6,0),[b1,b2],["Дезоксирибоза мен фосфат кезектесіп орналасады.","Чередуются дезоксирибоза и фосфат."]),L("Аденин – Тимин (2 байланыс)","Аденин – Тимин (2 связи)",at?at.p:V(1,0,0),at?at.m:null),L("Гуанин – Цитозин (3 байланыс)","Гуанин – Цитозин (3 связи)",gc?gc.p:V(-1,1,0),gc?gc.m:null),L("Сутектік байланыс","Водородная связь",V(0,-2.2,0),null,["Комплементар негіздерді байланыстырады.","Связывает комплементарные основания."]),L("1 айналым = 10 жұп = 3,4 нм","1 виток = 10 пар = 3,4 нм",V(-1.2,-3.6,0))],update(t){grp.rotation.y=t*.25}}}},
virus:{n:["Вирус","Вирус"],build(g){
 const cp=mesh(new T.IcosahedronGeometry(1.3,1),M(0x9b5de5,{flat:true,op:.88}),g);
 const sp=[];const ico=new T.IcosahedronGeometry(1.3,0).attributes.position;const seen={};for(let i=0;i<ico.count;i++){const v=V(ico.getX(i),ico.getY(i),ico.getZ(i));const k=v.toArray().map(n=>n.toFixed(2)).join();if(seen[k])continue;seen[k]=1;const d=v.clone().normalize();sp.push(cylBetween(g,d.clone().multiplyScalar(1.25),d.clone().multiplyScalar(1.9),.05,0xf15bb5));sp.push(sph(g,.14,0xf15bb5,d.clone().multiplyScalar(1.95)))}
 const p=[];for(let i=0;i<=60;i++){const a=i*.6;p.push(V(Math.cos(a)*.55,-.7+i*.023,Math.sin(a)*.55))}const na=tube(g,p,.05,0xfee440,null,200);
 return {labels:[L("Капсид (ақуыз қабық)","Капсид (белковая оболочка)",V(1.0,-1.0,.6),cp,["Нуклеин қышқылын қорғайды.","Защищает нуклеиновую кислоту."]),L("Ақуыз шиптері","Белковые шипы",V(0,2.1,0),sp,["Иесінің жасушасындағы рецепторларға бекінеді.","Прикрепляются к рецепторам клетки-хозяина."]),L("Нуклеин қышқылы (РНҚ/ДНҚ)","Нуклеиновая кислота (РНК/ДНК)",V(.2,.3,.6),na,["Вирус тек тірі жасуша ішінде көбейеді.","Вирус размножается только внутри живой клетки."])]}}},
bacteria:{n:["Бактерия","Бактерия"],build(g){
 const wl=capsule(g,.85,2.4,0x80b918,{op:.3,ds:true});wl.rotation.z=Math.PI/2;
 const mb=capsule(g,.75,2.4,0xaacc00,{op:.18,ds:true});mb.rotation.z=Math.PI/2;
 const p=[];for(let i=0;i<40;i++)p.push(V((rnd()-.5)*1.6,(rnd()-.5)*.6,(rnd()-.5)*.6));const nd=tube(g,p,.035,0x7b2cbf,null,300);
 const pl=[mesh(new T.TorusGeometry(.16,.03,8,24),M(0xf15bb5),g,V(1.1,.3,.2)),mesh(new T.TorusGeometry(.12,.03,8,24),M(0xf15bb5),g,V(-1.2,-.3,.3))];
 pts(g,160,0x264653,[1.9,.6,.6],.05);
 const fp=[];for(let i=0;i<=40;i++)fp.push(V(-2.0-i*.09,Math.sin(i*.6)*.25,Math.cos(i*.6)*.25));const fl=tube(g,fp,.04,0x55a630,null,120);
 const pi=[];for(let i=0;i<14;i++){const x=-1.3+rnd()*2.6,a=rnd()*Math.PI*2;pi.push(cylBetween(g,V(x,Math.cos(a)*.82,Math.sin(a)*.82),V(x,Math.cos(a)*1.1,Math.sin(a)*1.1),.015,0x55a630))}
 return {labels:[L("Жасуша қабырғасы","Клеточная стенка",V(.6,.95,0),wl),L("Цитоплазмалық мембрана","Цитоплазматическая мембрана",V(-.4,-.85,.3),mb),L("Нуклеоид (ДНҚ)","Нуклеоид (ДНК)",V(0,.1,.4),nd,["Ядросы жоқ – прокариот. ДНҚ сақина тәрізді.","Ядра нет – прокариот. ДНК кольцевая."]),L("Плазмида","Плазмида",V(1.1,.5,.3),pl),L("Рибосомалар (70S)","Рибосомы (70S)",V(.9,-.3,.4)),L("Талшық (жгутик)","Жгутик",V(-3.2,.4,0),fl,["Қозғалуға арналған.","Служит для движения."]),L("Кірпікшелер (пили)","Пили",V(.3,1.15,.2),pi)]}}},
skeleton:{n:["Адам қаңқасы","Скелет человека"],build(g){
 const bc=0xf1ead8;const sk=sph(g,.55,bc,V(0,3.45,0),[.85,1,1]);sph(g,.3,bc,V(0,3.0,.2),[1,.6,.9]);
 const sp=[];for(let i=0;i<24;i++){const y=2.75-i*.11,z=Math.sin(i/24*Math.PI*2)*.08-.15;sp.push(mesh(new T.CylinderGeometry(.08,.08,.08,12),M(0xe0d6c0),g,V(0,y,z)))}
 const rb=[];for(let i=0;i<10;i++){const t=mesh(new T.TorusGeometry(.72+.06*Math.sin(i/10*Math.PI),.035,6,32,Math.PI*1.7),M(bc),g,V(0,2.45-i*.13,.0),[1,1,.8]);t.rotation.set(Math.PI/2+.25,0,Math.PI*1.35);rb.push(t)}
 const st=mesh(new T.BoxGeometry(.14,1.0,.06),M(bc),g,V(0,1.95,.62));
 const cl=[cylBetween(g,V(.08,2.6,.4),V(.8,2.7,.1),.04,bc),cylBetween(g,V(-.08,2.6,.4),V(-.8,2.7,.1),.04,bc)];
 const pv=mesh(new T.TorusGeometry(.52,.15,10,30),M(bc),g,V(0,-.05,0),[1,.65,1]);pv.rotation.x=Math.PI/2.3;
 const lim=(a,b,r)=>{sph(g,r*1.4,bc,a);return cylBetween(g,a,b,r,bc)};
 const hu=[lim(V(.9,2.65,0),V(1.1,1.4,0),.07),lim(V(-.9,2.65,0),V(-1.1,1.4,0),.07)];
 lim(V(1.1,1.4,0),V(1.25,.3,.15),.05);lim(V(-1.1,1.4,0),V(-1.25,.3,.15),.05);
 const fe=[lim(V(.4,-.15,0),V(.5,-1.9,.05),.09),lim(V(-.4,-.15,0),V(-.5,-1.9,.05),.09)];
 const ti=[lim(V(.5,-1.9,.05),V(.5,-3.5,0),.07),lim(V(-.5,-1.9,.05),V(-.5,-3.5,0),.07)];
 mesh(new T.BoxGeometry(.25,.1,.55),M(bc),g,V(.5,-3.6,.15));mesh(new T.BoxGeometry(.25,.1,.55),M(bc),g,V(-.5,-3.6,.15));
 return {labels:[L("Бас сүйек","Череп",V(.34,3.49,.37),sk),L("Омыртқа жотасы","Позвоночник",V(0,1.0,-.3),sp,["33–34 омыртқа; 4 физиологиялық иін.","33–34 позвонка; 4 физиологических изгиба."]),L("Кеуде қуысы (қабырғалар)","Грудная клетка (рёбра)",V(.74,2.04,.18),rb,["12 жұп қабырға жүрек пен өкпені қорғайды.","12 пар рёбер защищают сердце и лёгкие."]),L("Төс сүйек","Грудина",V(0,1.6,.7),st),L("Бұғана","Ключица",V(-.70,2.68,.18),cl),L("Тоқпан жілік","Плечевая кость",V(1.00,1.97,.07),hu),L("Жамбас сүйегі","Тазовая кость",V(.54,.01,.25),pv),L("Ортан жілік","Бедренная кость",V(.46,-.90,.11),fe,["Ең ұзын әрі берік сүйек.","Самая длинная и прочная кость."]),L("Асықты жілік","Большая берцовая кость",V(.51,-2.65,.09),ti)]}}},
eye:{n:["Көз","Глаз"],build(g){
 const cut=(r,c,o)=>mesh(new T.SphereGeometry(r,48,32,0,Math.PI*1.5),M(c,Object.assign({ds:true},o)),g);
 const sc=cut(1.5,0xf8f9fa),ch=cut(1.44,0x7f1d1d),rt=cut(1.38,0xf28482);[sc,ch,rt].forEach(m=>m.rotation.y=Math.PI*.75);
 const vb=sph(g,1.3,0xbde0fe,V(0,0,0),null,{op:.12});
 const co=mesh(new T.SphereGeometry(.75,32,16,0,Math.PI*2,0,.95),M(0xa9def9,{op:.4,ds:true}),g,V(0,0,.85));co.rotation.x=Math.PI/2;
 const ir=mesh(new T.RingGeometry(.28,.68,40),M(0x6b4226,{ds:true}),g,V(0,0,1.32));
 const ln=sph(g,.48,0xfff3b0,V(0,0,1.0),[1,1,.5],{op:.75});
 const on=cylBetween(g,V(.1,-.1,-1.45),V(.35,-.35,-2.7),.22,0xf6d186);
 const ys=sph(g,.1,0xffd60a,V(0,0,-1.36));
 return {labels:[L("Ақ қабық (склера)","Склера",V(1.00,.88,.68),sc),L("Тамырлы қабық","Сосудистая оболочка",V(-1.2,-.9,-.6),ch),L("Тор қабық","Сетчатка",V(-.9,.9,-.9),rt,["Таяқшалар (ымырт) мен құтышалар (түс) орналасқан.","Палочки (сумеречное) и колбочки (цветное зрение)."]),L("Мөлдір қабық","Роговица",V(0,.7,1.4),co),L("Нұрлы қабық","Радужка",V(.6,-.3,1.4),ir,["Ортасында қарашық – жарық мөлшерін реттейді.","В центре – зрачок, регулирует поток света."]),L("Көз бұршағы","Хрусталик",V(-.5,.2,1.1),ln,["Аккомодация: қашықтыққа қарай дөңестігін өзгертеді.","Аккомодация: меняет кривизну в зависимости от расстояния."]),L("Шыны тәрізді дене","Стекловидное тело",V(.4,.4,.1),vb),L("Сары дақ","Жёлтое пятно",V(0,.15,-1.3),ys),L("Көру жүйкесі","Зрительный нерв",V(.4,-.5,-2.6),on)]}}},
flower:{n:["Гүлді өсімдік","Цветковое растение"],build(g){
 const stm=tube(g,[V(0,-2.8,0),V(.1,-1.5,0),V(-.05,0,0),V(0,1.4,0)],.08,0x2d6a4f);
 const sh=new T.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.4,.3,.5,1.0,0,1.5);sh.bezierCurveTo(-.5,1.0,-.4,.3,0,0);
 const lv=[];[[-1.4,1],[-.6,-1]].forEach(([y,s])=>{const m=mesh(new T.ShapeGeometry(sh),M(0x52b788,{ds:true}),g,V(0,y,0));m.rotation.set(.3,0,-s*1.1);lv.push(m)});
 const rt=[];function root(p,d,l,dep){const e=p.clone().add(d.clone().multiplyScalar(l));rt.push(tube(g,[p,p.clone().lerp(e,.5).add(V((rnd()-.5)*.15,0,(rnd()-.5)*.15)),e],.04*(dep+1)/3,0x9c6644,null,10));if(dep>0)for(let k=0;k<2;k++)root(e,d.clone().applyAxisAngle(V(0,0,1),(k?1:-1)*(.3+rnd()*.4)).applyAxisAngle(V(0,1,0),rnd()*3),l*.7,dep-1)}
 root(V(0,-2.8,0),V(0,-1,0),.6,3);
 const so=mesh(new T.CylinderGeometry(1.4,1.4,.04,40),M(0x7f5539,{op:.25}),g,V(0,-2.8,0));
 const pe=[];for(let i=0;i<6;i++){const a=i*Math.PI/3,m=sph(g,1,0xff70a6,V(Math.cos(a)*.55,1.55,Math.sin(a)*.55),[.5,.08,.25]);m.rotation.y=-a;m.rotation.z=.35*Math.cos(a);m.rotation.x=-.35*Math.sin(a);pe.push(m)}
 const sp=[];for(let i=0;i<6;i++){const a=i*Math.PI/3+.5,p=V(Math.cos(a)*.25,1.95,Math.sin(a)*.25);cylBetween(g,V(0,1.5,0),p,.015,0xfefae0);sp.push(sph(g,.06,0xffbe0b,p,[1,1.6,1]))}
 const ov=sph(g,.15,0x80b918,V(0,1.55,0),[1,1.3,1]);const pi=cylBetween(g,V(0,1.6,0),V(0,2.1,0),.03,0x80b918);const sg=sph(g,.07,0x55a630,V(0,2.12,0));
 return {labels:[L("Тамыр","Корень",V(.6,-3.6,0),rt,["Топырақтан су мен минералды заттарды сорады.","Всасывает воду и минеральные вещества из почвы."]),L("Сабақ","Стебель",V(.25,-.7,0),stm),L("Жапырақ","Лист",V(-1.2,-1.0,.3),lv,["Фотосинтез және транспирация мүшесі.","Орган фотосинтеза и транспирации."]),L("Күлте жапырақшалары","Лепестки венчика",V(1.0,1.5,0),pe),L("Аталық (тозаңқап)","Тычинка (пыльник)",V(-.5,2.1,.2),sp),L("Аналық аузы","Рыльце пестика",V(0,2.3,0),[pi,sg]),L("Түйін","Завязь",V(.25,1.45,.3),ov,["Ұрықтанғаннан кейін жеміске айналады.","После оплодотворения превращается в плод."])]}}},
molecule:{n:["Молекулалар","Молекулы"],build(g){
 const at=(p,r,c)=>sph(g,r,c,p),bd=(a,b)=>cylBetween(g,a,b,.07,0xced4da);
 const o1=at(V(-2.4,0,0),.45,0xe63946);const h1=at(V(-2.95,.55,0),.28,0xf8f9fa),h2=at(V(-1.85,.55,0),.28,0xf8f9fa);bd(V(-2.4,0,0),V(-2.95,.55,0));bd(V(-2.4,0,0),V(-1.85,.55,0));
 const oa=at(V(-.35,0,0),.42,0xe63946),ob=at(V(.35,0,0),.42,0xe63946);bd(V(-.35,.08,0),V(.35,.08,0));bd(V(-.35,-.08,0),V(.35,-.08,0));
 const c=at(V(2.4,0,0),.42,0x343a40),o3=at(V(1.65,0,0),.4,0xe63946),o4=at(V(3.15,0,0),.4,0xe63946);[[1.65,2.4],[2.4,3.15]].forEach(([a,b])=>{bd(V(a,.08,0),V(b,.08,0));bd(V(a,-.08,0),V(b,-.08,0))});
 return {labels:[L("Су H₂O","Вода H₂O",V(-2.4,-.8,0),[o1,h1,h2],["Бұрыш 104,5°; полярлы молекула.","Угол 104,5°; полярная молекула."]),L("Оттегі O₂","Кислород O₂",V(0,-.8,0),[oa,ob]),L("Көмірқышқыл газы CO₂","Углекислый газ CO₂",V(2.4,-.8,0),[c,o3,o4]),L("Химиялық байланыс","Химическая связь",V(-2.15,.55,.3)),L("Сутек атомы","Атом водорода",V(-2.95,.95,0),[h1,h2])]}}},
atom:{n:["Атом","Атом"],build(g){
 const nu=new T.Group();g.add(nu);const pr=[],ne=[];for(let i=0;i<12;i++){const p=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(.28*Math.cbrt(rnd()));(i%2?ne:pr).push(sph(nu,.17,i%2?0xadb5bd:0xe63946,p))}
 const orb=[],el=[];[[2,0,0],[2.6,1.0,.5],[3.2,-.8,1.2]].forEach(([r,a,b],i)=>{const t=mesh(new T.TorusGeometry(r,.012,6,100),M(0x8ecae6),g);t.rotation.set(Math.PI/2+a,b,0);orb.push(t);const e=sph(g,.12,0x219ebc,V(r,0,0),null,{em:0x219ebc});el.push({e,r,t,s:1.4-i*.3})});
 return {labels:[L("Ядро","Ядро",V(0,.6,0),[...pr,...ne]),L("Протон (+)","Протон (+)",pr[0].position.clone(),pr),L("Нейтрон (0)","Нейтрон (0)",ne[0].position.clone().add(V(0,-.3,0)),ne),L("Электрон (–)","Электрон (–)",el[0].e,el.map(x=>x.e)),L("Электрондық қабат","Электронный слой",V(0,3.0,0),orb)],
  update(t){el.forEach(o=>{const a=t*o.s;const v=V(Math.cos(a)*o.r,Math.sin(a)*o.r,0).applyEuler(o.t.rotation);o.e.position.copy(v)})}}}},
solar:{n:["Күн жүйесі","Солнечная система"],build(g){
 const sun=sph(g,.8,0xffb703,V(0,0,0),null,{em:0xff8800,ei:1});
 const P=[["Меркурий","Меркурий",.12,0xadb5bd,1.4],["Шолпан","Венера",.18,0xf4a261,1.9],["Жер","Земля",.2,0x3a86ff,2.45],["Марс","Марс",.15,0xd62828,2.95],["Юпитер","Юпитер",.42,0xe9c46a,3.7],["Сатурн","Сатурн",.36,0xeedc9a,4.6],["Уран","Уран",.27,0x8ecae6,5.4],["Нептун","Нептун",.26,0x4361ee,6.1]];
 const pl=P.map(([k,r,s,c,d],i)=>{const o=mesh(new T.RingGeometry(d-.008,d+.008,120),new T.MeshBasicMaterial({color:0x6c757d,side:T.DoubleSide,transparent:true,opacity:.5}),g);o.rotation.x=Math.PI/2;const m=sph(g,s,c,V(d,0,0));if(i===5){const rg=mesh(new T.RingGeometry(s*1.3,s*2,40),M(0xd4a373,{ds:true,op:.8}),m);rg.rotation.x=Math.PI/2.4}return {m,d,w:1.6/Math.pow(d,1.5),a:i*1.3}});
 return {labels:[L("Күн","Солнце",V(0,1.0,0),sun,["Жұлдыз; бетінің температурасы ~5500 °C.","Звезда; температура поверхности ~5500 °C."]),...P.map((p,i)=>L(p[0],p[1],pl[i].m,pl[i].m))],
  update(t){pl.forEach(p=>{const a=p.a+t*p.w;p.m.position.set(Math.cos(a)*p.d,0,Math.sin(a)*p.d)})}}}},
earth:{n:["Жердің құрылысы","Строение Земли"],build(g){
 const Ls=[[0,.55,0xfff3b0],[.55,1.05,0xffb703],[1.05,1.75,0xe76f51],[1.75,1.85,0x6a994e]];const sp=[];
 Ls.forEach(([a,b,c])=>{sp.push(mesh(new T.SphereGeometry(b,48,32,0,Math.PI*1.5),M(c,{ds:true}),g));const r1=mesh(new T.RingGeometry(a,b,64,1,Math.PI/2,Math.PI),M(c,{ds:true}),g);const r2=mesh(new T.RingGeometry(a,b,64,1,Math.PI/2,Math.PI),M(c,{ds:true}),g);r2.rotation.y=-Math.PI/2});
 const at=sph(g,2.05,0x8ecae6,V(0,0,0),null,{op:.12});g.rotation.y=Math.PI;
 return {labels:[L("Ішкі ядро","Внутреннее ядро",V(-.25,.15,-.25),sp[0],["Қатты темір-никель, ~5400 °C.","Твёрдое железо-никель, ~5400 °C."]),L("Сыртқы ядро","Внешнее ядро",V(-.6,-.5,-.1),sp[1],["Сұйық; Жердің магнит өрісін тудырады.","Жидкое; создаёт магнитное поле Земли."]),L("Мантия","Мантия",V(-1.0,1.0,-.2),sp[2]),L("Жер қыртысы","Земная кора",V(1.3,1.3,.3),sp[3],["Қалыңдығы 5–70 км.","Толщина 5–70 км."]),L("Атмосфера","Атмосфера",V(0,2.15,0),at)]}}},
foodchain:{n:["Экологиялық пирамида","Экологическая пирамида"],build(g){
 const lv=[[2.2,1.7,0x52b788],[1.6,1.15,0xb5e48c],[1.05,.65,0xffb703],[.6,.15,0xe63946]].map(([b,t,c],i)=>{const m=mesh(new T.CylinderGeometry(t,b,.8,4),M(c,{flat:true}),g,V(0,-1.2+i*.85,0));m.rotation.y=Math.PI/4;return m});
 const rd=sph(g,.35,0x7f5539,V(2.6,-1.4,0));tube(g,[V(1.9,-.3,.6),V(2.5,-.6,.4),V(2.6,-1.05,0)],.03,0x7f5539);
 return {labels:[L("Продуценттер (өсімдіктер) – 100%","Продуценты (растения) – 100%",V(1.9,-1.2,.9),lv[0],["Күн энергиясын органикалық затқа айналдырады.","Превращают энергию Солнца в органические вещества."]),L("I реттік консументтер – 10%","Консументы I порядка – 10%",V(1.4,-.35,.8),lv[1]),L("II реттік консументтер – 1%","Консументы II порядка – 1%",V(1.0,.5,.6),lv[2]),L("III реттік консументтер – 0,1%","Консументы III порядка – 0,1%",V(.6,1.4,.3),lv[3],["10% ережесі: әр деңгейге энергияның ~10% өтеді.","Правило 10%: на каждый уровень переходит ~10% энергии."]),L("Редуценттер","Редуценты",V(2.6,-.9,0),rd,["Саңырауқұлақтар мен бактериялар өлі органиканы ыдыратады.","Грибы и бактерии разлагают мёртвую органику."])]}}},
microscope:{n:["Микроскоп","Микроскоп"],build(g){
 const c1=0x343a40,c2=0xdee2e6;const ba=mesh(new T.BoxGeometry(2,.25,1.4),M(c1),g,V(0,-2.4,0));
 const ar=tube(g,[V(0,-2.2,-.5),V(0,-.5,-.75),V(0,1.2,-.55),V(0,1.6,-.2)],.22,c1);
 const stg=mesh(new T.BoxGeometry(1.5,.1,1.3),M(c1),g,V(0,-.5,.1));
 const tb=cylBetween(g,V(0,.6,.25),V(0,2.3,.15),.18,c2);const ep=cylBetween(g,V(0,2.3,.15),V(0,2.75,.13),.13,c1);
 const rv=mesh(new T.CylinderGeometry(.35,.3,.18,30),M(c2),g,V(0,.5,.25));
 const ob=[0,2.1,4.2].map(a=>cylBetween(g,V(Math.cos(a)*.18,.45,.25+Math.sin(a)*.18),V(Math.cos(a)*.22,0,.25+Math.sin(a)*.22),.06+a*.006,0xadb5bd));
 const kc=mesh(new T.CylinderGeometry(.28,.28,.12,24),M(0x6c757d),g,V(.35,.2,-.65));kc.rotation.z=Math.PI/2;
 const kf=mesh(new T.CylinderGeometry(.16,.16,.12,24),M(0x6c757d),g,V(.35,-.35,-.68));kf.rotation.z=Math.PI/2;
 const mr=mesh(new T.CylinderGeometry(.3,.3,.05,24),M(0xbde0fe,{em:0xbde0fe,ei:.4}),g,V(0,-1.4,.1));
 return {labels:[L("Окуляр","Окуляр",V(0,2.9,.2),ep,["Әдетте ×10 ұлғайтады.","Обычно увеличивает в 10 раз."]),L("Тубус","Тубус",V(.3,1.7,.2),tb),L("Револьвер","Револьвер",V(-.5,.55,.3),rv),L("Объективтер","Объективы",V(.4,.1,.6),ob,["Ұлғайту = окуляр × объектив.","Увеличение = окуляр × объектив."]),L("Заттық үстел","Предметный столик",V(-.8,-.45,.6),stg),L("Штатив","Штатив",V(0,.0,-.95),ar),L("Макробұранда","Макровинт",V(.6,.3,-.6),kc),L("Микробұранда","Микровинт",V(.6,-.45,-.6),kf),L("Жарық көзі (айна)","Источник света (зеркало)",V(-.5,-1.35,.3),mr),L("Негізі","Основание",V(.9,-2.35,.6),ba)]}}}
};

MODELS.tooth={n:["Тістің құрылысы","Строение зуба"],view:[1,.2,.35],states:[{id:"car",n:["Кариес → пульпит (анимация)","Кариес → пульпит (анимация)"],d:["Ауыздағы бактериялар қантты қышқылға айналдырады, қышқыл эмальді ерітеді. Емделмесе, ақау дентинге, сосын пульпаға жетіп, қатты ауру (пульпит) тудырады. Алдын алу: күніне 2 рет тіс жуу, тәттіні азайту, жылына 2 рет стоматолог.","Бактерии во рту превращают сахар в кислоту, кислота растворяет эмаль. Без лечения дефект доходит до дентина, затем до пульпы – сильная боль (пульпит). Профилактика: чистить зубы 2 раза в день, меньше сладкого, стоматолог 2 раза в год."],
 steps:[["Сау тіс","Здоровый зуб"],["Тіс қағы: бактериялар қанттан қышқыл түзеді","Зубной налёт: бактерии образуют кислоту из сахара"],["Эмаль кариесі: эмальда дақ пайда болады","Кариес эмали: на эмали появляется пятно"],["Дентин кариесі: қуыс тереңдейді, суық-ыстыққа сезімталдық","Кариес дентина: полость углубляется, чувствительность к холодному и горячему"],["Пульпит: инфекция пульпаға жетті – қатты ауру","Пульпит: инфекция дошла до пульпы – сильная боль"]]}],
 build(g,st){const clip=()=>{const p=new T.Plane(V(-1,0,0),0);return [p]};const prof=s=>[[.04,-2.2],[.22,-2.0],[.42,-1.0],[.55,-.1],[.72,.25],[.8,.75],[.66,1.12],[.3,1.28],[0,1.3]].map(([r,y])=>new T.Vector2(r*s,y*(s>.9?1:s*1.05)+(s>.9?0:.0)));
  const lat=(s,c,o)=>{const m=new T.Mesh(new T.LatheGeometry(prof(s),56),new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.35,clearcoat:.5,side:T.DoubleSide,clippingPlanes:clip()},o||{})));m.userData.clipX=0;g.add(m);return m};
  const outer=new T.LatheGeometry(prof(1),56),cols=new Float32Array(outer.attributes.position.count*3),ce=new T.Color(0xf7f4ee),cm=new T.Color(0xe2cf9a);for(let i=0;i<outer.attributes.position.count;i++){(outer.attributes.position.getY(i)>0?ce:cm).toArray(cols,i*3)}outer.setAttribute('color',new T.BufferAttribute(cols,3));
  const en=new T.Mesh(outer,new T.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:.2,clearcoat:.9,side:T.DoubleSide,clippingPlanes:clip()}));en.userData.clipX=0;g.add(en);
  const de=lat(.8,0xf0dca0);const pu=lat(.38,0xd9485a);pu.scale.set(1,.9,1);pu.position.y=.05;
  const gum=new T.Mesh(new T.TorusGeometry(.66,.2,16,48),new T.MeshPhysicalMaterial({color:0xe58a95,roughness:.5,clippingPlanes:clip(),side:T.DoubleSide}));gum.rotation.x=Math.PI/2;gum.position.y=-.05;gum.userData.clipX=0;g.add(gum);
  const bone=new T.Mesh(new T.CylinderGeometry(1.15,1.15,2.1,40,1,true),new T.MeshPhysicalMaterial({color:0xe9dcc0,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false,clippingPlanes:clip()}));bone.position.y=-1.3;bone.userData.clipX=0;g.add(bone);
  const nv=[];[[0xd62828,.05],[0x3a66b0,-.05],[0xf4d35e,0]].forEach(([c,o])=>{nv.push(tube(g,[V(o,-2.9,0),V(o,-2.15,0),V(o*.5,-1.2,0),V(0,-.2,0)],.03,c))});
  const res={view:this.view,labels:[L("Эмаль","Эмаль",V(-.5,.9,.4),[en],["Ағзадағы ең қатты ұлпа (96% минерал).","Самая твёрдая ткань организма (96% минералов)."]),L("Дентин","Дентин",V(-.5,.2,.2),[de],["Тістің негізгі бөлігі, эмальдан жұмсақ.","Основная масса зуба, мягче эмали."]),L("Пульпа","Пульпа",V(-.15,.3,0),[pu],["Жүйке мен қан тамырлары бар жұмсақ ұлпа.","Мягкая ткань с нервами и сосудами."]),L("Цемент (түбір)","Цемент (корень)",V(-.4,-1.2,.2),[en]),L("Қызыл иек","Десна",V(-.8,-.05,.3),[gum]),L("Жақ сүйегі","Челюстная кость",V(-1.1,-1.6,.2),[bone]),L("Жүйке мен қан тамырлары","Нервы и сосуды",V(0,-2.6,0),nv)]};
  if(st==='car'){const spot=sph(g,.16,0x5a3a1a,V(-.05,.85,.66),[1,1,.45]);const cav=sph(g,.2,0x2a1a10,V(-.05,.75,.5));const pl=[];for(let i=0;i<40;i++){const a=rnd()*Math.PI,yy=.4+rnd()*.85;pl.push(sph(g,.035,0xd8d86a,V(-Math.sin(a)*.79*(1-.25*(yy-.4)),yy,Math.cos(a)*.79*(1-.25*(yy-.4)))))}
   res.steps=this.states[0].steps;res.labels.push(Object.assign(L("Тіс қағы","Зубной налёт",pl[0].position.clone(),pl),{dis:1,from:1}),Object.assign(L("Кариес","Кариес",spot.position.clone(),[spot,cav]),{dis:1,from:2}));
   res.anim=(p,t)=>{pl.forEach((m,i)=>m.visible=p>1+i/80);spot.visible=p>2;spot.scale.set(1+.4*Math.min(1,p-2),1+.4*Math.min(1,p-2),.45);cav.visible=p>3;const d=Math.max(0,Math.min(1,p-3));cav.position.set(-.05,.75-.25*d,.5-.3*d);cav.scale.setScalar(.6+.6*d);const pp=Math.max(0,Math.min(1,p-4));pu.material.emissive.setHex(0xff0000);pu.material.emissiveIntensity=pp*(.4+.3*Math.sin(t*6))}}
  return res}};

MODELS.blood={n:["Қан жасушалары","Клетки крови"],states:[
 {id:"agg",n:["Агглютинация","Агглютинация"],d:["Эритроциттер бетінде A және B антигендері (агглютиногендер), плазмада α және β антиденелер (агглютининдер) болады. A антигені мен α антиденесі кездессе, эритроциттер бір-біріне жабысып, түйіршіктер түзеді – агглютинация. Сәйкес келмейтін қан құйылса, тамырлар бітеліп, өмірге қауіп төнеді. Қан тобын анықтау осы реакцияға негізделген: I(0) – α,β; II(A) – β; III(B) – α; IV(AB) – антидене жоқ.","На эритроцитах есть антигены A и B (агглютиногены), в плазме – антитела α и β (агглютинины). При встрече антигена A с антителом α эритроциты склеиваются в комочки – агглютинация. При переливании несовместимой крови сосуды закупориваются – угроза жизни. На этой реакции основано определение группы крови: I(0) – α,β; II(A) – β; III(B) – α; IV(AB) – антител нет."]},
 {id:"sick",n:["Орақ тәрізді жасушалы анемия","Серповидноклеточная анемия"],d:["Гемоглобин генінің мутациясынан эритроциттер орақ пішінді болып, оттегіні нашар тасымалдайды және ұсақ тамырларды бітейді. Тұқым қуалайтын ауру – генетика мен мутация тақырыбына мысал.","Из-за мутации гена гемоглобина эритроциты становятся серповидными, хуже переносят кислород и закупоривают мелкие сосуды. Наследственное заболевание – пример к теме мутаций."]}],
 build(g,st){const prof=[];const R=.42;for(let i=0;i<=24;i++){const t=i/24,r=R*t,q=t*t,h=.5*.34*Math.sqrt(Math.max(0,1-q))*(.2+2*q-1.1*q*q);prof.push(new T.Vector2(r,h))}for(let i=24;i>=0;i--){const t=i/24,r=R*t,q=t*t,h=.5*.34*Math.sqrt(Math.max(0,1-q))*(.2+2*q-1.1*q*q);prof.push(new T.Vector2(r,-h))}
  const rbcG=new T.LatheGeometry(prof,40);rbcG.computeVertexNormals();const rm=new T.MeshPhysicalMaterial({color:0xc1121f,roughness:.35,clearcoat:.5,clearcoatRoughness:.3});
  const vessel=mesh(new T.CylinderGeometry(2,2,7,48,1,true),M(0xf4a3a3,{op:.08,ds:true}),g);vessel.rotation.z=Math.PI/2;
  const rbcs=[],put=(p,r)=>{const m=new T.Mesh(rbcG,rm);m.position.copy(p);m.rotation.set(r[0],r[1],r[2]);g.add(m);rbcs.push(m);return m};
  const abs=[];
  const tgt=[];if(st==='agg'){[[-2,.4,0],[0,-.5,.3],[2,.5,-.2],[-.8,1.2,-.6]].forEach(c=>{const C0=V(c[0],c[1],c[2]);for(let k=0;k<8;k++){const d=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(.42+rnd()*.25);const mm=put(C0.clone().add(d),[rnd()*3,rnd()*3,0]);tgt.push([mm,mm.position.clone(),V(-3+rnd()*6,(rnd()-.5)*2.6,(rnd()-.5)*2.6)])}
   for(let k=0;k<10;k++){const p=C0.clone().add(V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(.5+rnd()*.15));const y=new T.Group();const mt=new T.MeshBasicMaterial({color:0xffd23f});const seg=(a,b)=>{const d=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(.018,.018,d.length(),6),mt);m.position.copy(a.clone().add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());y.add(m)};seg(V(0,-.12,0),V(0,0,0));seg(V(0,0,0),V(-.08,.1,0));seg(V(0,0,0),V(.08,.1,0));y.position.copy(p);y.rotation.set(rnd()*3,rnd()*3,rnd()*3);g.add(y);abs.push(y)}})}
  else{for(let k=0;k<28;k++){const p=V(-3+rnd()*6,(rnd()-.5)*2.6,(rnd()-.5)*2.6);if(st==='sick'&&k%3===0){const m=mesh(new T.TorusGeometry(.32,.09,10,24,Math.PI*1.15),new T.MeshPhysicalMaterial({color:0x8d1018,roughness:.5}),g,p);m.rotation.set(rnd()*3,rnd()*3,rnd()*3);abs.push(m)}else put(p,[rnd()*3,rnd()*3,rnd()*3])}}
  const wbc=[];[[1.2,-1,-.6],[-1.6,-.9,.7]].forEach(p=>{const w=mesh(bumpy(new T.SphereGeometry(.5,40,30),.05,14),M(0xeee4f4,{op:.7}),g,V(p[0],p[1],p[2]));wbc.push(w);for(let k=0;k<3;k++)sph(g,.17,0x5a2a8a,V(p[0]+(k-1)*.17,p[1]+(k%2)*.08,p[2]),[1,.8,.8])});
  const plt=[];for(let k=0;k<9;k++){const m=mesh(bumpy(new T.SphereGeometry(.08,16,12),.2,30),M(0xb388c8),g,V(-3+rnd()*6,(rnd()-.5)*2.4,(rnd()-.5)*2.4),[1,.45,1]);plt.push(m)}
  const lab=[L("Эритроцит (екі жағы ойыс диск)","Эритроцит (двояковогнутый диск)",rbcs[0].position.clone(),rbcs,["Ядросыз, гемоглобин арқылы O₂ тасымалдайды; 1 мм³-де ~5 млн, өмірі ~120 күн.","Без ядра, переносит O₂ с помощью гемоглобина; ~5 млн в 1 мм³, живёт ~120 дней."]),L("Лейкоцит","Лейкоцит",wbc[0].position.clone().add(V(0,.55,0)),wbc,["Ядросы бар, иммунитет – фагоцитоз, антидене түзу.","Имеет ядро, иммунитет – фагоцитоз, выработка антител."]),L("Тромбоцит","Тромбоцит",plt[0].position.clone(),plt,["Қанның ұюына қатысады.","Участвует в свёртывании крови."]),L("Плазма","Плазма",V(0,1.9,0),[vessel],["Қанның 55%-ы; 90% су, ақуыздар, тұздар.","55% крови; 90% вода, белки, соли."])];
  let anim=null,steps=null;if(st==='agg'){steps=[["A тобындағы донор эритроциттері (бетінде A антигені)","Эритроциты донора группы A (на поверхности антиген A)"],["Реципиент плазмасындағы α антиденелер қосылады","Добавляются антитела α из плазмы реципиента"],["Антиденелер A антигендеріне бекінеді","Антитела присоединяются к антигенам A"],["Эритроциттер бір-біріне жабысады – агглютинация","Эритроциты склеиваются – агглютинация"]];
   const ab0=abs.map(a=>a.position.clone()),abS=abs.map(()=>V(-3+rnd()*6,2.2,(rnd()-.5)*2));anim=(p,t)=>{const k=Math.max(0,Math.min(1,(p-2.3)/1.2)),e=k*k*(3-2*k);tgt.forEach(([mm,a,b])=>mm.position.copy(b.clone().lerp(a,e)));const q=Math.max(0,Math.min(1,(p-.8)/1.6));abs.forEach((a,i)=>{a.visible=p>.8;a.position.copy(abS[i].clone().lerp(ab0[i],q))})}}
  if(st==='agg')lab.push(Object.assign(L("Агглютинация (эритроциттер жабысуы)","Агглютинация (склеивание эритроцитов)",V(-2,1.0,0),rbcs.slice(0,8)),{dis:1}),Object.assign(L("Антиденелер (агглютининдер)","Антитела (агглютинины)",abs[0].position.clone(),abs),{dis:1}));
  if(st==='sick')lab.push(Object.assign(L("Орақ тәрізді эритроцит","Серповидный эритроцит",abs[0].position.clone(),abs),{dis:1}));
  return {labels:lab,anim,steps}}};
window.MODELS=MODELS;

/* Viewer */
/* ГИПЕРРЕАЛИЗМ: барлық модельге ортақ рендер – ACES, тіндік микробедер, ылғалды жылтыр */
try{window.R3D=localStorage.getItem('bs_r3d')||'edu'}catch(e){window.R3D='edu'}
const HR=(()=>{let DN=null,DR=null,DN4=null,DR4=null;const hsl={};
 function noiseTex(){const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),id=x.createImageData(N,N),id2=x.createImageData(N,N);
  const R=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
  const vn=(u,v,f)=>{const P=N/f,i=Math.floor(u/P),j=Math.floor(v/P),a=u/P-i,b=v/P-j,w=k=>((k%f)+f)%f,sa=a*a*(3-2*a),sb=b*b*(3-2*b);
   const h=(p,q)=>R(w(p)+f*13,w(q)+f*7);return (h(i,j)*(1-sa)+h(i+1,j)*sa)*(1-sb)+(h(i,j+1)*(1-sa)+h(i+1,j+1)*sa)*sb};
  const H=new Float32Array(N*N);for(let v=0;v<N;v++)for(let u=0;u<N;u++){let t=0,a=.5;for(const f of [8,16,32,64,128]){t+=vn(u,v,f)*a;a*=.55}H[v*N+u]=t}
  for(let v=0;v<N;v++)for(let u=0;u<N;u++){const g=(a,b)=>H[((v+b+N)%N)*N+((u+a+N)%N)];
   const dx=(g(1,0)-g(-1,0))*7,dy=(g(0,1)-g(0,-1))*7,l=Math.hypot(dx,dy,1),k=(v*N+u)*4;
   id.data[k]=(-dx/l*.5+.5)*255;id.data[k+1]=(-dy/l*.5+.5)*255;id.data[k+2]=(1/l*.5+.5)*255;id.data[k+3]=255;
   const r=150+(H[v*N+u]-.5)*190;id2.data[k]=id2.data[k+1]=id2.data[k+2]=Math.max(40,Math.min(255,r));id2.data[k+3]=255}
  x.putImageData(id,0,0);const c2=document.createElement('canvas');c2.width=c2.height=N;c2.getContext('2d').putImageData(id2,0,0);
  const mk=cv=>{const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};DN=mk(c);DR=mk(c2);DN4=DN.clone();DR4=DR.clone();DN4.repeat.set(4,4);DR4.repeat.set(4,4);DN4.needsUpdate=DR4.needsUpdate=true;[DN,DR,DN4,DR4].forEach(t=>SHARED.add(t))}
 function uv(geo){if(!geo||geo.attributes.uv||!geo.attributes.position)return;geo.computeBoundingBox();const s=geo.boundingBox.getSize(new T.Vector3()),sc=5/Math.max(s.x,s.y,s.z,1e-6);
  const p=geo.attributes.position,n=geo.attributes.normal,a=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const X=p.getX(i)*sc,Y=p.getY(i)*sc,Z=p.getZ(i)*sc;let nx=0,ny=1,nz=0;if(n){nx=Math.abs(n.getX(i));ny=Math.abs(n.getY(i));nz=Math.abs(n.getZ(i))}
   if(nx>=ny&&nx>=nz){a[i*2]=Z;a[i*2+1]=Y}else if(ny>=nz){a[i*2]=X;a[i*2+1]=Z}else{a[i*2]=X;a[i*2+1]=Y}}
  geo.setAttribute('uv',new T.BufferAttribute(a,2))}
 function apply(g){if(!DN)noiseTex();
  g.traverse(o=>{if(!o.isMesh||!o.material||o.userData.noHR)return;const pc=o.geometry&&o.geometry.attributes.position?o.geometry.attributes.position.count:0;if(pc<40)return;
   (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m.isMeshStandardMaterial||m.userData.noHR||m.wireframe)return;
   const had=!!o.geometry.attributes.uv;uv(o.geometry);
   if(!m.normalMap){m.normalMap=had?DN4:DN;m.normalScale=new T.Vector2(.38,.38)}if(!m.roughnessMap)m.roughnessMap=had?DR4:DR;
   if(m.color){m.color.getHSL(hsl);if(hsl.s>.08&&hsl.l<.93){m.color.setHSL(hsl.h,Math.min(1,hsl.s*1.3),hsl.l*.94)}}
   if(m.isMeshPhysicalMaterial&&!m.transparent&&m.color&&'sheen' in m){try{const sc=m.color.clone().multiplyScalar(.35);if(m.sheen&&m.sheen.isColor)m.sheen.copy(sc);else m.sheen=sc}catch(e){}}
   m.envMapIntensity=m.isMeshPhysicalMaterial?.5:.42;
   if(m.isMeshPhysicalMaterial){m.clearcoat=Math.max(m.clearcoat||0,.45);m.clearcoatRoughness=Math.min(m.clearcoatRoughness==null?.2:m.clearcoatRoughness,.18)}
   m.roughness=Math.min(1,Math.max(.25,m.roughness==null?.5:m.roughness));m.needsUpdate=true})})}
 return {apply}})();
/* «Түсті» режим: сызба модельдердің түсін табиғи, көзге жайлы етеді (қанықтығы азаяды, реңкі сақталады) */
/* бір нысанды сызба модельдер: белгілер екі жаққа сызықпен шығарылады */
const LEADK=new Set('bacteria seed mito chloroplast worm amoeba paramecium hydra stem root dfert skeleton mouth nose tooth cell_animal cell_plant pcell microscope synapse reflex pavlov journey mitosis dna enzyme tropism earth membrane xylem kidney heart brain lungs eye digestive teeth'.split(' '));
const VIVID=(()=>{const h={};return g=>g.traverse(o=>{if(!o.material||o.userData.noViv)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.userData.viv)return;m.userData.viv=1;
 if(m.color&&(m.vertexColors||m.map))m.color.multiplyScalar(.9);else if(m.color){m.color.getHSL(h);if(h.s>.15){m.color.setHSL(h.h,Math.min(.62,h.s*.66),Math.min(.66,Math.max(.24,h.l*.92)))}}
 if(m.transparent&&m.opacity<1&&!m.isPointsMaterial&&!m.isLineBasicMaterial&&!m.isSpriteMaterial)m.opacity=Math.min(.75,m.opacity*1.1+.03);
 if(m.isMeshPhysicalMaterial){m.clearcoat=Math.min(m.clearcoat||0,.45);m.clearcoatRoughness=Math.max(m.clearcoatRoughness||0,.3)}m.needsUpdate=true})})})();
/* NAT: BodyParts3D мүшелері мен оларға сүйенген сызбаларға табиғи ұлпа реңкі – қанықтығы азаяды, бетіне майда дақ-реңк қосылады (шейдер, геометрия өзгермейді, ауру бояулары сақталады) */
const NATK=new Set('kidney heart brain lungs digestive skeleton exloc exproc circ resp skin gfilter neuron ear reye eye brainparts bladder pcell cell_plant chloroplast rcell cell_animal mito'.split(' '));
const NATM=new Set('skin gfilter neuron ear'.split(' '));/* текстурасы canvas-та салынғандар: текстуралы беттерге де қолданылады */
/* жасуша: дақсыз, тек түсі сәл тыныш */
const NATS=new Set('pcell cell_plant chloroplast rcell cell_animal mito'.split(' '));
const NAT=(g,mp,so)=>g.traverse(o=>{const m=o.material;if(!o.isMesh||!m||Array.isArray(m)||!m.isMeshStandardMaterial||(m.map&&!mp)||m.transparent&&m.opacity<.35||m.userData.nat||o.userData.noNat||m.hasOwnProperty('onBeforeCompile'))return;m.userData.nat=1;const ge=o.geometry;if(!ge.boundingSphere)ge.computeBoundingSphere();const f={value:9/Math.max(1e-3,ge.boundingSphere.radius)};
 m.onBeforeCompile=q=>{q.uniforms.uNat=f;q.uniforms.uNs={value:so?1:0};q.vertexShader='varying vec3 vNat;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvNat=position;');
  q.fragmentShader='varying vec3 vNat;uniform float uNat,uNs;\nfloat nh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(nh(i),nh(i+vec3(1,0,0)),f.x),mix(nh(i+vec3(0,1,0)),nh(i+vec3(1,1,0)),f.x),f.y),mix(mix(nh(i+vec3(0,0,1)),nh(i+vec3(1,0,1)),f.x),mix(nh(i+vec3(0,1,1)),nh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.3,.59,.11)),a=nn(vNat*uNat),b=nn(vNat*uNat*4.3);c=mix(vec3(l)*vec3(1.08,1.,.92),c,mix(c.b>c.r?.44:.60,.74,uNs));c*=mix(.66+.30*a+.22*b,.90+.05*a+.05*b,uNs);diffuseColor.rgb=c;}')};m.customProgramCacheKey=()=>'nat';if('clearcoat' in m){m.clearcoat=Math.min(m.clearcoat,.35);m.clearcoatRoughness=Math.max(m.clearcoatRoughness||0,.42)}m.needsUpdate=true});
/* ---- Тұрақтылық (тақтада қатып қалмауы үшін) ----
   POOL: рендерер бір рет жасалып, қайта қолданылады – бет ауысқанда шейдерлер қайта құрастырылмайды.
   pin(): дайын шейдер бағдарламалары сақталады (күй ауысқанда 0,5–1,5 с кідіріс болмайды).
   freeTree(): модель ауысқанда геометрия + материал + текстура толық босатылады. */
const POOL=[],SHARED=new WeakSet();window.V3D={slow:false,lost:0,pool:POOL,share:t=>SHARED.add(t)};
const texOf=m=>{const r=[];for(const k in m){const v=m[k];if(v&&v.isTexture&&!v.isRenderTargetTexture&&k!=='envMap')r.push(v)}if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k].value;if(v&&v.isTexture&&r.indexOf(v)<0)r.push(v)}return r};
function freeTree(root,keepMat){const mats=new Set(),tex=new Set();root.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose();[].concat(o.material||[]).forEach(m=>{if(m&&m.dispose)mats.add(m)})});
 mats.forEach(m=>texOf(m).forEach(t=>{if(!SHARED.has(t))tex.add(t)}));tex.forEach(t=>{t.dispose();const im=t.image;if(im&&typeof ImageBitmap!=='undefined'&&im instanceof ImageBitmap)try{im.close()}catch(e){}});
 if(keepMat)return mats;mats.forEach(m=>m.dispose())}
function pin(r){const P=r.info.programs;if(P)for(let i=0;i<P.length&&i<48;i++)if(!P[i]._pin){P[i]._pin=1;P[i].usedTimes++}}
/* Әлсіз құрылғы: сфера/түтік/цилиндр тор көзін азайту (пішін сол күйі, үшбұрыш 2–3 есе аз) */
{const q=(n,d,min)=>Math.max(min,Math.round((n||d)*.6));const wrap=(k,f)=>{const O=T[k];if(!O)return;const N=function(...a){return new O(...(window.__LITE?f(a):a))};N.prototype=O.prototype;N.raw=O;/* raw – торы өзгермейтін нұсқа: төбелерін индекспен өзгертетін код соны алсын */try{T[k]=N}catch(e){}};
 wrap('SphereGeometry',a=>{const b=a.slice();if((a[1]||8)>14)b[1]=q(a[1],8,12);if((a[2]||6)>10)b[2]=q(a[2],6,9);return b});
 wrap('TubeGeometry',a=>{const b=a.slice();if((a[1]||64)>24)b[1]=q(a[1],64,20);if((a[3]||8)>8)b[3]=q(a[3],8,7);return b})}
/* Телефон, планшет: жад аз, браузер көп жад алған бетті жауып тастайды (әсіресе iPhone).
   MOB – текстураны кішірейту, пиксель лимиті. Бет құлап қайта ашылса (bs_run белгісі өшпей қалса) – жеңіл режим өзі қосылады (V3D.low) */
const UAG=navigator.userAgent,MOB=/iPhone|iPod|iPad/.test(UAG)||(/Macintosh/.test(UAG)&&navigator.maxTouchPoints>1)||(/Android/.test(UAG)&&Math.min(screen.width,screen.height)<900);window.V3D.mob=MOB;
{const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}},s=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
 let on=false;const t0=+g('bs_run')||0;if(t0&&Date.now()-t0<6e5){window.V3D.low=1;if(g('bs_lite')===null)s('bs_auto','1')}s('bs_run',null);
 window.V3D.run=v=>{on=v;s('bs_run',v&&MOB?Date.now():null)};addEventListener('pagehide',()=>s('bs_run',null));document.addEventListener('visibilitychange',()=>s('bs_run',!document.hidden&&on&&MOB?Date.now():null))}
const slim=gl=>{if(!gl||!(MOB||window.__LITE))return gl;const S=new Set();gl.scene.traverse(o=>[].concat(o.material||[]).forEach(m=>{for(const k in m)if(m[k]&&m[k].isTexture)S.add(m[k])}));const done=new Map(),cap=window.V3D.low?256:S.size>4?512:1024;
 S.forEach(t=>{const im=t.image;if(!im||!im.width)return;let c=done.get(im);if(!c){const k=cap/Math.max(im.width,im.height);if(k>=1)return;c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);done.set(im,c)}t.image=c;t.needsUpdate=true});
 done.forEach((c,im)=>{if(im.close)try{im.close()}catch(e){}});return gl};
/* GLB жүктеу: 20 с қозғалыс болмаса – қайта көреді (жеңіл нұсқасымен), мәңгі айналып тұрмайды */
const LITEV=['h_ecorche','h_skeleton','lungs','frog','lizard','locust','dove','h_heart4ch','b_teeth','n_virus'].map(k=>'g/'+k+'.glb');
window.GLBLOAD=url=>{const lt=LITEV.includes(url)?url.replace('.glb','_lite.glb'):url;
 const one=u=>new Promise((ok,no)=>{if(!T.GLTFLoader)return no();let tm;const arm=()=>{clearTimeout(tm);tm=setTimeout(no,20000)};arm();new T.GLTFLoader().load(u,g=>{clearTimeout(tm);ok(g)},arm,()=>{clearTimeout(tm);no()})});
 return one(window.__LITE||MOB?lt:url).catch(()=>one(lt)).then(slim).catch(()=>{window.V3D.fail=1;return null})};
/* алдын ала жүктеу: бірнеше модель қатар түседі, баяу интернетте тізбектеліп күтпейді */
window.GLBPRE=a=>a.forEach(u=>{const l=LITEV.includes(u)&&(window.__LITE||MOB)?u.replace('.glb','_lite.glb'):u;try{fetch(l).catch(()=>{})}catch(e){}});
const liteMat=g=>g.traverse(o=>[].concat(o.material||[]).forEach(m=>{if(!m||!m.isMeshPhysicalMaterial||m.userData.lt)return;m.userData.lt=1;m.clearcoat=0;m.sheen=null;m.needsUpdate=true}));
window.Viewer=function(host,lang){
 const S={};const W=()=>host.clientWidth,H=()=>host.clientHeight;
 let LITE=false;try{LITE=localStorage.getItem('bs_lite')==='1'}catch(e){}S.q=1;const auto=()=>{try{return localStorage.getItem('bs_lite')===null&&localStorage.getItem('bs_auto')==='1'}catch(e){return false}};if(auto())LITE=true;
 const REC=!!(host.dataset&&host.dataset.rec);function mkR(){if(!REC){while(POOL.length){const r=POOL.pop();if(!r.getContext().isContextLost())return r;r.dispose()}}const r=new T.WebGLRenderer({antialias:!LITE,powerPreference:MOB?'default':'high-performance',alpha:true,preserveDrawingBuffer:REC});r.debug.checkShaderErrors=false;return r}
 let ok=true;try{S.r=mkR()}catch(e){ok=false}
 if(!ok||!S.r.getContext()){host.insertAdjacentHTML('beforeend','<p class="nogl">3D қолжетімсіз / 3D недоступно</p>');return {set:async()=>{},states:()=>[],real:()=>false,name:()=>['',''],quiz(){},flash(){},list:()=>[],lang(){},labels(){},spin(){},dispose(){}}}
 S.r.setPixelRatio(1);if(!LITE&&S.r._weak==null){S.r._weak=false;let u=null;try{u=localStorage.getItem('bs_lite')}catch(e){}if(u===null){try{const gl=S.r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');const nm=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):'';if(/swiftshader|llvmpipe|software|mali-4|mali-t[678]|mali-g(31|51|52)|adreno \(tm\) [34]|powervr|sgx|videocore/i.test(nm))S.r._weak=true}catch(e){}}}if(S.r._weak){try{if(localStorage.getItem('bs_lite')===null)LITE=true}catch(e){LITE=true}}window.__LITE=LITE;S.r.localClippingEnabled=true;S.r.toneMapping=T.NoToneMapping;S.r.toneMappingExposure=1.0;host.appendChild(S.r.domElement);
 S.sc=new T.Scene();function env(){try{if(T.RoomEnvironment&&!LITE){if(!S.r._env){const pm=new T.PMREMGenerator(S.r);S.r._env=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose()}S.sc.environment=S.r._env;S.envOn=1}else S.sc.environment=null}catch(e){}}env();S.cam=new T.PerspectiveCamera(40,1,.1,100);S.cam.position.set(0,1.2,9);
 const hm=new T.HemisphereLight(0xf2f6ff,0x3a4660,.55);S.sc.add(hm);const dl=new T.DirectionalLight(0xffffff,1.2);dl.position.set(4,6,5);S.sc.add(dl);const d2=new T.DirectionalLight(0x9cc8ff,1.5);d2.position.set(-5,2.5,-4.5);S.sc.add(d2);const d4=new T.DirectionalLight(0x7fb0ff,1.1);d4.position.set(5.5,1,-4);S.sc.add(d4);const d3=new T.DirectionalLight(0xfff4e6,.25);d3.position.set(-3,4,6);S.sc.add(d3);const LT=[hm,dl,d2,d3,d4].map(l=>[l,l.intensity]);
 function mkCtl(){S.ctl=T.OrbitControls?new T.OrbitControls(S.cam,S.r.domElement):null;if(S.ctl){S.ctl.enableDamping=true;S.ctl.autoRotate=true;S.ctl.autoRotateSpeed=1.2;S.ctl.enablePan=false;S.ctl.addEventListener('start',()=>{S.ctl.autoRotate=false;S.moved=true})}}mkCtl();
 const lay=document.createElement('div');lay.className='lbls';host.appendChild(lay);
 const info=document.createElement('div');info.className='l-info';info.hidden=true;host.appendChild(info);
 const cap=document.createElement('div');cap.className='s-cap';cap.hidden=true;host.appendChild(cap);
 const ld=document.createElement('div');ld.className='ld';ld.hidden=true;ld.innerHTML='<span class="spin"></span>';host.appendChild(ld);
 S.lang=lang||0;S.show=true;S.sel=null;
 function size(){const w=W(),h=H();if(!w||!h)return;const base=Math.min(2,devicePixelRatio*(window.__Z||1)),budget=LITE?.9e6:MOB?1.2e6:2.1e6;const pr=Math.max(.5,Math.min(base,Math.sqrt(budget/(w*h)))*S.q);S.pr=pr;S.r.setPixelRatio(pr);S.r.setSize(w,h,false);S.dirty=4;S.cam.aspect=w/h;S.cam.updateProjectionMatrix();if(S.fit&&!S.moved)S.fit()}
 const ro=new ResizeObserver(size);ro.observe(host);
 /* Телефон: бір саусақпен жоғары-төмен сырғытқанда бет жылжиды (phone.css: touch-action pan-y), оңға-солға – модель айналады. Толық экранда бұрынғыдай */
 const soft=e=>{if(e.touches.length<2&&innerWidth<=820&&!host.closest('.presw'))e.preventDefault=()=>{}};
 ['touchstart','touchmove'].forEach(n=>host.addEventListener(n,soft,{capture:true,passive:true}));
 /* Саусақ белгінің үстінен басталса да модель айналады (түрту бұрынғыдай белгіні ашады) */
 ['touchstart','touchmove','touchend'].forEach(n=>lay.addEventListener(n,e=>{const l=k=>Array.prototype.slice.call(e[k]);try{S.r.domElement.dispatchEvent(new TouchEvent(n,{touches:l('touches'),targetTouches:l('targetTouches'),changedTouches:l('changedTouches'),cancelable:true}))}catch(x){}},{passive:true}));
 function hlMeshes(lb){const out=[];(lb.h||[]).forEach(o=>{if(o&&o.traverse)o.traverse(x=>{if(x.isMesh)out.push(x)})});return out}
 let GLOWT=null;function glowTex(){if(GLOWT)return GLOWT;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.95)');g.addColorStop(.42,'rgba(255,255,255,.35)');g.addColorStop(.62,'rgba(255,255,255,0)');g.addColorStop(.78,'rgba(255,255,255,.85)');g.addColorStop(.86,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);GLOWT=new T.CanvasTexture(c);SHARED.add(GLOWT);return GLOWT}
 function hlOff(){if(S.hlm){S.sc.remove(S.hlm.spr);S.hlm.spr.material.dispose();S.hlm=null}if(S.dim){S.dim.forEach(([mt,o])=>{mt.opacity=o.op;mt.transparent=o.tr;mt.depthWrite=o.dw;mt.needsUpdate=true});S.dim=null}}
 function hl(lb,on){S.dirty=6;const col=lb.dis?0xef4444:0x3f9be0;const ms=hlMeshes(lb);
  ms.forEach(m=>{[].concat(m.material||[]).forEach(mt=>{if(mt&&mt.emissive){mt.emissive.setHex(on?col:(m.userData.em||0));mt.emissiveIntensity=on?.85:(m.userData.ei||.6)}})});
  hlOff();if(!on)return;
  if(ms.length){const keep=new Set();ms.forEach(m=>[].concat(m.material||[]).forEach(mt=>keep.add(mt)));const dim=[],seen=new Set();
   S.g.traverse(o=>{if(!o.isMesh||!o.visible)return;[].concat(o.material||[]).forEach(mt=>{if(!mt||keep.has(mt)||seen.has(mt))return;seen.add(mt);dim.push([mt,{op:mt.opacity,tr:mt.transparent,dw:mt.depthWrite}]);mt.transparent=true;mt.opacity=Math.min(mt.opacity,.28);mt.depthWrite=false;mt.needsUpdate=true})});S.dim=dim}
  const spr=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:col,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending}));spr.renderOrder=999;S.sc.add(spr);S.hlm={lb,spr}}
 function hlTick(t){if(!S.hlm)return;const {lb,spr}=S.hlm;if(lb.p.isObject3D)lb.p.getWorldPosition(spr.position);else{spr.position.copy(lb.p);S.g.localToWorld(spr.position)}const d=S.cam.position.distanceTo(spr.position);spr.scale.setScalar(d*.075*(1+.22*Math.sin(t*5)));S.dirty=Math.max(S.dirty,1)}
 /* ескі сызбадағы ауру күйлері шынайы модельге бағытталады (сабақ, іздеу сілтемелері сол күйі қалады) */
 const ALT={'kidney|stone':'kwork','kidney|pyelo':'kwork','heart|mi':'rheart','heart|ath':'rheart','brain|isch':'rbrain','brain|hem':'rbrain','lungs|pneu':'rlungs','lungs|smk':'rlungs','digestive|ulc':'rdigest','digestive|app':'rdigest','eye|myo':'reye','eye|hyp':'reye','eye|cat':'reye'};
 async function set(key,st){window.V3D.run(true);if(S.tour&&!S.tour.sw)stopTour();const tok=S.tok=(S.tok||0)+1;hlOff();if(S.g){pin(S.r);S.sc.remove(S.g);freeTree(S.g)}S.err=0;window.V3D.fail=0;const of=host.querySelector('.s-fail');if(of)of.remove();
  lay.innerHTML='';info.hidden=true;cap._k='';S.sel=null;S.L=null;S.up=null;S.anim=null;S.steps=null;S.key=key;S.st=st||'';seed=7;const g=new T.Group();S.g=g;let res=null;const ak=ALT[key+'|'+(st||'')],bk=ak&&MODELS[ak]?ak:key;
  if(bk===key&&window.REAL&&REAL.has(key)){ld.hidden=false;try{res=await REAL.build(key,st,g)}catch(e){res=null;while(g.children.length)g.remove(g.children[0])}if(tok===S.tok)ld.hidden=true}
  if(tok!==S.tok){freeTree(g);return}
  if(!res){const md=MODELS[bk]||MODELS.cell_animal;res=md.build(g,st,!S.tour);if(res&&res.then){ld.hidden=false;try{res=await res}catch(e){console.warn(e);res={labels:[]}}if(tok!==S.tok){freeTree(g);return}ld.hidden=true}res.name=res.name||md.n;res.view=res.view||md.view}
  if(!res.lit&&window.R3D!=='real')res.lit=.66;if(res.lead==null&&LEADK.has(key))res.lead=1;
  S.anim=res.anim||null;S.steps=res.steps||null;S.prog=0;S.play=!!S.anim;
  S.sc.add(g);S.up=res.update;{const k=res.lit?(LITE?Math.min(1,res.lit*1.3):res.lit):1;LT.forEach(([l,i],j)=>l.intensity=i*k*(res.flat&&(j===2||j===4)?.35:1))}
  const isR=window.R3D==='real';S.r.toneMapping=isR?T.ACESFilmicToneMapping:T.NoToneMapping;
  if(isR){try{HR.apply(g)}catch(e){console.warn(e)}}
  if(!isR&&(!res.noViv||/^(kcut|nephs|nephron)$/.test(key)))VIVID(g);if(!isR&&NATK.has(bk))NAT(g,NATM.has(bk),NATS.has(bk));const dress=q=>{if(LITE)liteMat(q);q.traverse(o=>{if(!isR&&o.material&&o.material.isMeshStandardMaterial){o.material.envMapIntensity=.5*(res.lit||1)}if(o.material&&o.material.emissive){o.userData.em=o.material.emissive.getHex();o.userData.ei=o.material.emissiveIntensity}})};dress(g);
  const bb=new T.Box3().setFromObject(g),c=bb.getCenter(new T.Vector3()),sz=bb.getSize(new T.Vector3()).length();
  g.position.sub(c);g.traverse(o=>{if(o.material&&o.material.clippingPlanes&&o.userData.clipX!=null)o.material.clippingPlanes[0].constant=o.userData.clipX+g.position.x});
  const bx=bb.getSize(new T.Vector3());const tg=res.focus?res.focus.p.clone().add(g.position):new T.Vector3();S.moved=false;S.fw=res.fw;S.fwi=0;
  S.fit=()=>{if(res.focus){const d=new T.Vector3(...(res.view||[0,.12,1])).normalize().multiplyScalar(res.focus.d*Math.max(1,Math.min(bx.y>bx.x*1.35?1.12:1.75,1.2/S.cam.aspect))*(res.fw&&S.cam.aspect<1.3?res.fw[S.fwi||0]||1:1));S.cam.position.copy(tg).add(d)}else{
    /* телефонда биік модельдің (қаңқа, дене) төбесі жоғарғы түймелердің астында қалмауы керек */const tall=W()<600&&bx.y>bx.x*1.3;tg.y=tall?bx.y*.07:0;
    const dir=new T.Vector3(...(res.view||[0,.12,1])).normalize();const vf=S.cam.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*S.cam.aspect);
    const hw=Math.max(bx.x,bx.z)/2,hh=bx.y/2+Math.abs(dir.y)*Math.max(bx.x,bx.z)*.35,dp=Math.min(bx.x,bx.z)*.3;
    const fill=res.fill||(S.cam.aspect<1?.92:.8);const d=Math.max(hh/Math.tan(vf),hw/Math.tan(hf)*(S.cam.aspect>1.2?1.12:1))/fill+dp;
    S.cam.position.copy(dir.multiplyScalar(Math.max(d,1.5)*(tall?1.1:1))).add(tg)}S.cam.lookAt(tg);if(S.ctl){S.ctl.target.copy(tg);S.ctl.update()}};
  S.fit();S.dirty=12;if(S.ctl){S.ctl.autoRotate=S.rot!==false&&!res.still&&!LITE;S.ctl.autoRotateSpeed=S.anim?.5:1.2;S.ctl.update()}
  const mkL=(lb,i)=>{const b=document.createElement('button');b.className='lbl'+(lb.dis?' dis':'');b.type='button';b.innerHTML='<i data-n="'+(i+1)+'"></i><span></span>';b.querySelector('span').textContent=lb.t[S.lang];b.setAttribute('aria-label',lb.t[S.lang]);
   b.onclick=()=>{if(S.quiz){S.quiz(i,lb);return}if(S.sel)hl(S.sel,false);if(S.sel===lb){S.sel=null;info.hidden=true;b.classList.remove('on');return}lay.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));S.sel=lb;hl(lb,true);b.classList.add('on');info.hidden=false;info.innerHTML='<b></b><p></p>';info.querySelector('b').textContent=lb.t[S.lang];info.querySelector('p').textContent=lb.info?lb.info[S.lang]:(S.lang?'Найдите эту часть на модели и назовите её функцию.':'Осы бөлікті модельден тауып, қызметін атаңыз.');if(window.SPEAK){const sb=document.createElement('button');sb.className='spk';sb.type='button';sb.setAttribute('aria-label','listen');sb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>';sb.onclick=e=>{e.stopPropagation();window.SPEAK(info.querySelector('b').textContent+'. '+info.querySelector('p').textContent)};info.appendChild(sb);if(window.VOICE){const vb=VOICE.button(info.querySelector('b').textContent+'. '+info.querySelector('p').textContent);vb.classList.add('in3d');info.appendChild(vb)}}};
   lay.appendChild(b);lb.el=b;return lb};S.L=res.labels.map(mkL);
  S.lead=!!res.lead;S.flat=!!res.flat;lay.classList.toggle('lead',S.lead);S.name=res.name;S.real=!!res.real;size();if(window.V3D.fail){const f=document.createElement('button');f.type='button';f.className='s-fail btn s';f.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:6';f.textContent=S.lang?'Модель не загрузилась. Повторить':'Модель жүктелмеді. Қайталау';f.onclick=()=>set(key,st);host.appendChild(f)}
   /* res.more – қалған қадамдарын модель экранға шыққан соң салады: бірінші көрініс күттірмейді */
   S.more=res.more?res.more({live:()=>tok===S.tok,wait:b=>{if(tok===S.tok)ld.hidden=!b},add(q,labs){if(isR)try{HR.apply(q)}catch(e){}dress(q);labs.forEach(lb=>S.L.push(mkL(lb,S.L.length)));if(S.quiz)quiz(S.quiz);S.legL=null;S.dirty=12;size()}}).catch(e=>console.warn(e)).then(()=>{if(tok===S.tok){S.more=null;ld.hidden=true}}):null}
 const v=new T.Vector3();let vis=true;const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting});io.observe(host);

 {const rc=new T.Raycaster(),pv=new T.Vector2();let dn=null;S.pdn=e=>{dn=[e.clientX,e.clientY]};
  S.pup=e=>{const cv=S.r.domElement;if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6||!S.g||!S.L||!S.L.length||S.tour)return;const r=cv.getBoundingClientRect();pv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(pv,S.cam);
   const hits=rc.intersectObject(S.g,true).filter(h=>h.object.visible&&!(h.object.material&&h.object.material.opacity<.05));if(!hits.length)return;const H0=hits[0];
   const own=o=>S.L.find(lb=>lb._v!==false&&hlMeshes(lb).includes(o));const op=o=>{const mt=[].concat(o.material||[])[0];return mt?(mt.transparent?mt.opacity:1):1};let best=null;for(const h of hits){const lb=own(h.object);if(lb&&op(h.object)>=.55){best=lb;break}}if(!best)for(const h of hits){const lb=own(h.object);if(lb){best=lb;break}}
   if(!best){let bd=1e9;const R=S.cam.position.distanceTo(H0.point)*.16;S.L.forEach(lb=>{if(lb._v===false||(lb.el&&lb.el.style.visibility==='hidden'))return;const d=wp(lb).distanceTo(H0.point);if(d<bd){bd=d;best=lb}});if(bd>R)best=null}
   if(best&&best.el&&S.sel!==best)best.el.click()};
  function wp(lb){const v=new T.Vector3();if(lb.p.isObject3D)lb.p.getWorldPosition(v);else{v.copy(lb.p);S.g.localToWorld(v)}return v}}
 const t0=performance.now();let raf;
 let lt=performance.now(),lastR=0,acc=0,nf=0;S.dirty=10;S.good=0;S.err=0;const OFF=[];const wake=()=>{S.dirty=Math.max(S.dirty||0,4)};
 function bind(){OFF.splice(0).forEach(f=>f());const c=S.r.domElement,on=(e,f,o)=>{c.addEventListener(e,f,o);OFF.push(()=>c.removeEventListener(e,f,o))};['pointermove','pointerdown','wheel','touchmove'].forEach(e=>on(e,wake,{passive:true}));on('pointerdown',S.pdn,{passive:true});on('pointerup',S.pup,{passive:true});
  on('webglcontextlost',e=>{e.preventDefault();if(S.dead)return;window.V3D.lost++;S.lost=1;ld.hidden=false;clearTimeout(S.lt);S.lt=setTimeout(revive,2500)});
  on('webglcontextrestored',()=>{if(S.dead)return;clearTimeout(S.lt);S.r._env=null;(S.r.info.programs||[]).length=0;after()})}
 /* Видеокарта контексті жоғалса (тақтада жиі себеп) – көрініс сол жерінен өзі қалпына келеді */
 function after(){S.lost=0;ld.hidden=true;S.q=Math.min(S.q,.8);S.err=0;env();S.sc.traverse(o=>[].concat(o.material||[]).forEach(m=>{if(m)m.needsUpdate=true}));size();S.dirty=12}
 function revive(){if(S.dead||!S.lost)return;S.tries=(S.tries||0)+1;const old=S.r,tg=S.ctl?S.ctl.target.clone():null,ar=S.ctl&&S.ctl.autoRotate,sp=S.ctl?S.ctl.autoRotateSpeed:1.2;let n=null;try{n=mkR();if(n.getContext().isContextLost())n=null}catch(e){n=null}
  if(!n){if(S.tries<8)S.lt=setTimeout(revive,3000);return}
  OFF.splice(0).forEach(f=>f());if(S.ctl)S.ctl.dispose();S.r=n;n.localClippingEnabled=true;n.toneMapping=old.toneMapping;n.toneMappingExposure=1;old.domElement.replaceWith(n.domElement);try{old.dispose()}catch(e){}mkCtl();if(S.ctl){S.ctl.target.copy(tg);S.ctl.autoRotate=ar;S.ctl.autoRotateSpeed=sp;S.ctl.update()}bind();after()}
 bind();
 /* Құрылғы баяу екені өлшеніп анықталса – жеңіл режимге өзі ауысады (қайта жүктемей) */
 function goLite(){if(LITE)return;try{if(localStorage.getItem('bs_lite')!==null)return;localStorage.setItem('bs_auto','1')}catch(e){}LITE=true;window.__LITE=true;window.V3D.slow=true;if(S.g)liteMat(S.g);if(S.ctl&&!S.tour)S.ctl.autoRotate=false;S.q=.8;size()}
 /* Телефонда жазулар модельді жаппауы үшін: модель үстінде тек нөмірлер, атаулары сахнаның астындағы тізімде */
 function numMode(){if(!S.L)return;const n=W()<600&&S.L.length>2&&!S.quiz&&!host.closest('.pmain,.presw,#fst,.g-fst')&&!document.fullscreenElement;if(n!==!!S.num){S.num=n;lay.classList.toggle('num',n);S.L.forEach(lb=>{lb._s=lb._v=lb._n=lb._dy=lb._ov=lb._mw=lb._t=null;lb.el.classList.remove('L');lb.el.style.visibility=''})}if(!S.leg&&n){S.leg=document.createElement('div');S.leg.className='nleg';host.after(S.leg)}if(S.leg){if(n&&S.legL!==S.L){S.legL=S.L;S.leg.innerHTML='';S.L.forEach((lb,i)=>{const c=document.createElement('button');c.type='button';c.innerHTML='<b>'+(i+1)+'</b><span></span>';if(lb.dis)c.className='dis';c.onclick=()=>lb.el.click();S.leg.appendChild(c);lb._n=null})}const hd=!n||!S.show;if(S.leg.hidden!==hd)S.leg.hidden=hd;if(n)S.L.forEach((lb,i)=>{const c=S.leg.children[i],t=lb.t[S.lang];if(c._t!==t){c._t=t;c.lastChild.textContent=t}const on=lb.el.classList.contains('on');if(c._o!==on){c._o=on;c.classList.toggle('on',on)}})}}
 /* Белгі қозғалып жүрген бөлшектерге (InstancedMesh) қатысты болса, нүктесі ең жақын бөлшекке жабысып, соңынан ереді */
 const pM=new T.Matrix4(),pV=new T.Vector3(),pG=new T.Matrix4();
 function pinTick(dt){if(!S.L||!S.g)return;let inv=0;for(const lb of S.L){if(lb.pin===0||!lb.h||!lb.h.length)continue;if(lb.pin==null){lb.pin=(!lb.p.isObject3D||lb.p.userData.auto)&&lb.h.every(m=>m&&m.isInstancedMesh)?1:0;if(!lb.pin)continue;if(lb.el)lb.el.classList.add('pn');lb.a=lb.p.isObject3D?lb.p:null;lb.p0=lb.a?new T.Vector3():lb.p.clone();lb.p=new T.Vector3()}
   if((lb.on||lb.sh)&&!onV(lb,S.prog||0)){lb.pi=null;continue}if(!inv){S.g.updateMatrixWorld();pG.copy(S.g.matrixWorld).invert();inv=1}if(lb.a)lb.a.getWorldPosition(lb.p0).applyMatrix4(pG);
   const get=(m,i)=>{m.getMatrixAt(i,pM);const e=pM.elements,k=Math.hypot(e[0],e[1],e[2]);if(!(k>1e-3))return 0;pV.setFromMatrixPosition(pM).applyMatrix4(m.matrixWorld).applyMatrix4(pG);return k};const seen=m=>{for(let o=m;o&&o!==S.g;o=o.parent)if(!o.visible)return false;return true};
   let c=lb.pi,k=c&&seen(c.m)?get(c.m,c.i):0;if(!k||k<c.k*.4||pV.distanceTo(lb.p0)>Math.max(.55,c.d+.3)){let bd=1e9,b=null;for(const m of lb.h){if(!seen(m))continue;let mx=0;for(let i=0;i<m.count;i++)mx=Math.max(mx,get(m,i));for(let i=0;i<m.count;i++){const q=get(m,i);if(q<mx*.5||!q)continue;const d=pV.distanceTo(lb.p0);if(d<bd){bd=d;b={m,i,k:q,d}}}}const jump=!lb.pi;lb.pi=b;if(!b){lb.p.copy(lb.p0);continue}get(b.m,b.i);if(jump){lb.p.copy(pV);continue}}
   lb.p.lerp(pV,1-Math.exp(-18*(dt||.016)))}}
 function loop(){raf=requestAnimationFrame(loop);const now=performance.now();if(S.lost){lt=now;return}if(LITE&&now-lt<30)return;const dt=Math.min(.1,(now-lt)/1000);lt=now;if(!vis||document.hidden)return;const t=(now-t0)/1000;
  const camMoved=S.ctl?S.ctl.update():false;const busy=camMoved||S.anim||S.up||(S.ctl&&S.ctl.autoRotate)||(!S.ctl&&S.g&&S.rot!==false)||(S.dirty>0);if(!busy&&now-lastR<300)return;lastR=now;if(S.dirty>0)S.dirty--;
  if(busy){acc+=dt;if(++nf>=45){const avg=acc/nf;acc=0;nf=0;if(avg>.05){S.good=0;if(S.q>.45){if(S.up1){S.cap=S.q/1.12;S.up1=0}S.q*=.8;size()}S.bad=(S.bad||0)+1;if(S.bad>=3&&!document.hidden)goLite()}else{S.bad=0;if(avg<.02&&S.q<(S.cap||1)&&++S.good>=4){S.good=0;S.up1=1;S.q=Math.min(S.cap||1,S.q*1.12);size()}}}}else{acc=0;nf=0}
  if(S.up)try{S.up(t)}catch(e){if(!S.err++)console.warn(e)}if(S.anim){const end=(S.steps||[0]).length-1+.7;if(S.play){S.prog=Math.min(end,S.prog+dt*.22);if(S.prog>=end)S.play=false}try{S.anim(S.prog,t)}catch(e){}if(S.fw&&!S.moved){const q=Math.floor(S.prog+1e-4);if(q!==S.fwi){S.fwi=q;if(S.cam.aspect<1.3&&S.fit)S.fit()}}if(S.onprog)S.onprog(S.prog,S.play)}if(!S.ctl&&S.g&&S.rot!==false)S.g.rotation.y+=.004;if(S.show)try{pinTick(dt)}catch(e){if(!S.err++)console.warn(e)}hlTick(t);try{S.r.render(S.sc,S.cam)}catch(e){if(!S.err++)console.warn(e)}
  if(S.anim&&S.steps){const i=Math.max(0,Math.min(S.steps.length-1,Math.floor(S.prog)));const k=i+'_'+S.lang;if(cap._k!==k){cap._k=k;const st=S.steps[i];cap.innerHTML='<b>'+(i+1)+'/'+S.steps.length+'</b><span></span>';cap.querySelector('span').textContent=Array.isArray(st)?st[S.lang]:String(st);}cap.hidden=!info.hidden||S.capOff}else cap.hidden=true;
  numMode();
  if(S.show&&S.L&&S.num){const w=W(),h=H(),placed=[];const camd=S.cam.position.length();S.L.forEach((lb,i)=>{let vis=true;const pv=S.prog||0;if(lb.on||lb.sh)vis=onV(lb,pv);if((lb.from!=null&&pv<lb.from)||(lb.to!=null&&pv>=lb.to+1))vis=false;if(lb._n!==vis){lb._n=vis;lb.el.style.visibility=vis?'':'hidden';lb.el.style.pointerEvents=vis?'':'none';lb._v=null;S.leg.children[i].hidden=!vis;S.ren=1}if(!vis)return;
    if(lb.p.isObject3D)lb.p.getWorldPosition(v);else{v.copy(lb.p);S.g.localToWorld(v)}const depth=v.clone().applyMatrix4(S.cam.matrixWorldInverse).z;v.project(S.cam);let x=Math.max(14,Math.min(w-14,(v.x*.5+.5)*w)),y=Math.max(60,Math.min(h-14,(-v.y*.5+.5)*h));
    const X=x,Y=y;for(let k=0;k<17&&placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<23);k++){const a=k*Math.PI/4,q=k<8?17:27;x=Math.max(14,Math.min(w-14,X+Math.cos(a)*q));y=Math.max(60,Math.min(h-14,Y+Math.sin(a)*q))}placed.push([x,y]);
    lb.el.style.transform=`translate(${x}px,${y}px)`;lb.el.style.opacity=(!S.flat&&-depth>camd+Math.max(.4,camd*.06)&&lb!==S.sel)?.4:1});if(S.ren){S.ren=0;let n=0;S.L.forEach((lb,i)=>{if(!lb._n)return;n++;const d=lb.el.querySelector('i');if(d)d.dataset.n=n;S.leg.children[i].firstChild.textContent=n})}}
  else if(S.show&&S.L&&!S.lead){const w=W(),h=H(),placed=[],lh=w<600?20:24;const camd=S.cam.position.distanceTo(S.ctl?S.ctl.target:v.set(0,0,0));const order=S.L.slice().sort((a,b)=>(b===S.sel)-(a===S.sel)||(b.dis||0)-(a.dis||0));
   order.forEach(lb=>{if(lb.on||lb.sh){const pv=S.prog||0,vis=onV(lb,pv);if(lb._v!==vis){lb._v=vis;lb.el.style.visibility=vis?'':'hidden'}if(!vis)return}if(lb.p.isObject3D)lb.p.getWorldPosition(v);else{v.copy(lb.p);S.g.localToWorld(v)}const depth=v.clone().applyMatrix4(S.cam.matrixWorldInverse).z;v.project(S.cam);let x=(v.x*.5+.5)*w,y=(-v.y*.5+.5)*h;
    const early=(lb.from!=null&&S.prog<lb.from)||(lb.to!=null&&S.prog>=lb.to+1);if(early||v.z>1){lb.el.style.opacity=0;lb.el.style.pointerEvents='none';return}
    if(lb._t!==lb.el.textContent){lb._t=lb.el.textContent;lb._w=lb.el.offsetWidth||120}const lw=lb._w;y=Math.max(54,Math.min(h-14,y));
    const fits=L=>L?x-lw>=4:x+lw<=w-4,box=L=>L?[x-lw,x]:[x,x+lw],clash=L=>{const b=box(L);return placed.some(p=>b[0]<p[1]+6&&b[1]>p[0]-6&&Math.abs(p[2]-y)<lh)};
    let L=lb.side!=null?lb.side<0:x<w*.5;if(!fits(L)&&fits(!L))L=!L;let hit=false;if(!S.quiz&&clash(L)){if(fits(!L)&&!clash(!L))L=!L;else hit=true}if(!fits(L)){x=L?Math.max(x,lw+4):Math.min(x,w-lw-4)}
    lb.el.style.transform=`translate(${x}px,${y}px)`;if(lb._s!==L){lb._s=L;lb.el.classList.toggle('L',L)}if(!hit){const b=box(L);placed.push([b[0],b[1],y])}
    lb.el.style.opacity=hit?0:(-depth>camd+.4)?.4:1;lb.el.style.pointerEvents=hit?'none':''})}
  else if(S.show&&S.L){const w=W(),h=H(),placed=[],gx=w<600?100:130;const order=S.L.slice().sort((a,b)=>(b===S.sel)-(a===S.sel)||(b.dis||0)-(a.dis||0));order.forEach(lb=>{if(lb.on||lb.sh){const pv=S.prog||0,vis=onV(lb,pv);if(lb._v!==vis){lb._v=vis;lb.el.style.visibility=vis?'':'hidden'}if(!vis)return}if(lb.p.isObject3D)lb.p.getWorldPosition(v);else{v.copy(lb.p);S.g.localToWorld(v)}const depth=v.clone().applyMatrix4(S.cam.matrixWorldInverse).z;v.project(S.cam);const x=(v.x*.5+.5)*w,y=(-v.y*.5+.5)*h;lb.el.style.transform=`translate(${x}px,${y}px)`;const sideL=(lb.side!=null?lb.side<0:x<w*.5);if(lb._s!==sideL){lb._s=sideL;lb.el.classList.toggle('L',sideL)}let sx=x;if(S.lead){const col=sideL?Math.min(x-30,w*(w<600?.2:.24)):Math.max(x+30,w*(w<600?.8:.76));const mw=Math.max(w<600?62:90,Math.min(340,(sideL?x:w-x)-40));if(!lb._mw||Math.abs(lb._mw-mw)>8){lb._mw=mw;const sp=lb.el.querySelector('span');sp.style.minWidth='min-content';sp.style.maxWidth=mw+'px';lb._w=sp.offsetWidth||0;lb._h=sp.offsetHeight||24}const sw=lb._w;let ll=Math.abs(col-x);ll=Math.min(ll,sideL?x-10-sw:w-10-sw-x);ll=Math.max(22,ll);lb.el.style.setProperty('--ll',ll+'px');sx=sideL?x-ll:x+ll;const ov=Math.round(Math.max(0,sideL?sw+6-sx:sx+sw+6-w));if(lb._ov!==ov+(sideL?.5:0)){lb._ov=ov+(sideL?.5:0);const sp=lb.el.querySelector('span');sp.style.marginLeft=sideL?'':-ov+'px';sp.style.marginRight=sideL?-ov+'px':''}}const camd=S.cam.position.length();const early=(lb.from!=null&&S.prog<lb.from)||(lb.to!=null&&S.prog>=lb.to+1);let hit=early,dy=0;if(!early&&!S.quiz){const bad=q=>y+q<16||y+q>h-16||placed.some(p=>Math.abs(p[0]-sx)<gx&&Math.abs(p[1]-y-q)<(S.lead?Math.max(26,(p[2]+(lb._h||24))/2+2):22));/* орын бос болмаса, жазу сәл жоғары не төмен жылжиды, сызығы қисаяды *//* жоғарғы түймелердің астында қалмасын */const m0=58+(lb._h||24)/2-y,T0=w>=600&&m0>0&&y>=16?[m0,m0+29,m0+58]:w<600?[0,28,-28]:[0,29,-29,58,-58,87,-87];const f=T0.find(q=>!bad(q));if(f==null)hit=true;else dy=f}if(!hit)placed.push([sx,y+dy,lb._h||24]);if(S.lead&&lb._dy!==dy){lb._dy=dy;const ll=parseFloat(lb.el.style.getPropertyValue('--ll'))||22,e=lb.el.style;e.setProperty('--dy',dy+'px');e.setProperty('--sk',(Math.atan2(dy,ll)*(sideL?-1:1))+'rad');e.setProperty('--sl',Math.hypot(ll,dy)/ll)}lb.el.style.opacity=hit?0:(!S.flat&&-depth>camd+Math.max(.4,camd*.06))?.35:1;lb.el.style.pointerEvents=hit?'none':''})}}
 loop();
 function quiz(fn){S.quiz=fn;if(S.sel){hl(S.sel,false);S.sel=null}info.hidden=true;(S.L||[]).forEach(lb=>{lb.el.classList.remove('on');lb.el.classList.toggle('q',!!fn);lb.el.querySelector('span').textContent=fn?'?':lb.t[S.lang]})}
 /* Ойын сұраған бөлік көрініп тұрмаса, ол көрінетін қадамға ауысады; stepOf – сол қадамның орны */
 const stepOf=lb=>lb.sh?lb.sh[0]:lb.on?Math.max(0,lb.on[0]):lb.from!=null?lb.from:0;
 function aim(lb){S.play=false;if(!S.anim||!lb)return;const p=S.prog||0,ok=lb.on||lb.sh?onV(lb,p):!((lb.from!=null&&p<lb.from)||(lb.to!=null&&p>=lb.to+1));if(ok)return;const a=stepOf(lb),e=lb.on?lb.on[1]:lb.to!=null&&!lb.sh?lb.to+1:a+1;S.prog=Math.min(a+.55,(a+e)/2,(S.steps||[0]).length-.05);S.dirty=4}
 function flash(lb,ok){lb.el.classList.add('on');lb.el.querySelector('span').textContent=lb.t[S.lang];hl(lb,true);setTimeout(()=>{hl(lb,false);lb.el.classList.remove('on');if(S.quiz&&!ok)lb.el.querySelector('span').textContent='?'},1200)}

 /* ▶ Түсіндіру: Mozaik 3D сияқты дауыстық саяхат (кіріспе → әр белгі → анимация қадамдары) */
 const J=(a,b)=>b?String(a).replace(/[.\s:;–-]+$/,'')+'. '+b:String(a);
 function tourTexts(){const md=MODELS[S.key]||{};let sts=[];try{sts=(window.REAL&&REAL.has(S.key))?REAL.states(S.key):(md.states||[])}catch(e){}const st=sts.find(x=>x.id===S.st);const nm=S.name||md.n||['',''];const d=(st&&st.d)||md.about||null;
  const segs=[{t:[J(nm[0],d&&d[0]),J(nm[1],d&&d[1])]}];
  (S.L||[]).forEach(lb=>{if(lb.dis&&!(st&&!st.v))return;segs.push({lb,t:[J(lb.t[0],lb.info&&lb.info[0]),J(lb.t[1],lb.info&&lb.info[1])]})});
  if(S.anim&&S.steps)S.steps.forEach((x,i)=>{if(Array.isArray(x))segs.push({step:i,t:x})});return segs}
 function pickVoice(l){try{const vs=speechSynthesis.getVoices();return vs.find(v=>v.lang&&v.lang.toLowerCase().startsWith(l))||null}catch(e){return null}}
 function say(t){const tx=t[S.lang]||t[0];const T0=S.tour;let skipR;const sk=new Promise(r=>{skipR=r;if(T0)T0.skip=r});
  const job=(async()=>{let ok=false;try{if(window.VOICE&&VOICE.playWait)ok=await VOICE.playWait(tx)}catch(e){}if(ok)return;
   const vc=pickVoice(S.lang?'ru':'kk');const est=Math.max(2500,tx.length*(S.lang?62:70));
   if(!vc){await new Promise(r=>setTimeout(r,est));return}
   await new Promise(r=>{try{const u=new SpeechSynthesisUtterance(tx);u.voice=vc;u.lang=vc.lang;u.rate=.95;u.onend=r;u.onerror=r;speechSynthesis.cancel();speechSynthesis.speak(u);setTimeout(r,est*1.6)}catch(e){setTimeout(r,est)}})})();
  return Promise.race([job,sk]).then(()=>{if(T0)T0.skip=null;try{if(window.VOICE)VOICE.stop();speechSynthesis.cancel()}catch(e){}})}
 function fly(p,dist,ms){const t0=performance.now(),a0=S.ctl.target.clone(),c0=S.cam.position.clone(),dir=c0.clone().sub(a0).normalize(),d0=c0.distanceTo(a0),a1=p.clone(),c1=a1.clone().add(dir.multiplyScalar(dist||d0));
  return new Promise(r=>{function st(){const k=Math.min(1,(performance.now()-t0)/ms),e=k*k*(3-2*k);S.ctl.target.lerpVectors(a0,a1,e);S.cam.position.lerpVectors(c0,c1,e);S.dirty=3;if(k<1&&!(S.tour&&S.tour.stop))requestAnimationFrame(st);else r()}st()})}
 function wpos(lb){const v=new T.Vector3();if(lb.p.isObject3D)lb.p.getWorldPosition(v);else{v.copy(lb.p);S.g.localToWorld(v)}return v}
 async function tour(onEnd){if(S.tour)return;const T0={stop:false,a:S.ctl.target.clone(),c:S.cam.position.clone(),rot:S.ctl.autoRotate};S.tour=T0;S.ctl.autoRotate=false;S.play=false;if(S.more)await S.more;
  const d0=S.cam.position.distanceTo(S.ctl.target);const segs=tourTexts(),K0=S.key+'|'+S.st;
  try{for(const sg of segs){if(T0.stop)break;
   if(sg.lb){const lb=sg.lb;if(lb.on||lb.sh){S.prog=(lb.sh?(lb.sh.length>1?lb.sh[1]:lb.sh[0]):lb.on[0])+.55;S.play=false;if(S.anim)try{S.anim(S.prog,0)}catch(e){}}if(S.sel!==lb&&lb.el)lb.el.click();await fly(wpos(lb),d0*.62,1100)}
   else if(sg.step!=null){if(S.sel&&S.sel.el)S.sel.el.click();await fly(T0.a,d0,900);S.prog=sg.step;S.play=true}
   else{info.hidden=false;info.innerHTML='<b></b><p></p>';info.querySelector('b').textContent=(S.name||['',''])[S.lang];info.querySelector('p').textContent=sg.t[S.lang].replace(/^[^.]*\.\s*/,'')}
   if(T0.stop)break;await say(sg.t);if(T0.stop)break;await new Promise(r=>setTimeout(r,350))}}catch(e){console.warn(e)}
  try{if(window.VOICE)VOICE.stop();speechSynthesis.cancel()}catch(e){}if(K0!==S.key+'|'+S.st){S.tour=null;if(onEnd)onEnd();return}if(S.sel&&S.sel.el)S.sel.el.click();info.hidden=true;await fly(T0.a,0,900);S.cam.position.copy(T0.c);S.ctl.autoRotate=T0.rot;S.dirty=4;S.tour=null;if(onEnd)onEnd()}

 /* Толық сабақ түсіндірмесі (3–5 мин): сегменттер [f,kz,ru]; f: '' жалпы көрініс, '@key|state' модель ауыстыру, '#n' анимация қадамы, 'Белгі' – сол бөлікке камера, '>' арқылы біріктіруге болады */
 function findLb(q){if(!S.L||!q)return null;const s=q.toLowerCase();return S.L.find(lb=>lb.t[0].toLowerCase()===s)||S.L.find(lb=>lb.t[0].toLowerCase().includes(s))||S.L.find(lb=>lb.t[1].toLowerCase().includes(s))||null}
 async function lecture(segs,opt,onEnd){if(S.tour)return;opt=opt||{};const T0={stop:false,lect:1,rot:S.ctl.autoRotate};S.tour=T0;S.ctl.autoRotate=false;S.play=false;if(S.more)await S.more;
  let home={a:S.ctl.target.clone(),c:S.cam.position.clone()},d0=S.cam.position.distanceTo(S.ctl.target);
  const sub=document.createElement('div');sub.className='lsub';sub.innerHTML='<div class="lsub-b"><b></b><button type="button" class="lsk" aria-label="next">⏭</button></div><p></p><i><u></u></i>';host.appendChild(sub);
  sub.querySelector('.lsk').onclick=e=>{e.stopPropagation();if(T0.skip)T0.skip()};
  const N=segs.length;S.cam.setViewOffset(100,100,0,12,100,100);S.dirty=4;
  try{for(let i=0;i<N;i++){if(T0.stop)break;const [f0,kz,ru]=segs[i];let f=f0||'';
    sub.querySelector('b').textContent=(i+1)+' / '+N;sub.querySelector('p').textContent=S.lang?ru:kz;sub.querySelector('u').style.width=((i+1)/N*100)+'%';
    for(const part of f.split('>')){const p=part.trim();
     if(p[0]==='@'){const [k,s]=p.slice(1).split('|');if(k!==S.key||(s||'')!==S.st){if(S.sel&&S.sel.el)S.sel.el.click();T0.sw=1;try{opt.go?await opt.go(k,s||''):await set(k,s||'')}catch(e){console.warn(e)}T0.sw=0;if(T0.stop)break;S.ctl.autoRotate=false;await new Promise(r=>setTimeout(r,400));home={a:S.ctl.target.clone(),c:S.cam.position.clone()};d0=S.cam.position.distanceTo(S.ctl.target)}}
     else if(p[0]==='#'){if(S.sel&&S.sel.el)S.sel.el.click();await fly(home.a,d0,700);S.prog=+p.slice(1);S.play=!!S.anim}
     else if(p){const lb=findLb(p);if(lb){if(lb.on||lb.sh){S.prog=(lb.sh?(lb.sh.length>1?lb.sh[1]:lb.sh[0]):lb.on[0])+.55;S.play=false;if(S.anim)try{S.anim(S.prog,0)}catch(e){}}if(S.sel!==lb&&lb.el)lb.el.click();await fly(wpos(lb),d0*.6,1000)}}
     else{if(S.sel&&S.sel.el)S.sel.el.click();info.hidden=true;await fly(home.a,d0,900)}}
    if(T0.stop)break;info.hidden=true;await say([kz,ru]);if(T0.stop)break;await new Promise(r=>setTimeout(r,300))}}catch(e){console.warn(e)}
  try{if(window.VOICE)VOICE.stop();speechSynthesis.cancel()}catch(e){}sub.remove();try{S.cam.clearViewOffset()}catch(e){}if(S.sel&&S.sel.el)S.sel.el.click();info.hidden=true;S.ctl.autoRotate=T0.rot;S.dirty=4;S.tour=null;if(onEnd)onEnd()}
 function stopTour(){if(S.tour){S.tour.stop=true;if(S.tour.skip)S.tour.skip()}try{if(window.VOICE)VOICE.stop();speechSynthesis.cancel()}catch(e){}}
 return {set,quiz,flash,aim,stepOf,ready:()=>S.more||Promise.resolve(),tour,lecture,stopTour,tourTexts,touring:()=>!!S.tour,steps:()=>S.anim?S.steps:null,play(b){if(b&&S.prog>=S.steps.length-1+.69)S.prog=0;S.play=b},seek(p){S.prog=p;S.play=false},set onprog(f){S.onprog=f},list:()=>S.L||[],name:()=>S.name,real:()=>S.real,states:k=>(window.REAL&&REAL.has(k))?REAL.states(k):((MODELS[k]||{}).states||[]),lang(l){S.lang=l;if(S.L)S.L.forEach(lb=>{lb._w=0;lb.el.querySelector('span').textContent=lb.t[l];lb._mw=0})},labels(on){S.show=on;lay.hidden=!on;S.capOff=!on;S.dirty=4},spin(on){S.rot=on;if(S.ctl)S.ctl.autoRotate=on},parts:()=>S.L?S.L.map(l=>l.t):[],dispose(){if(S.dead)return;S.dead=1;S.tok=(S.tok||0)+1;stopTour();clearTimeout(S.lt);cancelAnimationFrame(raf);ro.disconnect();io.disconnect();OFF.splice(0).forEach(f=>f());if(S.ctl)S.ctl.dispose();try{hlOff();pin(S.r);S.sc.environment=null;freeTree(S.sc)}catch(e){}
  if(S.leg){S.leg.remove();S.leg=null}const r=S.r;window.V3D.run(false);r.domElement.remove();if(!REC&&!POOL.length&&!r.getContext().isContextLost()){r.setPixelRatio(1);r.setSize(2,2,false);r.renderLists.dispose();POOL.push(r)}else{if(r._env)r._env.dispose();r.dispose();try{r.forceContextLoss()}catch(e){}}host.innerHTML=''}};
};
})();

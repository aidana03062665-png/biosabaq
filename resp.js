/* Тыныс алу мүшелерінің эволюциясы: бір жасушалыдан адамға дейін бір 3D сахнада (салыстырмалы зоология) + өсімдіктердің тыныс алуы */
(function(){
const {T,V,PM,sph,cyl,tube}=NH;
const L=(kz,ru,p,h,info,side,on)=>({t:[kz,ru],p,h:h?[].concat(h):[],info:info||null,side,on});
const I=(kz,ru)=>[kz,ru];
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const O2=0x38bdf8,CO2=0x9ca3af,AIR=0xe0f2fe;
const op=(c,o,ex)=>PM(c,Object.assign({op:o,r:.4},ex||{}));
const ell=(g,c,p,s,o)=>{const m=sph(g,1,c,p,null,o);m.scale.set(s[0],s[1],s[2]);return m};
function gas(g,from,to,n,c,r,bend){const pts=[from,from.clone().lerp(to,.5).add(bend||V(0,0,0)),to];return NH2.flow(g,pts,n||5,c,r||.035)}
/* ---------- организмдер (әрқайсысы ~2.4 бірлік, ұзын осі x бойымен) ---------- */
const ORG=[];
// 1 амеба
ORG.push({n:I('Амеба (бір жасушалы)','Амёба (одноклеточное)'),o:I('Жасуша мембранасы','Клеточная мембрана'),
 d:I('Арнайы мүшесі жоқ: оттегі мен көмірқышқыл газы жасуша мембранасы арқылы диффузиямен өтеді','Специальных органов нет: кислород и углекислый газ проходят через клеточную мембрану путём диффузии'),
 b(g){const geo=new T.IcosahedronGeometry(1,5),P=geo.attributes.position;for(let i=0;i<P.count;i++){const v=V(P.getX(i),P.getY(i),P.getZ(i));const k=1+.22*Math.sin(v.x*3.1+v.y*2)+.15*Math.sin(v.z*4-v.y*2.7);P.setXYZ(i,v.x*k*1.15,v.y*k*.7,v.z*k*.9)}geo.computeVertexNormals();
  const body=new T.Mesh(geo,op(0x9be7c4,.45,{cc:.9}));g.add(body);const nuc=ell(g,0x6d4bb5,V(.1,0,0),[.28,.24,.24]);ell(g,0xc7f0d8,V(-.4,.1,.2),[.15,.15,.15],{op:.8});
  const fl=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2,out=V(Math.cos(a)*2,Math.sin(a)*1.3,.3),inn=V(Math.cos(a)*.6,Math.sin(a)*.35,.2);fl.push(i%2?gas(g,inn,out,3,CO2,.04):gas(g,out,inn,4,O2,.045))}
  return {l:[[I('Жасуша мембранасы','Клеточная мембрана'),V(.9,.55,.5),body],[I('Ядро','Ядро'),nuc.position.clone(),nuc]],a:(t,on)=>{body.scale.setScalar(1+.03*Math.sin(t*2));fl.forEach(f=>f.set(t*.35,on,1))}}}});
// 2 гидра
ORG.push({n:I('Гидра (ішекқуыстылар)','Гидра (кишечнополостные)'),o:I('Дененің бүкіл беті','Вся поверхность тела'),
 d:I('Екі қабатты дене (эктодерма, энтодерма): әр жасуша суда еріген оттегіні тікелей сіңіреді','Двуслойное тело (эктодерма, энтодерма): каждая клетка поглощает растворённый в воде кислород непосредственно'),
 b(g){const pts=[];for(let i=0;i<=20;i++){const t=i/20;pts.push(new T.Vector2(.32+.08*Math.sin(t*9)*(1-t)-.12*t*t,t*2.2-1.1))}
  const ecto=new T.Mesh(new T.LatheGeometry(pts,40),op(0xf6b3a1,.5,{ds:1}));ecto.rotation.z=-Math.PI/2;g.add(ecto);
  const endo=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p.x*.62,p.y)),32),op(0xe07a5f,.7,{ds:1}));endo.rotation.z=-Math.PI/2;g.add(endo);
  const tents=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const tp=[V(1.1,0,0),V(1.4,Math.cos(a)*.35,Math.sin(a)*.35),V(1.8,Math.cos(a)*.75,Math.sin(a)*.6),V(2.0,Math.cos(a)*1.0,Math.sin(a)*.8)];tents.push(tube(g,tp,.045,0xf6b3a1,{op:.8},24))}
  ell(g,0xc9a27e,V(-1.15,0,0),[.12,.3,.3]);
  const fl=[];for(let i=0;i<5;i++){const x=-.8+i*.4,s=i%2?1:-1;fl.push(gas(g,V(x,s*1.1,.4),V(x,s*.25,.1),3,O2,.04));if(i%2)fl.push(gas(g,V(x+.2,-s*.25,0),V(x+.3,-s*1.0,.4),3,CO2,.035))}
  return {l:[[I('Эктодерма','Эктодерма'),V(-.3,.33,.1),ecto],[I('Энтодерма','Энтодерма'),V(.3,.1,.15),endo],[I('Қармалауыштар','Щупальца'),V(1.8,.75,0),tents[0]]],a:(t,on)=>{tents.forEach((m,i)=>m.rotation.x=.08*Math.sin(t*1.5+i));fl.forEach(f=>f.set(t*.35,on,1))}}}});
// 3 жауын құрты
ORG.push({n:I('Жауын құрты (буылтық құрттар)','Дождевой червь (кольчатые черви)'),o:I('Ылғалды тері + қылтамырлар','Влажная кожа + капилляры'),
 d:I('Оттегі шырышпен ылғалданған тері арқылы терінің астындағы қылтамырларға өтеді; қан оны бүкіл денеге таратады','Кислород проходит через увлажнённую слизью кожу в подкожные капилляры; кровь разносит его по телу'),
 b(g){const segs=[];for(let i=0;i<22;i++){const x=-1.3+i*.12,r=.2*(1-Math.pow((i-10)/12,2)*.5);const m=ell(g,0xd9897a,V(x,0,0),[.075,r,r],{op:.55});segs.push(m)}
  ell(g,0xc26b5d,V(-.6,0,0),[.1,.235,.235],{op:.7});
  const dv=tube(g,[V(-1.3,.12,0),V(0,.15,0),V(1.3,.1,0)],.025,0xd11a2a,{},40),vv=tube(g,[V(-1.3,-.12,0),V(0,-.15,0),V(1.3,-.1,0)],.022,0xd11a2a,{},40);
  const caps=[];for(let i=0;i<10;i++){const x=-1.1+i*.25;caps.push(tube(g,[V(x,.15,0),V(x,.02,.18),V(x,-.15,0)],.011,0xe53945,{},16));tube(g,[V(x,.15,0),V(x,.02,-.18),V(x,-.15,0)],.011,0xe53945,{},16)}
  const fl=[];for(let i=0;i<5;i++){const x=-1+i*.5;fl.push(gas(g,V(x,.8,.5),V(x,.12,.15),3,O2,.04));fl.push(gas(g,V(x+.25,-.12,.15),V(x+.25,-.8,.5),3,CO2,.035))}
  return {l:[[I('Ылғалды тері','Влажная кожа'),V(.4,.18,.12),segs[14]],[I('Қылтамырлар','Капилляры'),V(-.35,.02,.18),caps[3]],[I('Арқа қан тамыры','Спинной сосуд'),V(.6,.15,0),dv]],
   a:(t,on)=>{segs.forEach((m,i)=>m.position.y=.04*Math.sin(t*2-i*.5));fl.forEach(f=>f.set(t*.35,on,1))}}}});
// 4 бунақденелі
ORG.push({n:I('Бунақденелілер (шегіртке)','Насекомые (кузнечик)'),o:I('Трахеялар','Трахеи'),
 d:I('Ауа тыныс тесіктері (стигмалар) арқылы тармақталған түтіктер – трахеяларға кіріп, тікелей жасушаларға жетеді. Қан газ тасымалдамайды','Воздух через дыхальца (стигмы) входит в ветвящиеся трубочки – трахеи и доходит прямо до клеток. Кровь газы не переносит'),
 b(g){const hd=ell(g,0x8bbf5a,V(1.15,.1,0),[.28,.32,.26],{op:.45}),th=ell(g,0x7fb04f,V(.55,.08,0),[.38,.33,.3],{op:.4}),ab=ell(g,0x93c565,V(-.55,0,0),[.85,.3,.28],{op:.35});
  [[.55,1],[.4,-1],[.7,1]].forEach(()=>{});for(let i=0;i<3;i++){const x=.35+i*.22;cyl(g,V(x,-.2,.2),V(x+.05,-.6,.4),.025,.02,0x6b8f3f);cyl(g,V(x,-.2,-.2),V(x+.05,-.6,-.4),.025,.02,0x6b8f3f)}
  cyl(g,V(.3,-.15,.2),V(-.4,.5,.42),.035,.025,0x6b8f3f);cyl(g,V(-.4,.5,.42),V(-.9,-.55,.5),.025,.018,0x6b8f3f);
  const tr=[];const main=tube(g,[V(1.1,.12,.12),V(.5,.15,.16),V(-.5,.12,.16),V(-1.3,.05,.1)],.03,0xf8fafc,{},40);tr.push(main);
  const spi=[];for(let i=0;i<7;i++){const x=.6-i*.27,p=V(x,.02,.28);const s=sph(g,.04,0x1f2937,p);spi.push(s);tube(g,[p,V(x,.06,.22),V(x,.14,.16)],.018,0xf8fafc,{},10);
   for(let k=0;k<3;k++){const q=V(x+(k-1)*.08,.14-(k+1)*.07,-.05+k*.08);tr.push(tube(g,[V(x,.14,.16),V(x+(k-1)*.04,.05,.05),q],.009,0xe2e8f0,{},10))}}
  const fl=spi.map((s,i)=>i%2?gas(g,V(s.position.x,.03,.2),V(s.position.x+.05,.4,.75),3,CO2,.03):gas(g,V(s.position.x,.45,.8),V(s.position.x,.02,.2),3,O2,.035));
  return {l:[[I('Тыныс тесігі (стигма)','Дыхальце (стигма)'),spi[2].position.clone(),spi[2]],[I('Трахеялар','Трахеи'),V(-.2,.13,.16),main],[I('Құрсақ','Брюшко'),V(-.9,-.1,.2),ab]],
   a:(t,on)=>{ab.scale.y=.3*(1+.06*Math.sin(t*3));fl.forEach(f=>f.set(t*.35,on,1))}}}});
// 5 балық
ORG.push({n:I('Балық','Рыба'),o:I('Желбезектер','Жабры'),
 d:I('Су ауыз арқылы кіріп, желбезек жапырақшаларын шайып, желбезек саңылауларынан шығады. Жапырақшалардағы қылтамырлар судағы оттегіні сіңіреді','Вода входит через рот, омывает жаберные лепестки и выходит через жаберные щели. Капилляры лепестков поглощают растворённый кислород'),
 b(g){const prof=[];for(let i=0;i<=24;i++){const t=i/24;prof.push(new T.Vector2(Math.max(.001,.5*Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),1.1)),t*2.4-1.2))}
  const body=new T.Mesh(new T.LatheGeometry(prof,40),op(0x9fb8c9,.33,{ds:1}));body.rotation.z=Math.PI/2;body.scale.set(1,1,.55);g.add(body);
  const tail=new T.Mesh(new T.ConeGeometry(.45,.5,3),PM(0x7d98ab,{op:.6}));tail.rotation.z=Math.PI/2;tail.scale.set(1,1,.2);tail.position.set(-1.35,0,0);g.add(tail);
  sph(g,.07,0x111827,V(1.0,.12,.15));
  const arches=[],fil=[];for(let k=0;k<4;k++){const x=.62-k*.08;const cu=[];for(let i=0;i<=8;i++){const a=-1.1+i/8*2.2;cu.push(V(x,Math.sin(a)*.32,Math.cos(a)*.18))}arches.push(tube(g,cu,.018,0xb91c1c,{},24));
   for(let i=1;i<8;i++){const p=cu[i];const m=cyl(g,p,p.clone().add(V(-.12,0,.02)),.012,.004,0xef4444);fil.push(m)}}
  const cover=ell(g,0x8aa3b6,V(.5,0,.2),[.2,.33,.05],{op:.25});
  const fl=[gas(g,V(1.7,.05,0),V(.7,0,.05),6,O2,.04,V(0,.05,0)),gas(g,V(.45,0,.12),V(.1,-.25,.55),5,CO2,.035)];
  return {l:[[I('Желбезек доғалары','Жаберные дуги'),arches[1].geometry.parameters.path.getPoint(.25),arches[1]],[I('Желбезек жапырақшалары (қылтамырлар)','Жаберные лепестки (капилляры)'),fil[10].position.clone(),fil],[I('Желбезек қақпағы','Жаберная крышка'),V(.5,-.28,.22),cover]],
   a:(t,on)=>{cover.rotation.y=.25*Math.sin(t*2.5);tail.rotation.y=.25*Math.sin(t*2.5);fl.forEach(f=>f.set(t*.35,on,1))}}}});
// 6 бақа
ORG.push({n:I('Бақа (қосмекенділер)','Лягушка (земноводные)'),o:I('Қапшық тәрізді өкпе + тері','Мешковидные лёгкие + кожа'),
 d:I('Өкпесі қарапайым қапшық – ішкі беті аз. Сондықтан ылғалды тері арқылы тыныс алу да маңызды (газдың жартысына жуығы). Ауаны ауыз қуысының түбімен «жұтады»','Лёгкие – простые мешки с малой внутренней поверхностью. Поэтому важно и кожное дыхание (около половины газообмена). Воздух нагнетается движениями дна ротовой полости'),
 b(g){const body=ell(g,0x6aa84f,V(-.1,0,0),[.85,.38,.55],{op:.35}),head=ell(g,0x6aa84f,V(.75,.05,0),[.4,.25,.45],{op:.35});
  sph(g,.1,0xf5d04a,V(.85,.27,.22));sph(g,.1,0xf5d04a,V(.85,.27,-.22));
  [[1,-1],[1,1]].forEach(([a,s])=>{tube(g,[V(-.7,-.1,.35*s),V(-1.2,-.25,.65*s),V(-.7,-.35,.95*s),V(-1.3,-.4,1.1*s)],.07,0x5d9a44,{},20);tube(g,[V(.35,-.15,.35*s),V(.6,-.4,.55*s),V(.75,-.42,.6*s)],.05,0x5d9a44,{},12)});
  const tr=tube(g,[V(.7,0,0),V(.45,0,0),V(.3,0,0)],.035,0xf8d7da,{},10);const lungs=[];
  [1,-1].forEach(s=>{tube(g,[V(.3,0,0),V(.22,0,.12*s)],.028,0xf8d7da,{},8);const l=ell(g,0xf28b9b,V(-.05,0,.17*s),[.28,.14,.12],{op:.9});lungs.push(l)});
  const fl=[gas(g,V(1.6,.4,0),V(.6,0,0),5,O2,.04),gas(g,V(-.1,.4,.3),V(-.3,1.0,.7),3,CO2,.035),gas(g,V(-.6,1.0,.3),V(-.5,.36,.2),3,O2,.035)];
  return {l:[[I('Өкпе (қапшық тәрізді)','Лёгкие (мешковидные)'),lungs[0].position.clone(),lungs],[I('Тері (тері арқылы тыныс)','Кожа (кожное дыхание)'),V(-.5,.33,.15),body],[I('Кеңірдек','Трахея'),V(.5,0,0),tr]],
   a:(t,on)=>{const b=1+.12*Math.sin(t*2.2);lungs.forEach(l=>l.scale.set(.28*b,.14*b,.12*b));head.scale.y=.25*(1+.05*Math.sin(t*4.4));fl.forEach(f=>f.set(t*.35,on,1))}}}});
// 7 кесіртке
ORG.push({n:I('Кесіртке (бауырымен жорғалаушылар)','Ящерица (пресмыкающиеся)'),o:I('Ұялы өкпе','Ячеистые лёгкие'),
 d:I('Өкпесінің ішкі қабырғасы көптеген ұяшықтарға бөлінген – газ алмасу беті ұлғайған. Тері құрғақ, қабыршақты – тыныс алуға қатыспайды. Ауаны қабырға бұлшықеттері сорады','Внутренняя стенка лёгких разделена на ячейки – поверхность газообмена увеличена. Кожа сухая, чешуйчатая – в дыхании не участвует. Воздух засасывают межрёберные мышцы'),
 b(g){const body=ell(g,0xa3a35a,V(0,0,0),[.9,.24,.3],{op:.3}),head=ell(g,0xa3a35a,V(1.05,.02,0),[.3,.15,.18],{op:.35});
  const tail=tube(g,[V(-.85,0,0),V(-1.4,-.02,.1),V(-1.9,-.03,-.05),V(-2.2,-.03,.05)],.09,0x9a9a52,{op:.4},24);
  [[.5,1],[.5,-1],[-.5,1],[-.5,-1]].forEach(([x,s])=>tube(g,[V(x,-.05,.25*s),V(x+.1,-.15,.5*s),V(x+.25,-.32,.55*s)],.045,0x8f8f4a,{},10));
  const ribs=[];for(let i=0;i<9;i++){const x=.55-i*.13;ribs.push(tube(g,[V(x,.18,0),V(x,.05,.27),V(x,-.17,.2)],.012,0xf1ead6,{},10));tube(g,[V(x,.18,0),V(x,.05,-.27),V(x,-.17,-.2)],.012,0xf1ead6,{},10)}
  tube(g,[V(1.0,0,0),V(.6,.02,0)],.03,0xf8d7da,{},8);const lungs=[];
  [1,-1].forEach(s=>{const l=ell(g,0xf28b9b,V(.15,.02,.11*s),[.42,.13,.1],{op:.55});lungs.push(l);for(let k=0;k<10;k++){const p=V(.48-k*.075,.02+((k%3)-1)*.05,.11*s);ell(g,0xe2687c,p,[.035,.045,.07],{op:.9})}});
  const fl=[gas(g,V(1.9,.3,0),V(.9,0,0),5,O2,.04),gas(g,V(.2,.2,.1),V(0,.8,.5),3,CO2,.035)];
  return {l:[[I('Ұялы өкпе','Ячеистые лёгкие'),V(.3,.07,.11),lungs],[I('Қабырғалар','Рёбра'),V(-.2,.15,.18),ribs]],
   a:(t,on)=>{const b=1+.08*Math.sin(t*2);body.scale.set(.9,.24*b,.3*b);lungs.forEach(l=>l.scale.set(.42,.13*b,.1*b));fl.forEach(f=>f.set(t*.35,on,1))}}}});
// 8 құс
ORG.push({n:I('Құс (көгершін)','Птица (голубь)'),o:I('Өкпе + ауа қапшықтары','Лёгкие + воздушные мешки'),
 d:I('Қос тыныс: ауа өкпеден деміккенде де, дем шығарғанда да өтеді – ауа қапшықтары резервуар қызметін атқарады. Ұшу кезінде оттегі көп қажет','Двойное дыхание: воздух проходит через лёгкие и при вдохе, и при выдохе – воздушные мешки служат резервуаром. В полёте нужно много кислорода'),
 b(g){const body=ell(g,0xb8bcc8,V(0,0,0),[.85,.55,.5],{op:.25}),head=ell(g,0xb8bcc8,V(.95,.5,0),[.28,.26,.24],{op:.35});
  const beak=new T.Mesh(new T.ConeGeometry(.08,.25,12),PM(0xe8a33c));beak.rotation.z=-Math.PI/2;beak.position.set(1.32,.47,0);g.add(beak);
  const wing=ell(g,0x9aa0b0,V(-.1,.15,.5),[.7,.08,.3],{op:.3});ell(g,0x9aa0b0,V(-.9,-.05,0),[.4,.05,.25],{op:.35});
  const tr=tube(g,[V(1.1,.45,0),V(.8,.3,0),V(.45,.12,0)],.035,0xf8d7da,{},16);const lungs=[],sacs=[];
  [1,-1].forEach(s=>{lungs.push(ell(g,0xe2556b,V(.2,.15,.16*s),[.28,.12,.09]));
   sacs.push(ell(g,0xbae6fd,V(.55,-.05,.2*s),[.18,.16,.14],{op:.45}),ell(g,0xbae6fd,V(-.35,-.05,.24*s),[.32,.2,.18],{op:.45}),ell(g,0xbae6fd,V(-.65,.05,.18*s),[.22,.16,.14],{op:.45}))});
  const air=NH2.flow(g,[V(1.4,.47,0),V(.9,.35,0),V(.45,.12,.05),V(.1,.05,.2),V(-.4,-.05,.24),V(-.1,.15,.16),V(.3,.15,.16),V(.6,0,.2),V(.9,.35,0),V(1.45,.5,.1)],14,O2,.035);
  return {l:[[I('Өкпе (губка тәрізді)','Лёгкие (губчатые)'),V(.3,.2,.16),lungs],[I('Ауа қапшықтары','Воздушные мешки'),V(-.35,-.05,.42),sacs],[I('Кеңірдек','Трахея'),V(.8,.3,0),tr]],
   a:(t,on)=>{const b=1+.15*Math.sin(t*2.4);sacs.forEach(s=>{s.scale.y=(s.userData.y=s.userData.y||s.scale.y)*b});wing.rotation.x=.25*Math.sin(t*2.4);air.set(t*.25,on,1)}}}});
// 9 адам
ORG.push({n:I('Адам (сүтқоректілер)','Человек (млекопитающие)'),o:I('Альвеолалы өкпе + көкет','Альвеолярные лёгкие + диафрагма'),
 d:I('Өкпеде ~700 млн альвеола – газ алмасу беті ~80–100 м². Тыныс алуды көкет пен қабырға аралық бұлшықеттер қамтамасыз етеді','В лёгких ~700 млн альвеол – поверхность газообмена ~80–100 м². Дыхание обеспечивают диафрагма и межрёберные мышцы'),
 async b(g){const r=await REAL.load('lungs',{});if(r.G.pa)r.G.pa.visible=false;if(r.G.diaph)r.G.diaph.visible=false;['segR','segL'].forEach(k=>{if(r.G[k]){r.G[k].visible=true;const M=r.G[k].material;M.transparent=true;M.opacity=.6;M.depthWrite=false}});[['trachea',0xf1f5f9],['br',0xf1f5f9],['segR',0xf4a3b4],['segL',0xf4a3b4],['diaph',0xc46a5a]].forEach(([k,c])=>{if(r.G[k])r.G[k].material.color.set(c)});['segR','segL'].forEach(k=>{const m=r.G[k];if(m){m.material.transparent=true;m.material.opacity=.55;m.material.depthWrite=false}});r.group.traverse(x=>{x.userData.noViv=1});const bb=new T.Box3().setFromObject(r.group),c=bb.getCenter(V()),s=1.6/bb.getSize(V()).y;
  const w=new T.Group();w.add(r.group);r.group.position.sub(c);w.scale.setScalar(s);w.position.set(-.35,.05,0);g.add(w);
  const dia=new T.Mesh(new T.SphereGeometry(.55,32,12,0,Math.PI*2,0,Math.PI/2.4),op(0xc46a5a,.8,{ds:1}));dia.scale.set(1,.3,.75);dia.position.set(-.35,-.66,0);g.add(dia);
  const lob=[-1,1].map(sd=>{const m=ell(g,0xf4a3b4,V(-.35+sd*.27,-.08,0),[.25,.55,.26],{op:.42});m.material.depthWrite=false;return m});
  const al=new T.Group();al.position.set(1.1,0,0);g.add(al);const alv=[];
  cyl(al,V(0,.75,0),V(0,.35,0),.06,.05,0xf3d1d6);for(let i=0;i<9;i++){const a=i/9*Math.PI*2,p=V(Math.cos(a)*.22,.1+Math.sin(i*1.3)*.12,Math.sin(a)*.22);cyl(al,V(0,.35,0),p,.025,.02,0xf3d1d6);alv.push(sph(al,.13,0xf6a5b5,p,null,{op:.85}))}
  const net=tube(al,[V(-.35,-.25,.2),V(-.2,.1,.3),V(0,.2,.33),V(.2,.1,.3),V(.35,-.25,.2)],.018,0xdc2626,{},30);tube(al,[V(-.35,-.25,.24),V(-.1,-.05,.36),V(.25,-.1,.3)],.016,0x2563eb,{},20);
  const fl=[NH2.flow(al,[V(0,1.1,0),V(0,.6,0),V(.15,.1,.2)],5,O2,.03),NH2.flow(al,[V(-.1,.1,.2),V(-.05,.6,0),V(-.05,1.1,0)],4,CO2,.028)];
  return {l:[[I('Өкпе','Лёгкие'),V(-.62,.1,.2),lob],[I('Альвеолалар (өкпе көпіршіктері)','Альвеолы (лёгочные пузырьки)'),V(1.3,.2,.2),alv],[I('Қылтамырлар торы','Капиллярная сеть'),V(1.1,.2,.3),net],[I('Көкет','Диафрагма'),V(-.35,-.6,.3),dia]],
   a:(t,on)=>{const b=Math.sin(t*1.6);w.scale.setScalar(s*(1+.035*b));dia.position.y=-.66-.05*b;lob.forEach(m=>m.scale.set(.25*(1+.04*b),.55*(1+.03*b),.26*(1+.04*b)));alv.forEach((m,i)=>m.scale.setScalar(1+.12*b));fl.forEach(f=>f.set(t*.3,on,1))}}}});

/* ---------- өсімдік ---------- */
function plant(g){const labs=[],fl=[];
 // жапырақ көлденең кесіндісі + лептесік
 const lf=new T.Group();lf.position.set(-2.2,0,0);g.add(lf);
 const up=new T.Mesh(new T.BoxGeometry(2,.12,1),PM(0x6fae5c,{op:.85}));up.position.y=.5;lf.add(up);const lo=new T.Mesh(new T.BoxGeometry(2,.12,1),PM(0x7fb86c,{op:.75}));lo.position.y=-.5;lf.add(lo);
 for(let i=0;i<7;i++){const c=new T.Mesh(new T.CylinderGeometry(.09,.09,.45,12),PM(0x3d8b3a));c.position.set(-.8+i*.27,.25,0);lf.add(c)}
 for(let i=0;i<9;i++)sph(lf,.13,0x9bd389,V(-.85+i*.21,-.15+(i%2)*.12,(i%3-1)*.2),null,{op:.9});
 const gc1=ell(lf,0x2f7d32,V(-.09,-.58,0),[.08,.05,.22]),gc2=ell(lf,0x2f7d32,V(.09,-.58,0),[.08,.05,.22]);lo.scale.x=1;
 fl.push(gas(lf,V(0,-1.4,0),V(0,-.3,0),4,0x9ca3af,.035),gas(lf,V(.15,-.3,0),V(.6,-1.4,.2),4,O2,.035));
 labs.push(L('Лептесік (устьице)','Устьице',V(0,-.6,.15),[gc1,gc2],I('Екі устьице жасушасының арасындағы саңылау: газ алмасу және су буын шығару.','Щель между двумя замыкающими клетками: газообмен и испарение воды.'),-1),
  L('Жасушааралық кеңістік','Межклетники',V(-.4,-.1,.3),[],I('Ауа жасушалардың арасымен барлық жасушаға жетеді.','По межклетникам воздух доходит до всех клеток.'),-1));
 // сабақ + жасымықша
 const st=new T.Group();st.position.set(.4,0,0);g.add(st);const stem=cyl(st,V(0,-1.2,0),V(0,1.2,0),.32,.28,0x8b6b4a);
 const len=[];for(let i=0;i<5;i++){const a=i*1.1,y=-.8+i*.4;len.push(ell(st,0xd6c3a5,V(Math.cos(a)*.31,y,Math.sin(a)*.31+.02),[.06,.03,.05]))}
 fl.push(gas(st,V(0,-.4,.9),V(0,-.4,.33),3,O2,.03));
 labs.push(L('Жасымықша (чечевичка)','Чечевичка',len[2].position.clone().add(st.position),len,I('Сабақ қабығындағы ұсақ саңылаулар: қабық астындағы тірі жасушалар тыныс алады.','Мелкие отверстия в коре стебля: через них дышат живые клетки под корой.'),1));
 // тамыр
 const rt=new T.Group();rt.position.set(2.4,0,0);g.add(rt);const root=tube(rt,[V(0,1.1,0),V(.05,.3,0),V(-.05,-.5,0),V(0,-1.2,0)],.11,0xe8d7b0,{},24);
 for(let i=0;i<16;i++){const y=-.2-i*.055,a=i*2.1;cyl(rt,V(0,y,0),V(Math.cos(a)*.35,y-.05,Math.sin(a)*.35),.012,.006,0xf5ecd2)}
 for(let i=0;i<14;i++)sph(rt,.06,0xbfa178,V(Math.cos(i)*.9,-.3-((i*.37)%1.1),Math.sin(i*1.7)*.5),null,{op:.6});
 fl.push(gas(rt,V(.9,-.6,.2),V(.08,-.6,0),3,O2,.03));
 labs.push(L('Тамыр түктері','Корневые волоски',V(2.7,-.6,.2),[root],I('Тамыр топырақтағы ауадан оттегіні сіңіреді. Топырақты қопсыту – тамырдың тыныс алуына жағдай жасау.','Корень поглощает кислород из почвенного воздуха. Рыхление почвы улучшает дыхание корней.'),1));
 NH2.txt(lf,I('Жапырақ','Лист'),V(0,1.25,0),.26,{bg:'#0b2a3aee',bc:'#7cc46a',c:'#fff'});NH2.txt(st,I('Сабақ','Стебель'),V(0,1.55,0),.26,{bg:'#0b2a3aee',bc:'#8b6b4a',c:'#fff'});NH2.txt(rt,I('Тамыр','Корень'),V(0,1.45,0),.26,{bg:'#0b2a3aee',bc:'#e8d7b0',c:'#fff'});
 const steps=[I('Жапырақ: газ алмасу лептесіктер арқылы жүреді','Лист: газообмен идёт через устьица'),I('Сабақ: жасымықшалар арқылы','Стебель: через чечевички'),I('Тамыр: топырақ ауасынан оттегіні сіңіреді','Корень: поглощает кислород из почвенного воздуха')];
 const parts=[lf,st,rt];
 return {lead:1,noViv:1,still:1,view:[0,.15,1],focus:{p:V(0,.15,0),d:7.5},steps,labels:labs,anim:p=>{const t=performance.now()/1000,k=Math.min(2,Math.floor(p));
  gc1.position.x=-.09-.035*(.5+.5*Math.sin(t*1.5));gc2.position.x=.09+.035*(.5+.5*Math.sin(t*1.5));parts.forEach((q,i)=>q.scale.setScalar(i===k?1.08:.92));fl.forEach((f,i)=>f.set(t*.35,true,1))}}}

const SP=3.6;
async function resp(g,st){st=st||'';if(st==='plant')return plant(g);
 const idx=st==='inv'?[0,1,2,3]:st==='vert'?[4,5,6,7,8]:[0,1,2,3,4,5,6,7,8];
 const strip=new T.Group();g.add(strip);const items=[],labs=[];
 for(let n=0;n<idx.length;n++){const O=ORG[idx[n]],q=new T.Group();q.position.x=n*SP;strip.add(q);const res=await O.b(q);items.push({q,res,O});
  const ttl=NH2.txt(q,O.n,V(0,1.4,0),.24,{bg:'#0b2a3aee',bc:'#38bdf8',c:'#fff'});const sub=NH2.txt(q,O.o,V(0,1.12,0),.19,{bg:'#0e7490dd',c:'#fff'});
  const num=NH2.txt(q,String(idx[n]+1),V(0,-1.45,0),.34,{bg:'#38bdf8',c:'#06283d'});
  res.l.forEach((l,j)=>{const a=new T.Object3D();a.position.copy(l[1]);q.add(a);labs.push(L(l[0][0],l[0][1],a,l[2]?[].concat(l[2]).filter(x=>x&&x.isObject3D):[],null,j%2?1:-1,[n-.4,n+.6]))})}
 /* эволюция сызығы */
 const line=cyl(strip,V(-.5,-1.45,0),V((idx.length-1)*SP+.5,-1.45,0),.02,.02,0x38bdf8,{op:.6});
 const steps=items.map(it=>I(it.O.n[0]+' – '+it.O.o[0].toLowerCase()+'. '+it.O.d[0],it.O.n[1]+' – '+it.O.o[1].toLowerCase()+'. '+it.O.d[1]));
 const anim=p=>{const t=performance.now()/1000;const k=Math.min(items.length-1,Math.max(0,p-.0));const f=k-Math.floor(k);const pos=Math.floor(k)+sm(.75,1,f);strip.position.x=-pos*SP;
  items.forEach((it,i)=>{const d=Math.abs(i-pos),on=d<.6;it.q.scale.setScalar(1-.35*Math.min(1,d));it.q.visible=d<1.6;it.res.a(t,on)})};
 anim(0);
 return {lead:1,noViv:1,still:1,view:[.12,.18,1],focus:{p:V(0,.12,0),d:5.0},steps,anim,labels:labs}}
Object.assign(window.MODELS,{resp:{n:['Тыныс алу мүшелерінің эволюциясы','Эволюция органов дыхания'],view:[.15,.2,1],
 about:['Бір 3D сахнада: амебадан адамға дейін тыныс алу мүшелерінің күрделенуі (салыстырмалы зоология)','В одной 3D-сцене: усложнение органов дыхания от амёбы до человека (сравнительная зоология)'],
 states:[{id:'inv',n:['Омыртқасыздар','Беспозвоночные'],d:['Амеба, гидра, жауын құрты, бунақденелі','Амёба, гидра, дождевой червь, насекомое'],v:1},
  {id:'vert',n:['Омыртқалылар','Позвоночные'],d:['Балық, бақа, кесіртке, құс, адам','Рыба, лягушка, ящерица, птица, человек'],v:1},
  {id:'plant',n:['Өсімдіктердің тыныс алуы','Дыхание растений'],d:['Лептесік, жасымықша, тамыр','Устьица, чечевички, корень'],v:1}],build:resp}});
})();

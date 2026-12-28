/* Тыныс алу мүшелерінің эволюциясы: бір жасушалыдан адамға дейін бір 3D сахнада (салыстырмалы зоология) + өсімдіктердің тыныс алуы */
(function(){
const {T,V,PM,sph,cyl,tube}=NH;
const L=(kz,ru,p,h,info,side,on)=>({t:[kz,ru],p,h:h?[].concat(h):[],info:info||null,side,on});
const I=(kz,ru)=>[kz,ru];
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const O2=0x8fb8cc,CO2=0x9ca3af,AIR=0xe0f2fe;
const op=(c,o,ex)=>PM(c,Object.assign({op:o,r:.4},ex||{}));
const ell=(g,c,p,s,o)=>{const m=sph(g,1,c,p,null,o);m.scale.set(s[0],s[1],s[2]);return m};
function gas(g,from,to,n,c,r,bend){const pts=[from,from.clone().lerp(to,.5).add(bend||V(0,0,0)),to];return NH2.flow(g,pts,n||5,c,r||.035)}
/* ---------- организмдер (әрқайсысы ~2.4 бірлік, ұзын осі x бойымен) ---------- */
const ORG=[];
// 1 амеба
ORG.push({n:I('Амеба (бір жасушалы)','Амёба (одноклеточное)'),o:I('Жасуша мембранасы','Клеточная мембрана'),
 d:I('Арнайы мүшесі жоқ: оттегі мен көмірқышқыл газы жасуша мембранасы арқылы диффузиямен өтеді','Специальных органов нет: кислород и углекислый газ проходят через клеточную мембрану путём диффузии'),
 b(g){const geo=new T.SphereGeometry(1,96,64),P=geo.attributes.position;for(let i=0;i<P.count;i++){const v=V(P.getX(i),P.getY(i),P.getZ(i));const k=1+.22*Math.sin(v.x*3.1+v.y*2)+.15*Math.sin(v.z*4-v.y*2.7);P.setXYZ(i,v.x*k*1.15,v.y*k*.7,v.z*k*.9)}geo.computeVertexNormals();
  const body=new T.Mesh(geo,new T.MeshPhysicalMaterial({color:0xbfe3d0,roughness:.25,clearcoat:1,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}));g.add(body);const ecto=new T.Mesh(geo,new T.MeshPhysicalMaterial({color:0xd8efe4,roughness:.2,transparent:true,opacity:.25,depthWrite:false}));ecto.scale.setScalar(1.03);g.add(ecto);
  const nuc=ell(g,0x7b5ea7,V(.1,0,0),[.26,.22,.22],{cc:.8});ell(g,0x4c2f80,V(.12,.02,.05),[.07,.07,.07]);ell(g,0xe8f6ff,V(-.45,.1,.2),[.14,.14,.14],{op:.7});
  for(let i=0;i<140;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*.75,p=V(Math.cos(a)*r*1.1,(Math.random()-.5)*.45,Math.sin(a)*r*.75);sph(g,.012+Math.random()*.014,[0x9bb88a,0x7da06c,0xc9d9a7][i%3],p)}
  [V(.5,.05,-.2),V(-.2,-.1,.35),V(.6,-.1,.25)].forEach(p=>ell(g,0xd9c38a,p,[.09,.08,.08],{op:.75}));
  const fl=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2,out=V(Math.cos(a)*2,Math.sin(a)*1.3,.3),inn=V(Math.cos(a)*.6,Math.sin(a)*.35,.2);fl.push(i%2?gas(g,inn,out,3,CO2,.04):gas(g,out,inn,4,O2,.045))}
  return {l:[[I('Жасуша мембранасы','Клеточная мембрана'),V(.9,.55,.5),body],[I('Ядро','Ядро'),nuc.position.clone(),nuc],[I('Жиырылғыш вакуоль','Сократительная вакуоль'),V(-.45,.1,.2),body],[I('Ас қорыту вакуольдері','Пищеварительные вакуоли'),V(.5,.05,-.2),body]],a:(t,on)=>{body.scale.setScalar(1+.03*Math.sin(t*2));fl.forEach(f=>f.set(t*.35,on,1))}}}});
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
 b(g){const cu=new T.CatmullRomCurve3([V(-1.35,.05,-.1),V(-.9,.12,.12),V(-.4,0,.15),V(.1,-.05,-.05),V(.6,.05,-.15),V(1.05,.0,.05),V(1.35,-.06,.15)]);
  const TS=360,RS=28,geo=new (T.TubeGeometry.raw||T.TubeGeometry)(cu,TS,.12,RS,false),P=geo.attributes.position,N=geo.attributes.normal,col=new Float32Array(P.count*3);
  for(let i=0;i<=TS;i++){const u=i/TS,c=cu.getPoint(u),taper=Math.min(1,u/.06,(1-u)/.12)*.85+.15,ring=1-.1*Math.pow(Math.abs(Math.sin(u*Math.PI*105)),6),cl=u>.22&&u<.32?1.16:1,k=taper*ring*cl*(u<.5?1.05:.92);
   for(let j=0;j<=RS;j++){const v=i*(RS+1)+j;const p=V(P.getX(v),P.getY(v),P.getZ(v)).sub(c).multiplyScalar(k).add(c);P.setXYZ(v,p.x,p.y,p.z);
    const up=N.getY(v),base=cl>1?[.86,.55,.5]:[.72,.38,.36],dk=.78+.22*ring+(up>.55?-.12:0)+(Math.random()-.5)*.04;col.set([base[0]*dk,base[1]*dk*(up>.55?.85:1),base[2]*dk],v*3)}}
  geo.setAttribute('color',new T.BufferAttribute(col,3));geo.computeVertexNormals();
  const body=new T.Mesh(geo,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:1,clearcoatRoughness:.15,transparent:true,opacity:1}));body.userData.noViv=1;g.add(body);
  const caps=[];for(let i=0;i<12;i++){const u=.08+i*.07,c=cu.getPoint(u),tg=cu.getTangent(u),n=V(0,1,0).cross(tg).normalize();const pts=[];for(let k=0;k<=10;k++){const a=k/10*Math.PI;pts.push(c.clone().add(n.clone().multiplyScalar(Math.cos(a)*.1)).add(V(0,Math.sin(a)*.1,0)))}caps.push(tube(g,pts,.007,0xe11d2e,{em:0xe11d2e,ei:.4},16))}
  const dv=tube(g,cu.getPoints(60).map(p=>p.clone().add(V(0,.075,0))),.014,0xb91c1c,{em:0xb91c1c,ei:.3},120);
  const all=caps.concat([dv]);const fl=[];for(let i=0;i<5;i++){const c=cu.getPoint(.12+i*.18);fl.push(gas(g,c.clone().add(V(0,.75,.4)),c.clone().add(V(0,.1,.05)),3,O2,.04));fl.push(gas(g,c.clone().add(V(.1,-.08,.05)),c.clone().add(V(.15,-.75,.4)),3,CO2,.035))}
  return {l:[[I('Ылғалды тері (шырыш)','Влажная кожа (слизь)'),cu.getPoint(.6).add(V(0,.1,0)),body],[I('Белдеуше','Поясок'),cu.getPoint(.27).add(V(0,.12,0)),body],[I('Тері астындағы қылтамырлар','Подкожные капилляры'),cu.getPoint(.45).add(V(0,.1,0)),caps],[I('Арқа қан тамыры','Спинной сосуд'),cu.getPoint(.75).add(V(0,.08,0)),dv]],
   a:(t,on,f)=>{const x=on?XR(f):0;body.material.opacity=1-.55*x;body.material.depthWrite=x<.4;show(all,.25+.75*x);body.position.y=.02*Math.sin(t*2);fl.forEach(q=>q.set(t*.35,on,1))}}}});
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
 d:I('Өкпеде ~300–500 млн альвеола – газ алмасу беті ~80–100 м². Тыныс алуды көкет пен қабырға аралық бұлшықеттер қамтамасыз етеді','В лёгких ~300–500 млн альвеол – поверхность газообмена ~80–100 м². Дыхание обеспечивают диафрагма и межрёберные мышцы'),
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

/* ---------- шынайы модельдер (g/*.glb, Objaverse/Sketchfab, CC-BY/CC0 – g/CREDITS.md) ---------- */
function real(q,url,len,dx,dy){return new Promise(res=>{GLBLOAD(url).then(gl=>{if(!gl){res(null);return}const s=gl.scene,w=new T.Group();w.add(s);const mats=[];
 s.traverse(m=>{if(m.isMesh){if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();m.material=m.material.clone();['map','emissiveMap'].forEach(k=>{const tx=m.material[k];if(tx){tx.encoding=T.LinearEncoding;tx.needsUpdate=true}});if(m.geometry.attributes.tangent)m.geometry.deleteAttribute('tangent');m.material.vertexTangents=false;m.userData.noViv=1;m.userData.noHR=1;if(/lungs/.test(url)){m.material.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.4,.4,.2));diffuseColor.rgb=mix(vec3(l)*vec3(1.25,.98,.92),diffuseColor.rgb,.42)*1.05;}')};m.material.customProgramCacheKey=()=>'lungnat'}if(/dove/.test(url))m.material.color.setRGB(.72,.72,.70);mats.push(m.material)}});
 const b=new T.Box3().setFromObject(w),c=b.getCenter(V()),sz=b.getSize(V()),k=len/Math.max(sz.x,sz.y,sz.z);w.scale.setScalar(k);w.position.copy(c).multiplyScalar(-k).add(V(dx||0,dy||0,0));q.add(w);
 w.userData.fade=o=>mats.forEach(M=>{const tr=o<.99;if(M.transparent!==tr){M.transparent=tr;M.needsUpdate=true}M.opacity=o;M.depthWrite=o>.6});res(w)}).catch(()=>res(null))})}
const show=(arr,o)=>arr.forEach(m=>{m.visible=o>.02;if(m.material){m.material.transparent=true;m.material.opacity=o}});
const XR=f=>sm(.3,.55,f);   // қадамның ортасынан бастап «рентген»
// 2 гидра – оқу моделі (кесіндісі бар)
ORG[1].b=async function(g){const w=await real(g,'g/hydra.glb',2.6,0,-.15);const fl=[];
 for(let i=0;i<5;i++){const x=-.5+i*.28;fl.push(gas(g,V(x+.9,1.2,.6),V(x*.2,.2+i*.1,.15),3,O2,.04));if(i%2)fl.push(gas(g,V(x*.2,.1,.15),V(x-.9,1.2,.5),3,CO2,.035))}
 return {l:[[I('Дене қабырғасы: эктодерма және энтодерма','Стенка тела: эктодерма и энтодерма'),V(.05,.25,.1),w],[I('Қармалауыштар','Щупальца'),V(.1,1.0,0),w],[I('Бүршіктену','Почкование'),V(-.8,-.2,0),w]],a:(t,on)=>fl.forEach(f=>f.set(t*.35,on,1))}};
// 4 шегіртке – трахеялар
ORG[3].b=async function(g){const w=await real(g,'g/locust.glb',2.6,0,0);const tr=[],sp=[];
 const main=tube(g,[V(-.75,.12,.05),V(-.3,.18,.1),V(.3,.16,.1),V(.85,.1,.06)],.025,0xffffff,{em:0xffffff,ei:.4},40);tr.push(main);
 for(let i=0;i<7;i++){const x=-.2+i*.16,p=V(x,.02,.2);const s=sph(g,.03,0x111827,p);sp.push(s);tr.push(tube(g,[p,V(x,.08,.16),V(x,.15,.1)],.014,0xffffff,{em:0xffffff,ei:.4},10));
  for(let k=0;k<3;k++)tr.push(tube(g,[V(x,.15,.1),V(x+(k-1)*.04,.08,.02),V(x+(k-1)*.07,.03-k*.03,-.05+k*.05)],.007,0xf1f5f9,{em:0xffffff,ei:.3},8))}
 const all=tr.concat(sp);const fl=sp.map((s,i)=>i%2?gas(g,s.position.clone(),s.position.clone().add(V(.05,.45,.45)),3,CO2,.03):gas(g,s.position.clone().add(V(0,.45,.5)),s.position.clone(),3,O2,.035));
 return {l:[[I('Тыныс тесіктері (стигмалар)','Дыхальца (стигмы)'),sp[3].position.clone(),sp],[I('Трахеялар','Трахеи'),V(.3,.16,.1),tr],[I('Құрсақ','Брюшко'),V(.5,-.05,.15),w]],
  a:(t,on,f)=>{const x=on?XR(f):0;if(w)w.userData.fade(1-.7*x);show(all,x);fl.forEach(q=>q.set(t*.35,on&&x>.5,1))}}};
// 5 балық (сазан/кои) – желбезектер
ORG[4].b=async function(g){const w=await real(g,'g/z_carp.glb',2.6,0,0);const arches=[],fil=[];
 for(let k=0;k<4;k++){const x=-.5+k*.06;const cu=[];for(let i=0;i<=8;i++){const a=-1.1+i/8*2.2;cu.push(V(x,Math.sin(a)*.28,Math.cos(a)*.14))}arches.push(tube(g,cu,.016,0xb91c1c,{em:0xb91c1c,ei:.3},24));
  for(let i=1;i<8;i++){const p=cu[i];fil.push(cyl(g,p,p.clone().add(V(.1,0,.02)),.011,.004,0xef4444,{em:0xef4444,ei:.3}))}}
 const all=arches.concat(fil);const fl=[gas(g,V(-1.7,0,0),V(-.6,0,.05),6,O2,.04,V(0,.05,0)),gas(g,V(-.4,0,.12),V(-.1,-.3,.6),5,CO2,.035)];
 return {l:[[I('Желбезек доғалары','Жаберные дуги'),V(-.47,.2,.1),arches],[I('Желбезек жапырақшалары (қылтамырлар)','Жаберные лепестки (капилляры)'),V(-.4,-.12,.12),fil],[I('Желбезек қақпағы','Жаберная крышка'),V(-.55,-.05,.2),w]],
  a:(t,on,f)=>{const x=on?XR(f):0;if(w){w.userData.fade(1-.72*x);w.rotation.y=.05*Math.sin(t*1.5)}show(all,x);fl.forEach(q=>q.set(t*.35,on,1))}}};
// 6 бақа – қапшық тәрізді өкпе + тері
ORG[5].b=async function(g){const w=await real(g,'g/frog.glb',2.4,0,0);const lungs=[];
 const tr=tube(g,[V(-.6,.15,0),V(-.4,.12,0),V(-.3,.1,0)],.025,0xf8d7da,{},10);[1,-1].forEach(s=>{tube(g,[V(-.3,.1,0),V(-.22,.1,.1*s)],.02,0xf8d7da,{},8);lungs.push(ell(g,0xf28b9b,V(-.02,.1,.15*s),[.25,.12,.1],{em:0xf28b9b,ei:.25}))});
 const all=lungs.concat([tr]);const fl=[gas(g,V(-1.5,.45,0),V(-.6,.15,0),5,O2,.04),gas(g,V(.1,.5,.25),V(.2,1.1,.6),3,CO2,.035),gas(g,V(.5,1.1,.2),V(.3,.45,.15),3,O2,.035)];
 return {l:[[I('Өкпе (қапшық тәрізді)','Лёгкие (мешковидные)'),V(-.02,.1,.15),lungs],[I('Ылғалды тері (тері арқылы тыныс)','Влажная кожа (кожное дыхание)'),V(.3,.4,.2),w],[I('Кеңірдек','Трахея'),V(-.45,.12,0),tr]],
  a:(t,on,f)=>{const x=on?XR(f):0;if(w)w.userData.fade(1-.68*x);show(all,x);const b=1+.12*Math.sin(t*2.2);lungs.forEach(l=>l.scale.set(.25*b,.12*b,.1*b));fl.forEach(q=>q.set(t*.35,on,1))}}};
// 7 кесіртке – ұялы өкпе
ORG[6].b=async function(g){const w=await real(g,'g/lizard.glb',4.6,1.25,0);const lungs=[],cells=[];
 [1,-1].forEach(s=>{lungs.push(ell(g,0xf28b9b,V(-.55,.05,.07*s),[.28,.07,.06],{op:.6}));for(let k=0;k<8;k++)cells.push(ell(g,0xe2687c,V(-.78+k*.065,.05+((k%3)-1)*.025,.07*s),[.025,.03,.045],{em:0xe2687c,ei:.3}))});
 const all=lungs.concat(cells);const fl=[gas(g,V(-1.8,.4,0),V(-.95,.05,0),5,O2,.04),gas(g,V(-.5,.1,.1),V(-.4,.8,.5),3,CO2,.035)];
 return {l:[[I('Ұялы өкпе','Ячеистые лёгкие'),V(-.55,.06,.08),all],[I('Құрғақ, қабыршақты тері','Сухая чешуйчатая кожа'),V(.0,.06,0),w]],
  a:(t,on,f)=>{const x=on?XR(f):0;if(w)w.userData.fade(1-.7*x);show(all,x);fl.forEach(q=>q.set(t*.35,on,1))}}};
// 8 құс – өкпе + ауа қапшықтары
ORG[7].b=async function(g){const w=await real(g,'g/dove.glb',2.6,0,0);const lungs=[],sacs=[];
 const tr=tube(g,[V(-.72,.62,0),V(-.5,.4,0),V(-.3,.2,0)],.025,0xf8d7da,{},16);
 [1,-1].forEach(s=>{lungs.push(ell(g,0xe2556b,V(-.15,.15,.1*s),[.2,.09,.06],{em:0xe2556b,ei:.3}));
  sacs.push(ell(g,0x7dd3fc,V(-.38,.1,.12*s),[.12,.1,.08],{op:.55}),ell(g,0x7dd3fc,V(.12,-.05,.15*s),[.22,.13,.1],{op:.55}),ell(g,0x7dd3fc,V(.35,.02,.1*s),[.15,.1,.08],{op:.55}))});
 const all=lungs.concat(sacs,[tr]);const air=NH2.flow(g,[V(-1.0,.65,0),V(-.6,.5,0),V(-.3,.2,.05),V(.1,0,.15),V(.35,.02,.1),V(.05,.12,.1),V(-.2,.15,.1),V(-.4,.1,.12),V(-.6,.5,0),V(-1.05,.7,.05)],14,O2,.03);
 return {l:[[I('Өкпе (губка тәрізді)','Лёгкие (губчатые)'),V(-.15,.15,.1),lungs],[I('Ауа қапшықтары','Воздушные мешки'),V(.12,-.05,.2),sacs],[I('Кеңірдек','Трахея'),V(-.5,.42,0),tr]],
  a:(t,on,f)=>{const x=on?XR(f):0;if(w)w.userData.fade(1-.72*x);show(all,x);const b=1+.15*Math.sin(t*2.4);sacs.forEach(s=>{s.userData.y=s.userData.y||s.scale.y;s.scale.y=s.userData.y*b});air.set(t*.25,on&&x>.5,1)}}};
// 9 адам – шынайы өкпе + альвеолалар
ORG[8].b=async function(g){const w=await real(g,'g/lungs.glb',2.2,-.45,0);
 const dia=new T.Mesh(new T.SphereGeometry(.6,32,12,0,Math.PI*2,0,Math.PI/2.4),op(0xc46a5a,.85,{ds:1}));dia.scale.set(1.1,.3,.7);dia.position.set(-.45,-1.0,0);g.add(dia);
 const al=new T.Group();al.position.set(1.15,0,0);g.add(al);const alv=[];
 cyl(al,V(0,.75,0),V(0,.35,0),.06,.05,0xf3d1d6);for(let i=0;i<9;i++){const a=i/9*Math.PI*2,p=V(Math.cos(a)*.22,.1+Math.sin(i*1.3)*.12,Math.sin(a)*.22);cyl(al,V(0,.35,0),p,.025,.02,0xf3d1d6);alv.push(sph(al,.13,0xf6a5b5,p,null,{op:.85}))}
 const net=tube(al,[V(-.35,-.25,.2),V(-.2,.1,.3),V(0,.2,.33),V(.2,.1,.3),V(.35,-.25,.2)],.018,0xdc2626,{},30);tube(al,[V(-.35,-.25,.24),V(-.1,-.05,.36),V(.25,-.1,.3)],.016,0x2563eb,{},20);
 const fl=[NH2.flow(al,[V(0,1.1,0),V(0,.6,0),V(.15,.1,.2)],5,O2,.03),NH2.flow(al,[V(-.1,.1,.2),V(-.05,.6,0),V(-.05,1.1,0)],4,CO2,.028)];
 return {l:[[I('Өкпе','Лёгкие'),V(-.85,.0,.3),w],[I('Кеңірдек','Трахея'),V(-.45,.85,.1),w],[I('Альвеолалар (өкпе көпіршіктері)','Альвеолы (лёгочные пузырьки)'),V(1.3,.2,.2),alv],[I('Қылтамырлар торы','Капиллярная сеть'),V(1.1,.2,.3),net],[I('Көкет','Диафрагма'),V(-.45,-.95,.3),dia]],
  a:(t,on)=>{const b=Math.sin(t*1.6);if(w)w.scale.setScalar((w.userData.s0=w.userData.s0||w.scale.x)*(1+.03*b));dia.position.y=-1.0-.05*b;alv.forEach(m=>m.scale.setScalar(1+.12*b));fl.forEach(f=>f.set(t*.3,on,1))}}};

/* ---------- өсімдік ---------- */
/* 3 қадам: жапырақ қимасы (leaf3.js), жасымықша қимасы, топырақтағы тамыр – әрқайсысы бүкіл сахнада */
async function plant(g){NH.seed(61);const {C,rnd,noise,add}=NH,{limb,soil,G,quiet,at,stg,show}=BOT3,{inst,lump,se}=BIO,{fl,ball}=PATH;const w=G(g),S=stg(w,3),labs=[],H=(a,b)=>C(a).lerp(C(b),rnd());
 const X=(k,z,r,p,h,info,sd)=>labs.push(Object.assign(L(z,r,p,h,info,sd),at(k)));
 /* жапырақ */const lf=G(S[0]);const R=await MODELS.leaf.build(lf,'');const cn=(R.focus&&R.focus.p||V()).clone(),kk=4.9/((R.focus&&R.focus.d)||7.5);lf.scale.setScalar(kk*1.3);lf.position.copy(cn).multiplyScalar(-kk*1.3);
 R.labels.filter(e=>/Лептесік|Устьиц|Жасушааралық|Эпидермис|Борпылдақ|Бағаналы/i.test(e.t.join())).slice(0,5).forEach(e=>{const a=new T.Object3D();if(e.p.isObject3D)e.p.add(a);else{a.position.copy(e.p);lf.add(a)}labs.push(Object.assign({},e,{p:a},at(0)))});
 const sp=R.labels.filter(e=>/Устьиц/.test(e.t.join()))[0],sq=sp?(sp.p.isObject3D?sp.p.position:sp.p):V(-1.6,-.98,1),f0=[fl(lf,[V(sq.x-.5,-2.5,sq.z+.2),V(sq.x-.1,-1.5,sq.z+.1),V(sq.x,-.95,sq.z),V(sq.x+.3,-.4,sq.z+.05),V(sq.x+1.0,-.2,sq.z+.05)],12,ball(.05),O2,{ei:.3,jit:.05}),fl(lf,[V(sq.x-.7,-.3,sq.z+.05),V(sq.x-.05,-.6,sq.z),V(sq.x+.05,-1.1,sq.z),V(sq.x+.4,-1.7,sq.z+.1),V(sq.x+.9,-2.5,sq.z+.2)],10,ball(.046),CO2,{ei:.3,jit:.05})];
 /* сабақ: жасымықша */const b=S[1],cork=[],cx=[],cam=[],loose=[],wood=[];const top=x=>.62+.42*Math.exp(-x*x*1.5)+.06*(noise(x*4,1,2)-.5);
 const cell=(A,x,y,z,sx,sy,c)=>A.push([V(x,y,z),[sx,sy,.16],[0,0,(rnd()-.5)*.12],c]);
 for(let x=-3.3;x<=3.31;x+=.27)for(let k=0;k<6;k++){const y=top(x)-.09-k*.135;if(Math.abs(x)<.62+.05*k&&k<6)continue;cell(cork,x+(k%2)*.13,y,0,.135,.066)}
 for(let i=0;i<150;i++){const u=rnd(),y=-.35+u*1.42,x=(rnd()*2-1)*(.72-.18*u);if(y>top(x)+.04)continue;if(loose.some(e=>Math.hypot(e[0].x-x,e[0].y-y)<.19))continue;loose.push([V(x,y,(rnd()-.5)*.25),.095+.02*rnd()])}
 for(let x=-3.3;x<=3.31;x+=.30)for(let k=0;k<2;k++)cell(cam,x,-.33-.10*k-(Math.abs(x)<.8?.12*(1-Math.abs(x)/.8):0),0,.145,.045);
 for(let k=0;k<4;k++)for(let x=-3.3;x<=3.31;x+=.36){const r=.15+.04*rnd();cx.push([V(x+(k%2)*.18+(rnd()-.5)*.06,-.66-k*.30,(rnd()-.5)*.12),[r,r*.92,r]])}
 for(let x=-3.3;x<=3.31;x+=.2)for(let k=0;k<3;k++)wood.push([V(x+(k%2)*.1,-1.86-k*.2,0),[.095,.095,.3]]);
 const mk=(A,c,o)=>inst(b,se(.62,16,12),PM(c,Object.assign({r:.6,cc:.15},o||{})),A);const ck=mk(cork,0x5c4433),lo=quiet(inst(b,ball(1),PM(0x8a6f52,{r:.6,cc:.15}),loose)),cm=mk(cam,0x6f7d4c),pr=mk(cx,0x66803f,{op:.92}),wd=mk(wood,0x7a6446);
 quiet(add(b,new T.BoxGeometry(6.9,3.0,.1),PM(0x2c241a,{r:.95}),V(0,-.95,-.16)));{const n=[];cx.forEach(e=>n.push([e[0].clone().add(V(.05,.02,.17)),.035]));inst(b,ball(1),PM(0x43324f,{r:.5}),n)}
 const ga=(q,A,n,c,r)=>fl(q,A,n,ball(r),c,{ei:.3,jit:.05});const f1=[ga(b,[V(-.5,2.3,.4),V(-.25,1.4,.3),V(-.15,.5,.25),V(-.4,-.3,.25),V(-1.3,-.75,.25)],12,O2,.045),ga(b,[V(-.3,2.3,.4),V(.0,1.3,.3),V(.05,.4,.25),V(.3,-.4,.25),V(1.3,-.95,.25)],12,O2,.045),ga(b,[V(1.0,-1.2,.25),V(.35,-.5,.25),V(.25,.4,.3),V(.35,1.4,.3),V(.9,2.3,.4)],10,CO2,.042)];
 /* тамыр */const q=S[2],SL=soil(q,[-3.4,3.4,-1.3,-.35],{y:1.25,bot:-2.3,st:46});const rc=v=>C(0x8f7e5c).lerp(C(0xb3a27c),noise(v.x*6,v.y*3,v.z*6)).multiplyScalar(.85+.3*noise(v.x*22,v.y*10,v.z*22));const rt=limb(q,[V(.05,2.2,-.05),V(0,1.2,0),V(.08,.2,.05),V(-.04,-.8,.08),V(.02,-1.95,.10)],u=>.21-.12*u,rc,{n:70});const hr=[];for(let i=0;i<54;i++){const y=.55-rnd()*2.0,s=i%2?1:-1,l=.35+.45*rnd(),x0=.03;hr.push(limb(q,[V(x0,y,.1),V(x0+s*l*.55,y+(rnd()-.5)*.12,.14+.1*rnd()),V(x0+s*l,y-.05+(rnd()-.5)*.22,.12+.12*rnd())],u=>.017*(1-.4*u),0xb9ab88,{n:10}))}
 [[.9,1],[.6,-1],[.75,-1]].forEach((e,i)=>limb(q,[V(.03,e[0]-i*.1,.02),V(e[1]*.7,e[0]-.35-i*.2,.0),V(e[1]*1.6,e[0]-.75-i*.45,-.05)],u=>.075*(1-.75*u),rc,{n:30}));
 const po=[];for(let i=0;i<70;i++){const x=(rnd()*2-1)*3.1,y=.95-rnd()*2.9;if(Math.abs(x)<.35)continue;po.push([V(x,y,-.33),[.07+.09*rnd(),.05+.05*rnd(),.03],[0,0,rnd()*3]])}inst(q,lump(new T.SphereGeometry(1,14,10),.3,3),PM(0x15100b,{r:1}),po);
 const f2=[ga(q,[V(-2.6,2.3,.1),V(-2.2,1.0,-.1),V(-1.5,.1,-.15),V(-.6,-.35,.1),V(-.05,-.4,.15)],12,O2,.045),ga(q,[V(2.4,2.3,.1),V(2.1,.9,-.1),V(1.4,-.3,-.15),V(.6,-.85,.1),V(.05,-.9,.15)],12,O2,.045),ga(q,[V(.05,-.1,.2),V(.8,.2,.1),V(1.2,1.2,.0),V(1.5,2.3,.1)],9,CO2,.042)];
 X(1,'Жасымықша (чечевичка)','Чечевичка',V(.29,.79,.14),[lo],I('Қабықтағы борпылдақ жасушалар толтырған саңылау: ауа олардың арасымен өтеді.','Отверстие в коре, заполненное рыхлыми клетками: воздух проходит между ними.'),1);X(1,'Тоз (өлі жасушалар)','Пробка (мёртвые клетки)',V(-2.3,.45,.2),[ck],I('Су мен ауа өткізбейді.','Не пропускает воду и воздух.'),-1);X(1,'Қабықтың тірі жасушалары','Живые клетки коры',V(2.1,-.95,.2),[pr],I('Тыныс алу үшін оттегіні тұтынады.','Потребляют кислород для дыхания.'),1);X(1,'Тоз камбийі','Пробковый камбий',V(-2.1,-.38,.2),[cm],null,-1);X(1,'Сүрек','Древесина',V(1.6,-2.05,.3),[wd],null,1);
 X(2,'Тамыр түктері','Корневые волоски',V(.62,-.25,.2),hr,I('Тамыр топырақтағы ауадан оттегіні сіңіреді. Топырақты қопсыту – тамырдың тыныс алуына жағдай жасау.','Корень поглощает кислород из почвенного воздуха. Рыхление почвы улучшает дыхание корней.'),1);X(2,'Топырақтағы ауа қуыстары','Воздушные поры почвы',V(-1.9,-.6,-.2),[],I('Су басқан топырақта ауа қалмайды, тамыр тұншығады.','В залитой водой почве воздуха нет, и корни задыхаются.'),-1);X(2,'Тамыр','Корень',V(.1,.75,.25),[rt],null,1);
 const steps=[I('Жапырақ: газ алмасу лептесіктер арқылы жүреді. Тыныс алу күні-түні жүреді','Лист: газообмен идёт через устьица. Дыхание идёт днём и ночью'),I('Сабақ: ауа жасымықшалар арқылы қабықтың тірі жасушаларына жетеді','Стебель: воздух через чечевички доходит до живых клеток коры'),I('Тамыр: топырақ ауасынан оттегіні сіңіреді, көмірқышқыл газын бөледі','Корень: поглощает кислород из почвенного воздуха, выделяет углекислый газ')];
 return {lead:1,noViv:1,still:1,lit:.62,view:[.08,.08,1],focus:{p:V(0,0,0),d:innerWidth<700?9.4:7.6},steps,labels:labs,anim:(p,t)=>{const r=show(S,p);if(R.anim)R.anim(-1,t);f0.forEach(f=>f.set(t,1,.12));f1.forEach(f=>f.set(t,1,.10));f2.forEach(f=>f.set(t,1,.10));return r}}}

window.RESP_ORG=ORG;const SP=3.6;
async function resp(g,st){st=st||'';if(st==='plant')return plant(g);
 const idx=st==='inv'?[0,1,2,3]:st==='vert'?[4,5,6,7,8]:[0,1,2,3,4,5,6,7,8];
 const strip=new T.Group();g.add(strip);const items=[],labs=[];
 for(let n=0;n<idx.length;n++){const O=ORG[idx[n]],q=new T.Group();q.position.x=n*SP;strip.add(q);const res=await O.b(q);items.push({q,res,O});
  const ttl=NH2.txt(q,O.n,V(0,1.4,0),.24,{bg:'#26382fee',bc:'#8fb09a',c:'#fff'});const sub=NH2.txt(q,O.o,V(0,1.12,0),.19,{bg:'#3f5a4cdd',c:'#fff'});
  const num=NH2.txt(q,String(idx[n]+1),V(0,-1.45,0),.34,{bg:'#9db5a6',c:'#1d2c24'});
  res.l.forEach((l,j)=>{const a=new T.Object3D();a.position.copy(l[1]);q.add(a);labs.push(L(l[0][0],l[0][1],a,l[2]?[].concat(l[2]).filter(x=>x&&x.isObject3D):[],null,j%2?1:-1,[n-.03,n+.74]))})}
 /* эволюция сызығы */
 const line=cyl(strip,V(-.5,-1.45,0),V((idx.length-1)*SP+.5,-1.45,0),.02,.02,0x9db5a6,{op:.5});
 const steps=items.map(it=>I(it.O.n[0]+' – '+it.O.o[0].toLowerCase()+'. '+it.O.d[0],it.O.n[1]+' – '+it.O.o[1].toLowerCase()+'. '+it.O.d[1]));
 const anim=p=>{const t=performance.now()/1000;const k=Math.min(items.length-1,Math.max(0,p-.0));const f=k-Math.floor(k);const pos=Math.floor(k)+sm(.75,1,f);strip.position.x=-pos*SP;
  items.forEach((it,i)=>{const d=Math.abs(i-pos),on=d<.6;it.q.scale.setScalar(1-.35*Math.min(1,d));it.q.visible=d<1.6;it.res.a(t,on,i===Math.floor(k)?f:0)})};
 anim(0);
 return {lead:1,noViv:1,still:1,view:[.12,.18,1],focus:{p:V(0,.12,0),d:5.0},steps,anim,labels:labs}}
Object.assign(window.MODELS,{resp:{n:['Тыныс алу мүшелерінің эволюциясы','Эволюция органов дыхания'],view:[.15,.2,1],
 about:['Амебадан адамға дейін тыныс алу мүшелерінің күрделенуі (салыстырмалы зоология). Нақты жануарлардың 3D сканерлері; дене ашылып, тыныс алу мүшесі орнында көрсетілген, қасында оның беті үлкейтілген. Модельдер: ffish.asia, Дарвин мұражайы, emm, SDPM, V. Raghuraman (CC BY 4.0 / CC0)','Усложнение органов дыхания от амёбы до человека (сравнительная зоология). 3D-сканы реальных животных; тело вскрыто, орган дыхания показан на своём месте, рядом увеличена его поверхность. Модели: ffish.asia, Дарвиновский музей, emm, SDPM, V. Raghuraman (CC BY 4.0 / CC0)'],
 states:[{id:'inv',n:['Омыртқасыздар','Беспозвоночные'],d:['Амеба, гидра, жауын құрты, бунақденелі','Амёба, гидра, дождевой червь, насекомое'],v:1},
  {id:'vert',n:['Омыртқалылар','Позвоночные'],d:['Балық, бақа, кесіртке, құс, адам','Рыба, лягушка, ящерица, птица, человек'],v:1},
  {id:'plant',n:['Өсімдіктердің тыныс алуы','Дыхание растений'],d:['Лептесік, жасымықша, тамыр','Устьица, чечевички, корень'],v:1}],build:resp}});
})();

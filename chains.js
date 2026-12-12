/* Тізбек модельдері: тіс (кесінді), тіс қатары, нейрон, синапс, рефлекс доғасы, Павлов тәжірибесі */
(function(){
const {T,V,C,PM,add,sph,cyl,tube,sm,noise,rnd,seed,L,grid}=window.NH;
const capM=(c,o)=>{o=o||{};const m=new T.MeshStandardMaterial({color:c,roughness:o.r!=null?o.r:.55,metalness:0,side:T.DoubleSide});if(o.map){m.map=o.map}if(o.em!=null){m.emissive=C(o.em);m.emissiveIntensity=o.ei||0}if(o.op!=null){m.transparent=true;m.opacity=o.op}return m};
const shp=pts=>new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));
const cap=(g,pts,z,c,o)=>{const m=new T.Mesh(new T.ShapeGeometry(shp(pts),2),capM(c,o));m.position.z=z;g.add(m);return m};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const tex=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const spongy=()=>tex(256,256,(x,w,h)=>{x.fillStyle='#ead9b4';x.fillRect(0,0,w,h);seed(11);for(let i=0;i<140;i++){x.fillStyle=`rgba(${190+rnd()*30|0},${150+rnd()*30|0},${110+rnd()*20|0},.85)`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,4+rnd()*11,3+rnd()*8,rnd()*3,0,7);x.fill()}x.strokeStyle='rgba(255,250,235,.7)';x.lineWidth=2;for(let i=0;i<60;i++){x.beginPath();const a=rnd()*w,b=rnd()*h;x.moveTo(a,b);x.lineTo(a+(rnd()-.5)*40,b+(rnd()-.5)*40);x.stroke()}});
const along=(pts,u)=>{const n=pts.length-1,f=clamp(u,0,1)*n,i=Math.min(n-1,Math.floor(f)),k=f-i;return pts[i].clone().lerp(pts[i+1],k)};
const curveP=(pts)=>new T.CatmullRomCurve3(pts);

/* ================= ТІС (кесінді) ================= */
const crownR=y=>.6+.2*Math.sin(Math.PI*clamp(y,0,1.05)/1.15);
function crownP(v,th){let r,y;if(v<.68){y=v/.68;r=crownR(y)}else{const w=(v-.68)/.32;r=crownR(1)*(1-w);y=1+.3*Math.sin(Math.PI*Math.min(1,w*1.15))*(.8+.2*Math.cos(2*th))-.02*w}return[r,y]}
const dentS=y=>.97-.2*sm(0,.95,y);
function outline(f,n){const R=[],Lf=[];for(let i=0;i<=n;i++){const v=i/n;const[r,y]=f(v,0);R.push([r,y]);}for(let i=n;i>=0;i--){const v=i/n;const[r,y]=f(v,Math.PI);Lf.push([-r,y])}return R.reverse().concat(Lf.reverse()).reverse()}
const roots=[{s:-1},{s:1}];const rootC=(s,t)=>[s*(.36+.12*t+.07*Math.sin(Math.PI*t)),.15-2.15*t];const rootR=t=>.27*Math.pow(Math.max(0,1-t),.75)+.035;
function rootOutline(s,k,t0,t1){const a=[],b=[];for(let i=0;i<=24;i++){const t=t0+(t1-t0)*i/24;const[cx,cy]=rootC(s,t);const r=rootR(t)*k;a.push([cx+r,cy]);b.push([cx-r,cy])}return a.concat(b.reverse())}
MODELS.tooth={n:["Тістің құрылысы","Строение зуба"],view:[.42,.18,1],
 states:[{id:"car",n:["Кариес → пульпит → флюс","Кариес → пульпит → флюс"],d:["Бактериялар қантты қышқылға айналдырады. Қышқыл кіреукені, сосын дентинді ерітеді. Инфекция пульпаға жетсе – пульпит (түнде қатты ауырады), түбір ұшына шықса – периодонтит, флюс.","Бактерии превращают сахар в кислоту. Кислота растворяет эмаль, затем дентин. Инфекция в пульпе – пульпит (сильная ночная боль), у верхушки корня – периодонтит, флюс."],
  steps:[["Сау тіс","Здоровый зуб"],["Тіс қағы: бактериялар қанттан қышқыл түзеді","Зубной налёт: бактерии образуют кислоту из сахара"],["Дақ сатысы: кіреукеде бор тәрізді дақ – әлі ауырмайды","Стадия пятна: меловое пятно на эмали – ещё не болит"],["Орташа кариес: қуыс дентинге жетті – тәттіге, суыққа сезімтал","Средний кариес: полость дошла до дентина – реакция на сладкое и холодное"],["Пульпит: инфекция пульпаға жетті – түнде қатты ауырады","Пульпит: инфекция в пульпе – сильная ночная боль"],["Периодонтит (флюс): түбір ұшында ірің, бет ісінеді","Периодонтит (флюс): гной у верхушки корня, отёк щеки"]]},
 {id:"gum",n:["Қызыл иек аурулары","Болезни дёсен"],d:["Тіс қағы қатайып, тіс тасына айналады. Қызыл иек қабынады (гингивит), емделмесе тісті ұстайтын сүйек бұзылады (пародонтит) – тіс қозғалып, түсіп қалуы мүмкін.","Налёт твердеет в зубной камень. Десна воспаляется (гингивит), без лечения разрушается кость вокруг зуба (пародонтит) – зуб шатается и может выпасть."],
  steps:[["Сау қызыл иек","Здоровая десна"],["Тіс мойнында қақ жиналады","У шейки зуба скапливается налёт"],["Тіс тасы – қатайған қақ","Зубной камень – затвердевший налёт"],["Гингивит: қызыл иек қызарып, ісінеді, қанайды","Гингивит: десна краснеет, отекает, кровоточит"],["Пародонтит: қызыл иек түседі, сүйек жоғалады","Пародонтит: десна опускается, кость убывает"],["Тіс босап, қозғала бастайды","Зуб расшатывается"]]}],
 build(g,st){const tg=new T.Group();g.add(tg);
  // артқы 3D жартысы (тәж)
  const crownGeo=(sx,sy)=>grid(40,40,(u,v)=>{const th=Math.PI+u*Math.PI;const[r,y]=crownP(v,th);const k=sx?sx(y):1;return[r*k*Math.cos(th),y*(sy||1),r*k*Math.sin(th)]});
  const en3=add(tg,crownGeo(),PM(0xf3f6fa,{r:.18,cc:1,ds:1}));
  const rootGeo=s=>grid(28,36,(u,v)=>{const th=Math.PI+u*Math.PI;const[cx,cy]=rootC(s,v);const r=rootR(v);return[cx+r*Math.cos(th),cy,r*Math.sin(th)]});
  const ro3=roots.map(o=>add(tg,rootGeo(o.s),PM(0xe2c98d,{r:.5,cc:.2,ds:1})));
  // кесінді беттер
  const encap=cap(tg,outline((v,th)=>crownP(v,th),40).concat([]),.004,0xf6f9fc,{r:.25});
  const pdl=roots.map(o=>cap(tg,rootOutline(o.s,1.12,.02,1.02),.002,0xb8606c));
  const cem=roots.map(o=>cap(tg,rootOutline(o.s,1,0,1),.003,0xd9bd7c));
  const dent=cap(tg,outline((v,th)=>{const[r,y]=crownP(v,th);return[r*dentS(y),y*.84-.04]},40),.006,0xf0d593);
  const dentR=roots.map(o=>cap(tg,rootOutline(o.s,.8,-.02,.97),.006,0xf0d593));
  const pulpF=(v,th)=>{const[r,y]=crownP(v,th);return[r*.42,.12+y*.5]};const pulp=cap(tg,outline(pulpF,40),.008,0xd94a5c,{r:.45});
  const canals=roots.map(o=>{const a=[],b=[];for(let i=0;i<=24;i++){const t=-.05+1.0*i/24;const[cx,cy]=rootC(o.s,t);const r=.075*(1-t)+.014;a.push([cx+r,cy]);b.push([cx-r,cy])}return cap(tg,a.concat(b.reverse()),.008,0xd94a5c,{r:.45})});
  // сүйек пен қызыл иек
  const bt=spongy();bt.repeat.set(.45,.45);
  const boneSh=shp([[-1.55,-2.55],[1.55,-2.55],[1.55,-.32],[.95,-.3],[.7,-.45],[.66,-.9],[.3,-.9],[.05,-.42],[-.05,-.42],[-.3,-.9],[-.66,-.9],[-.7,-.45],[-.95,-.3],[-1.55,-.32]]);
  const boneG=new T.ExtrudeGeometry(boneSh,{depth:1.2,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:3});const bone=new T.Mesh(boneG,[capM(0xead9b4,{map:bt,r:.8}),capM(0xe4d0a6,{r:.8})]);bone.position.z=-1.25;g.add(bone);
  const bone2=cap(g,[[-.62,-.95],[-.1,-.45],[.1,-.45],[.62,-.95],[.3,-1.0],[0,-.5],[-.3,-1.0]],.0015,0xead9b4,{map:bt,r:.8});
  const gumPts=s=>{const p=[];for(let i=0;i<=10;i++){const y=.34-.4*i/10;p.push([s*crownR(Math.max(0,y))*1.01,y])}return p.concat([[s*1.0,-.42],[s*1.58,-.36],[s*1.58,.02],[s*1.2,.18],[s*.85,.33]])};
  const gums=[-1,1].map(s=>{const sh=shp(gumPts(s));const gg=new T.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:4});const m=new T.Mesh(gg,PM(0xec8e9b,{r:.42,cc:.4}));m.position.z=-1.26;g.add(m);return m});
  // жүйке мен тамырлар
  const nv=[];[[0xd62828,-.035],[0x3a66b0,.035],[0xf2c94c,0]].forEach(([c,o])=>{roots.forEach(r=>{const pts=[];for(let i=0;i<=6;i++){const t=.1+.9*i/6;const[cx,cy]=rootC(r.s,t);pts.push(V(cx+o*(1-t*.6),cy,.02))}const[ax,ay]=rootC(r.s,1);pts.push(V(ax+o,ay-.15,.02),V(ax*.6+o,-2.32,.02));nv.push(tube(tg,pts,.014,c,{cc:.2},40,6))});nv.push(tube(g,[V(-1.55,-2.3+o,.03),V(0,-2.32+o,.03),V(1.55,-2.3+o,.03)],.03,c,{cc:.2},30,8))});
  const res={view:this.view,labels:[
   L("Тәж","Коронка",V(0,1.32,-.2),[en3,encap],["Тістің қызыл иектен жоғары көрінетін бөлігі.","Видимая часть зуба над десной."]),
   L("Мойын","Шейка",V(.63,.05,.02),[encap],["Тәж бен түбірдің шекарасы, қызыл иекпен қапталған.","Граница коронки и корня, покрыта десной."]),
   L("Түбір","Корень",V(-.52,-1.2,.02),[...cem,...ro3],["Тісті жақ сүйегінің ұяшығында ұстап тұрады.","Удерживает зуб в лунке челюсти."]),
   L("Кіреуке (эмаль)","Эмаль",V(-.72,.85,.02),[encap,en3],["Ағзадағы ең қатты ұлпа – 96 % минерал. Жүйкесі жоқ.","Самая твёрдая ткань организма – 96 % минералов. Нервов нет."]),
   L("Дентин","Дентин",V(-.42,.55,.02),[dent,...dentR],["Тістің негізгі бөлігі, кіреукеден жұмсақ, түтікшелері бар.","Основная масса зуба, мягче эмали, пронизан канальцами."]),
   L("Пульпа","Пульпа",V(.05,.5,.02),[pulp,...canals],["Жүйке мен қан тамырлары бар жұмсақ ұлпа – тісті қоректендіреді.","Мягкая ткань с нервами и сосудами – питает зуб."]),
   L("Түбір өзегі","Корневой канал",V(.52,-.95,.02),canals,["Пульпа түбір ұшына дейін созылатын өзек.","Канал, по которому пульпа идёт до верхушки корня."]),
   L("Цемент","Цемент",V(.78,-.8,.02),cem,["Түбірді қаптайтын сүйек тәрізді ұлпа.","Костеподобная ткань, покрывающая корень."]),
   L("Периодонт","Периодонт",V(-.86,-1.4,.02),pdl,["Тісті сүйекке бекітетін байламдар.","Связки, прикрепляющие зуб к кости."]),
   L("Қызыл иек","Десна",V(1.25,.0,.02),gums,["Тіс мойнын және сүйекті жабатын шырышты қабық.","Слизистая, покрывающая шейку зуба и кость."]),
   L("Жақ сүйегі","Челюстная кость",V(1.15,-1.5,.02),[bone,bone2],["Тіс түбірлері орналасқан кемікті сүйек.","Губчатая кость, в которой сидят корни."]),
   L("Жүйке мен қан тамырлары","Нерв и сосуды",V(-1.1,-2.3,.04),nv,["Түбір ұшындағы тесік арқылы пульпаға енеді.","Входят в пульпу через отверстие на верхушке корня."])],focus:{p:V(0,-.55,0),d:7.6}};
  if(st==='car'){seed(5);const pl=[];for(let i=0;i<46;i++){const th=Math.PI+rnd()*Math.PI,v=.55+rnd()*.45;const[r,y]=crownP(v,th);pl.push(sph(tg,.03+rnd()*.02,0xd6cf63,V(r*Math.cos(th)*1.01,y+.01,r*Math.sin(th)*1.01),null,{r:.7,cc:0}))}
   for(let i=0;i<10;i++){const x=.08+rnd()*.25;pl.push(sph(tg,.03,0xd6cf63,V(x,crownP(.8+.1*rnd(),0)[1]+.02,.03),null,{r:.7,cc:0}))}
   const cavO=new T.Mesh(new T.CircleGeometry(1,40),capM(0x8a5a2b,{r:.8}));const cavI=new T.Mesh(new T.CircleGeometry(1,40),capM(0x2e1a0c,{r:.9}));[cavO,cavI].forEach((m,i)=>{m.position.set(.2,1.22,.012+i*.002);tg.add(m)});
   const spot=sph(tg,.09,0x6b4423,V(.2,1.25,-.18),[1.4,.35,1.4],{r:.8,cc:0});
   const abs=sph(tg,.2,0xf2d45c,V(.5,-2.05,.03),null,{r:.5,em:0xffb000,ei:.15,op:.9});const absR=sph(tg,.32,0xff6b6b,V(.5,-2.05,-.02),null,{op:.35,r:.6});
   res.steps=this.states[0].steps;res.focus={p:V(0,-.3,0),d:7};
   res.labels.push(Object.assign(L("Тіс қағы","Зубной налёт",V(-.35,1.25,-.2),pl,["Бактериялар мен тағам қалдығының жұмсақ қабаты.","Мягкий слой бактерий и остатков пищи."]),{dis:1,from:1}),Object.assign(L("Кариес қуысы","Кариозная полость",V(.2,1.05,.03),[cavI,cavO],["Қышқыл еріткен тіс ұлпасы.","Ткани зуба, растворённые кислотой."]),{dis:1,from:2}),Object.assign(L("Қабынған пульпа","Воспалённая пульпа",V(-.05,.3,.03),[pulp],["Пульпит – пульпа ісінеді, жүйкені қысады.","Пульпит – пульпа отекает и сдавливает нерв."]),{dis:1,from:4}),Object.assign(L("Ірің (флюс)","Гной (флюс)",V(.5,-2.05,.05),[abs],["Түбір ұшындағы іріңді қабыну.","Гнойное воспаление у верхушки корня."]),{dis:1,from:5}));
   res.anim=(p,t)=>{pl.forEach((m,i)=>m.visible=p>.6+i/120);const d2=clamp(p-1.8,0,1),d3=clamp(p-2.8,0,1),d4=clamp(p-3.8,0,1);
    cavO.visible=cavI.visible=p>1.8;const depth=.06+.3*d3+.33*d4,wid=.07+.06*d3+.04*d4;cavO.scale.set(wid*1.45,depth*1.15+.02,1);cavO.position.y=1.24-depth*.9;cavI.scale.set(wid,depth*(d3>0?1:.4),1);cavI.position.y=1.24-depth*.85;cavO.material.color.setHex(d3>0?0x8a5a2b:0xf9f6ee);cavI.material.color.setHex(d3>0?0x2e1a0c:0xd8c7a8);
    spot.visible=p>1.8;spot.scale.set(1.4+d3,.35,1.4+d3);spot.material.color.setHex(d3>0?0x3b2412:0xe9e2d0);
    const pp=clamp(p-3.8,0,1);pulp.material.emissive.setHex(0xff1a1a);pulp.material.emissiveIntensity=pp*(.35+.3*Math.sin(t*6));canals.forEach(c=>{c.material.emissive.setHex(0xff1a1a);c.material.emissiveIntensity=pp*.3});
    const a5=clamp(p-4.8,0,1);abs.visible=absR.visible=a5>0;abs.scale.setScalar(.3+.7*a5);absR.scale.setScalar(.3+.9*a5);gums[1].material.color.copy(C(0xec8e9b).lerp(C(0xd9364a),a5))}}
  if(st==='gum'){seed(9);const tart=[];for(let s of[-1,1])for(let i=0;i<16;i++){const y=.05+rnd()*.25;const r=crownR(y);tart.push(sph(tg,.05+rnd()*.03,0xc9a35a,V(s*(r+.01),y,.02-rnd()*.25),[1,.8,1],{r:.85,cc:0}))}
   const plq=[];for(let i=0;i<30;i++){const th=Math.PI+rnd()*Math.PI,y=.05+rnd()*.35;const r=crownR(y);plq.push(sph(tg,.03,0xe2dd7a,V(r*Math.cos(th),y,r*Math.sin(th)),null,{r:.7,cc:0}))}
   const pocket=[-1,1].map(s=>cap(g,[[s*.62,.2],[s*.7,.2],[s*.7,-.6],[s*.64,-.6]],.02,0x7a1e2a));
   res.steps=this.states[1].steps;res.focus={p:V(0,-.5,0),d:7.4};
   res.labels.push(Object.assign(L("Тіс тасы","Зубной камень",V(.78,.2,.03),tart,["Минералданған, қатайған тіс қағы. Оны тек дәрігер алады.","Минерализованный налёт. Удаляет только врач."]),{dis:1,from:2}),Object.assign(L("Пародонт қалтасы","Пародонтальный карман",V(-.75,-.3,.03),pocket,["Қызыл иек пен тіс арасындағы терең саңылау – микробтар жиналады.","Углубление между десной и зубом – здесь копятся микробы."]),{dis:1,from:4}));
   res.anim=(p,t)=>{plq.forEach((m,i)=>m.visible=p>.6+i/90&&p<2.2);tart.forEach((m,i)=>m.visible=p>1.7+i/80);const a3=clamp(p-2.7,0,1),a4=clamp(p-3.7,0,1),a5=clamp(p-4.7,0,1);
    gums.forEach(m=>{m.material.color.copy(C(0xec8e9b).lerp(C(0xd52c45),a3*(1-.35*a4)));m.position.y=-.4*a4;m.scale.z=1+.06*a3});pocket.forEach(m=>m.visible=a4>.3);bone.position.y=-.45*a4;bone2.position.y=-.45*a4;
    tg.rotation.z=a5*.06*Math.sin(t*5);tg.position.x=a5*.03*Math.sin(t*5)}}
  return res}};

/* ================= ТІС ҚАТАРЫ (түрлері) ================= */
function incGeo(w,h,d,pt){const s=new T.Shape();s.moveTo(-w*.32,0);if(pt){s.lineTo(-w*.5,h*.62);s.lineTo(0,h);s.lineTo(w*.5,h*.62)}else{s.lineTo(-w*.5,h*.86);s.quadraticCurveTo(-w*.5,h,-w*.36,h);s.lineTo(w*.36,h);s.quadraticCurveTo(w*.5,h,w*.5,h*.86)}s.lineTo(w*.32,0);s.lineTo(-w*.32,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:d*.5,bevelSize:w*.12,bevelSegments:5,curveSegments:10});g.translate(0,0,-d/2);return g}
function molGeo(sc,cusps){return grid(24,20,(u,v)=>{const th=u*Math.PI*2;let r,y;if(v<.6){y=v/.6*.55;r=.36+.08*Math.sin(Math.PI*y/.6)}else{const w=(v-.6)/.4;r=.44*(1-w);y=.55+.14*Math.sin(Math.PI*Math.min(1,w*1.2))*(.75+.25*Math.cos(cusps*th))}return[r*Math.cos(th)*sc,y*sc,r*Math.sin(th)*sc*.92]})}
MODELS.teeth={n:["Тіс түрлері","Виды зубов"],view:[0,.45,1],stNorm:["Тұрақты тістер (32)","Постоянные зубы (32)"],stLabel:["Тістер","Зубы"],
 about:["Күрек тістер (көк) – тістеп алады, сүйір тістер (сары) – жыртады, кіші азу (жасыл) және үлкен азу тістер (қызғылт) – ұсақтап, езеді. Тіс формуласы: 2-1-2-3.","Резцы (синие) откусывают, клыки (жёлтые) разрывают, малые (зелёные) и большие коренные (розовые) перетирают пищу. Зубная формула: 2-1-2-3."],states:[{id:"milk",v:1,n:["Сүт тістері (20)","Молочные зубы (20)"],d:["Балада 20 сүт тісі болады: кіші азу тістер жоқ. 6–12 жаста тұрақты тістерге ауысады.","У ребёнка 20 молочных зубов: малых коренных нет. В 6–12 лет сменяются постоянными."]}],
 build(g,st){const milk=st==='milk',col=true;const types=milk?['i','i','c','m','m']:['i','i','c','p','p','m','m','m'];const W={i:.3,c:.29,p:.3,m:.42};const K={i:0x9fd3ff,c:0xffe08a,p:0xa8ebb0,m:0xffc2cb};
  const grp={i:[],c:[],p:[],m:[],w:[]};const gumM=PM(0xec8e9b,{r:.4,cc:.5});
  const arch=(upper)=>{const sgn=upper?1:-1,y0=upper?.72:-.72;const ws=types.map(k=>W[k]*(milk?.82:1));const tot=ws.reduce((a,b)=>a+b,0);const pos=[];let acc=0;
   for(let side of[-1,1]){acc=0;ws.forEach((w,i)=>{const s=(acc+w/2)/tot;acc+=w;const a=s*1.45;const x=side*1.55*Math.sin(a),z=1.25*Math.cos(a)-.25;pos.push({x,z,k:types[i],side,i,ang:side*a})})}
   const gp=[];for(let i=0;i<=40;i++){const a=-1.5+3*i/40;gp.push(V(1.6*Math.sin(a),y0,1.27*Math.cos(a)-.25))}const gm=tube(g,gp,.17,0xec8e9b,{r:.4,cc:.5},80,14);gm.scale.y=.7;gm.position.y=y0*.3+sgn*.03;grp.gum=(grp.gum||[]).concat(gm);
   pos.forEach(P=>{const sc=milk?.82:1;let m;const mat=PM(col?K[P.k]:0xf6f3ea,{r:.22,cc:.9});if(P.k==='i'||P.k==='c'){m=new T.Mesh(incGeo(W[P.k]*sc,(P.k==='c'?.5:.44)*sc,.09*sc,P.k==='c'),mat)}else{m=new T.Mesh(molGeo((P.k==='m'?1:.78)*sc,P.k==='m'?2:1),mat)}
    m.position.set(P.x,y0-sgn*.06,P.z);m.rotation.y=P.ang;if(upper){m.rotation.x=Math.PI;m.rotation.y=-P.ang+Math.PI*0}g.add(m);grp[P.k].push(m);if(!milk&&P.k==='m'&&P.i===types.length-1)grp.w.push(m)})};
  arch(false);arch(true);
  const lb=[L("Күрек тістер","Резцы",V(0,-.4,1.08),grp.i,["Тағамды тістеп, кесіп алады. Әр жақсүйекте 4.","Откусывают пищу. На каждой челюсти по 4."]),L("Сүйір тістер","Клыки",V(.72,-.38,.86),grp.c,["Тағамды жыртады. Әр жақсүйекте 2.","Разрывают пищу. На каждой челюсти по 2."])];
  if(!milk)lb.push(L("Кіші азу тістер","Малые коренные",V(1.15,-.38,.42),grp.p,["Тағамды ұсақтайды. Әр жақсүйекте 4. Сүт тістерінде болмайды.","Измельчают пищу. На каждой челюсти по 4. У молочных их нет."]),L("Үлкен азу тістер","Большие коренные",V(-1.45,-.4,-.15),grp.m,["Тағамды езіп, ұнтақтайды. Әр жақсүйекте 6.","Перетирают пищу. На каждой челюсти по 6."]),L("Ақыл тісі","Зуб мудрости",V(1.6,.4,-.6),grp.w,["Үшінші үлкен азу тіс, 17–25 жаста шығады.","Третий большой коренной, прорезывается в 17–25 лет."]));
  else lb.push(L("Сүт азу тістері","Молочные коренные",V(-1.2,-.35,.1),grp.m,["Балада әр жақсүйекте 4 азу тіс.","У ребёнка по 4 коренных на челюсти."]));
  lb.push(L("Қызыл иек","Десна",V(0,-.72,1.2),grp.gum,["Тістерді қоршайтын шырышты қабық.","Слизистая, окружающая зубы."]));
  return{view:this.view,labels:lb,still:1}}};

/* ================= НЕЙРОН ================= */
MODELS.neuron={n:["Нейрон","Нейрон"],view:[.15,.35,1],stNorm:["Құрылысы","Строение"],stLabel:["Нейрон","Нейрон"],
 states:[{id:"imp",n:["Жүйке импульсі","Нервный импульс"],d:["Дендриттер сигнал қабылдайды, ол жасуша денесінде жиналып, аксон төмпешігінде импульс туады. Миелин қабығы бар аксонда импульс Ранвье үзінділерімен «секіріп» тез жүреді.","Дендриты принимают сигнал, он суммируется в теле клетки, и в аксонном холмике возникает импульс. По миелинизированному аксону импульс «прыгает» от перехвата к перехвату – быстро."],
  steps:[["Дендриттер сигнал қабылдайды","Дендриты принимают сигнал"],["Сигнал жасуша денесіне жиналады","Сигнал собирается в теле клетки"],["Аксон төмпешігінде импульс туады","В аксонном холмике возникает импульс"],["Импульс Ранвье үзінділері арқылы секіріп жүреді","Импульс прыгает по перехватам Ранвье"],["Импульс аксон ұштарына – синапсқа жетеді","Импульс доходит до окончаний – к синапсам"]]}],
 build(g,st){seed(3);const SOMA=0xa77be0,DEN=0xb894ea;
  const sg=new T.IcosahedronGeometry(.62,5);const p=sg.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));const n=noise(v.x*2.2+3,v.y*2.2,v.z*2.2)*.16;v.multiplyScalar(1+n);if(v.x>.2)v.x*=1+.35*sm(.2,.6,v.x);p.setXYZ(i,v.x,v.y,v.z)}sg.computeVertexNormals();
  const soma=add(g,sg,PM(SOMA,{op:.55,r:.3}));const nuc=sph(g,.26,0x5b2d91,V(-.05,.02,0),null,{r:.3});const nucl=sph(g,.09,0x2a0f4d,V(-.02,.08,.18));
  const dend=[];const branch=(a,dir,r,len,lv)=>{const b=a.clone().add(dir.clone().multiplyScalar(len));const mid=a.clone().lerp(b,.5).add(V((rnd()-.5)*.2,(rnd()-.5)*.2,(rnd()-.5)*.2));dend.push(tube(g,[a,mid,b],r,DEN,{r:.35},16,8));dend.push(sph(g,r*1.05,DEN,b,null,{r:.35}));
   if(lv<3){const n=lv<2?2:2+(rnd()>.5);for(let k=0;k<n;k++){const d=dir.clone().add(V((rnd()-.5)*1.1,(rnd()-.5)*1.1,(rnd()-.5)*1.1)).normalize();branch(b,d,r*.62,len*.72,lv+1)}}};
  const dstart=[];for(let k=0;k<7;k++){const a=Math.PI*.55+k*(Math.PI*1.1/6)+(rnd()-.5)*.2,e=(rnd()-.5)*1.2;const d=V(Math.cos(a)*Math.cos(e),Math.sin(a)*Math.cos(e),Math.sin(e)).normalize();const s=d.clone().multiplyScalar(.55);dstart.push(s);branch(s,d,.075,.75,0)}
  const hill=cyl(g,V(.55,0,0),V(1.05,0,0),.26,.07,SOMA,{r:.35},24);
  const axPts=[V(1.0,0,0),V(2.5,-.25,0),V(4.2,.1,0),V(6,-.15,0),V(7.6,.05,0)];const axC=curveP(axPts);const axon=add(g,new T.TubeGeometry(axC,140,.065,10,false),PM(0xc8a6f0,{r:.35}));
  const mye=[],nodes=[];const N=7;for(let k=0;k<N;k++){const u0=.06+k*(.86/N),u1=u0+.86/N-.022;const pts=[];for(let i=0;i<=8;i++)pts.push(axC.getPointAt(u0+(u1-u0)*i/8));const m=add(g,new T.TubeGeometry(curveP(pts),24,.17,18,false),PM(0xf5f1e6,{r:.25,cc:.8}));mye.push(m);
   [u0,u1].forEach(u=>mye.push(sph(g,.17,0xf5f1e6,axC.getPointAt(u),[1,1,1],{r:.25,cc:.8})));sph(g,.07,0x8f7fd1,axC.getPointAt((u0+u1)/2).add(V(0,.17,0)),[1.6,.6,1]);nodes.push(axC.getPointAt(u1+.011))}
  const term=[],bout=[];const end=axC.getPointAt(1);for(let k=0;k<5;k++){const a=(k-2)*.38;const d=V(Math.cos(a),Math.sin(a),(rnd()-.5)*.6).normalize();const e=end.clone().add(d.clone().multiplyScalar(.8+rnd()*.3));term.push(tube(g,[end,end.clone().lerp(e,.5).add(V(0,(rnd()-.5)*.15,0)),e],.04,0xc8a6f0,{r:.35},12,6));bout.push(sph(g,.11,0x7f5bd6,e,null,{r:.3}))}
  const res={view:this.view,labels:[L("Дендриттер","Дендриты",V(-1.2,1.05,0),dend,["Қысқа тармақталған өсінділер – сигнал қабылдайды.","Короткие ветвящиеся отростки – принимают сигнал."]),L("Жасуша денесі","Тело клетки",V(.1,.55,.3),[soma],["Нейронның ядросы бар бөлігі.","Часть нейрона с ядром."]),L("Ядро","Ядро",V(-.05,-.15,.25),[nuc,nucl]),L("Аксон төмпешігі","Аксонный холмик",V(.85,.22,0),[hill],["Импульс осы жерде туады.","Здесь возникает импульс."]),L("Аксон","Аксон",V(2.2,-.4,.1),[axon],["Ұзын өсінді – импульсті жасуша денесінен алып кетеді.","Длинный отросток – проводит импульс от тела клетки."]),L("Миелин қабығы","Миелиновая оболочка",V(3.4,.25,.15),mye,["Импульсті оқшаулап, жылдамдатады (120 м/с дейін).","Изолирует и ускоряет импульс (до 120 м/с)."]),L("Ранвье үзіндісі","Перехват Ранвье",nodes[3],[],["Миелинсіз аралық – импульс осы жерлермен секіреді.","Участок без миелина – импульс прыгает по ним."]),L("Аксон ұштары (синапстар)","Окончания аксона (синапсы)",V(8.3,.35,0),[...term,...bout],["Келесі жасушаға сигнал беретін түйіспелер.","Контакты, передающие сигнал следующей клетке."])]};
  if(st==='imp'){const sp=sph(g,.13,0x7ff8ff,V(0,0,0),null,{em:0x41e0ff,ei:1.6});const sps=dstart.slice(0,4).map(s=>sph(g,.09,0x7ff8ff,s,null,{em:0x41e0ff,ei:1.6}));
   res.steps=this.states[0].steps;res.anim=(p,t)=>{const f=p-Math.floor(p);sps.forEach((m,i)=>{m.visible=p<2;const s=dstart[i].clone().multiplyScalar(p<1?2.6-1.6*f:1-f);m.position.copy(s)});
    soma.material.emissive.setHex(0x6a3cff);soma.material.emissiveIntensity=p>=1&&p<2.2?.35+.25*Math.sin(t*8):0;hill.material.emissive.setHex(0x41e0ff);hill.material.emissiveIntensity=p>=2&&p<3?1:0;
    sp.visible=p>=2.6;let u=0;if(p>=3&&p<4){const k=Math.floor(f*N);u=k<N-1?(.06+(k+1)*(.86/N)):.92;}else if(p>=4)u=.93+.07*f;else u=.02;sp.position.copy(axC.getPointAt(clamp(u,0,1)));
    mye.forEach(m=>{m.material.emissive.setHex(0x2a7fff);m.material.emissiveIntensity=p>=3&&p<4?.15:0});bout.forEach(b=>{b.material.emissive.setHex(0x41e0ff);b.material.emissiveIntensity=p>=4?.5+.5*Math.sin(t*10):0})}}
  return res}};

/* ================= СИНАПС ================= */
MODELS.synapse={n:["Синапс","Синапс"],view:[.25,.1,1],
 about:["Импульс аксон ұшына келгенде, көпіршіктердегі медиатор синаптикалық саңылауға шығады, рецепторлармен байланысып, келесі жасушада жаңа импульс тудырады.","Когда импульс приходит к окончанию аксона, медиатор из пузырьков выходит в синаптическую щель, связывается с рецепторами и вызывает новый импульс в следующей клетке."],
 steps:[["Импульс аксон ұшына келеді","Импульс приходит к окончанию аксона"],["Көпіршіктер мембранаға жылжиды","Пузырьки движутся к мембране"],["Медиатор синаптикалық саңылауға шығады","Медиатор выходит в синаптическую щель"],["Медиатор рецепторлармен байланысады","Медиатор связывается с рецепторами"],["Келесі жасушада жаңа импульс туады","В следующей клетке возникает новый импульс"]],
 build(g,st){seed(21);const pre=add(g,new T.SphereGeometry(1.4,48,32,0,Math.PI*2,0,Math.PI*.62),PM(0xd8b4f8,{op:.38,ds:1,r:.3}));pre.position.y=.95;
  const preM=add(g,new T.CircleGeometry(1.4*Math.sin(Math.PI*.62),48),PM(0xb48ce6,{op:.55,ds:1}));preM.rotation.x=Math.PI/2;preM.position.y=.95+1.4*Math.cos(Math.PI*.62);const yM=preM.position.y;
  const ax=tube(g,[V(-.4,3.6,0),V(-.2,2.9,0),V(0,2.25,0)],.32,0xd8b4f8,{op:.5,r:.3},20,16);
  const ves=[],med=[];for(let i=0;i<22;i++){const a=rnd()*Math.PI*2,r=rnd()*.95,y=yM+.35+rnd()*1.0;const c=V(r*Math.cos(a),y,r*Math.sin(a)*.8);const v=sph(g,.15,0xf4e9ff,c,null,{op:.6,r:.2});ves.push({m:v,c0:c.clone()});for(let k=0;k<4;k++){const d=sph(g,.035,0x31d17f,c.clone().add(V((rnd()-.5)*.14,(rnd()-.5)*.14,(rnd()-.5)*.14)),null,{em:0x15a05a,ei:.4});med.push({m:d,v:ves.length-1,o:d.position.clone().sub(c),tgt:V((rnd()-.5)*1.6,yM-.42,(rnd()-.5)*1.1)})}}
  const mito=[];for(let k=0;k<2;k++){const c=V(k?.6:-.7,yM+1.15,k?.2:-.1);const m=add(g,new T.SphereGeometry(.2,24,16),PM(0xf08a4b,{r:.4}),c,[2.2,1,1],[0,0,k?.5:-.4]);mito.push(m)}
  const post=add(g,new T.BoxGeometry(3.6,.9,2.4,1,1,1),PM(0x9bd0ff,{op:.45,r:.3}));post.position.y=yM-.95;
  const postM=add(g,new T.PlaneGeometry(3.6,2.4),PM(0x5aa8f0,{op:.7,ds:1}));postM.rotation.x=-Math.PI/2;postM.position.y=yM-.5;
  const rec=[];for(let i=0;i<14;i++){const x=(i%7-3)*.32+(rnd()-.5)*.08,z=(Math.floor(i/7)-.5)*.6;const r=cyl(g,V(x,yM-.52,z),V(x,yM-.36,z),.07,.07,0x2c5fd6,{r:.3},12);rec.push(r)}
  med.forEach((d,i)=>{d.tgt=rec[i%rec.length].position.clone().add(V(0,.12,0))});
  const res={view:this.view,steps:this.steps,labels:[L("Аксон ұшы","Окончание аксона",V(-.2,2.7,.35),[pre,ax]),L("Пресинаптикалық мембрана","Пресинаптическая мембрана",V(-1.1,yM,.3),[preM],["Медиатор шығатын мембрана.","Мембрана, через которую выходит медиатор."]),L("Көпіршіктер (медиатор)","Пузырьки (медиатор)",V(.4,yM+.9,.6),ves.map(v=>v.m),["Ішінде медиатор (мысалы, ацетилхолин) бар.","Содержат медиатор (например, ацетилхолин)."]),L("Митохондрия","Митохондрия",mito[1].position.clone(),mito,["Синапсқа энергия береді.","Даёт синапсу энергию."]),L("Синаптикалық саңылау","Синаптическая щель",V(1.5,yM-.25,.5),[],["Екі жасуша арасындағы тар саңылау (~20 нм).","Узкая щель между клетками (~20 нм)."]),L("Рецепторлар","Рецепторы",rec[10].position.clone(),rec,["Медиаторды «танитын» ақуыздар.","Белки, «узнающие» медиатор."]),L("Постсинаптикалық мембрана","Постсинаптическая мембрана",V(-1.5,yM-.55,.9),[postM,post],["Келесі жасушаның мембранасы.","Мембрана следующей клетки."])]};
  const sp=sph(g,.16,0x7ff8ff,V(-.4,3.6,0),null,{em:0x41e0ff,ei:1.6});
  res.anim=(p,t)=>{const f=p-Math.floor(p);sp.visible=p<1.2;sp.position.copy(along([V(-.4,3.6,0),V(-.2,2.9,0),V(0,2.25,0),V(0,yM+.8,0)],clamp(p,0,1)));pre.material.emissive.setHex(0x8c5bff);pre.material.emissiveIntensity=p>=.8&&p<2?.25:0;
   const mv=clamp(p-1,0,1);ves.forEach((v,i)=>{const tgt=V(v.c0.x*.8,yM+.16,v.c0.z*.8);const k=i<10?mv:0;v.m.position.copy(v.c0.clone().lerp(tgt,sm(0,1,k)));v.m.visible=!(i<10&&p>2.4)});
   const out=clamp(p-2,0,1),bind=clamp(p-3,0,1);med.forEach((d,i)=>{const vv=ves[d.v];const inside=vv.m.position.clone().add(d.o);if(d.v>=10){d.m.position.copy(inside);return}const cleft=V(d.tgt.x*.6+vv.c0.x*.4,yM-.2,d.tgt.z*.6+vv.c0.z*.4);if(p<2)d.m.position.copy(inside);else if(p<3)d.m.position.copy(inside.clone().lerp(cleft,sm(0,1,out)));else d.m.position.copy(cleft.clone().lerp(d.tgt,sm(0,1,bind)))});
   rec.forEach(r=>{r.material.emissive.setHex(0x41e0ff);r.material.emissiveIntensity=p>=3.6?.7:0});post.material.emissive.setHex(0x41b0ff);post.material.emissiveIntensity=p>=4?.25+.2*Math.sin(t*8):0};
  return res}};

/* ================= РЕФЛЕКС ДОҒАСЫ ================= */
MODELS.reflex={n:["Рефлекс доғасы","Рефлекторная дуга"],view:[.12,.15,1],
 about:["Рефлекс доғасы: рецептор → сезімтал нейрон → аралық нейрон (жұлында) → қозғалтқыш нейрон → жұмыс мүшесі. Ыстыққа тиген қол бір секундқа жетпей тартылады.","Рефлекторная дуга: рецептор → чувствительный нейрон → вставочный нейрон (в спинном мозге) → двигательный нейрон → рабочий орган. Рука отдёргивается от горячего быстрее секунды."],
 steps:[["Тітіркендіргіш (ыстық) теріге әсер етеді","Раздражитель (горячее) действует на кожу"],["Рецептор қозады – сезімтал нейрон импульсті жұлынға апарады","Рецептор возбуждается – чувствительный нейрон несёт импульс в спинной мозг"],["Аралық нейрон импульсті жұлын ішінде береді","Вставочный нейрон передаёт импульс внутри спинного мозга"],["Қозғалтқыш нейрон импульсті бұлшықетке жеткізеді","Двигательный нейрон проводит импульс к мышце"],["Бұлшықет жиырылады – қол тартылады","Мышца сокращается – рука отдёргивается"]],
 build(g,st){seed(8);
  const wm=add(g,new T.CylinderGeometry(1.25,1.25,1.6,48,1,false),PM(0xf4f1ea,{r:.45}),V(0,0,-.8),[1,1,1],[Math.PI/2,0,0]);
  const bf=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI*2;const c=Math.cos(a),s=Math.sin(a);const r=.42+.38*Math.pow(Math.abs(Math.sin(2*a)),1.6)*(s>0?1.05:1.15);bf.push([c*r*(1+.25*Math.abs(c)),s*r*.95])}
  const grey=cap(g,bf.map(([x,y])=>[x*1.12,y*1.12]),.006,0x8c8597,{r:.6});const canal=sph(g,.06,0x3d3a52,V(0,0,.01),[1,1,.2]);const wcap=new T.Mesh(new T.CircleGeometry(1.25,64),capM(0xf7f4ee,{r:.5}));wcap.position.z=.003;g.add(wcap);
  const gang=sph(g,.28,0xe9d9ff,V(2.0,1.05,0),[1.5,1,1],{r:.4});
  const SEN=0x3f8cff,INT=0x2fc48a,MOT=0xff4d5e;
  const skin=add(g,new T.BoxGeometry(1.6,.35,1.4),PM(0xf2c2a0,{r:.5}),V(6.2,1.6,0));const skin2=add(g,new T.BoxGeometry(1.6,.12,1.4),PM(0xe9a88a,{r:.5}),V(6.2,1.82,0));
  const recp=sph(g,.12,0x2a6cff,V(5.8,1.55,.3),null,{em:0x2a6cff,ei:.3});
  const flame=add(g,new T.ConeGeometry(.22,.7,24),PM(0xffa23a,{em:0xff7a00,ei:1.2,op:.9}),V(5.8,2.55,0));const flame2=add(g,new T.ConeGeometry(.12,.4,24),PM(0xfff3a0,{em:0xffe066,ei:1.5}),V(5.8,2.42,0));const cand=add(g,new T.CylinderGeometry(.15,.15,.6,20),PM(0xfff8e7,{r:.4}),V(5.8,2.05+.6,0));cand.visible=false;
  const senP=[V(5.8,1.55,.3),V(4.6,1.35,.2),V(3.2,1.15,.1),V(2.0,1.05,0),V(1.2,.85,0),V(.45,.55,.02)];const intP=[V(.45,.55,.02),V(.38,.1,.02),V(.42,-.5,.02)];const motP=[V(.48,-.62,.02),V(1.2,-.95,0),V(2.4,-1.2,0),V(4.0,-1.35,0),V(5.4,-1.45,0)];
  const sen=tube(g,senP,.055,SEN,{r:.35},80,8),int=tube(g,intP,.05,INT,{r:.35},30,8),mot=tube(g,motP,.06,MOT,{r:.35},80,8);
  const sSoma=sph(g,.13,SEN,V(2.0,1.05,.25));const iSoma=sph(g,.1,INT,V(.38,.1,.06));const mSoma=sph(g,.16,MOT,V(.5,-.62,.06));
  const musG=new T.Group();g.add(musG);musG.position.set(6.2,-1.5,0);const mus=add(musG,new T.SphereGeometry(.55,40,24),PM(0xc8323f,{r:.45,cc:.3}),V(0,0,0),[1.7,.75,.75]);const tend=[-1,1].map(s=>cyl(musG,V(s*.9,0,0),V(s*1.35,0,0),.09,.05,0xf3ead6,{r:.4}));
  const plate=sph(g,.09,MOT,V(5.4,-1.45,0),[1.6,.6,1]);
  const res={view:this.view,steps:this.steps,labels:[L("Тітіркендіргіш","Раздражитель",V(5.8,2.8,0),[flame,flame2]),L("Рецептор","Рецептор",V(5.8,1.4,.35),[recp,skin],["Тітіркенуді жүйке импульсіне айналдырады.","Превращает раздражение в нервный импульс."]),L("Сезімтал нейрон","Чувствительный нейрон",V(3.6,1.3,.1),[sen,sSoma],["Импульсті рецептордан жұлынға жеткізеді.","Проводит импульс от рецептора в спинной мозг."]),L("Жұлын түйіні","Спинномозговой узел",V(2.0,1.35,0),[gang],["Сезімтал нейрондардың денелері жатады.","Здесь лежат тела чувствительных нейронов."]),L("Аралық нейрон","Вставочный нейрон",V(.38,.05,.05),[int,iSoma],["Жұлын ішінде импульсті береді.","Передаёт импульс внутри спинного мозга."]),L("Қозғалтқыш нейрон","Двигательный нейрон",V(2.6,-1.25,.05),[mot,mSoma],["Импульсті жұмыс мүшесіне жеткізеді.","Проводит импульс к рабочему органу."]),L("Жұмыс мүшесі (бұлшықет)","Рабочий орган (мышца)",V(6.2,-1.95,0),[mus],["Жиырылып, жауап қайтарады.","Сокращается – это ответ организма."]),L("Сұр зат","Серое вещество",V(-.55,-.3,.02),[grey],["Нейрон денелері – «көбелек» пішінді.","Тела нейронов – форма «бабочки»."]),L("Ақ зат","Белое вещество",V(-.95,.6,.02),[wcap,wm],["Өткізгіш жолдар – миелинді өсінділер.","Проводящие пути – миелиновые отростки."])]};
  const sp=sph(g,.13,0x7ff8ff,V(0,0,0),null,{em:0x41e0ff,ei:1.8});
  res.anim=(p,t)=>{const f=p-Math.floor(p);const s=1+.08*Math.sin(t*12);flame.scale.set(s,1/s,s);flame2.scale.set(s,1,s);
   recp.material.emissiveIntensity=p>=.5&&p<2?1:.3;sp.visible=p>=1;if(p<2)sp.position.copy(along(senP,f));else if(p<3)sp.position.copy(along(intP,f));else if(p<4)sp.position.copy(along(motP,f));else sp.position.copy(motP[4]);
   [sen,int,mot].forEach((m,i)=>{m.material.emissive.setHex([SEN,INT,MOT][i]);m.material.emissiveIntensity=Math.floor(p)===i+1?.55:0});
   const c=clamp(p-4,0,1);mus.scale.set(1.7-.45*sm(0,.4,c),.75+.3*sm(0,.4,c),.75+.3*sm(0,.4,c));tend.forEach((m,i)=>m.position.x=(i?-1:1)*-.0+(i?-1:1)*0);musG.position.x=6.2-.2*sm(0,.4,c);skin.position.y=1.6+.35*sm(0,.4,c);skin2.position.y=1.82+.35*sm(0,.4,c);recp.position.y=1.55+.35*sm(0,.4,c)};
  return res}};

/* ================= ПАВЛОВ ТӘЖІРИБЕСІ ================= */
MODELS.pavlov={n:["Шартты рефлекс (И. П. Павлов)","Условный рефлекс (И. П. Павлов)"],view:[.35,.3,1],
 about:["Шам (бейтарап тітіркендіргіш) тамақпен (шартсыз тітіркендіргіш) бірнеше рет бірге берілсе, ми қыртысында уақытша байланыс түзіледі. Енді тек шам жанса да, иттің сілекейі бөлінеді – шартты рефлекс.","Если лампу (нейтральный раздражитель) многократно сочетать с едой (безусловный раздражитель), в коре мозга образуется временная связь. Теперь слюна выделяется даже на одну лампу – условный рефлекс."],
 steps:[["Шам жанады – сілекей жоқ (бейтарап тітіркендіргіш)","Горит лампа – слюны нет (нейтральный раздражитель)"],["Тамақ береді – сілекей бөлінеді (шартсыз рефлекс)","Дают еду – выделяется слюна (безусловный рефлекс)"],["Шам + тамақ бірге, көп рет қайталанады","Лампа + еда вместе, много раз"],["Ми қыртысында уақытша байланыс түзіледі","В коре мозга образуется временная связь"],["Енді тек шам жанса да сілекей ағады – шартты рефлекс!","Теперь слюна течёт на одну лампу – условный рефлекс!"]],
 build(g,st){const FUR=0xd9a066,DK=0x8a5a2e;
  const table=add(g,new T.BoxGeometry(6,.18,2.6),PM(0x8b6a4a,{r:.6,cc:.2}),V(0,-1.3,0));
  const dog=new T.Group();g.add(dog);
  const body=add(dog,new T.SphereGeometry(.6,40,28),PM(FUR,{r:.55,cc:.1}),V(0,0,0),[1.7,.85,.8]);add(dog,new T.SphereGeometry(.3,24,16),PM(0xf3e3cc,{r:.6,cc:0}),V(.3,-.15,0),[2,.8,.9]);
  const spot=add(dog,new T.SphereGeometry(.3,24,16),PM(DK,{r:.6,cc:0}),V(-.3,.25,.25),[1.3,.6,.5]);
  [[.7,.33],[.7,-.33],[-.7,.33],[-.7,-.33]].forEach(([x,z])=>{cyl(dog,V(x,-.3,z),V(x,-1.2,z),.14,.11,FUR,{r:.55,cc:.1});sph(dog,.13,FUR,V(x+.05,-1.2,z),[1.3,.6,1])});
  tube(dog,[V(-1.0,.15,0),V(-1.35,.45,0),V(-1.5,.85,.05)],.08,FUR,{r:.55,cc:.1},20,8);
  const head=new T.Group();dog.add(head);head.position.set(1.15,.55,0);sph(head,.42,FUR,V(0,0,0),[1,.95,.9],{r:.55,cc:.1});sph(head,.25,0xe8c79a,V(.38,-.12,0),[1.4,.8,.85],{r:.55,cc:.1});sph(head,.08,0x1b1b1b,V(.72,-.05,0),null,{r:.2,cc:1});
  [-1,1].forEach(s=>{sph(head,.07,0x1b1b1b,V(.25,.12,s*.27),null,{r:.1,cc:1});sph(head,.025,0xffffff,V(.3,.15,s*.29),null,{em:0xffffff,ei:.5});const ear=sph(head,.22,DK,V(-.05,.05,s*.38),[.6,1.3,.35],{r:.6,cc:0});ear.rotation.x=s*.35});
  const gland=sph(head,.07,0xff8aa0,V(.25,-.28,.33),null,{em:0xff4060,ei:.2});
  const pipe=tube(g,[V(1.4,.25,.35),V(1.8,.05,.6),V(2.15,-.3,.7),V(2.3,-.55,.7)],.025,0xdff4ff,{op:.6,r:.1},30,8);
  const cylg=add(g,new T.CylinderGeometry(.22,.22,1.0,32,1,true),PM(0xe6f6ff,{op:.3,ds:1,r:.05,cc:1}),V(2.3,-.72,.7));const fill=add(g,new T.CylinderGeometry(.2,.2,1,32),PM(0xbfe8ff,{op:.75,r:.1}),V(2.3,-1.2,.7));
  for(let i=1;i<5;i++)add(g,new T.TorusGeometry(.222,.006,6,32),PM(0x2a5d8f),V(2.3,-1.2+i*.18,.7),null,[Math.PI/2,0,0]);
  const drops=[];for(let i=0;i<4;i++)drops.push(sph(g,.04,0xbfe8ff,V(2.3,-.5,.7),null,{op:.85,r:.05}));
  const bowl=add(g,new T.SphereGeometry(.35,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),PM(0xb0bec5,{ds:1,r:.25,cc:.8}),V(2.0,-.86,-.6),[1,.6,1]);const food=[];seed(4);for(let i=0;i<9;i++)food.push(sph(g,.09,0x8b4a2b,V(2.0+(rnd()-.5)*.35,-.9+rnd()*.06,-.6+(rnd()-.5)*.35),null,{r:.7,cc:0}));
  const stand=cyl(g,V(-.2,-1.2,-1.1),V(-.2,1.9,-1.1),.04,.04,0x555b66,{r:.3});const lamp=sph(g,.24,0xfff3b0,V(-.2,2.05,-1.1),null,{em:0xffd84a,ei:0});const shade=add(g,new T.ConeGeometry(.33,.3,28,1,true),PM(0x2f3542,{ds:1}),V(-.2,2.27,-1.1));
  const halo=sph(g,.6,0xfff1a0,V(-.2,2.05,-1.1),null,{op:.0,em:0xffe066,ei:1});
  const brain=new T.Group();g.add(brain);brain.position.set(1.2,2.15,0);sph(brain,.42,0xf2b6c0,V(0,0,0),[1.2,.8,.9],{r:.5,cc:.2});const vis=sph(brain,.08,0xffd84a,V(-.32,.12,.3),null,{em:0xffd84a,ei:0});const fdc=sph(brain,.08,0xff6b6b,V(.3,-.05,.3),null,{em:0xff6b6b,ei:0});
  const link=add(brain,new T.TubeGeometry(curveP([V(-.32,.12,.32),V(0,.3,.42),V(.3,-.05,.32)]),30,.025,8,false),PM(0x41e0c8,{em:0x41e0c8,ei:1}));
  const res={view:this.view,steps:this.steps,labels:[L("Шартты тітіркендіргіш (шам)","Условный раздражитель (лампа)",V(-.2,2.4,-1.1),[lamp,shade],["Өзі сілекей тудырмайтын бейтарап сигнал.","Нейтральный сигнал, сам по себе слюну не вызывает."]),L("Шартсыз тітіркендіргіш (тамақ)","Безусловный раздражитель (еда)",V(2.0,-.7,-.6),food,["Сілекейді туа біткен рефлекспен тудырады.","Вызывает слюну врождённым рефлексом."]),L("Сілекей безі","Слюнная железа",V(1.4,.25,.4),[gland,pipe],["Павлов сілекейді түтікпен сыртқа шығарып, өлшеген.","Павлов выводил слюну наружу трубкой и измерял её."]),L("Өлшеуіш цилиндр","Мерный цилиндр",V(2.3,-.3,.75),[cylg,fill]),L("Ми қыртысы","Кора мозга",V(1.2,2.55,0),brain.children.slice(0,1),["Көру және тағам орталықтары.","Зрительный и пищевой центры."]),Object.assign(L("Уақытша байланыс","Временная связь",V(1.2,2.45,.4),[link],["Шартты рефлекстің негізі – екі орталық арасындағы жаңа жол.","Основа условного рефлекса – новый путь между двумя центрами."]),{from:3})]};
  res.anim=(p,t)=>{const i=Math.floor(p),f=p-i;const lampOn=(i===0&&f>.15)||(i===2&&(f*4%1)<.6)||i===4||(i===3&&(f*4%1)<.5);lamp.material.emissiveIntensity=lampOn?1.4:0;halo.material.opacity=lampOn?.25:0;
   const foodOn=i===1||i===2||i===3;food.forEach(m=>m.visible=foodOn);
   const sal=(i===1&&f>.3)||(i===2)||(i===3)||(i===4&&f>.25);drops.forEach((d,k)=>{d.visible=sal;const u=(t*1.2+k/4)%1;d.position.set(2.3,-.55-u*.5,.7)});gland.material.emissiveIntensity=sal?.8+.4*Math.sin(t*8):.1;
   const lvl=clamp(.15+.12*Math.max(0,p-1),0,.9);fill.scale.y=lvl;fill.position.y=-1.22+lvl/2;
   vis.material.emissiveIntensity=lampOn?1.5:0;fdc.material.emissiveIntensity=sal?1.5:0;link.visible=p>=2.3;link.scale.setScalar(clamp((p-2.3)/1.2,0.05,1));
   head.rotation.z=lampOn&&!foodOn?.12*Math.sin(t*2):0;head.rotation.y=lampOn&&!foodOn?-.35:foodOn?.25:0};
  return res}};
})();

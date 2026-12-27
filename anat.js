/* Адам анатомиясы атласы: тері → бұлшықеттер мен тамырлар → қаңқа мен ішкі мүшелер → жүйке жүйесі.
   Ми бөлімдері (brainparts), бұлшықет ұлпасының түрлері (mtypes).
   Анатомия: BodyParts3D © The Database Center for Life Science, CC BY 4.0 (m/at_*.js, tools/atlas_build.py) */
(function(){
const {T,V}=NH;
const L=(kz,ru,p,h,info,side,on)=>({t:[kz,ru],p,h:h?[].concat(h):[],info:info||null,side,on});
const I=(kz,ru)=>[kz,ru];
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
async function ld(g,k,o){const r=await REAL.load(k,o);r.group.traverse(x=>{x.userData.noViv=1});g.add(r.group);return r}
/* оқушыларға арналған: жамбас аймағын жабатын шорт (тері бетінен 4 мм сыртта) */
function shorts(skinMesh){const P=skinMesh.geometry.attributes.position;
 for(let i=0;i<P.count;i++){const x=Math.abs(P.getX(i)),y=P.getY(i);if(x<.065&&y>.62&&y<.81){const zl=y<.7?.145:.16;if(P.getZ(i)>zl)P.setZ(i,zl)}}P.needsUpdate=true;skinMesh.geometry.computeVertexNormals();
 const NA=56,Y0=.672,Y1=.985,NY=30,R=[],ZC=[];
 const pts=[];for(let i=0;i<P.count;i++){const y=P.getY(i),x=P.getX(i);if(y>Y0-.02&&y<Y1+.02&&Math.abs(x)<.196)pts.push([x,y,P.getZ(i)])}
 for(let j=0;j<=NY;j++){const y=Y0+(Y1-Y0)*j/NY,sl=pts.filter(q=>Math.abs(q[1]-y)<.012);let zc=0;sl.forEach(q=>zc+=q[2]);zc=sl.length?zc/sl.length:.09;ZC.push(zc);
  const r=new Array(NA).fill(0);sl.forEach(q=>{const a=Math.atan2(q[2]-zc,q[0]);const k=((Math.round(a/(2*Math.PI)*NA)%NA)+NA)%NA;const d=Math.hypot(q[0],q[2]-zc);if(d>r[k])r[k]=d});
  for(let k=0;k<NA;k++)if(!r[k])r[k]=Math.max(r[(k+1)%NA],r[(k+NA-1)%NA]);R.push(r)}
 const jr=Math.round((.81-Y0)/(Y1-Y0)*NY);for(let j=0;j<jr;j++)for(let k=0;k<NA;k++){const a=k/NA*2*Math.PI;if(Math.sin(a)>.2)R[j][k]=Math.min(R[j][k],R[jr][k]*(1+.04*(jr-j)/jr))}
 for(let it=0;it<3;it++)for(let j=0;j<=NY;j++){const r=R[j],o=r.slice();for(let k=0;k<NA;k++)r[k]=Math.max(o[k],(o[(k+1)%NA]+o[(k+NA-1)%NA]+o[k]*2)/4)}
 const pos=[],idx=[];for(let j=0;j<=NY;j++){const y=Y0+(Y1-Y0)*j/NY;for(let k=0;k<NA;k++){const a=k/NA*2*Math.PI,r=R[j][k]+.008;pos.push(Math.cos(a)*r,y,ZC[j]+Math.sin(a)*r)}}
 for(let j=0;j<NY;j++)for(let k=0;k<NA;k++){const a=j*NA+k,b=j*NA+(k+1)%NA,c=a+NA,d=b+NA;idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x2f6fb0,roughness:.85,side:T.DoubleSide}));m.userData.noViv=1;return m}
window.ATLAS={shorts};
function look(r,o){Object.values(r.G).forEach(m=>{Object.assign(m.material,o);m.material.needsUpdate=true})}
function fade(meshes,op){[].concat(meshes).forEach(m=>{if(!m)return;const M=m.material;m.visible=op>.01;const tr=op<.99;if(M.transparent!==tr){M.transparent=tr;M.needsUpdate=true}M.opacity=op;M.depthWrite=op>.6})}
/* белгі нүктесі: мүшенің бетіндегі нүкте (side: дененің қай жағы, face: +1 алды, -1 арты) */
function anchor(meshes,side,face){const pts=[];[].concat(meshes).forEach(m=>{if(!m)return;const p=m.geometry.attributes.position,st=Math.max(1,Math.floor(p.count/1500));for(let i=0;i<p.count;i+=st){const x=p.getX(i);if(side&&x*side<0)continue;pts.push([x,p.getY(i),p.getZ(i)])}});
 if(!pts.length)return V(0,1,0);let cx=0,cy=0,cz=0;pts.forEach(q=>{cx+=q[0];cy+=q[1];cz+=q[2]});cx/=pts.length;cy/=pts.length;cz/=pts.length;
 if(!face)return V(cx,cy,cz);let best=null,bd=-1e9;const r2=Math.pow(.25*Math.sqrt(pts.reduce((a,q)=>a+(q[0]-cx)**2+(q[1]-cy)**2,0)/pts.length)+.01,2);
 pts.forEach(q=>{const d=(q[0]-cx)**2+(q[1]-cy)**2;if(d>r2*4)return;const s=q[2]*face-d*3;if(s>bd){bd=s;best=q}});return best?V(best[0],best[1],best[2]):V(cx,cy,cz)}

const MUSC={delt:[0xc0392b,I('Дельта тәрізді бұлшықет','Дельтовидная мышца'),I('Иықты жабады, қолды жоғары көтереді.','Покрывает плечевой сустав, поднимает руку.'),1],
 pect:[0xb83227,I('Үлкен кеуде бұлшықеті','Большая грудная мышца'),I('Қолды денеге тартады және ішке бұрады.','Приводит руку к туловищу и поворачивает внутрь.'),1],
 bic:[0xd24a3a,I('Иықтың екі басты бұлшықеті (бицепс)','Двуглавая мышца плеча (бицепс)'),I('Қолды шынтақтан бүгеді – бүгуші бұлшықет.','Сгибает руку в локте – сгибатель.'),1],
 tri:[0xa93226,I('Иықтың үш басты бұлшықеті (трицепс)','Трёхглавая мышца плеча (трицепс)'),I('Қолды шынтақтан жазады – бицепстің антагонисі.','Разгибает руку в локте – антагонист бицепса.'),-1],
 trap:[0xb5402f,I('Трапеция тәрізді бұлшықет','Трапециевидная мышца'),I('Жауырынды көтереді, басты артқа шалқайтады.','Поднимает лопатку, запрокидывает голову.'),-1],
 obl:[0xc8473a,I('Іштің сыртқы қиғаш бұлшықеті','Наружная косая мышца живота'),I('Денені бұрады және еңкейтеді, құрсақ пресін түзеді.','Поворачивает и наклоняет туловище, образует брюшной пресс.'),1],
 ser:[0xd0574a,I('Алдыңғы тісті бұлшықет','Передняя зубчатая мышца'),I('Жауырынды алға тартады.','Тянет лопатку вперёд.'),1],
 glu:[0xa8382c,I('Үлкен бөксе бұлшықеті','Большая ягодичная мышца'),I('Санды жазады, денені тік ұстайды – тік жүруге бейімделу.','Разгибает бедро, удерживает тело вертикально – приспособление к прямохождению.'),-1],
 quad:[0xc43c2e,I('Санның төрт басты бұлшықеті','Четырёхглавая мышца бедра'),I('Аяқты тізеден жазады – денедегі ең күшті бұлшықеттердің бірі.','Разгибает ногу в колене – одна из самых сильных мышц тела.'),1],
 sart:[0xe0705a,I('Тігінші бұлшықет','Портняжная мышца'),I('Денедегі ең ұзын бұлшықет.','Самая длинная мышца тела.'),1],
 bfem:[0xa5352a,I('Санның артқы бұлшықеттері','Задние мышцы бедра'),I('Аяқты тізеден бүгеді.','Сгибают ногу в колене.'),-1],
 add:[0xb94a3c,I('Әкелуші бұлшықеттер','Приводящие мышцы'),I('Санды ортаңғы сызыққа әкеледі.','Приводят бедро к средней линии.'),1],
 gast:[0xb03a2e,I('Балтырдың үш басты бұлшықеті','Трёхглавая мышца голени'),I('Өкшені көтереді – жүру, секіру. Ахилл сіңірімен бекиді.','Поднимает пятку – ходьба, прыжки. Крепится ахилловым сухожилием.'),-1],
 tib:[0xcc4b3c,I('Алдыңғы асықты жілік бұлшықеті','Передняя большеберцовая мышца'),I('Табанды жоғары көтереді.','Поднимает стопу вверх.'),1],
 scm:[0xd35445,I('Төс-бұғана-емізік тәрізді бұлшықет','Грудино-ключично-сосцевидная мышца'),I('Басты бұрады және еңкейтеді.','Поворачивает и наклоняет голову.'),1],
 face:[0xe07060,I('Мимика бұлшықеттері','Мимические мышцы'),I('Теріге бекиді – күлу, қабақ шытуды қамтамасыз етеді.','Крепятся к коже – обеспечивают улыбку, нахмуривание.'),1],
 fore:[0xbf4636,I('Білек бұлшықеттері','Мышцы предплечья'),I('Саусақтар мен білекті бүгеді және жазады.','Сгибают и разгибают пальцы и кисть.'),1],
 oth:[0xb3392d,I('Басқа қаңқа бұлшықеттері','Другие скелетные мышцы'),I('Адамда 600-ден астам қаңқа бұлшықеті бар – дене салмағының 40%-ы.','У человека более 600 скелетных мышц – около 40% массы тела.'),0]};
const SKEL={skull:I('Бас сүйек','Череп'),spine:I('Омыртқа жотасы','Позвоночник'),thorax:I('Кеуде қуысы: қабырғалар мен төс','Грудная клетка: рёбра и грудина'),shoulder:I('Иық белдеуі: бұғана, жауырын','Плечевой пояс: ключица, лопатка'),arm:I('Қол сүйектері: тоқпан жілік, кәрі жілік, шынтақ сүйек','Кости руки: плечевая, лучевая, локтевая'),hand:I('Қол басы','Кисть'),pelvis:I('Жамбас белдеуі','Тазовый пояс'),leg:I('Аяқ сүйектері: ортан жілік, асықты жілік','Кости ноги: бедренная, большеберцовая'),foot:I('Аяқ басы','Стопа')};
const ORG={heart:[0xc0392b,I('Жүрек','Сердце')],lungR:[0xf2a6b8,I('Оң өкпе (3 бөлік)','Правое лёгкое (3 доли)')],lungL:[0xf2a6b8,I('Сол өкпе (2 бөлік)','Левое лёгкое (2 доли)')],trach:[0xe2c4cb,I('Кеңірдек','Трахея')],liver:[0x8e3b2f,I('Бауыр','Печень')],gb:[0x4caf50,I('Өт қабы','Желчный пузырь')],stom:[0xe89a84,I('Асқазан','Желудок')],eso:[0xd98f80,I('Өңеш','Пищевод')],panc:[0xf2c46d,I('Ұйқы безі','Поджелудочная железа')],spleen:[0x7b2f45,I('Көкбауыр','Селезёнка')],sint:[0xf0b08f,I('Аш ішек','Тонкая кишка')],lint:[0xd29a72,I('Тоқ ішек','Толстая кишка')],kidR:[0x9c3b30,I('Бүйрек','Почка')],kidL:[0x9c3b30,I('Бүйрек','Почка')],adr:[0xf0c040,I('Бүйрек үсті безі','Надпочечник')],blad:[0xf2d36b,I('Қуық','Мочевой пузырь')],diaph:[0xc46a5a,I('Көкет','Диафрагма')]};
const NERV={hemi:[0xf4b6c6,I('Үлкен ми сыңарлары','Большие полушария'),I('Ойлау, сөйлеу, есте сақтау, сезім мен еркін қозғалыс орталықтары.','Центры мышления, речи, памяти, ощущений и произвольных движений.')],
 dien:[0x9b7bd4,I('Аралық ми','Промежуточный мозг'),I('Таламус – сезім жолдарының ауыстырғышы; гипоталамус – дене температурасы, аштық, шөлдеу, гормондар.','Таламус – переключатель путей чувствительности; гипоталамус – температура тела, голод, жажда, гормоны.')],
 mid:[0x4fb3e8,I('Ортаңғы ми','Средний мозг'),I('Көру мен есту бағдарлау рефлекстері, бұлшықет тонусы.','Ориентировочные зрительные и слуховые рефлексы, тонус мышц.')],
 pons:[0x5ccf9a,I('Ми көпірі','Мост'),I('Мидың бөлімдерін байланыстырады; шайнау, мимика орталықтары.','Связывает отделы мозга; центры жевания, мимики.')],
 med:[0xf0a040,I('Сопақша ми','Продолговатый мозг'),I('Тыныс алу, жүрек соғуы, жұту, жөтелу, түшкіру орталықтары – тіршілікке маңызды.','Центры дыхания, сердцебиения, глотания, кашля, чихания – жизненно важны.')],
 cb:[0xe86f6f,I('Мишық','Мозжечок'),I('Қозғалыс үйлесімділігі мен тепе-теңдікті сақтайды.','Координация движений и равновесие.')],
 cord:[0xf5df85,I('Жұлын','Спинной мозг'),I('Омыртқа өзегінде орналасқан; рефлекстер мен өткізгіш қызмет.','Находится в позвоночном канале; рефлекторная и проводниковая функции.')]};

async function anat(g,st){st=st||'';
 const need={'':['at_skin','at_musc','at_vess','at_skel','at_org','at_nerv'],musc:['at_musc','at_skel'],vess:['at_vess','at_skel','at_org'],skel:['at_skel'],org:['at_org','at_skel','at_vess'],nerv:['at_nerv','at_skel']}[st]||[];
 const R={};await Promise.all(need.map(async k=>{const col={},o={};
  if(k==='at_musc')for(const id in MUSC)col[id]=MUSC[id][0];
  if(k==='at_vess')Object.assign(col,{art:0xe0302c,pv:0xe0302c,vein:0x2c62d8,pa:0x2c62d8});
  if(k==='at_org')for(const id in ORG)col[id]=ORG[id][0];
  if(k==='at_nerv')for(const id in NERV)col[id]=NERV[id][0];
  if(k==='at_skel'){o.color=0xefe4c9;if(st==='nerv')o.only=['skull','spine'];if(st==='org')o.only=['thorax','spine','pelvis','shoulder']}
  if(k==='at_skin')o.color=0xe9b896;
  R[k]=await ld(g,k,Object.assign({col},o))}));
 const G=k=>R[k]?R[k].G:{},all=k=>Object.values(G(k));
 if(R.at_skin){look(R.at_skin,{roughness:.62,clearcoat:.15});const sh=shorts(R.at_skin.G.skin);R.at_skin.group.add(sh);R.at_skin.G.shorts=sh}
 if(R.at_musc)look(R.at_musc,{roughness:.5,clearcoat:.45});
 if(R.at_skel)look(R.at_skel,{roughness:.7,clearcoat:.2});
 if(R.at_vess)look(R.at_vess,{roughness:.3,clearcoat:.8,emissiveIntensity:.15});
 if(R.at_vess)Object.values(R.at_vess.G).forEach(m=>{m.material.emissive=m.material.color.clone();m.renderOrder=3});
 const labs=[];let steps=[],anim=null,focus={p:V(0,.95,0),d:3.3};
 const musLab=(on,front)=>{for(const id in MUSC){const d=MUSC[id];if(!d[3]||!G('at_musc')[id])continue;if(front&&d[3]<0)continue;const on2=on||(d[3]>0?[0,1]:[1,9]);const side=id==='scm'||id==='face'?1:(labs.length%2?1:-1);labs.push(L(d[1][0],d[1][1],anchor(G('at_musc')[id],side,d[3]),[G('at_musc')[id]],d[2],d[3]<0?-side:side,on2))}};
 const orgLab=(on,skip)=>{const done={};for(const id in ORG){if(!G('at_org')[id]||(skip&&skip.includes(id)))continue;const d=ORG[id];const key=d[1][0];if(done[key]){done[key].h.push(G('at_org')[id]);continue}const p=anchor(G('at_org')[id],0,1);const side=p.x>=0?1:-1;const lb=L(d[1][0],d[1][1],p,[G('at_org')[id]],null,side,on);done[key]=lb;labs.push(lb)}};
 const skelLab=(on)=>{for(const id in SKEL){if(!G('at_skel')[id])continue;const p=anchor(G('at_skel')[id],['arm','hand','leg','foot','shoulder'].includes(id)?1:0,1);labs.push(L(SKEL[id][0],SKEL[id][1],p,[G('at_skel')[id]],null,p.x>=0?1:-1,on))}};
 const nervLab=(on)=>{for(const id in NERV){if(!G('at_nerv')[id])continue;const p=anchor(G('at_nerv')[id],0,id==='cb'||id==='cord'?-1:1);labs.push(L(NERV[id][1][0],NERV[id][1][1],p,[G('at_nerv')[id]],NERV[id][2],['hemi','mid','med'].includes(id)?-1:1,on))}};
 const vessLab=(on)=>{const v=G('at_vess');
  if(v.art)labs.push(L('Артериялар','Артерии',anchor(v.art,-1,1),[v.art],I('Жүректен қанды мүшелерге әкеледі. Қабырғасы қалың, серпімді.','Несут кровь от сердца к органам. Стенка толстая, упругая.'),-1,on));
  if(v.vein)labs.push(L('Веналар (көктамырлар)','Вены',anchor(v.vein,1,1),[v.vein],I('Қанды мүшелерден жүрекке қайтарады. Ішінде қақпақшалары бар.','Возвращают кровь от органов к сердцу. Внутри есть клапаны.'),1,on));
  if(v.pa)labs.push(L('Өкпе артериялары','Лёгочные артерии',anchor(v.pa,-1,1),[v.pa],I('Кіші шеңбер: оң қарыншадан өкпеге веналық қан әкеледі.','Малый круг: несут венозную кровь из правого желудочка в лёгкие.'),-1,on));
  if(v.pv)labs.push(L('Өкпе веналары','Лёгочные вены',anchor(v.pv,1,1),[v.pv],I('Кіші шеңбер: өкпеден сол жүрекшеге артериялық қан әкеледі.','Малый круг: несут артериальную кровь из лёгких в левое предсердие.'),1,on));
  if(G('at_org').heart)labs.push(L('Жүрек','Сердце',anchor(G('at_org').heart,0,1),[G('at_org').heart],I('Қан айналымның орталығы: тәулігіне ~100 000 рет жиырылады.','Центр кровообращения: сокращается ~100 000 раз в сутки.'),1,on))};

 if(st===''){ // қабаттап ашу
  const skin=all('at_skin'),mus=all('at_musc'),skel=all('at_skel'),org=all('at_org'),ner=all('at_nerv'),ves=all('at_vess');
  const pS=new T.Plane(V(0,-1,0),2),pM=new T.Plane(V(0,-1,0),2);skin.forEach(m=>m.material.clippingPlanes=[pS]);mus.forEach(m=>m.material.clippingPlanes=[pM]);
  steps=[I('Тері – дененің сыртқы жабыны: қорғайды, жылуды реттейді, сезеді','Кожа – наружный покров: защищает, регулирует тепло, воспринимает раздражения'),
   I('Теріні алсақ – бұлшықеттер мен қан тамырлары көрінеді','Снимаем кожу – видны мышцы и кровеносные сосуды'),
   I('Бұлшықеттердің астында – қаңқа мен ішкі мүшелер','Под мышцами – скелет и внутренние органы'),
   I('Ішкі мүшелер: жүрек, өкпе, бауыр, асқазан, ішек, бүйрек','Внутренние органы: сердце, лёгкие, печень, желудок, кишечник, почки'),
   I('Орталық жүйке жүйесі: ми мен жұлын','Центральная нервная система: головной и спинной мозг')];
  labs.push(L('Тері','Кожа',anchor(skin,1,1).setY(1.25),skin,I('Ересек адамда ауданы ~2 м². Эпидермис, дерма, тері асты май қабаты.','У взрослого площадь ~2 м². Эпидермис, дерма, подкожная жировая клетчатка.'),1,[0,1]));
  labs.push(L('Бас','Голова',anchor(skin,0,1).setY(1.62),[],null,-1,[0,1]));
  musLab([1,2],1);vessLab([2,3.6]);orgLab([3,4],['adr','gb','eso','spleen','diaph','trach']);nervLab([4,9]);
  anim=p=>{const a=sm(.05,.95,p),b=sm(1.05,1.95,p),c=sm(2.1,2.9,p),d=sm(3.1,3.9,p);
   pS.constant=1.95-2.15*a;skin.forEach(m=>m.visible=a<.999);
   pM.constant=1.95-2.15*b;mus.forEach(m=>m.visible=b<.999&&a>0);
   ves.forEach(m=>m.visible=a>0);fade(skel,1-.85*c);fade(org,1-.82*d);fade(ner,d);skel.forEach(m=>m.visible=b>0);org.forEach(m=>m.visible=b>0)};
  anim(0);focus={p:V(0,.92,0),d:2.5}}
 else if(st==='musc'){fade(all('at_skel'),.35);musLab();
  steps=[I('Алдыңғы көрініс: бүгуші бұлшықеттер','Вид спереди: мышцы-сгибатели'),I('Артқы көрініс: жазушы бұлшықеттер','Вид сзади: мышцы-разгибатели')];
  anim=p=>{g.rotation.y=Math.PI*sm(.2,.9,p)};focus={p:V(0,.92,0),d:2.45}}
 else if(st==='vess'){fade(all('at_skel'),.13);fade(all('at_org').filter(m=>m!==G('at_org').heart),.1);vessLab();focus={p:V(0,.95,0),d:2.45}}
 else if(st==='skel'){skelLab();focus={p:V(0,.92,0),d:2.5}}
 else if(st==='org'){fade(all('at_skel'),.16);fade(all('at_vess'),.25);orgLab();focus={p:V(0,1.15,0),d:1.3}}
 else if(st==='nerv'){fade(all('at_skel'),.14);nervLab();focus={p:V(0,1.45,0),d:1.6}}
 return {lead:1,noViv:1,still:0,view:[0,.05,1],focus,steps:steps.length?steps:undefined,anim:anim||undefined,labels:labs}}

/* Ми бөлімдері және олардың қызметі: әр қадамда бір бөлім жанады, одан қызметтеріне сигнал ағады */
const FN={hemi:[I('Ойлау, сөйлеу','Мышление, речь'),I('Есте сақтау','Память'),I('Ерікті қозғалыс','Произвольные движения'),I('Сезімдерді талдау','Анализ ощущений')],
 dien:[I('Таламус: сезім сүзгісі','Таламус: фильтр ощущений'),I('Дене температурасы','Температура тела'),I('Аштық, шөлдеу','Голод, жажда'),I('Гипофиз: гормондар','Гипофиз: гормоны')],
 mid:[I('Көру рефлекстері (қарашық)','Зрительные рефлексы (зрачок)'),I('Есту бағдар рефлексі','Слуховой ориентировочный рефлекс'),I('Бұлшықет тонусы','Тонус мышц')],
 pons:[I('Шайнау, мимика','Жевание, мимика'),I('Ми бөлімдерін байланыстырады','Связь отделов мозга')],
 med:[I('Тыныс алу орталығы','Центр дыхания'),I('Жүрек соғуы, қан қысымы','Сердцебиение, давление'),I('Жұту, сілекей бөлу','Глотание, слюноотделение'),I('Жөтелу, түшкіру','Кашель, чихание')],
 cb:[I('Қозғалыс үйлесімділігі','Координация движений'),I('Тепе-теңдік','Равновесие'),I('Дене қалпы','Поза тела')],
 cord:[I('Рефлекторлық қызмет','Рефлекторная функция'),I('Өткізгіштік қызмет','Проводниковая функция')]};
const LOBE={front:[0xf08a8a,I('Маңдай бөлігі','Лобная доля'),[I('Ойлау, жоспарлау','Мышление, планирование'),I('Ерікті қозғалыс (қимыл аймағы)','Произвольные движения (моторная зона)'),I('Сөйлеу (Брока орталығы)','Речь (центр Брока)')]],
 par:[0x8ec5f0,I('Төбе бөлігі','Теменная доля'),[I('Сипап сезу, ауырсыну','Осязание, боль'),I('Температура сезімі','Чувство температуры'),I('Дене мүшелерінің қалпы','Положение частей тела')]],
 temp:[0x8ee0a8,I('Самай бөлігі','Височная доля'),[I('Есту','Слух'),I('Иіс сезу','Обоняние'),I('Сөзді түсіну','Понимание речи')]],
 occ:[0xf0d070,I('Шүйде бөлігі','Затылочная доля'),[I('Көру','Зрение'),I('Көрген бейнені тану','Узнавание образов')]],
 cb:[0xe86f6f,I('Мишық','Мозжечок'),[I('Қозғалыс үйлесімділігі','Координация движений'),I('Тепе-теңдік','Равновесие')]],
 bs:[0xf0a040,I('Ми бағаны','Ствол мозга'),[I('Тыныс алу, жүрек соғуы','Дыхание, сердцебиение'),I('Қорғаныш рефлекстері','Защитные рефлексы')]]};
function tour(g,parts,ids,ctr,R0,view){const X=NH2,badges=[],flows=[];const vd=V(view[0],0,view[2]).normalize(),hz=V(0,1,0).cross(vd).normalize();
 ids.forEach((id,k)=>{const m=parts[id];if(!m)return;const a=anchor(m,0,0);
  (id in FN?FN[id]:LOBE[id][2]).forEach((f,j,arr)=>{const col=j%2,row=Math.floor(j/2),nc=Math.min(2,arr.length);
   const bp=ctr.clone().add(hz.clone().multiplyScalar(nc>1?(col?.9:-.9)*R0:0)).add(V(0,R0*(1.12+row*.36),0)).add(vd.clone().multiplyScalar(R0*.3));
   const sp=X.txt(g,f,bp,R0*.19,{bg:'#0b2a3aee',bc:'#'+new T.Color(m.material.color).getHexString(),c:'#fff',ro:20});sp.visible=false;badges.push([k,sp,sp.scale.clone()]);
   const fl=X.flow(g,[a,a.clone().lerp(bp,.5).add(vd.clone().multiplyScalar(R0*.2)),bp],8,m.material.color.getHex(),R0*.02);flows.push([k,fl])})});
 return p=>{const k=Math.min(ids.length-1,Math.floor(p)),f=p-Math.floor(p),t=performance.now()/1000;
  ids.forEach((id,i)=>{const m=parts[id];if(!m)return;const on=i===k;m.material.emissive=m.material.color.clone();m.material.emissiveIntensity=on?.25+.2*Math.sin(t*5):0;fade(m,on?1:.28)});
  badges.forEach(([i,sp,sc])=>{sp.visible=i===k;if(i===k){const s=Math.min(1,f*4);sp.scale.set(sc.x*s,sc.y*s,1)}});
  flows.forEach(([i,fl])=>fl.set(t*.5,i===k,1))}}
async function brainparts(g,st){st=st||'';
 if(st==='lobes'){const r=await ld(g,'brain',{col:Object.fromEntries(Object.entries(LOBE).map(([k,v])=>[k,v[0]])),only:Object.keys(LOBE)});look(r,{roughness:.55,clearcoat:.35});
  const G=r.G,ids=Object.keys(LOBE).filter(k=>G[k]);const bb=new T.Box3().setFromObject(r.group),ctr=bb.getCenter(V()),R0=bb.getSize(V()).length()/2;
  const labs=ids.map((id,i)=>L(LOBE[id][1][0],LOBE[id][1][1],anchor(G[id],0,0),[G[id]],null,i%2?1:-1));
  const steps=ids.map(id=>I(LOBE[id][1][0]+': '+LOBE[id][2].map(x=>x[0].toLowerCase()).join(', '),LOBE[id][1][1]+': '+LOBE[id][2].map(x=>x[1].toLowerCase()).join(', ')));
  return {lead:1,noViv:1,still:1,view:[.9,.25,.6],focus:{p:ctr.clone().add(V(0,R0*.35,0)),d:R0*5.2},steps,anim:tour(g,G,ids,ctr,R0,[.9,.25,.6]),labels:labs}}
 const r=await ld(g,'at_nerv',{col:Object.fromEntries(Object.entries(NERV).map(([k,v])=>[k,v[0]]))});look(r,{roughness:.55,clearcoat:.35});
 const G=r.G,labs=[];const cut=st==='cut'||st==='';
 if(cut&&G.hemi){const pl=new T.Plane(V(-1,0,0),0);G.hemi.material.clippingPlanes=[pl];G.hemi.material.side=T.DoubleSide}
 const order=['hemi','dien','mid','pons','med','cb','cord'].filter(id=>G[id]);
 order.forEach((id,i)=>{const p=anchor(G[id],cut&&id==='hemi'?1:0,id==='cb'||id==='cord'?-1:1);labs.push(L(NERV[id][1][0],NERV[id][1][1],p,[G[id]],NERV[id][2],i%2?1:-1))});
 if(st==='cut'||st==='out')return {lead:1,noViv:1,still:0,view:[st==='cut'?1:.35,.1,st==='cut'?0:1],focus:{p:V(0,1.56,0),d:.55},labels:labs};
 const ctr=V(0,1.53,0),R0=.11;const steps=order.map(id=>I(NERV[id][1][0]+': '+NERV[id][2][0],NERV[id][1][1]+': '+NERV[id][2][1]));
 return {lead:1,noViv:1,still:1,view:[1,.12,.08],focus:{p:V(0,1.57,0),d:.7},steps,anim:tour(g,G,order,ctr,R0,[1,.12,.08]),labels:labs}}

/* Бұлшықет ұлпасының түрлері (микроскоп астында) */
function stripes(c1,c2,n){const cv=document.createElement('canvas');cv.width=32;cv.height=512;const x=cv.getContext('2d');x.fillStyle=c1;x.fillRect(0,0,32,512);x.fillStyle=c2;for(let i=0;i<n;i++)x.fillRect(0,i*512/n,32,512/n*.38);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function mtypes(g,st){st=st||'';const labs=[];const show=k=>st===''||st===k;let x0={sk:-5.6,sm:0,ca:5.6}[st]||0;
 const mat=(c,o)=>new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.45,clearcoat:.4},o||{}));
 const nuc=(p,s,sx)=>{const m=new T.Mesh(new T.SphereGeometry(s,18,14),mat(0x5b3fa8,{roughness:.3}));m.position.copy(p);m.scale.set(sx||1,1,1);g.add(m);return m};
 const grp=(x)=>{const q=new T.Group();q.position.x=x-x0;g.add(q);return q};
 if(show('sk')){const q=grp(-5.6);const tx=stripes('#e0625c','#9c2626',70);
  const fibers=[];for(let i=0;i<5;i++){const m=new T.Mesh(new T.CylinderGeometry(.34,.34,4.2,40,1),mat(0xffffff,{map:tx}));m.rotation.z=Math.PI/2;m.position.set(0,(i-2)*.72,(i%2)*.25);q.add(m);fibers.push(m);
   for(let k=0;k<6;k++){const a=k*1.7+i;const n=nuc(V(0,0,0),.09,2.4);q.add(n);n.position.set(-1.8+k*.72,(i-2)*.72+Math.sin(a)*.3,(i%2)*.25+Math.cos(a)*.3)}}
  labs.push(L('Көлденең жолақты (қаңқа) бұлшықет ұлпасы','Поперечнополосатая скелетная мышечная ткань',fibers[4],fibers,I('Ұзын көп ядролы талшықтар, көлденең жолақтары бар. Ерікті жиырылады, тез шаршайды. Қаңқа бұлшықеттері, тіл.','Длинные многоядерные волокна с поперечной исчерченностью. Сокращаются произвольно, быстро утомляются. Скелетные мышцы, язык.'),-1))}
 if(show('sm')){const q=grp(0);const cells=[];for(let i=0;i<9;i++){const pr=[];for(let k=0;k<=16;k++){const t=k/16;pr.push(new T.Vector2(.26*Math.sin(Math.PI*t)+.002,(t-.5)*2.6))}
   const m=new T.Mesh(new T.LatheGeometry(pr,28),mat(0xe78a8a,{transparent:true,opacity:.72}));m.rotation.z=Math.PI/2;m.position.set((i%3-1)*1.3+(Math.floor(i/3)%2)*.65,(Math.floor(i/3)-1)*.5,(i%2)*.3);q.add(m);cells.push(m);const n=nuc(V(0,0,0),.1,3);q.add(n);n.position.copy(m.position)}
  labs.push(L('Бірыңғай салалы (тегіс) бұлшықет ұлпасы','Гладкая мышечная ткань',cells[4],cells,I('Ұршық тәрізді бір ядролы жасушалар, жолағы жоқ. Еріксіз, баяу жиырылады, шаршамайды. Асқазан, ішек, қан тамырлары, қуық қабырғасы.','Веретеновидные одноядерные клетки без исчерченности. Сокращаются непроизвольно, медленно, не утомляются. Стенки желудка, кишечника, сосудов, мочевого пузыря.'),1))}
 if(show('ca')){const q=grp(5.6);const tx=stripes('#d45a6c','#8a2436',22);const cells=[];
  const seg=(a,b,r)=>{const d=b.clone().sub(a);const m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),28,1),mat(0xffffff,{map:tx}));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());q.add(m);cells.push(m);return m};
  const P=[[V(-1.9,.8,0),V(-.6,.75,0)],[V(-.6,.75,0),V(.7,.9,0)],[V(.7,.9,0),V(1.9,.7,0)],[V(-1.9,-.6,0),V(-.5,-.5,0)],[V(-.5,-.5,0),V(.8,-.65,0)],[V(.8,-.65,0),V(1.9,-.5,0)],[V(-.6,.75,0),V(-.5,-.5,0)],[V(.7,.9,0),V(.8,-.65,0)]];
  P.forEach(([a,b])=>{seg(a,b,.25);const n=nuc(a.clone().lerp(b,.5).add(V(0,0,.2)),.11,1.5);q.add(n)});
  [V(-.6,.75,0),V(.7,.9,0),V(-.5,-.5,0),V(.8,-.65,0)].forEach(p=>{const d=new T.Mesh(new T.CylinderGeometry(.27,.27,.05,28),mat(0x2b2b5a));d.position.copy(p).add(V(.35,0,0));d.rotation.z=Math.PI/2;q.add(d)});
  labs.push(L('Жүрек бұлшықет ұлпасы','Сердечная мышечная ткань',cells[1],cells,I('Көлденең жолақты, бірақ жасушалары тармақталған және түйіскен (қыстырма дискілер). Еріксіз жиырылады, шаршамайды – автоматия.','Поперечнополосатая, но клетки ветвятся и соединены вставочными дисками. Сокращается непроизвольно, не утомляется – автоматия.'),1))}
 return {lead:1,still:0,view:[0,.25,1],focus:{p:V(0,0,0),d:st?6.5:15},labels:labs}}

Object.assign(window.MODELS,{
 anat:{n:['Адам анатомиясы (атлас)','Анатомия человека (атлас)'],view:[0,.05,1],
  about:['Тері, бұлшықеттер, қан тамырлары, қаңқа, ішкі мүшелер және жүйке жүйесі – қабат-қабатымен ашылатын нақты 3D модель','Кожа, мышцы, сосуды, скелет, внутренние органы и нервная система – реальная 3D-модель, раскрываемая послойно'],
  states:[{id:'musc',n:['Бұлшықет жүйесі','Мышечная система'],d:['Негізгі қаңқа бұлшықеттері: алдынан және артынан','Основные скелетные мышцы: спереди и сзади'],v:1},
   {id:'vess',n:['Қан тамырлары','Кровеносные сосуды'],d:['Артериялар (қызыл) мен веналар (көк), жүрек','Артерии (красные) и вены (синие), сердце'],v:1},
   {id:'skel',n:['Қаңқа','Скелет'],d:['Қаңқаның бөлімдері','Отделы скелета'],v:1},
   {id:'org',n:['Ішкі мүшелер','Внутренние органы'],d:['Кеуде және құрсақ қуысының мүшелері','Органы грудной и брюшной полостей'],v:1},
   {id:'nerv',n:['Ми мен жұлын','Головной и спинной мозг'],d:['Орталық жүйке жүйесі','Центральная нервная система'],v:1}],
  build:anat},
 brainparts:{n:['Ми бөлімдері және қызметі','Отделы головного мозга и их функции'],view:[1,.12,.08],
  about:['Ми бөлімдері: үлкен ми сыңарлары, аралық ми, ортаңғы ми, ми көпірі, сопақша ми, мишық','Отделы мозга: большие полушария, промежуточный, средний мозг, мост, продолговатый мозг, мозжечок'],
  states:[{id:'cut',n:['Ортасынан кесінді','Сагиттальный разрез'],d:['Сыңар алынып, ішкі бөлімдер көрінеді','Полушарие снято, видны внутренние отделы'],v:1},
   {id:'out',n:['Сырттан көрінісі','Внешний вид'],d:['Мидың сыртқы көрінісі','Внешний вид мозга'],v:1},
   {id:'lobes',n:['Үлкен ми қыртысының бөліктері','Доли коры больших полушарий'],d:['Маңдай, төбе, самай, шүйде бөліктері және олардың қызметі','Лобная, теменная, височная, затылочная доли и их функции'],v:1}],build:brainparts},
 mtypes:{n:['Бұлшықет ұлпасының түрлері','Виды мышечной ткани'],view:[0,.25,1],
  about:['Үш түрі: көлденең жолақты қаңқа, бірыңғай салалы (тегіс) және жүрек бұлшықет ұлпасы','Три вида: поперечнополосатая скелетная, гладкая и сердечная мышечная ткань'],
  states:[{id:'sk',n:['Қаңқа (көлденең жолақты)','Скелетная (поперечнополосатая)'],d:['Ерікті, көп ядролы талшықтар','Произвольная, многоядерные волокна'],v:1},{id:'sm',n:['Бірыңғай салалы','Гладкая'],d:['Еріксіз, ұршық тәрізді жасушалар','Непроизвольная, веретеновидные клетки'],v:1},{id:'ca',n:['Жүрек','Сердечная'],d:['Тармақталған жасушалар, қыстырма дискілер','Ветвящиеся клетки, вставочные диски'],v:1}],build:mtypes}});
})();

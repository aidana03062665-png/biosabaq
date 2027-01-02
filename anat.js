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

/* бауыр ішіндегі вена аймақтары (тұтас бөліктер) алынады: көк бауыр болып көрінбеуі үшін */
function deliver(m){if(!m||m.userData.dl)return;m.userData.dl=1;const g=m.geometry,p=g.attributes.position,ix=g.index?g.index.array:Array.from({length:p.count},(_,i)=>i),H=new Map(),w=[],u=[],B=[];for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(4)+','+p.getY(i).toFixed(4)+','+p.getZ(i).toFixed(4);let j=H.get(k);if(j==null){j=u.length;H.set(k,j);u.push(j)}w.push(j)}const f=a=>{while(u[a]!==a)a=u[a]=u[u[a]];return a};for(let i=0;i<ix.length;i+=3){u[f(w[ix[i]])]=f(w[ix[i+1]]);u[f(w[ix[i]])]=f(w[ix[i+2]])}
 for(let i=0;i<p.count;i++){const r=f(w[i]),b=B[r]||(B[r]=[9,9,9,-9,-9,-9]),q=[p.getX(i),p.getY(i),p.getZ(i)];for(let k=0;k<3;k++){b[k]=Math.min(b[k],q[k]);b[k+3]=Math.max(b[k+3],q[k])}}const bad=b=>b[1]>1.02&&b[4]<1.19&&b[2]>.04&&b[3]-b[0]>.04&&b[4]-b[1]>.045&&b[5]-b[2]>.065;const N=[];for(let i=0;i<ix.length;i+=3)if(!bad(B[f(w[ix[i]])]))N.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(N)}
/* жеңілдету кезінде бүктелген жіңішке үшбұрыштар (қара «тікендер») алынады */
function shards(m){if(m.userData.sh)return;m.userData.sh=1;const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,ix=g.index.array,a=V(),b=V(),c=V(),q=V(),r=V(),N=[];for(let i=0;i<ix.length;i+=3){a.fromBufferAttribute(p,ix[i]);b.fromBufferAttribute(p,ix[i+1]);c.fromBufferAttribute(p,ix[i+2]);const e=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a));q.subVectors(b,a).cross(r.subVectors(c,a)).normalize();let k=0;for(let j=0;j<3;j++){r.fromBufferAttribute(n,ix[i+j]);k+=q.dot(r)>.15?1:0}if(k<3&&e>.012&&k<2||k===2&&e>.03)continue;N.push(ix[i],ix[i+1],ix[i+2])}g.setIndex(N)}
/* мойын тамырларының деректе үзілген бөлігі */
function neck(g,v){const mk=(P,r,m)=>{const x=NH.add(g,BIO.taper(P,()=>r,30,12),m.material);x.userData.noViv=1;x.renderOrder=3;return x},a=[],b=[];[1,-1].forEach(s=>{a.push(mk([V(s*.021,1.362,.107),V(s*.026,1.385,.107),V(s*.034,1.412,.103),V(s*.037,1.440,.098)],.0046,v.art));b.push(mk([V(s*.0255,1.366,.095),V(s*.033,1.400,.095),V(s*.040,1.435,.088),V(s*.036,1.468,.076)],.0058,v.vein))});return {a,v:b}}
/* денеге жақындату: a[қадам] = [x, y, үлкейту]; cy – сахна ортасы */
const PW=()=>innerWidth<700?[0,.94,.84]:[0,.73,.8];/* бүкіл дене: телефонда жазу сахна астында */
function zoom(g,a,cy){let b0=null;return p=>{if(!b0)b0=g.position.clone();const i=Math.min(a.length-1,Math.floor(p+1e-4)),u=i?sm(0,.32,p-i):1,A=a[Math.max(0,i-1)],B=a[i],k=A[2]*Math.pow(B[2]/A[2],u),x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u;g.scale.setScalar(k);g.position.set(b0.x-x*k,b0.y+cy-y*k,b0.z-.09*(k-1))}}
/* шеткі жүйке жүйесі: жолдары қаңқа қималарының ортасынан есептеледі */
function nerves(g,S){const {PM,add}=NH,{cloud,ball}=PATH,{taper}=BIO,GC=0xc9a552;
 const sl=(m,y,s,h)=>{const P=m.geometry.attributes.position;let n=0,x=0,z=0,x0=9,x1=-9,z0=9,z1=-9;for(let i=0;i<P.count;i++){const a=P.getX(i)*(s||1);if(s&&a<0||Math.abs(P.getY(i)-y)>(h||.02))continue;const c=P.getZ(i);n++;x+=a;z+=c;x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,c);z1=Math.max(z1,c)}return n?{x:x/n,z:z/n,x0,x1,z0,z1}:null};
 const mt=(c,e)=>PM(c,{r:.55,cc:.2,em:c,ei:e==null?.22:e}),tb=(P,r,c,n)=>{const m=add(g,taper(P,r,n||60,7),mt(c));m.userData.noViv=1;return m};
 const zc=y=>{const a=sl(S.spine,y,0,.025);return a?a.z0+(a.z1-a.z0)*.52:.05},C=[];for(let y=1.475;y>1.06;y-=.035)C.push(V(0,y,zc(y)));const cord=tb(C,u=>.0062*(1+.3*Math.exp(-Math.pow((u-.18)/.08,2))+.3*Math.exp(-Math.pow((u-.88)/.07,2)))*(1-.7*sm(.93,1,u)),GC,90);cord.userData.noViv=1;const cD=new T.CatmullRomCurve3(C);
 const cauda=tb([1.075,1.03,.98,.93,.88,.84].map(y=>V(0,y,zc(y))),u=>.0045*(1-.75*u),GC,40);const per=[],ribs=[],arm=[],leg=[],sym=[],vag=[],cv={};const ex=i=>1.462-(1.462-.85)*Math.pow(i/30,.96);
 for(const s of [1,-1]){for(let i=0;i<31;i++){const y=ex(i),z=zc(y),e=V(s*.027,y-.008,z);if(i<8||i>19)per.push(tb([V(0,Math.max(y+.004,1.075),z),V(s*.014,y,z),e],()=>.0016,GC,10));else{const q=sl(S.thorax,y-.01,s,.02),xe=(q?q.x1:.12)-.004,zm=q?(q.z0+q.z1)/2:.1,ze=q?(q.z1-q.z0)/2-.004:.09,R=[V(0,y+.004,z),e];for(let k=1;k<=9;k++){const a=.5+k/9*2.05;R.push(V(s*xe*Math.sin(a),y-.008-.055*sm(.3,2.2,a),zm-ze*Math.cos(a)))}ribs.push(tb(R,u=>.0017*(1-.5*u),GC,60))}}
  /* қол */const A=y=>sl(S.arm,y,s,.022),px=V(s*.105,1.315,.07),ys=[1.24,1.17,1.10,1.03,.96,.89,.83].map(y=>[y,A(y)]).filter(e=>e[1]);for(let i=4;i<9;i++)arm.push(tb([V(s*.027,ex(i)-.008,zc(ex(i))),V(s*.066,(ex(i)-.008+1.315)/2-.004,zc(ex(i))+.004),px],()=>.0022,GC,24));
  const H=S.hand?[.76,.72,.69].map(y=>sl(S.hand,y,s,.018)):[];const mk=(k,dx,dz,f)=>{const P=[px,V(s*(ys[0][1].x-.02+dx*.3),1.27,ys[0][1].z+dz*.5)].concat(ys.map(([y,q],i)=>V(s*(q.x+dx*(.6+.4*i/6)),y,q.z+dz*(k==='uln'&&i===2?-1.3:1))));const w=P[P.length-1];arm.push(tb(P,u=>.0032*(1-.45*u),GC,90));if(H[2])f.forEach(v=>{const h=H[2],m=H[1]||h;arm.push(tb([w,V(s*(m.x0+(m.x1-m.x0)*(.25+.5*v)),.755,m.z),V(s*(h.x0+(h.x1-h.x0)*(.08+.8*v)),.70,h.z)],u=>.0014*(1-.5*u),GC,20))});cv[k+s]=new T.CatmullRomCurve3(P)};mk('med',0,.016,[.95,.72,.5]);mk('uln',-.014,-.004,[.28,.06]);mk('rad',.013,-.010,[]);
  /* аяқ */const F=y=>sl(S.leg,y,s,.022),q=y=>F(y)||{x:.09,z:.07,x0:.08,x1:.1};const pl=V(s*.055,.865,.035);for(let i=22;i<28;i++)leg.push(tb([V(s*.027,ex(i)-.008,zc(ex(i))),V(s*.045,(ex(i)+.865)/2,.045),pl],()=>.0022,GC,20));
  const sc=[pl,V(s*.078,.815,.012)].concat([.74,.66,.58,.50,.455].map(y=>V(s*(q(y).x-.004-.02*sm(.5,.66,y)),y,q(y).z-.026)));leg.push(tb(sc,u=>.0052*(1-.35*u),GC,70));const kn=sc[sc.length-1],ti=[kn].concat([.38,.29,.2,.11,.04].map(y=>V(s*(q(y).x-.006),y,q(y).z-.024)));leg.push(tb(ti,u=>.0032*(1-.4*u),GC,50));const fi=[kn,V(s*(q(.40).x+.026),.405,q(.4).z-.004)].concat([.3,.2,.1,.02].map(y=>V(s*(q(y).x+.012),y,q(y).z+.016)));leg.push(tb(fi,u=>.0026*(1-.4*u),GC,50));
  if(S.foot){const t=ti[ti.length-1],o=sl(S.foot,-.045,s,.03);if(o)for(let k=0;k<5;k++)leg.push(tb([t,V(s*(o.x-.004),-.03,.075),V(s*(o.x0+(o.x1-o.x0)*(.12+.19*k)),-.052,.2-.012*k)],u=>.0014*(1-.5*u),GC,24))}
  cv['sci'+s]=new T.CatmullRomCurve3(sc.concat(ti.slice(1)));const fm=[V(s*.022,1.045,zc(1.045)),V(s*.044,1.0,.07),V(s*.066,.91,.115),V(s*.078,.85,.135)].concat([.76,.68,.60,.52].map(y=>V(s*(q(y).x-.012-.024*sm(.5,.66,y)),y,q(y).z+.026)),[.42,.3,.18,.06].map(y=>V(s*(q(y).x-.02),y,q(y).z+.008)));leg.push(tb(fm,u=>.0036*(1-.7*u),GC,90));cv['fem'+s]=new T.CatmullRomCurve3(fm);
  /* вегетативті */const SY=[];for(let y=1.43;y>.86;y-=.03)SY.push(V(s*.022,y,zc(y)+.022));sym.push(tb(SY,()=>.0018,0x9a7f4e,80));const bg=BIO.inst(g,new T.SphereGeometry(.0044,12,10).scale(1,1.4,1),mt(0x9a7f4e),SY.map(p=>[p,1]));sym.push(bg);const VG=s>0?[V(.012,1.475,.075),V(.026,1.42,.09),V(.026,1.33,.1),V(.022,1.25,.085),V(.02,1.16,.1),V(.035,1.10,.15),V(.05,1.06,.17)]:[V(-.012,1.475,.075),V(-.026,1.42,.09),V(-.022,1.33,.1),V(-.016,1.25,.085),V(-.01,1.14,.09),V(-.01,1.04,.14),V(0,.95,.18)];vag.push(tb(VG,u=>.0026*(1-.4*u),0x7f9c74,80));[[1.33,.02*s+.02,1.24,.165],[1.3,.035*s+.02,1.21,.17]].forEach(a=>vag.push(tb([V(s*.024,a[0],.1),V(a[1],(a[0]+a[2])/2,.15),V(a[1],a[2],a[3])],()=>.0013,0x7f9c74,20)));cv['vag'+s]=new T.CatmullRomCurve3(VG)}
 arm.concat(leg,ribs).forEach(m=>per.push(m));per.concat(sym,vag,[cord,cauda]).forEach(m=>{m.userData.noViv=1});
 const im=cloud(g,40,ball(.0052),0xf0dca0,{ei:.9}),rt=['med1','med-1','sci1','sci-1','rad1','rad-1','fem1','fem-1'];
 return {cord,cauda,per,ribs,arm,leg,sym,vag,cordAt:y=>V(0,y,zc(y)),plex:s=>V(s*.105,1.315,.07),rib:V(.11,1.13,.12),at:(k,s,u)=>cv[k+s].getPoint(u),vagAt:cv.vag1.getPoint(.32),symAt:V(-.022,1.13,zc(1.13)+.022),
  auto(on){sym.concat(vag).forEach(m=>m.visible=on);ribs.forEach(m=>m.visible=!on)},
  run(t,i){im.each((j,m)=>{const on=i>=3,c=i===5?cv[j%2?'vag1':'vag-1']:cv[rt[j%8]];if(!on){m.scale.setScalar(.0001);return}let u=(t*.28+Math.floor(j/8)/5+(j%8)*.03)%1;if(i<5&&j%16>7)u=1-u;c.getPoint(u,m.position);m.scale.setScalar((i===5?.45:.8)*Math.min(1,u*10,(1-u)*10)+.0001)})}}}

async function anat(g,st){st=st||'';
 const need={'':['at_skin','at_musc','at_vess','at_skel','at_org','at_nerv'],musc:['at_musc','at_skel'],vess:['at_vess','at_skel','at_org'],skel:['at_skel'],org:['at_org','at_skel','at_vess'],nerv:['at_nerv','at_skel','at_org']}[st]||[];
 const R={};await Promise.all(need.map(async k=>{const col={},o={};
  if(k==='at_musc')for(const id in MUSC)col[id]=MUSC[id][0];
  if(k==='at_vess')Object.assign(col,{art:0xc4483c,pv:0xc4483c,vein:0x4a74b4,pa:0x4a74b4});
  if(k==='at_org')for(const id in ORG)col[id]=ORG[id][0];
  if(k==='at_nerv')for(const id in NERV)col[id]=NERV[id][0];
  if(k==='at_skel'){o.color=0xefe4c9;if(st==='org')o.only=['thorax','spine','pelvis','shoulder']}
  if(k==='at_skin')o.color=0xe9b896;
  R[k]=await ld(g,k,Object.assign({col},o))}));
 const G=k=>R[k]?R[k].G:{},all=k=>Object.values(G(k));
 if(R.at_skin){look(R.at_skin,{roughness:.62,clearcoat:.15});const sh=shorts(R.at_skin.G.skin);R.at_skin.group.add(sh);R.at_skin.G.shorts=sh}
 if(R.at_musc)look(R.at_musc,{roughness:.5,clearcoat:.45});
 if(R.at_skel)look(R.at_skel,{roughness:.7,clearcoat:.2});
 if(R.at_vess)look(R.at_vess,{roughness:.3,clearcoat:.8,emissiveIntensity:.15});
 if(R.at_vess)Object.values(R.at_vess.G).forEach(m=>{m.material.emissive=m.material.color.clone();m.renderOrder=3});
 const labs=[];let fw=null,steps=[],anim=null,focus={p:V(0,.95,0),d:3.3};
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
 else if(st==='vess'){
  fade(all('at_skel'),.20);fade(all('at_org').filter(m=>m!==G('at_org').heart),.10);all('at_vess').forEach(m=>m.material.emissiveIntensity=.22);all('at_vess').forEach(m=>{m.material.side=T.DoubleSide;m.material.clearcoat=.3;m.material.roughness=.5});deliver(G('at_vess').vein);all('at_vess').forEach(shards);const nk=neck(g,G('at_vess'));
  const v=G('at_vess'),hrt=G('at_org').heart,near=(m,x,y,z,wy)=>{const P=m.geometry.attributes.position,q=V();let b=1e9,r=V();for(let i=0;i<P.count;i++){q.fromBufferAttribute(P,i);const d=(q.x-x)**2+wy*(q.y-y)**2+.3*(q.z-z)**2;if(d<b){b=d;r=q.clone()}}return r};if(hrt){const m=hrt.material;m.polygonOffset=true;m.polygonOffsetFactor=-6;m.polygonOffsetUnits=-40}/* вена торы жүрек бетімен дәл келеді: дақ шықпасын */
  const N=(kz,ru,m,x,y,z,info,sd,k)=>labs.push(L(kz,ru,near(m,x,y,z,k===4?.03:1),[m],info||null,sd,[k?k+.3:0,k+1]));
  steps=[I('Барлық тамырлардың жалпы ұзындығы ондаған мың шақырым. Қызыл – артериялық қан, көк – веналық қан','Общая длина всех сосудов – десятки тысяч километров. Красным показана артериальная кровь, синим – венозная'),
   I('Жүрек пен ірі тамырлар: қолқа қанды бүкіл денеге таратады, қуыс веналар жүрекке қайтарады','Сердце и крупные сосуды: аорта разносит кровь по телу, полые вены возвращают её в сердце'),
   I('Мойын мен бас: ұйқы артериялары миды қанмен қамтамасыз етеді. Тамыр соғуын осы жерден де санауға болады','Шея и голова: сонные артерии снабжают мозг кровью. Пульс можно считать и здесь'),
   I('Қол: тамыр соғуын білектегі кәрі жілік артериясынан санайды, қан қысымын иық артериясынан өлшейді','Рука: пульс считают на лучевой артерии у запястья, давление измеряют на плечевой артерии'),
   I('Аяқ: веналардағы қақпақшалар мен бұлшықеттер қанды жоғары, жүрекке қарай айдайды','Нога: клапаны вен и мышцы гонят кровь вверх, к сердцу')];
  N('Артериялар','Артерии',v.art,-.08,.55,.1,I('Жүректен қанды мүшелерге әкеледі. Қабырғасы қалың, серпімді.','Несут кровь от сердца к органам. Стенка толстая, упругая.'),-1,0);N('Веналар','Вены',v.vein,.09,.45,.1,I('Қанды мүшелерден жүрекке қайтарады. Ішінде қақпақшалары бар.','Возвращают кровь от органов к сердцу. Внутри есть клапаны.'),1,0);if(hrt)labs.push(L('Жүрек','Сердце',anchor(hrt,0,1),[hrt],null,1,[0,1]));
  if(hrt)labs.push(L('Жүрек','Сердце',anchor(hrt,0,1),[hrt],I('Тәулігіне 100 000 рет шамасында жиырылады.','Сокращается около 100 000 раз в сутки.'),1,[1.3,2]));N('Қолқа (аорта) доғасы','Дуга аорты',v.art,.01,1.31,.11,I('Денедегі ең жуан артерия.','Самая крупная артерия тела.'),-1,1);N('Жоғарғы қуыс вена','Верхняя полая вена',v.vein,-.03,1.28,.11,null,-1,1);N('Төменгі қуыс вена','Нижняя полая вена',v.vein,-.02,1.08,.08,null,-1,1);N('Өкпе артериялары','Лёгочные артерии',v.pa,.06,1.26,.1,I('Кіші шеңбер: оң қарыншадан өкпеге веналық қан әкеледі.','Малый круг: несут венозную кровь из правого желудочка в лёгкие.'),1,1);N('Өкпе веналары','Лёгочные вены',v.pv,.085,1.225,.06,I('Кіші шеңбер: өкпеден сол жүрекшеге артериялық қан әкеледі.','Малый круг: несут артериальную кровь из лёгких в левое предсердие.'),1,1);
  labs.push(L('Ұйқы артериясы','Сонная артерия',V(.031,1.40,.105),nk.a.concat(v.art),I('Мидың негізгі қан көзі.','Главный источник крови для мозга.'),1,[2.3,3]),L('Мойындырық венасы','Яремная вена',V(-.040,1.42,.092),nk.v,null,-1,[2.3,3]));N('Бас артериялары','Артерии головы',v.art,-.06,1.56,.08,null,-1,2);
  N('Иық артериясы','Плечевая артерия',v.art,.20,1.16,.09,null,1,3);N('Кәрі жілік артериясы','Лучевая артерия',v.art,.285,.86,.14,I('Тамыр соғуы осы жерде жақсы сезіледі.','Здесь хорошо прощупывается пульс.'),1,3);N('Қол веналары','Вены руки',v.vein,.23,1.02,.1,I('Талдауға қанды әдетте шынтақ бүгілісіндегі венадан алады.','Кровь на анализ обычно берут из вены локтевого сгиба.'),-1,3);
  N('Сан артериясы','Бедренная артерия',v.art,-.047,.72,.13,null,-1,4);N('Сан венасы','Бедренная вена',v.vein,.066,.66,.11,null,1,4);N('Балтыр тамырлары','Сосуды голени',v.vein,.1,.22,.07,I('Қақпақшалар әлсіресе, веналар кеңейеді (варикоз).','При слабости клапанов вены расширяются (варикоз).'),1,4);
  const Z=zoom(g,[PW(),[.0,1.2,3.3],[0,1.47,4.2],[.21,.98,2.9],[0,.40,1.75]],.95);anim=(p,t)=>{Z(p);const b=Math.pow(Math.max(0,Math.sin((t||0)*5.6)),6);v.art.material.emissiveIntensity=.2+.25*b;if(hrt){const c=hrt.geometry.boundingSphere||(hrt.geometry.computeBoundingSphere(),hrt.geometry.boundingSphere),k=1+.035*b;hrt.scale.setScalar(k);hrt.position.copy(c.center).multiplyScalar(1-k)}};focus={p:V(0,.95,0),d:2.45};fw=[1,1.1,1.1,1.12,1.05]}
 else if(st==='skel'){skelLab();focus={p:V(0,.92,0),d:2.5}}
 else if(st==='org'){fade(all('at_skel'),.16);fade(all('at_vess'),.25);orgLab();focus={p:V(0,1.15,0),d:1.3}}
 else if(st==='nerv'){
  fade(all('at_skel'),.20);all('at_org').forEach(m=>fade(m,.0));const nv=G('at_nerv');all('at_nerv').forEach(m=>{m.material.roughness=.6});if(nv.hemi)nv.hemi.material.color.setHex(0xb9918a);if(nv.cb)nv.cb.material.color.setHex(0xa8706a);if(nv.cord)nv.cord.visible=false;
  const P=nerves(g,G('at_skel'));const w=(kz,ru,p,h,info,sd,a,b)=>labs.push(L(kz,ru,p,h,info||null,sd,[a,b]));
  steps=[I('Жүйке жүйесі: орталық (ми мен жұлын) және шеткі (жүйкелер мен түйіндер)','Нервная система: центральная (головной и спинной мозг) и периферическая (нервы и узлы)'),
   I('Бас миы: үлкен ми сыңарлары, мишық және ми бағаны','Головной мозг: большие полушария, мозжечок и ствол'),
   I('Жұлыннан 31 жұп жұлын жүйкесі шығады. Мойын, бел мен сегізкөз тұсында олар өрімдер түзеді','От спинного мозга отходит 31 пара спинномозговых нервов. В области шеи, поясницы и крестца они образуют сплетения'),
   I('Қол: сигнал сезімтал талшықпен жұлынға, одан қозғалтқыш талшықпен бұлшықетке секундына 100 м-ге дейін жылдамдықпен барады','Рука: сигнал идёт по чувствительным волокнам к спинному мозгу, а по двигательным к мышцам со скоростью до 100 м/с'),
   I('Аяқ: шонданай жүйкесі белден табанға дейін барады, сондықтан белдегі қысылу аяқты ауыртады','Нога: седалищный нерв идёт от поясницы до стопы, поэтому защемление в пояснице отдаёт болью в ногу'),
   I('Вегетативті бөлім ішкі мүшелерді біздің еркімізден тыс басқарады: жүрек, асқазан, ішек','Вегетативный отдел управляет внутренними органами помимо нашей воли: сердце, желудок, кишечник')];
  w('Бас миы','Головной мозг',anchor(nv.hemi,0,1),[nv.hemi],null,1,0,1);w('Жұлын','Спинной мозг',P.cordAt(1.15),[P.cord],null,-1,0,1);w('Жүйкелер','Нервы',P.at('sci',1,.55),P.per,null,1,0,1);
  for(const id in NERV){if(!nv[id]||id==='cord')continue;const p=anchor(nv[id],0,id==='cb'?-1:1);labs.push(L(NERV[id][1][0],NERV[id][1][1],p,[nv[id]],NERV[id][2],['hemi','mid','med'].includes(id)?-1:1,[1.3,2]))}
  w('Жұлын','Спинной мозг',P.cordAt(1.2),[P.cord],I('Ұзындығы 45 см шамасында, 1–2-бел омыртқасы тұсында аяқталады.','Длина около 45 см, заканчивается на уровне 1–2-го поясничного позвонка.'),-1,2.3,3);w('Иық өрімі','Плечевое сплетение',P.plex(1),P.arm,null,1,2.3,3);w('Қабырғааралық жүйкелер','Межрёберные нервы',P.rib,P.ribs,null,1,2.3,3);w('«Ат құйрығы»','«Конский хвост»',P.cordAt(.96),[P.cauda],I('Жұлынның соңғы түбіршіктерінің шоғыры.','Пучок последних корешков спинного мозга.'),-1,2.3,3);
  w('Ортаңғы жүйке','Срединный нерв',P.at('med',1,.6),P.arm,I('Бас, сұқ және ортаңғы саусақтың сезімі мен қозғалысы.','Чувствительность и движения большого, указательного и среднего пальцев.'),1,3.3,4);w('Шонданай жүйкесі','Седалищный нерв',P.at('sci',1,.35),P.leg,I('Адамдағы ең жуан әрі ұзын жүйке.','Самый толстый и длинный нерв человека.'),1,4.3,5);w('Сан жүйкесі','Бедренный нерв',P.at('fem',-1,.35),P.leg,null,-1,4.3,5);
  w('Кезбе жүйке (парасимпатикалық)','Блуждающий нерв (парасимпатический)',P.vagAt,P.vag,I('Тыныштықта жүректі баяулатып, ас қорытуды күшейтеді.','В покое замедляет сердце и усиливает пищеварение.'),1,5.3,6);w('Симпатикалық бағана','Симпатический ствол',P.symAt,P.sym,I('Қауіп кезінде жүректі жиілетіп, ас қорытуды тежейді.','При опасности учащает сердцебиение и тормозит пищеварение.'),-1,5.3,6);const og=G('at_org');if(og.heart)w('Жүрек','Сердце',anchor(og.heart,0,1),[og.heart],null,1,5.3,6);if(og.stom)w('Асқазан','Желудок',anchor(og.stom,0,1),[og.stom],null,1,5.3,6);
  const Z=zoom(g,[PW(),[0,1.545,5.6],[0,1.17,2.6],[.17,1.06,2.5],[0,.60,1.7],[0,1.24,3.1]],.95);anim=(p,t)=>{Z(p);const i=Math.floor(p+1e-4),e=i===5?sm(0,.35,p-5):0;P.run(t||0,i);['heart','stom','sint','lint'].forEach(k=>{if(og[k]){fade(og[k],e*(k==='heart'?1:k==='stom'?.6:.32));if(k==='heart'){og[k].material.color.setRGB(.42,.13,.11);if(og[k].material.emissive)og[k].material.emissiveIntensity=.05}}});P.auto(i===5);fade(P.arm.concat(P.leg),i===5?.25:1);[nv.dien,nv.mid,nv.pons,nv.med].forEach(m=>{if(m)m.visible=true});if(nv.hemi)fade(nv.hemi,i===1?1-.55*sm(.1,.5,p-1):1)};focus={p:V(0,.95,0),d:2.45};fw=[1,1.05,1.1,1.05,1,1.1];anim.P=P;anim.og=og}
 return {fw:fw||undefined,lit:st==='vess'||st==='nerv'?.6:undefined,lead:1,noViv:1,still:0,view:[0,.05,1],focus,steps:steps.length?steps:undefined,anim:anim||undefined,labels:labs}}

/* вегетативті бөлім жеке: 1 – екеуі де, 2 – симпатикалық, 3 – парасимпатикалық. Жүрек соғуының жиілігі өзгереді */
async function veg(g){const r=await anat(g,'nerv'),a=r.anim,{P,og}=a,h=og.heart;let ph=0,t0=0;const rate=[1.2,2.1,.8];
 const L5=r.labels.filter(l=>l.on&&l.on[0]>5);L5.slice().forEach(l=>{const m=(l.h&&l.h[0])||null;l.on=P.sym.includes(m)?[0,2]:[0,3];if(P.vag.includes(m)){l.on=[0,1];L5.push(Object.assign({},l,{on:[2.06,3]}))}});
 const st=[I('Вегетативті жүйке жүйесі ішкі мүшелерді біздің еркімізден тыс басқарады. Екі бөлімі қарама-қарсы әсер етеді','Вегетативная нервная система управляет внутренними органами помимо нашей воли. Два её отдела действуют противоположно'),I('Симпатикалық бөлім («қауіп»): жүрек жиі соғады, қарашық кеңейеді, ас қорыту баяулайды','Симпатический отдел («тревога»): сердце бьётся чаще, зрачок расширяется, пищеварение замедляется'),I('Парасимпатикалық бөлім («тыныштық»): жүрек баяу соғады, қарашық тарылады, ас қорыту күшейеді','Парасимпатический отдел («покой»): сердце бьётся реже, зрачок сужается, пищеварение усиливается')];
 return Object.assign({},r,{labels:L5,steps:st,fw:[1.1,1.1,1.1],anim(p,t){t=t||0;const i=Math.min(2,Math.floor(p+1e-4));a(5.9,t);if(i===1)P.run(t,0);fade(P.sym,i===2?.18:1);fade(P.vag,i===1?.18:1);ph+=Math.max(0,Math.min(.1,t-t0))*rate[i];t0=t;if(h){if(!h.geometry.boundingSphere)h.geometry.computeBoundingSphere();const c=h.geometry.boundingSphere.center,k=1+.09*Math.pow(Math.max(0,Math.sin(ph*6.283)),4);h.scale.setScalar(k);h.position.copy(c).multiplyScalar(1-k)}}})}

/* Ми бөлімдері және олардың қызметі: әр қадамда бір бөлім жанады, одан қызметтеріне сигнал ағады */
const FN={hemi:[I('Ойлау, сөйлеу','Мышление, речь'),I('Есте сақтау','Память'),I('Ерікті қозғалыс','Произвольные движения'),I('Сезімдерді талдау','Анализ ощущений')],
 dien:[I('Таламус: сезім сүзгісі','Таламус: фильтр ощущений'),I('Дене температурасы','Температура тела'),I('Аштық, шөлдеу','Голод, жажда'),I('Гипофиз: гормондар','Гипофиз: гормоны')],
 mid:[['Көру рефлекстері (қарашық)','Зрительные рефлексы (зрачок)','Көру рефлекстері','Зрительные рефлексы'],['Есту бағдар рефлексі','Слуховой ориентировочный рефлекс','Дыбысқа бұрылу','Поворот на звук'],I('Бұлшықет тонусы','Тонус мышц')],
 pons:[I('Шайнау, мимика','Жевание, мимика'),I('Ми бөлімдерін байланыстырады','Связь отделов мозга')],
 med:[I('Тыныс алу орталығы','Центр дыхания'),I('Жүрек соғуы, қан қысымы','Сердцебиение, давление'),I('Жұту, сілекей бөлу','Глотание, слюноотделение'),I('Жөтелу, түшкіру','Кашель, чихание')],
 cb:[I('Қозғалыс үйлесімділігі','Координация движений'),I('Тепе-теңдік','Равновесие'),I('Дене қалпы','Поза тела')],
 cord:[I('Рефлекторлық қызмет','Рефлекторная функция'),I('Өткізгіштік қызмет','Проводниковая функция')]};
const LOBE={front:[0xf08a8a,I('Маңдай бөлігі','Лобная доля'),[['Ойлау, жоспарлау','Мышление, планирование','Ойлау, жоспарлау','Мышление'],['Ерікті қозғалыс (қимыл аймағы)','Произвольные движения (моторная зона)','Ерікті қозғалыс','Сознательные движения'],I('Сөйлеу (Брока орталығы)','Речь (центр Брока)')]],
 par:[0x8ec5f0,I('Төбе бөлігі','Теменная доля'),[I('Сипап сезу, ауырсыну','Осязание, боль'),I('Температура сезімі','Чувство температуры'),I('Дене мүшелерінің қалпы','Положение частей тела')]],
 temp:[0x8ee0a8,I('Самай бөлігі','Височная доля'),[I('Есту','Слух'),I('Иіс сезу','Обоняние'),I('Сөзді түсіну','Понимание речи')]],
 occ:[0xf0d070,I('Шүйде бөлігі','Затылочная доля'),[I('Көру','Зрение'),I('Көрген бейнені тану','Узнавание образов')]],
 cb:[0xe86f6f,I('Мишық','Мозжечок'),[I('Қозғалыс үйлесімділігі','Координация движений'),I('Тепе-теңдік','Равновесие')]],
 bs:[0xf0a040,I('Ми бағаны','Ствол мозга'),[I('Тыныс алу, жүрек соғуы','Дыхание, сердцебиение'),I('Қорғаныш рефлекстері','Защитные рефлексы')]]};
/* тар экранда жазулар бір бағанда, компьютерде екі бағанда; [2],[3] – қысқа жазуы */
function tour(g,parts,ids,ctr,R0,view,top){const nar=innerWidth<700,X=NH2,badges=[],flows=[];const vd=V(view[0],0,view[2]).normalize(),hz=V(0,1,0).cross(vd).normalize();
 ids.forEach((id,k)=>{const m=parts[id];if(!m)return;const a=anchor(m,0,0);
  (id in FN?FN[id]:LOBE[id][2]).forEach((f,j,arr)=>{const n=arr.length,col=nar?0:j%2,row=nar?n-1-j:Math.floor((n-1)/2)-Math.floor(j/2),nc=nar||(j===n-1&&n%2)?1:2;
   const bp=ctr.clone().add(hz.clone().multiplyScalar(nc>1?(col?.98:-.98)*R0:0)).add(V(0,R0*(top+row*(nar?.225:.31)),0)).add(vd.clone().multiplyScalar(R0*.3));
   const sp=X.txt(g,f[2]?[f[2],f[3]]:f,bp,R0*(nar?.205:.225),{bg:'#26382fee',bc:'#'+new T.Color(m.material.color).getHexString(),c:'#fff',ro:20});sp.visible=false;badges.push([k,sp,sp.scale.clone()]);
   const fl=X.flow(g,[a,a.clone().lerp(bp,.5).add(vd.clone().multiplyScalar(R0*.2)),bp],8,m.material.color.getHex(),R0*.02);flows.push([k,fl])})});
 return p=>{const k=Math.min(ids.length-1,Math.floor(p)),f=p-Math.floor(p),t=performance.now()/1000;
  ids.forEach((id,i)=>{const m=parts[id];if(!m)return;const on=i===k;m.material.emissive=m.material.color.clone();m.material.emissiveIntensity=on?.25+.2*Math.sin(t*5):0;fade(m,on?1:.28)});
  badges.forEach(([i,sp,sc])=>{sp.visible=i===k;if(i===k){const s=Math.min(1,f*4);sp.scale.set(sc.x*s,sc.y*s,1)}});
  flows.forEach(([i,fl])=>fl.set(t*.5,i===k,1))}}
/* Бір сыңарын ғана қалдыру: торды байланысқан бөліктерге жіктеп, ортасы x>0 жақтағыларын алып тастайды (қатпарларды қақ жармайды) */
function leftOnly(ge){const P=ge.attributes.position,I=ge.index.array,key={},id=[],par=[];
 for(let i=0;i<P.count;i++){const k=Math.round(P.getX(i)*2e4)+','+Math.round(P.getY(i)*2e4)+','+Math.round(P.getZ(i)*2e4);if(key[k]===undefined){key[k]=par.length;par.push(par.length)}id[i]=key[k]}
 const f=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
 for(let i=0;i<I.length;i+=3){const a=f(id[I[i]]);par[f(id[I[i+1]])]=a;par[f(id[I[i+2]])]=f(a)}
 const sx={};for(let i=0;i<P.count;i++){const r=f(id[i]);sx[r]=(sx[r]||0)+P.getX(i)}
 const keep=[];for(let i=0;i<I.length;i+=3)if(sx[f(id[I[i]])]<0)keep.push(I[i],I[i+1],I[i+2]);
 ge.setIndex(keep)}
async function brainparts(g,st){st=st||'';
 if(st==='lobes'){const r=await ld(g,'brain',{col:Object.fromEntries(Object.entries(LOBE).map(([k,v])=>[k,v[0]])),only:Object.keys(LOBE)});look(r,{roughness:.55,clearcoat:.35});
  const G=r.G,ids=Object.keys(LOBE).filter(k=>G[k]);const bb=new T.Box3().setFromObject(r.group),ctr=bb.getCenter(V()),R0=bb.getSize(V()).length()/2;
  const labs=ids.map((id,i)=>L(LOBE[id][1][0],LOBE[id][1][1],anchor(G[id],0,0),[G[id]],null,i%2?1:-1));
  const steps=ids.map(id=>I(LOBE[id][1][0]+': '+LOBE[id][2].map(x=>x[0][0].toLowerCase()+x[0].slice(1)).join(', '),LOBE[id][1][1]+': '+LOBE[id][2].map(x=>x[1][0].toLowerCase()+x[1].slice(1)).join(', ')));
  return {lead:1,noViv:1,still:1,view:[.9,.25,.6],focus:{p:ctr.clone().add(V(0,R0*(innerWidth<700?.56:.35),0)),d:R0*4.4},fw:Array(6).fill(.8),steps,anim:tour(g,G,ids,ctr,R0,[.9,.25,.6],.95),labels:labs}}
 const r=await ld(g,'at_nerv',{col:Object.fromEntries(Object.entries(NERV).map(([k,v])=>[k,v[0]]))});look(r,{roughness:.55,clearcoat:.35});
 const G=r.G,labs=[];const cut=st==='cut'||st==='';
 if(cut&&G.hemi)leftOnly(G.hemi.geometry)
 const order=['hemi','dien','mid','pons','med','cb','cord'].filter(id=>G[id]);
 order.forEach((id,i)=>{const p=anchor(G[id],cut&&id==='hemi'?1:0,id==='cb'||id==='cord'?-1:1);labs.push(L(NERV[id][1][0],NERV[id][1][1],p,[G[id]],NERV[id][2],i%2?1:-1))});
 if(st==='cut'||st==='out')return {lead:1,noViv:1,still:0,view:[st==='cut'?1:.35,.1,st==='cut'?0:1],focus:{p:V(0,1.56,0),d:.55},labels:labs};
 const ctr=V(0,1.53,.06),R0=.11;const steps=order.map(id=>I(NERV[id][1][0]+': '+NERV[id][2][0],NERV[id][1][1]+': '+NERV[id][2][1]));
 return {lead:1,noViv:1,still:1,view:[1,.12,.08],focus:{p:V(0,innerWidth<700?1.61:1.57,.06),d:.62},fw:Array(7).fill(.74),steps,anim:tour(g,G,order,ctr,R0,[1,.12,.08],1.12),labels:labs}}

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
   {id:'nerv',n:['Жүйке жүйесі','Нервная система'],d:['Ми, жұлын, жұлын жүйкелері, вегетативті бөлім','Головной и спинной мозг, нервы, вегетативный отдел'],v:1},
   {id:'veg',n:['Вегетативті жүйке жүйесі','Вегетативная нервная система'],d:['Симпатикалық және парасимпатикалық бөлімдер бір мүшеге қарама-қарсы әсер етеді','Симпатический и парасимпатический отделы действуют на орган противоположно'],v:1}],
  build:(g,s)=>s==='veg'?veg(g):anat(g,s)},
 brainparts:{n:['Ми бөлімдері және қызметі','Отделы головного мозга и их функции'],view:[1,.12,.08],
  about:['Ми бөлімдері: үлкен ми сыңарлары, аралық ми, ортаңғы ми, ми көпірі, сопақша ми, мишық','Отделы мозга: большие полушария, промежуточный, средний мозг, мост, продолговатый мозг, мозжечок'],
  states:[{id:'cut',n:['Ортасынан кесінді','Сагиттальный разрез'],d:['Сыңар алынып, ішкі бөлімдер көрінеді','Полушарие снято, видны внутренние отделы'],v:1},
   {id:'out',n:['Сырттан көрінісі','Внешний вид'],d:['Мидың сыртқы көрінісі','Внешний вид мозга'],v:1},
   {id:'lobes',n:['Үлкен ми қыртысының бөліктері','Доли коры больших полушарий'],d:['Маңдай, төбе, самай, шүйде бөліктері және олардың қызметі','Лобная, теменная, височная, затылочная доли и их функции'],v:1}],build:brainparts},
 mtypes:{n:['Бұлшықет ұлпасының түрлері','Виды мышечной ткани'],view:[0,.25,1],
  about:['Үш түрі: көлденең жолақты қаңқа, бірыңғай салалы (тегіс) және жүрек бұлшықет ұлпасы','Три вида: поперечнополосатая скелетная, гладкая и сердечная мышечная ткань'],
  states:[{id:'sk',n:['Қаңқа (көлденең жолақты)','Скелетная (поперечнополосатая)'],d:['Ерікті, көп ядролы талшықтар','Произвольная, многоядерные волокна'],v:1},{id:'sm',n:['Бірыңғай салалы','Гладкая'],d:['Еріксіз, ұршық тәрізді жасушалар','Непроизвольная, веретеновидные клетки'],v:1},{id:'ca',n:['Жүрек','Сердечная'],d:['Тармақталған жасушалар, қыстырма дискілер','Ветвящиеся клетки, вставочные диски'],v:1}],build:mtypes}});
window.ANATK={deliver,shards,neck,NERV,LOBE,FN};
})();

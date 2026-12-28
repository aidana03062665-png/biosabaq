/* Эндокриндік жүйе: нақты дене, ми, ұйқы безі, бүйрек үсті безі (BodyParts3D, m/at_*.js), қалқанша без – кеңірдек үстіне мүсінделген.
   endo: '' бездердің орналасуы, work гормондар қалай жұмыс істейді, thy зоб пен базедов ауруы, gig өсу гормоны, diab қантты диабет */
(function(){
const {T,V,C,PM,add,sph,cyl,sm,rnd,seed,noise}=NH;const {fl,cloud,ball,rbcGeo}=PATH;const {L,I,out,plane,smooth}=ZR;
const S=(id,n,d,v)=>({id,n,d,v});
/* бездің бетін табиғи кедір-бұдыр ету */
const lump=(g,k,f)=>{const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const d=k*(noise(p.getX(i)*f+3,p.getY(i)*f+7,p.getZ(i)*f)-.5);p.setXYZ(i,p.getX(i)+n.getX(i)*d,p.getY(i)+n.getY(i)*d,p.getZ(i)+n.getZ(i)*d)}g.computeVertexNormals();return g};
/* тегіс торды (аз төбелі) мүше үшін: көлеңкелеу нормальдары қайта есептеледі */
const setMat=(m,c,o)=>{const op=o&&o.op;m.material=PM(c,Object.assign({r:.42,cc:.6},o||{}));if(op!=null&&op<1){m.material.transparent=true;m.material.depthWrite=false}m.userData.noViv=m.userData.noHR=1;return m};
/* мөлдір дене: жиегі анық, ортасы көрінбейтін шыны сияқты қабық */
const shell=(m,c,k)=>{m.material=new T.ShaderMaterial({transparent:true,depthWrite:false,clipping:true,uniforms:{c:{value:C(c)},k:{value:k||1}},
 vertexShader:'#include <clipping_planes_pars_vertex>\nvarying vec3 vN,vP;void main(){vN=normalize(normalMatrix*normal);vec4 mvPosition=modelViewMatrix*vec4(position,1.);vP=mvPosition.xyz;\n#include <clipping_planes_vertex>\ngl_Position=projectionMatrix*mvPosition;}',
 fragmentShader:'#include <clipping_planes_pars_fragment>\nuniform vec3 c;uniform float k;varying vec3 vN,vP;void main(){\n#include <clipping_planes_fragment>\nfloat f=1.-abs(dot(normalize(vN),normalize(vP)));gl_FragColor=vec4(c*(.75+.35*f),k*(.07+.7*pow(f,2.2)));}'});m.renderOrder=30;m.userData.noViv=m.userData.noHR=1;return m};
/* қалқанша без: екі бөлік + мойнақ, көбелек пішінді; бірлік – метр */
function thyroid(par){const g=new T.Group();par.add(g);g.position.set(0,1.378,.108);const m=[];
 [1,-1].forEach(s=>{const q=lump(new T.SphereGeometry(1,48,36),.16,3.2),p=q.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i),z=p.getZ(i),t=(y+1)/2,w=1-.5*t*t;p.setXYZ(i,(x*.0105*w+.0135+.0035*t)*s,y*.0235+.004,z*.0095*w-.0035-.006*Math.pow(Math.max(0,(x+.2)),1.3))}if(s<0){const ix=q.index.array;for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}}q.computeVertexNormals();m.push(add(g,q,PM(0xb4483c,{r:.38,cc:.8,em:0xff7a5a,ei:0})))});
 m.push(add(g,lump(new T.SphereGeometry(1,32,24),.14,3),PM(0xb4483c,{r:.38,cc:.8,em:0xff7a5a,ei:0}),V(0,-.007,.0045),[.013,.0065,.0042]));return {g,m}}
async function body(g,o){const w=new T.Group();g.add(w);const need=['at_skin','at_org','at_nerv'].concat(o.vess?['at_vess']:[]),R={};await Promise.all(need.map(async k=>{const r=await REAL.load(k,k==='at_org'?{only:o.org}:{});r.group.traverse(x=>{x.userData.noViv=1});w.add(r.group);R[k]=r.G}));return {w,sk:R.at_skin.skin,G:R.at_org,N:R.at_nerv,W:R.at_vess}}
const glowOf=(ms,k)=>ms.forEach(m=>{if(m.material.emissive)m.material.emissiveIntensity=k});
const GL={pit:[I("Гипофиз","Гипофиз"),I("«Басты без»: басқа бездерді басқарады. Өсу гормонын (соматотропин) бөледі.","«Главная железа»: управляет другими железами. Выделяет гормон роста (соматотропин).")],
 hyp:[I("Гипоталамус","Гипоталамус"),I("Аралық мида. Жүйке жүйесі мен гормондарды байланыстырады, гипофизге бұйрық береді.","В промежуточном мозге. Связывает нервную систему и гормоны, управляет гипофизом.")],
 pin:[I("Эпифиз","Эпифиз"),I("Мелатонин бөледі: ұйқы мен ояну ырғағы.","Выделяет мелатонин: ритм сна и бодрствования.")],
 thy:[I("Қалқанша без","Щитовидная железа"),I("Ішкі секреция безі. Тироксин: зат алмасу мен өсуді жылдамдатады. Құрамында йод бар.","Железа внутренней секреции. Тироксин ускоряет обмен веществ и рост. Содержит йод.")],
 par:[I("Қалқанша маңы бездері","Паращитовидные железы"),I("Паратгормон: қандағы кальций мөлшерін реттейді.","Паратгормон: регулирует кальций в крови.")],
 tim:[I("Айырша без (тимус)","Вилочковая железа (тимус)"),I("Төс сүйегінің артында. Т-лимфоциттер осында жетіледі, жасөспірімдік шақтан кейін кішірейеді.","За грудиной. Здесь созревают Т-лимфоциты, после подросткового возраста уменьшается.")],
 adr:[I("Бүйрек үсті бездері","Надпочечники"),I("Адреналин: қауіп кезінде жүректі жиілетеді, қандағы қантты көбейтеді.","Адреналин: при опасности учащает пульс, повышает сахар в крови.")],
 pan:[I("Ұйқы безі","Поджелудочная железа"),I("Аралас без: ас қорыту сөлін ішекке, инсулин мен глюкагонды қанға бөледі.","Железа смешанной секреции: сок – в кишечник, инсулин и глюкагон – в кровь.")],
 gon:[I("Жыныс бездері","Половые железы"),I("Аралас без. Эстроген, тестостерон: жыныстық жетілу. Әйелде – жамбас қуысында (аналық без), ерде – дене қуысынан тыс (аталық без).","Смешанные железы. Эстроген, тестостерон: половое созревание. У женщин – в полости таза (яичники), у мужчин – вне полости тела (семенники).")]};

/* ================= ОРНАЛАСУЫ ЖӘНЕ ЖҰМЫСЫ ================= */
async function whole(g,st){seed(5);const B=await body(g,{org:['heart','trach','panc','adr','kidR','kidL'],vess:st==='work'}),{w,G,N}=B,work=st==='work';
 const K=await REAL.load('kidney',{only:['kL','kR']});K.group.traverse(x=>x.userData.noViv=1);w.add(K.group);const bx=m=>new T.Box3().setFromBufferAttribute(m.geometry.attributes.position);[['kR','kidR'],['kL','kidL']].forEach(q=>{const m=K.G[q[0]],n=G[q[1]];n.visible=false;setMat(m,0x7a3029,{op:.5});const a=bx(m),b=bx(n),k=b.getSize(V()).y/a.getSize(V()).y;m.scale.setScalar(k);m.position.copy(b.getCenter(V())).sub(a.getCenter(V()).multiplyScalar(k))});
 shell(B.sk,0xf0c9a8,.9);const cut=[B.sk];
 setMat(N.hemi,0xe2a9a4,{op:.32});['cb','med','pons','mid','cord'].forEach(k=>N[k]&&setMat(N[k],0xd9a49c,{op:.4}));setMat(N.dien,0xd89a5a,{em:0xffb050,ei:.12});
 setMat(G.trach,0xd9b7b0,{op:.55});setMat(G.heart,0xa8382f,{op:work?1:.4});setMat(G.panc,0xe2b36a,{em:0xffb648,ei:.1});setMat(G.adr,0xe8bd4a,{em:0xffc93a,ei:.12});
 const Y=thyroid(w),pit=[sph(w,.0058,0xe0705c,V(0,1.5205,.1035),[1.15,.85,1]),cyl(w,V(0,1.533,.1),V(0,1.524,.103),.0016,.0012,0xe0705c)],pin=sph(w,.0036,0xb58bd0,V(0,1.548,.0555),[1,.9,1.5]);
 const par=[1,-1].map(s=>[.012,-.008].map(y=>sph(w,.0027,0xe9c36c,V(.017*s,1.378+y,.0985)))).flat();
 const tim=[1,-1].map(s=>add(w,lump(new T.SphereGeometry(1,32,24),.3,2.6),PM(0xd79a8c,{r:.5,cc:.4,em:0xff9a80,ei:0}),V(.0125*s,1.295,.142),[.0125,.027,.0065],[0,0,.18*s]));
 const gon=[1,-1].map(s=>add(w,lump(new T.SphereGeometry(1,24,18),.18,3),PM(0xd98fa0,{r:.45,cc:.5,em:0xff9ab0,ei:0}),V(.048*s,.84,.11),[.013,.0085,.0085],[0,0,.35*s]));
 [...pit,pin,...par].forEach(m=>{m.material.emissive=C(m.material.color.getHex());m.material.emissiveIntensity=.12});
 if(work){const {art,vein,pa,pv}=B.W;pa.visible=pv.visible=false;setMat(art,0xb5312a,{op:.55});setMat(vein,0x41598f,{op:.16});cut.push(art,vein)}
 const cl=plane(w,cut,V(0,1,0),V(0,.815,0));
 const H=V(.012,1.23,.12),nk=[[1,.02],[-1,-.02]];
 const mk=(a,c,n,r)=>fl(w,a.map(q=>q.isVector3?q:V(q[0],q[1],q[2])),n||16,ball(r||.0042),c,{ei:1,jit:.003});
 const F=work?{tsh:mk([[0,1.52,.106],[.012,1.49,.1],[.02,1.44,.1],[.018,1.39,.115]],0xffd24a,14),
  t4:[mk([[.012,1.375,.118],[.016,1.32,.12],H,[.0,1.12,.09],[.0,.98,.085],[.0,.8,.09]],0x8fe3ff,26),mk([[-.012,1.385,.112],[-.024,1.44,.09],[-.025,1.52,.08],[-.03,1.58,.08]],0x8fe3ff,14),mk([[.01,1.36,.118],[.06,1.35,.1],[.15,1.33,.06],[.2,1.2,.05],[.23,1.05,.06]],0x8fe3ff,18),mk([[-.01,1.36,.118],[-.06,1.35,.1],[-.15,1.33,.06],[-.2,1.2,.05],[-.23,1.05,.06]],0x8fe3ff,18)],
  adn:[mk([[.05,1.09,.085],[.02,1.1,.09],[.004,1.15,.09],H],0xff8a4a,18,.0046),mk([[-.045,1.085,.085],[-.01,1.1,.09],[.0,1.15,.09],H],0xff8a4a,18,.0046)],
  ins:[mk([[.03,1.05,.12],[.0,1.07,.1],[.0,1.16,.09],H],0x7fe08a,20),mk([[.01,1.04,.12],[-.03,1.06,.12],[-.07,1.1,.12]],0x7fe08a,14)],
  fb:mk([[-.016,1.39,.115],[-.024,1.44,.1],[-.014,1.49,.1],[0,1.54,.1]],0x8fe3ff,14)}:null;
 const nv=smooth([V(0,1.49,.06),V(.012,1.4,.045),V(.012,1.25,.035),V(.03,1.13,.05),V(.05,1.085,.075)],.0028,0xf2d75a,{em:0xffd84d,ei:0},w);nv.visible=false;
 const steps=work?[I("Гипоталамус гипофизге бұйрық береді, гипофиз қанға тиреотропты гормон бөледі","Гипоталамус даёт команду, гипофиз выделяет в кровь тиреотропный гормон"),I("Қалқанша без тироксин бөледі: барлық жасушада зат алмасу жылдамдайды","Щитовидная железа выделяет тироксин: во всех клетках ускоряется обмен веществ"),I("Кері байланыс: тироксин жеткілікті болса, гипоталамус пен гипофиз тежеледі","Обратная связь: если тироксина достаточно, гипоталамус и гипофиз тормозятся"),I("Қауіп: жүйке сигналынан бүйрек үсті безі адреналин бөледі, жүрек жиі соғады","Опасность: по сигналу нервов надпочечники выделяют адреналин, сердце бьётся чаще"),I("Тамақтан кейін ұйқы безі инсулин бөледі: қандағы қант төмендейді","После еды поджелудочная выделяет инсулин: сахар в крови снижается")]:null;
 const A=(k,p,h,s)=>L(GL[k][0][0],GL[k][0][1],p,h,GL[k][1],s);const dc=V(0,1.541,.106);
 const labels=[A('hyp',dc,[N.dien],-1),A('pit',V(0,1.5205,.109),pit,1),A('thy',V(.018,1.384,.118),Y.m,1),A('adr',V(.052,1.092,.095),[G.adr],1),A('pan',V(.03,1.05,.135),[G.panc],1)];
 if(work)labels.push(L("Жүрек","Сердце",V(-.04,.83,.30),[G.heart],null,1),L("Қан тамырлары (гормондар жолы)","Сосуды (путь гормонов)",V(-.002,1.0,.09),[B.W.art],I("Ішкі секреция бездерінің өзегі жоқ: гормон тікелей қанға түседі.","У желёз внутренней секреции нет протоков: гормон попадает прямо в кровь."),-1));
 else labels.splice(2,0,A('pin',V(0,1.548,.06),[pin],-1)),labels.push(A('par',V(-.017,1.37,.1),par,-1),A('tim',V(-.014,1.295,.149),tim,-1),A('gon',V(-.048,.84,.12),gon,-1));
 const all=[[N.dien],pit,[pin],Y.m,par,tim,[G.adr],[G.panc],gon].flat();
 return out({still:0,lit:.62,focus:{p:V(0,1.225,.08),d:1.34},view:[.0,.05,1],steps,labels,anim:(p,t)=>{cl();const f=(1+Math.sin(t*3))/2;
  if(!work){glowOf(all,.12+.22*f);G.heart.scale.setScalar(1);return}
  const on=(a,b)=>p>=a-.15&&p<b-.15;glowOf(all,.03);if(on(0,1)){glowOf([N.dien,...pit],.35+.35*f)}if(on(1,2))glowOf(Y.m,.3+.4*f);if(on(2,3))glowOf([N.dien,...pit],.05);if(on(3,4))glowOf([G.adr],.35+.5*f);if(on(4,9))glowOf([G.panc],.3+.4*f);
  F.tsh.set(t,on(0,2),.22);F.t4.forEach(q=>q.set(t,on(1,3),.16));F.fb.set(t,on(2,3),.2);F.adn.forEach(q=>q.set(t,on(3,4),.35));F.ins.forEach(q=>q.set(t,on(4,9),.2));
  nv.visible=on(3,4);nv.material.emissiveIntensity=.4+.4*Math.sin(t*12);
  const r=on(3,4)?2.2:1.1,h=G.heart,c=h.userData.c||(h.userData.c=new T.Box3().setFromBufferAttribute(h.geometry.attributes.position).getCenter(V())),s=1+(on(3,4)?.075:.04)*Math.pow(Math.max(0,Math.sin(t*r*6.283)),3);h.scale.setScalar(s);h.position.copy(c).multiplyScalar(1-s)}},w)}

/* ================= ҚАЛҚАНША БЕЗ АУРУЛАРЫ ================= */
async function thy(g){seed(6);const B=await body(g,{org:['trach'],vess:1}),{w,G,N}=B;Object.values(N).forEach(m=>m.visible=false);B.W.pa.visible=B.W.pv.visible=false;
 /* нақты бет-мойын терісі: алдыңғы жағы мөлдір емес, зоб кезінде мойын терісі томпаяды */
 const sk=B.sk,P=sk.geometry.attributes.position,b0=P.array.slice(),NM=sk.geometry.attributes.normal;setMat(sk,0xa8765a,{op:1,r:.62,cc:.05});sk.material.transparent=true;sk.material.depthWrite=true;
 const near=[];for(let i=0;i<P.count;i++){const x=b0[i*3],y=b0[i*3+1],z=b0[i*3+2];if(z<.05||Math.abs(x)>.075||y<1.31||y>1.45)continue;near.push([i,Math.exp(-Math.pow(x/.036,2)-Math.pow((y-1.38)/.03,2))*sm(.05,.1,z)])}
 const win=sk.material;win.onBeforeCompile=s=>{s.uniforms.uW=win.userData.uW={value:1};s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');s.fragmentShader='varying vec3 vO;uniform float uW;\n'+s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat dw=length((vO.xy-vec2(0.,1.378))/vec2(.05,.05));if(vO.z>.05){float e=smoothstep(.82,1.,dw);gl_FragColor.a*=mix(1.,mix(.0,1.,e),uW);if(gl_FragColor.a<.02)discard;}')};
 setMat(G.trach,0xe3c9bd,{r:.5});for(let i=0;i<5;i++)add(w,new T.TorusGeometry(.0112,.0016,8,30,Math.PI*1.3),PM(0xf0e2d2,{r:.4}),V(0,1.335+i*.0125,.0965-.0011*i),null,[Math.PI/2,0,Math.PI*.85]);
 const lar=add(w,lump(new T.SphereGeometry(1,32,24),.1,2),PM(0xe6d2bd,{r:.45}),V(0,1.418,.1),[.016,.016,.0145]);
 setMat(B.W.art,0xb5312a,{});setMat(B.W.vein,0x46609c,{});const cl=plane(w,[sk,B.W.art,B.W.vein],V(0,1,0),V(0,1.27,0));
 const Y=thyroid(w),y0=Y.g.position.clone();
 /* көз алмалары: базедов ауруында алға шығады */
 const ey=[1,-1].map(s=>{const e=new T.Group();w.add(e);e.position.set(.0325*s,1.5295,.158);sph(e,.0118,0xcfc9c0,V(),null,{r:.15,cc:1});sph(e,.0056,0x5d4630,V(0,0,.0084),[1,1,.8]);sph(e,.0028,0x0b0b0b,V(0,0,.0114),[1,1,.6]);const lid=u=>add(e,new T.SphereGeometry(.0127,30,16,0,6.283,0,1.25),PM(0xa8765a,{r:.62,cc:.05,ds:1}),V(),null,[u?.35:Math.PI-.2,0,0]);e.userData.l=[lid(1),lid(0)];return e});
 const mk=(a,c,n)=>fl(w,a.map(q=>V(q[0],q[1],q[2])),n,ball(.0016),c,{ei:1,jit:.0016});
 const iod=[1,-1].map(s=>mk([[.028*s,1.29,.09],[.026*s,1.335,.1],[.02*s,1.375,.116]],0xb48cff,16)),hor=[1,-1].map(s=>mk([[.016*s,1.39,.121],[.027*s,1.42,.11],[.031*s,1.46,.1]],0x8fe3ff,34));
 const steps=[I("Қалыпты: без қаннан йод алып, тироксин түзеді","Норма: железа берёт йод из крови и образует тироксин"),I("Йод жетіспесе: тироксин азаяды, без үлкейеді – эндемиялық зоб (бөгек)","Не хватает йода: тироксина мало, железа разрастается – эндемический зоб"),I("Базедов ауруы (гиперфункция): тироксин артық – көз бадырайып, жүрек жиілейді, адам жүдейді","Базедова болезнь (гиперфункция): тироксина слишком много – глаза выпучены, пульс частый, человек худеет"),I("Алдын алу: йодталған тұз, теңіз өнімдері, дәрігер тексеруі","Профилактика: йодированная соль, морепродукты, осмотр врача")];
 const LB=[L(GL.thy[0][0],GL.thy[0][1],V(.018,1.382,.12),Y.m,GL.thy[1],1),L("Кеңірдек","Трахея",V(0,1.342,.112),[G.trach],null,-1),L("Көмей","Гортань",V(-.006,1.42,.116),[lar],I("Дауыс осында пайда болады.","Здесь образуется голос."),-1),
  L("Йод (қаннан)","Йод (из крови)",V(-.026,1.325,.1),[],I("Тироксин құрамына кіреді. Тәуліктік мөлшері – 150 мкг.","Входит в состав тироксина. Суточная норма – 150 мкг."),-1),L("Тироксин (қанға)","Тироксин (в кровь)",V(.029,1.44,.105),[],null,1),
  Object.assign(L("Зоб (бөгек)","Зоб",V(.02,1.36,.14),Y.m,I("Қазақстанда топырақ пен суда йод аз, сондықтан тұз йодталады.","В Казахстане в почве и воде мало йода, поэтому соль йодируют."),1),{dis:1,on:[.7,2.6]}),Object.assign(L("Бадырайған көз","Пучеглазие",V(.0325,1.54,.175),ey.map(e=>e.children[0]),null,1),{dis:1,on:[1.7,2.6]})];
 let last=-1;return out({still:0,lit:.5,focus:{p:V(0,1.445,.1),d:.6},view:[.12,.02,1],steps,labels:LB,anim:(p,t)=>{cl();const gz=sm(.35,1,p)*(1-sm(1.4,2,p)),bz=sm(1.4,2,p)*(1-sm(2.4,3,p)),k=gz+.55*bz;Y.g.scale.set(1+1.15*k,1+.75*k,1+1.1*k);Y.g.position.set(0,y0.y-.004*k,y0.z+.006*k);
  const c=C(0xb4483c).lerp(C(0xc42f2f),bz);Y.m.forEach(m=>{m.material.color.copy(c);m.material.emissiveIntensity=.06+(bz*.3)*(1+Math.sin(t*9))/2});
  if(Math.abs(k-last)>.004){last=k;near.forEach(q=>{P.setZ(q[0],b0[q[0]*3+2]+q[1]*.03*k)});P.needsUpdate=true}
  const z=.1592+.0075*bz;ey.forEach(e=>{e.position.z=z;e.userData.l[0].rotation.x=.3-.48*bz;e.userData.l[1].rotation.x=Math.PI+.25+.1*bz});
  iod.forEach(q=>q.set(t,1,.12,1,1-.85*gz));hor.forEach(q=>q.set(t,1,.1+.25*bz,1,.35*(1-.7*gz)+.65*bz))}},w)}

/* ================= ӨСУ ГОРМОНЫ ================= */
async function gig(g){seed(8);const w=new T.Group();g.add(w);const r=await REAL.load('at_skin',{color:0xa87a5c}),sk=r.G.skin,sh=ATLAS.shorts(sk);sh.material.color.set(0x3d5a50);sk.material=PM(0xa87a5c,{r:.62,cc:.08});
 const hx=[-.95,0,1.02],F=[.66,1,1.42],mm=[],pt=[];hx.forEach((x,i)=>{const b=new T.Group();w.add(b);b.position.x=x;[sk,sh].forEach(m=>{const q=new T.Mesh(m.geometry,m.material);q.position.y=.079;q.userData.noViv=q.userData.noHR=1;b.add(q)});const p=new T.Mesh(ball(.012),new T.MeshBasicMaterial({color:[0x8fb8ff,0xffe27a,0xff7a4a][i],depthTest:false,transparent:true}));p.position.set(0,1.6,.1);p.renderOrder=40;p.userData.noViv=1;b.add(p);mm.push(b);pt.push(p)});
 add(w,new T.CylinderGeometry(1.75,1.8,.03,64),PM(0x4c655a,{r:.9,cc:0}),V(.05,-.018,.1),[1,1,.42]);
 /* өлшеуіш сызғыш */
 const ru=new T.Group();w.add(ru);ru.position.set(-1.55,0,0);add(ru,new T.BoxGeometry(.07,2.5,.02),PM(0xe9dfc4,{r:.7,cc:0}),V(0,1.25,0));for(let i=0;i<=25;i++)add(ru,new T.BoxGeometry(i%5?.025:.05,.006,.004),PM(0x3a3a34),V(i%5?.022:.01,i*.1,.012));
 [50,100,150,200,250].forEach(h=>NH2.txt(ru,[h+'',h+''],V(-.11,h/100,0),.075));
 const gh=[8,20,60].map((n,i)=>cloud(w,n,ball(.012),0xffd24a,{ei:.8}));const R=Array.from({length:60},()=>[rnd()*6.28,rnd(),.16+.16*rnd()]);
 const steps=[I("Гипофиз балалық шақта өсу гормонын (соматотропин) бөледі","В детстве гипофиз выделяет гормон роста (соматотропин)"),I("Мөлшері қалыпты болса, бой жасына сай өседі","При нормальном количестве рост соответствует возрасту"),I("Аз бөлінсе (гипофункция) – гипофиздік ергежейлілік: бойы 130 см-ден аспайды, ақыл-ойы қалыпты","Мало гормона (гипофункция) – гипофизарная карликовость: рост не выше 130 см, интеллект в норме"),I("Көп бөлінсе (гиперфункция) – гигантизм: бойы 2 метрден асады","Много гормона (гиперфункция) – гигантизм: рост более 2 метров")];
 return out({still:0,lit:.5,focus:{p:V(-.1,1.2,0),d:3.9},view:[0,.03,1],steps,labels:[
  Object.assign(L("Ергежейлілік","Карликовость",NH.anchor(mm[0],V(0,1.3,.15)),mm[0].children.slice(0,2),I("Өсу гормоны жетіспейді. Балалық шақта анықталса, гормонмен емделеді.","Не хватает гормона роста. Если выявить в детстве, лечат гормоном."),-1),{dis:1}),L("Қалыпты бой","Нормальный рост",NH.anchor(mm[1],V(-.03,1.25,.15)),mm[1].children.slice(0,2),null,-1),Object.assign(L("Гигантизм","Гигантизм",NH.anchor(mm[2],V(.05,1.3,.15)),mm[2].children.slice(0,2),I("Өсу гормоны артық. Ересек адамда артық болса – акромегалия: қол-аяғы мен беті ірілейді.","Избыток гормона роста. Если избыток у взрослого – акромегалия: увеличиваются кисти, стопы, черты лица."),1),{dis:1}),L("Гипофиз","Гипофиз",pt[1],[pt[1]],GL.pit[1],1)],
  anim:(p,t)=>{const u=[sm(1.3,2,p),sm(.3,1,p),sm(2.3,3,p)],a=.52;mm.forEach((b,i)=>{b.scale.setScalar(a+(F[i]-a)*u[i])});pt.forEach((m,i)=>m.scale.setScalar(1+.35*Math.sin(t*4+i)));
   gh.forEach((c,i)=>c.each((k,m)=>{const q=R[k],y=(q[1]+t*.09)%1;m.position.set(mm[i].position.x+Math.cos(q[0]+t*.5)*q[2]*mm[i].scale.x*1.1,(1.62-1.5*y)*mm[i].scale.x,.08+Math.sin(q[0]+t*.5)*q[2]*mm[i].scale.x);m.scale.setScalar(Math.sin(y*3.14))}))}},w)}

/* ================= ҚАНТТЫ ДИАБЕТ ================= */
async function diab(g){seed(9);const w=new T.Group();g.add(w);const r=await REAL.load('at_org',{only:['panc']}),pn=r.G.panc,pg=new T.Group();w.add(pg);const c=new T.Box3().setFromObject(pn).getCenter(V());pn.position.copy(c).multiplyScalar(-1);pg.add(pn);pg.scale.setScalar(9.5);pg.position.set(-.75,1.05,-.1);setMat(pn,0x7d5f4c,{r:.55,cc:.3,em:0x6a4416,ei:0});pn.userData.noViv=1;
 const isl=[];for(let i=0;i<9;i++){const x=-.45+i*.11,a=ATP(pn,pg,x);if(a)isl.push(add(w,lump(new T.SphereGeometry(1,20,16),.3,2.4),PM(0x7fb98a,{r:.4,em:0x7fe08a,ei:.1}),a,[.03,.03,.02]))}
 /* қан тамыры: алдыңғы қабырғасы кесілген */
 const X=1.75,mkT=(R,c,o)=>{const q=new T.CylinderGeometry(R,R,X*2,64,1,true,Math.PI*.36,Math.PI*1.28);q.rotateY(Math.PI*.0);q.rotateZ(Math.PI/2);return add(w,q,PM(c,Object.assign({ds:1,r:.5,cc:.4},o||{})),V(0,.18,0))};
 const ves=[mkT(.31,0x5c302a,{r:.7,cc:.2}),mkT(.345,0x70483e,{r:.7,cc:.2})];ves.forEach(m=>m.userData.noViv=1);
 const rb=cloud(w,26,rbcGeo(.075),0xa9241d,{ei:.06}),RR=Array.from({length:26},(_,i)=>[i/26,(rnd()-.5)*.36,(rnd()-.6)*.3,rnd()*6]);
 /* жасушалар */
 const cells=[-1.05,0,1.05].map((x,i)=>{const q=new T.Group();w.add(q);q.position.set(x,-.62,0);const m=add(q,lump(new T.SphereGeometry(1,48,36),.12,1.5),PM(0xd8b59b,{op:.42,r:.2,cc:1}),V(),[.47,.33,.32]);CELLMAT.cell(m);{const n_=sph(q,.1,0x7c4a8c,V(-.12,-.06,-.02));if(n_&&n_.isMesh)CELLMAT.nuc(n_)}for(let k=0;k<5;k++)add(q,new T.SphereGeometry(.035,14,10),PM(0xc9793f,{r:.5}),V(-.3+k*.15,-.17+.05*(k%2),.1),[1.5,.8,.8]);
  const dr=[-.17,.17].map(d=>{const y=.33*Math.sqrt(1-(d/.47)*(d/.47))-.01,h=new T.Group();q.add(h);h.position.set(d,y,.02);const a=add(h,new T.CylinderGeometry(.018,.018,.11,14),PM(0x4f7fae,{r:.35}),V(-.03,0,0)),b=add(h,new T.CylinderGeometry(.018,.018,.11,14),PM(0x4f7fae,{r:.35}),V(.03,0,0)),rc=add(h,new T.TorusGeometry(.03,.012,10,20,Math.PI),PM(0xe3c04f,{r:.35,em:0xffd84d,ei:0}),V(.085,.06,0),null,[0,0,Math.PI]);return {h,a,b,rc}});return {q,m,dr}});
 const D=cells.flatMap(c=>c.dr.map(d=>({d,x:c.q.position.x+d.h.position.x,y:-.62+d.h.position.y,c})));
 const glu=cloud(w,90,new T.CylinderGeometry(.026,.026,.018,6),0xe9eef0,{ei:.35}),GR=Array.from({length:90},()=>[rnd(),(rnd()-.5)*.44,.02+rnd()*.22,rnd(),rnd()*6]);
 const ins=cloud(w,24,new T.IcosahedronGeometry(.026,0),0x7fae8a,{ei:.2}),IR=Array.from({length:24},()=>[rnd(),rnd(),rnd()]);
 const steps=[I("Тамақтан кейін қандағы глюкоза көбейеді, ұйқы безінің аралшықтары инсулин бөледі","После еды глюкозы в крови больше, островки поджелудочной выделяют инсулин"),I("Инсулин – «кілт»: жасуша есігін ашады, глюкоза ішке кіріп, энергия береді","Инсулин – «ключ»: открывает двери клетки, глюкоза входит и даёт энергию"),I("1-тип диабет: аралшық жасушалары бұзылған, инсулин жоқ – глюкоза қанда қалады","Диабет 1 типа: клетки островков разрушены, инсулина нет – глюкоза остаётся в крови"),I("2-тип диабет: инсулин бар, бірақ жасуша оны «сезбейді» (артық салмақ, аз қозғалыс)","Диабет 2 типа: инсулин есть, но клетки его «не чувствуют» (лишний вес, мало движения)"),I("Емдеу: 1-типте инсулин егу; 2-типте дұрыс тамақ, қозғалыс, дәрі","Лечение: при 1 типе – инъекции инсулина; при 2 типе – питание, движение, лекарства")];
 const LB=[L(GL.pan[0][0],GL.pan[0][1],V(-.35,1.12,.15),[pn],GL.pan[1],-1),L("Лангерганс аралшықтары","Островки Лангерганса",isl.length?isl[isl.length>>1].position.clone():V(-.5,1.1,.2),isl,I("Инсулин мен глюкагон бөлетін жасушалар тобы.","Группы клеток, выделяющих инсулин и глюкагон."),1),L("Қан тамыры","Кровеносный сосуд",V(-1.4,.42,.12),ves,null,-1),L("Глюкоза","Глюкоза",V(.9,.2,.2),[glu.im],I("Қалыпты мөлшері: аш қарында 3,3–5,5 ммоль/л.","Норма натощак: 3,3–5,5 ммоль/л."),1),L("Дене жасушасы","Клетка тела",V(1.3,-.7,.2),cells.map(c=>c.m),null,1),L("Глюкоза «есігі»","«Дверь» для глюкозы",V(D[2].x,D[2].y,.06),D.flatMap(d=>[d.d.a,d.d.b]),I("Инсулин рецепторға байланысқанда ғана ашылады.","Открывается, только когда инсулин связан с рецептором."),-1),L("Инсулин рецепторы","Рецептор инсулина",V(D[3].x+.085,D[3].y+.05,.05),D.map(d=>d.d.rc),null,1)];
 return out({still:0,lit:.62,focus:{p:V(0,.18,0),d:4.1},view:[0,.06,1],steps,labels:LB,anim:(p,t)=>{const s0=p<1.5,t1=p>=1.5&&p<2.5,t2=p>=2.5&&p<3.5,ok=p<.6?0:p<1.6?1:p<3.6?0:1,k=ok;
  const f=(1+Math.sin(t*4))/2;isl.forEach((m,i)=>{const dead=t1||(p>=3.5&&i%2);m.material.color.setHex(t1?0x6b5a50:0x7fb98a);m.material.emissiveIntensity=t1?0:.15+.35*f;m.scale.setScalar(1).multiply(m.userData.s0||(m.userData.s0=m.scale.clone())).set(dead&&t1?.018:.03,dead&&t1?.018:.03,.02)});
  rb.each((i,m)=>{const q=RR[i],u=(q[0]+t*.05)%1;m.position.set(-X+2*X*u,.18+q[1],-.06+q[2]*.5);m.rotation.set(q[3]+t*.4,q[3],t*.3+q[3]);m.scale.setScalar(Math.min(1,Math.min(u,1-u)*14))});
  D.forEach((d,i)=>{const o=k?.75+.25*Math.sin(t*2+i):0;d.d.a.position.x=-.022-.03*o;d.d.b.position.x=.022+.03*o;d.d.rc.material.color.setHex(t2?0x7a746a:0xe3c04f);d.d.rc.material.emissiveIntensity=k?.5:0});
  cells.forEach(c=>{c.m.material.color.setHex(0xd8b59b).lerp(C(k?0xf0c07a:0x9a9088),.5)});
  const many=t1||t2?90:p<.6?34+Math.round(50*sm(0,.5,p)):58;glu.each((i,m)=>{if(i>=many)return false;const q=GR[i],go=k&&i%2===0,u=(q[0]+t*(go?.09:.05))%1;m.rotation.set(q[4]+t*.6,q[4],t*.4);if(!go||u<.45){const v=go?u/.45:u,d=D[i%6],x=go?-X+(d.x+X)*v:-X+2*X*v;m.position.set(x,.18+q[1]*(go?1-.0*v:1),q[2]);if(!go)m.scale.setScalar(Math.min(1,Math.min(v,1-v)*14));else m.scale.setScalar(Math.min(1,v*14));return}
   const d=D[i%6],v=(u-.45)/.55,A=V(d.x,.18+q[1],q[2]),B1=V(d.x,d.y+.12,.03),C1=V(d.x,d.y-.1,.02),E=V(d.c.q.position.x+(q[3]-.5)*.5,-.68+q[1]*.3,.1);if(v<.35)m.position.lerpVectors(A,B1,v/.35);else if(v<.6)m.position.lerpVectors(B1,C1,(v-.35)/.25);else m.position.lerpVectors(C1,E,(v-.6)/.4);m.scale.setScalar(v>.85?Math.max(.01,(1-v)/.15):1)});
  ins.each((i,m)=>{if(t1)return false;const q=IR[i],u=(q[0]+t*.1)%1,st0=isl.length?isl[i%isl.length].position:V(-.6,1,.1),d=D[i%6],M=V(st0.x*.6+d.x*.4,.2,.24),E=V(d.x+.085,d.y+.075,.05);if(p>=3.5&&i%2===0){st0.set&&0}if(u<.4)m.position.lerpVectors(st0,M,u/.4);else if(u<.8)m.position.lerpVectors(M,E,(u-.4)/.4);else m.position.copy(E).add(V(0,t2?.05+.08*(u-.8)*5:0,0));m.rotation.set(t+i,t,0);m.scale.setScalar(Math.min(1,u*12,(1-u)*12))})}},w)}
/* ұйқы безі бетінен нүкте */
const RC=new T.Raycaster();function ATP(m,g,x){g.updateMatrixWorld(true);const X=g.position.x+x;for(let y=1.5;y>.6;y-=.03){RC.set(V(X,y,9),V(0,0,-1));const h=RC.intersectObject(m,false)[0];if(h){RC.set(V(X,y-.09,9),V(0,0,-1));const q=RC.intersectObject(m,false)[0]||h;return q.point.clone()}}return null}

MODELS.endo={n:I("Ішкі секреция бездері","Железы внутренней секреции"),view:[0,.05,1],about:I("Эндокриндік бездер гормонды тікелей қанға бөледі. Гормон қанмен тарап, өзіне сезімтал мүшеге ғана әсер етеді.","Эндокринные железы выделяют гормоны прямо в кровь. Гормон разносится кровью и действует только на чувствительные к нему органы."),
 stLabel:I("Орналасуы, жұмысы, аурулары","Расположение, работа, болезни"),stNorm:I("Орналасуы","Расположение"),
 states:[S('work',I("Гормондар қалай жұмыс істейді","Как работают гормоны"),I("Тироксин, адреналин, инсулин: қайда түзіліп, қайда әсер етеді.","Тироксин, адреналин, инсулин: где образуются и на что действуют."),1),
  S('thy',I("Зоб және базедов ауруы","Зоб и базедова болезнь"),I("Қалқанша бездің аз және артық жұмыс істеуі.","Недостаточная и избыточная работа щитовидной железы.")),
  S('gig',I("Гигантизм және ергежейлілік","Гигантизм и карликовость"),I("Гипофиздің өсу гормоны артық немесе аз бөлінсе не болады.","Что бывает при избытке и недостатке гормона роста.")),
  S('diab',I("Қантты диабет","Сахарный диабет"),I("Инсулин жетіспесе немесе жасуша оны сезбесе, қандағы қант көтеріледі.","Если инсулина не хватает или клетки его не чувствуют, сахар в крови растёт."))],
 build:(g,st)=>st==='thy'?thy(g):st==='gig'?gig(g):st==='diab'?diab(g):whole(g,st)};
})();

/* Жасуша / молекула / генетика процестері: митоз, мейоз, фермент, мембрана, будандастыру, биотехнология, бұлшықет */
(function(){
const {T,V,C,PM,add,sph,cyl,tube,sm,L,rnd,seed}=NH;const {cl,st,ez,lerp,lv,txt,arrow,carrow,op,flow,mv,cellBall,bounds,lg,tr}=NH2;
const Y=V(0,1,0);
function stretch(m,a,b){const d=b.clone().sub(a);const l=Math.max(1e-4,d.length());m.position.copy(a).add(b).multiplyScalar(.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(Y,d.normalize())}
function fiber(g,c,r,o){const m=add(g,new T.CylinderGeometry(r||.012,r||.012,1,6),PM(c,Object.assign({r:.4,em:c,ei:.4,op:.75},o||{})));return m}
/* хроматида: 2 иықты (үстіңгі қысқа, астыңғы ұзын) */
function chromatid(g,len,col){const gr=new T.Group();g.add(gr);const r=.1;const up=len*.32,dn=len*.68;const m1=PM(col,{r:.35,cc:.6}),m2=PM(col,{r:.35,cc:.6});
 const a=new T.Mesh(new T.CylinderGeometry(r,r,up,16),m1);a.position.y=up/2;const ac=new T.Mesh(new T.SphereGeometry(r,16,10),m1);ac.position.y=up;
 const b=new T.Mesh(new T.CylinderGeometry(r,r,dn,16),m2);b.position.y=-dn/2;const bc=new T.Mesh(new T.SphereGeometry(r,16,10),m2);bc.position.y=-dn;gr.add(a,ac,b,bc);
 const ce=new T.Mesh(new T.SphereGeometry(r*1.15,14,10),PM(0xfff3b0,{r:.4}));gr.add(ce);gr.userData={m1,m2,col};return gr}
function chromatin(g,c,n,R){const ts=[];for(let k=0;k<n;k++){const pts=[];let p=V((rnd()-.5)*R,(rnd()-.5)*R,(rnd()-.5)*R);for(let i=0;i<9;i++){pts.push(p.clone());p.add(V((rnd()-.5)*.5,(rnd()-.5)*.5,(rnd()-.5)*.5));if(p.length()>R*.85)p.multiplyScalar(.7)}ts.push(tube(g,pts,.025,c,{r:.4},40,6))}return ts}

/* ================= МИТОЗ ================= */
const CH=[{len:.8,c:0xff4d6d},{len:.8,c:0xff9f1c},{len:.5,c:0x3a86ff},{len:.5,c:0x2ec4b6}];
MODELS.mitosis={n:['Митоз','Митоз'],view:[.05,.25,1],
 about:['Митоз – соматикалық жасушаның бөлінуі. Аналық жасушадан хромосома жиынтығы бірдей (2n) екі жасуша түзіледі. Мысалда 2n = 4.','Митоз – деление соматической клетки. Из материнской клетки образуются две клетки с одинаковым набором хромосом (2n). В примере 2n = 4.'],
 steps:[['Интерфаза: жасуша өседі, S-кезеңде ДНҚ екі еселенеді (G₁ → S → G₂)','Интерфаза: клетка растёт, в S-периоде ДНК удваивается (G₁ → S → G₂)'],['Профаза: хромосомалар спиральданып қысқарады, ядро қабықшасы ериді, бөліну ұршығы түзіледі','Профаза: хромосомы спирализуются, ядерная оболочка растворяется, образуется веретено деления'],['Метафаза: хромосомалар экватор жазықтығына тізіледі, ұршық жіпшелері центромераларға бекиді','Метафаза: хромосомы выстраиваются в плоскости экватора, нити веретена прикрепляются к центромерам'],['Анафаза: апалы-сіңлілі хроматидалар ажырап, полюстерге тартылады','Анафаза: сестринские хроматиды расходятся к полюсам'],['Телофаза: екі жаңа ядро түзіледі, цитоплазма бөлінеді (цитокинез) – 2 жасуша, әрқайсысында 2n','Телофаза: образуются два ядра, цитоплазма делится (цитокинез) – 2 клетки, в каждой 2n']],
 build(g){seed(21);const cell=cellBall(g,2.25,0x8ecae6,V(0,0,0));const nuc=sph(g,1.15,0xb197fc,V(0,0,0),null,{op:.3,r:.2});nuc.material.depthWrite=false;const nl=sph(g,.25,0x7048e8,V(.35,.3,.2),null,{op:.9});
  const chr=new T.Group();g.add(chr);const ctn=chromatin(chr,0xff8fa3,7,1.1).concat(chromatin(chr,0x74c0fc,5,1.1));
  const d1=cellBall(g,1.35,0x8ecae6,V(-1.45,0,0)),d2=cellBall(g,1.35,0x8ecae6,V(1.45,0,0));const n1=sph(g,.62,0xb197fc,V(-1.75,0,0),null,{op:.3}),n2=sph(g,.62,0xb197fc,V(1.75,0,0),null,{op:.3});
  const cen=[-1,1].map(s=>{const c=new T.Group();g.add(c);[0,1].forEach(k=>{const m=add(c,new T.CylinderGeometry(.06,.06,.28,10),PM(0x2b2d42,{r:.4}));m.rotation.set(k*Math.PI/2,0,0)});c.position.set(s*.4,1.0,0);return c});
  const cs=[];const start=[V(-.5,.35,.2),V(.4,-.3,-.25),V(.2,.5,-.1),V(-.3,-.45,.3)];
  CH.forEach((h,k)=>{const pair=[0,1].map(j=>{const c=chromatid(g,h.len,h.c);return c});cs.push({h,pair,st:start[k],my:[1.15,.35,-.35,-1.0][k]})});
  const fib=[];cs.forEach(c=>c.pair.forEach(()=>{fib.push(fiber(g,0x9be7c4))}));const astr=[];[-1,1].forEach(s=>{for(let i=0;i<10;i++){const a=i/10*6.28;const f=fiber(g,0x9be7c4,.008);f.userData={s,a};astr.push(f)}});
  const fur=add(g,new T.TorusGeometry(2.0,.05,10,64),PM(0x0096c7,{op:.0}),V(0,0,0),null,[0,Math.PI/2,0]);
  const res={steps:this.steps,labels:[L('Жасуша мембранасы','Клеточная мембрана',V(-1.2,1.8,.6),cell),L('Ядро, ядрошық','Ядро, ядрышко',V(.35,.3,.2),[nuc,nl],null,0,0),L('Хроматин (ДНҚ жіпшелері)','Хроматин (нити ДНК)',V(-.3,-.3,.3),ctn,null,0,0),L('Центриольдер','Центриоли',cen[1],cen,['Бөліну ұршығын түзеді.','Образуют веретено деления.'],1),L('Хромосома (2 хроматида)','Хромосома (2 хроматиды)',cs[0].pair[0],cs[0].pair.concat(cs[1].pair),['Центромерамен жалғасқан екі хроматида.','Две хроматиды, соединённые центромерой.'],1,2),L('Экватор жазықтығы','Плоскость экватора',V(0,-1.6,0),null,null,2,2),L('Ұршық жіпшелері','Нити веретена',V(.9,.6,0),fib,null,1,3),L('Жас ядролар','Новые ядра',V(-1.75,0,.5),[n1,n2],null,4)]};
  res.anim=(p,t)=>{const s0=st(p,0),s1=st(p,1),s2=st(p,2),s3=st(p,3),s4=st(p,4);
   op(nuc,p<1?1:1-ez(cl(s1*1.5)));op(nl,p<1?1:1-ez(cl(s1*2)));ctn.forEach(m=>op(m,p<1?1:1-ez(cl(s1*1.6))));ctn.forEach((m,i)=>{m.scale.setScalar(1+(p<1?.08*Math.sin(t*2+i):0))});
   const poleX=lerp(.4,2.0,ez(cl(s1*1.3)));cen[0].position.set(-poleX,lerp(1.0,0,ez(s1)),0);cen[1].position.set(poleX,lerp(1.0,0,ez(s1)),0);cen.forEach(c=>c.visible=p<4.5);
   op(cell,p<4?1:1-ez(cl(s4*1.6)));[d1,d2,n1,n2].forEach(m=>op(m,p<4?0:ez(cl(s4*1.6-.2))));
   fur.visible=p>=3.5&&p<4.6;if(fur.visible){fur.material.opacity=.8;const k=p<4?ez((p-3.5)*2):1-ez(cl(s4*1.6));fur.scale.setScalar(lerp(1,.35,k))}
   cell.scale.set(p<3?1:lerp(1,1.25,ez(cl(s3+s4))),1,1);
   let fi=0;cs.forEach((c,k)=>{c.pair.forEach((m,j)=>{const sgn=j?1:-1;let pos,sc;
     const pPro=c.st.clone().add(V(sgn*.11,0,0)),pMet=V(sgn*.11,c.my,0),pAna=V(sgn*1.55,c.my*.75,0),pTel=V(sgn*1.75,c.my*.55,0);
     if(p<1){pos=pPro;sc=0}else if(p<2){pos=pPro;sc=ez(cl(s1*1.4))}else if(p<3){pos=lv(pPro,pMet,ez(cl(s2*1.4)));sc=1}else if(p<4){pos=lv(pMet,pAna,ez(cl(s3*1.2)));sc=1}else{pos=lv(pAna,pTel,ez(s4));sc=lerp(1,.75,ez(s4))}
     m.position.copy(pos);m.scale.set(lerp(.3,1,sc),lerp(.2,1,sc),lerp(.3,1,sc));m.visible=p>=1;m.rotation.z=p>=3&&p<4.5?sgn*-.25*Math.sin(Math.PI*cl(s3)):0;
     const f=fib[fi++];const pole=V(sgn*poleX,0,0);f.visible=p>=1.6&&p<4.2;if(f.visible){stretch(f,pole,pos);f.material.opacity=.7}})});
   astr.forEach(f=>{const {s,a}=f.userData;const pole=V(s*poleX,cen[0].position.y,0);f.visible=p>=1.2&&p<4.4;if(f.visible)stretch(f,pole,pole.clone().add(V(s*.45,Math.cos(a)*.45,Math.sin(a)*.45)))})};
  return res}};

/* ================= МЕЙОЗ ================= */
MODELS.meiosis={n:['Мейоз','Мейоз'],view:[.05,.25,1],
 about:['Мейоз – жыныс жасушаларының (гаметалардың) түзілуі. Екі бөліну нәтижесінде бір диплоид (2n) жасушадан 4 гаплоид (n) жасуша түзіледі. Айқасу (кроссинговер) тұқым қуалау өзгергіштігін арттырады.','Мейоз – образование половых клеток (гамет). В результате двух делений из одной диплоидной (2n) клетки образуются 4 гаплоидные (n). Кроссинговер увеличивает наследственную изменчивость.'],
 steps:[['Интерфаза: ДНҚ екі еселенеді (2n, әр хромосома 2 хроматидалы)','Интерфаза: ДНК удваивается (2n, каждая хромосома из 2 хроматид)'],['І профаза: гомологты хромосомалар жұптасады (коньюгация) және бөліктерімен алмасады – кроссинговер','Профаза I: гомологичные хромосомы конъюгируют и обмениваются участками – кроссинговер'],['І метафаза: гомологтар жұбы (бивалент) экваторға тізіледі','Метафаза I: пары гомологов (биваленты) выстраиваются на экваторе'],['І анафаза: гомологты хромосомалар (хроматидалар емес!) полюстерге ажырайды','Анафаза I: к полюсам расходятся гомологичные хромосомы (не хроматиды!)'],['І телофаза: 2 жасуша, әрқайсысында n хромосома (2 хроматидалы)','Телофаза I: 2 клетки, в каждой n хромосом (по 2 хроматиды)'],['ІІ бөліну (митоз сияқты): хроматидалар ажырайды','Деление II (как митоз): расходятся хроматиды'],['Нәтиже: 4 гаплоид (n) жасуша – гаметалар, генетикалық құрамы әртүрлі','Итог: 4 гаплоидные (n) клетки – гаметы с разным генетическим составом']],
 build(g){seed(22);const cell=cellBall(g,2.3,0xffc8dd,V(0,0,0));const nuc=sph(g,1.15,0xcdb4db,V(0,0,0),null,{op:.3});nuc.material.depthWrite=false;
  const c2=[-1,1].map(s=>cellBall(g,1.4,0xffc8dd,V(s*1.75,0,0)));const c4=[];[-1,1].forEach(s=>[-1,1].forEach(u=>c4.push(cellBall(g,.82,0xffafcc,V(s*1.75,u*1.05,0)))));
  const cs=[];const H=[[0,0xff4d6d,1.1],[0,0x4dabf7,1.1],[1,0xff4d6d,.65],[1,0x4dabf7,.65]];// [жұп, түс (ана/әке), ұзындық]
  H.forEach((h,k)=>{const pair=[0,1].map(()=>chromatid(g,h[2],h[1]));cs.push({pr:h[0],side:k%2?1:-1,len:h[2],c:h[1],pair,st:V((rnd()-.5)*1.1,(rnd()-.5)*1.1,(rnd()-.5)*.6)})});
  const fib=[];cs.forEach(c=>c.pair.forEach(()=>fib.push(fiber(g,0x9be7c4))));const CO=0xffd166;
  const res={steps:this.steps,labels:[L('Ядро','Ядро',V(.6,.7,.3),nuc,null,0,0),L('Гомологты хромосомалар (анадан / әкеден)','Гомологичные хромосомы (от матери / от отца)',cs[0].pair[0],cs[0].pair.concat(cs[1].pair),['Пішіні мен гендер жиынтығы бірдей, бірі – анадан, бірі – әкеден.','Одинаковы по форме и набору генов: одна от матери, другая от отца.'],1,3),L('Кроссинговер (айқасу)','Кроссинговер',V(0,-.3,.4),null,['Гомологтар арасында бөліктер алмасуы – жаңа гендер үйлесімі.','Обмен участками между гомологами – новые сочетания генов.'],1,1),L('Бивалент экваторда','Бивалент на экваторе',V(0,.4,0),null,null,2,2),L('2 жасуша (n, хромосомалар 2 хроматидалы)','2 клетки (n, хромосомы двухроматидные)',V(-1.75,1.3,.3),c2,null,4,4),L('4 гамета (n)','4 гаметы (n)',V(1.75,1.9,.3),c4,['Ұрықтануда n + n = 2n қалпына келеді.','При оплодотворении n + n = 2n восстанавливается.'],6)]};
  res.anim=(p,t)=>{const s=i=>st(p,i);op(nuc,p<1?1:1-ez(cl(s(1)*1.5)));op(cell,p<4?1:1-ez(s(4)));c2.forEach(m=>op(m,p<4?0:p<5.5?ez(s(4)):1-ez(cl((p-5.5)*2))));c4.forEach(m=>op(m,p<5.5?0:ez(cl((p-5.5)*2))));
   let fi=0;cs.forEach((c,k)=>{const yb=(c.pr-.5)*1.2;c.pair.forEach((m,j)=>{const sg=j?1:-1;let pos,sc=1;const side=c.side;
    const pS=c.st.clone().add(V(sg*.11,0,0)),pPair=V(side*.14+sg*.1*side,yb,0)/*жұптасу*/,pMet=V(side*.3+sg*.1,yb,0),pAna=V(side*1.6+sg*.1,yb*.8,0),pTel=V(side*1.75+sg*.1,yb*.7,0);
    // ІІ бөліну: жасуша центрі (side*1.75), хроматидалар жоғары/төмен ажырайды
    const pMII=V(side*1.75+sg*.1,yb*.7,0),pAII=V(side*1.75+(c.pr-.5)*.4,sg*1.05+(c.pr-.5)*.25,0);
    if(p<1){pos=pS;sc=0}else if(p<2){pos=lv(pS,pPair,ez(cl(s(1)*1.3)));sc=ez(cl(s(1)*2))}else if(p<3){pos=lv(pPair,pMet,ez(s(2)))}else if(p<4){pos=lv(pMet,pAna,ez(s(3)))}else if(p<5){pos=lv(pAna,pTel,ez(s(4)))}else if(p<6){pos=lv(pMII,pAII,ez(cl(s(5)*1.2)))}else{pos=pAII;sc=.8}
    m.position.copy(pos);m.scale.set(lerp(.3,1,sc),lerp(.2,1,sc),lerp(.3,1,sc));m.visible=p>=1;m.rotation.z=p>=5&&p<6?0:0;
    /* кроссинговер: ішкі хроматидалардың төменгі иықтары түс алмасады */
    const inner=(side<0&&j===1)||(side>0&&j===0);const sw=p>=1.6&&inner;m.userData.m2.color.setHex(sw?(c.c===0xff4d6d?0x4dabf7:0xff4d6d):c.c);if(sw&&p<2){m.userData.m2.emissive.setHex(CO);m.userData.m2.emissiveIntensity=.4+.3*Math.sin(t*8)}else{m.userData.m2.emissiveIntensity=0}
    const f=fib[fi++];const pole=p<5?V(side*2.05,0,0):V(side*1.75,sg*1.35,0);f.visible=(p>=2&&p<4.3)||(p>=5&&p<5.95);if(f.visible)stretch(f,pole,pos)})})};
  return res}};

/* ================= ФЕРМЕНТ (кілт–құлып) ================= */
function blob(R0,a0,w,dep,N,seedv){const pts=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2;let R=R0*(1+.06*Math.sin(3*a+seedv)+.04*Math.cos(5*a));const da=Math.atan2(Math.sin(a-a0),Math.cos(a-a0));if(Math.abs(da)<w){const d=1-Math.abs(da)/w;R*=1-dep*d}pts.push(new T.Vector2(Math.cos(a)*R,Math.sin(a)*R))}return new T.Shape(pts)}
const EX={depth:.8,bevelEnabled:true,bevelThickness:.25,bevelSize:.22,bevelSegments:5,curveSegments:2};
MODELS.enzyme={n:['Ферменттің әсер ету механизмі','Механизм действия фермента'],view:[0,.15,1],
 about:['Фермент – биологиялық катализатор (ақуыз). Субстрат ферменттің белсенді орталығына «кілт құлыпқа» сәйкес келгендей енеді. Реакциядан кейін фермент өзгермейді.','Фермент – биологический катализатор (белок). Субстрат входит в активный центр, как «ключ в замок». После реакции фермент не изменяется.'],
 states:[{id:'den',n:['Температура / pH әсері','Влияние температуры / pH'],d:['Оптимум 37 °C (пепсин – pH 2, амилаза – pH 7). Қатты қызғанда ақуыз денатурацияланады: белсенді орталық пішіні бұзылып, субстрат сыймайды.','Оптимум 37 °C (пепсин – pH 2, амилаза – pH 7). При сильном нагреве белок денатурирует: форма активного центра нарушается, субстрат не подходит.'],v:1}],
 steps:[['Фермент пен субстрат: белсенді орталық – ферменттің ойығы','Фермент и субстрат: активный центр – углубление фермента'],['Субстрат белсенді орталыққа дәл сәйкес келеді («кілт–құлып»)','Субстрат точно подходит к активному центру («ключ–замок»)'],['Фермент–субстрат кешені: байланыс үзіледі','Фермент-субстратный комплекс: связь разрывается'],['Өнімдер бөлініп шығады','Продукты высвобождаются'],['Фермент өзгермеді – келесі субстратпен қайта әрекеттеседі','Фермент не изменился – реагирует со следующим субстратом']],
 build(g,st0){seed(23);const den=st0==='den';const N=160,a0=Math.PI/2;
  const enz=add(g,new T.ExtrudeGeometry(blob(1.7,a0,.42,.56,N,0),EX),PM(0x5e60ce,{r:.35,cc:.8}),V(0,-.6,-.4));const enzB=add(g,new T.ExtrudeGeometry(blob(1.75,a0+.5,.16,.3,N,1.3),EX),PM(0xb5179e,{r:.5,cc:.3}),V(0,-.6,-.4));enzB.visible=false;
  const R=1.7,ap=V(0,-.6+R*(1-.56),0);const rimL=V(Math.cos(a0+.42)*R,-.6+Math.sin(a0+.42)*R,0),rimR=V(Math.cos(a0-.42)*R,-.6+Math.sin(a0-.42)*R,0);
  const sub=new T.Group();g.add(sub);const mk=(pts,c)=>{const sh=new T.Shape(pts.map(p=>new T.Vector2(p.x,p.y)));const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:true,bevelThickness:.12,bevelSize:.08,bevelSegments:3}),PM(c,{r:.35,cc:.8}));m.position.z=-.3;return m};
  const k=.9,cx=ap.clone(),top=V(0,rimL.y+.35,0);const half=[mk([V(0,0),V(rimL.x*k,rimL.y-ap.y+.35),V(0,rimL.y-ap.y+.35)].map(p=>V(p.x,p.y,0)),0x2ec4b6),mk([V(0,0),V(0,rimR.y-ap.y+.35),V(rimR.x*k,rimR.y-ap.y+.35)].map(p=>V(p.x,p.y,0)),0xff9f1c)];
  const pa=new T.Group(),pb=new T.Group();sub.add(pa,pb);pa.add(half[0]);pb.add(half[1]);const bond=add(sub,new T.CylinderGeometry(.06,.06,1.2,10),PM(0xffffff,{em:0xffffff,ei:.6}),V(0,.75,.05));
  const sub2=sub.clone(true);g.add(sub2);
  const heat=txt(g,'t° ↑ 60 °C',V(2.6,2.2,0),.45,{bg:'#e63946dd'});const opt=txt(g,'37 °C',V(2.6,2.2,0),.45,{bg:'#2b9348dd'});
  const flames=[];for(let i=0;i<6;i++)flames.push(add(g,new T.ConeGeometry(.12,.45,12),PM(0xff7b00,{em:0xff5400,ei:1.2,op:.85}),V(-1.5+i*.6,-2.9,0)));
  const S0=V(-3.4,2.6,0),SA=V(0,ap.y-.12,.35),SO=V(0,4.0,0);
  const steps=den?[['37 °C – оптимум: субстрат белсенді орталыққа сыяды, реакция жүреді','37 °C – оптимум: субстрат входит в активный центр, реакция идёт'],['Температура көтеріледі (немесе pH өзгереді)','Температура растёт (или меняется pH)'],['Ақуыздың кеңістіктік құрылымы бұзылады – денатурация','Нарушается пространственная структура белка – денатурация'],['Белсенді орталық пішіні өзгерді – субстрат сыймайды, реакция тоқтайды','Форма активного центра изменилась – субстрат не подходит, реакция остановилась']]:this.steps;
  const res={steps,labels:[L('Фермент (ақуыз)','Фермент (белок)',V(-1.1,-1.3,.5),enz,['Катализатор: реакцияны миллиондаған есе жылдамдатады.','Катализатор: ускоряет реакцию в миллионы раз.']),L('Белсенді орталық','Активный центр',V(0,ap.y+.4,.5),null,['Тек белгілі бір субстратқа сәйкес пішін.','Форма подходит только к определённому субстрату.']),L('Субстрат','Субстрат',pa,[half[0],half[1]]),L('Өнімдер','Продукты',pb,null,null,3,4)]};
  res.anim=(p,t)=>{heat.visible=den&&p>=1;opt.visible=den&&p<1;flames.forEach((f,i)=>{f.visible=den&&p>=1;f.scale.y=1+.25*Math.sin(t*10+i)});
   if(!den){op(enz,1);enzB.visible=false;sub2.visible=p>=4;
    if(p<1)mv(sub,S0,SA.clone().add(V(0,1.3,0)),ez(p));else if(p<2)mv(sub,SA.clone().add(V(0,1.3,0)),SA,st(p,1));else sub.position.copy(SA);
    sub.rotation.z=p<1?(1-ez(p))*.8:0;bond.visible=p<2.5;bond.material.emissiveIntensity=p>=2?.6+.5*Math.sin(t*14):.6;
    const s3=st(p,3,1.2);pa.position.set(-2.2*ez(s3),1.6*ez(s3),0);pb.position.set(2.2*ez(s3),1.6*ez(s3),0);pa.rotation.z=.6*ez(s3);pb.rotation.z=-.6*ez(s3);
    enz.material.emissive.setHex(0x9d4edd);enz.material.emissiveIntensity=p>=1.6&&p<3?.25+.15*Math.sin(t*8):.05;
    if(p>=4){mv(sub2,S0,SA.clone().add(V(0,.2,0)),st(p,4,.7));sub2.rotation.z=0}}
   else{sub2.visible=false;const dn=ez(cl((p-1.3)/1.4));op(enz,1-dn);op(enzB,dn);enz.rotation.z=enzB.rotation.z=p>=1&&p<3?.04*Math.sin(t*20)*(1-Math.abs(dn-.5)*2):0;enz.material.emissive.setHex(0xff4d6d);enz.material.emissiveIntensity=p>=1?.15:0;
    pa.position.set(0,0,0);pb.position.set(0,0,0);bond.visible=true;
    if(p<1){mv(sub,S0,SA,ez(cl(p*1.4)));sub.rotation.z=0}else if(p<3){sub.position.copy(SA.clone().lerp(SA.clone().add(V(-1.6,2.2,0)),ez(cl(p-1))))}else{const w=Math.sin(t*3)*.25;sub.position.set(-1.6+w,ap.y+2.2+.25*Math.sin(t*2),0);sub.rotation.z=w}}};
  return res}};

/* ================= МЕМБРАНА АРҚЫЛЫ ТАСЫМАЛ ================= */
MODELS.membrane={n:['Мембрана арқылы тасымал','Транспорт через мембрану'],view:[.0,.28,1],
 about:['Плазмалық мембрана – фосфолипидті қос қабат пен ақуыздар. Пассивті тасымал (диффузия, осмос) концентрация бойымен энергиясыз жүреді; белсенді тасымал концентрацияға қарсы, АТФ энергиясымен жүреді.','Плазматическая мембрана – двойной слой фосфолипидов с белками. Пассивный транспорт (диффузия, осмос) идёт по градиенту концентрации без затрат энергии; активный – против градиента с затратой АТФ.'],
 steps:[['Мембрана: фосфолипидті қос қабат (гидрофильді бастары сыртта, гидрофобты құйрықтары ішінде) және ақуыздар','Мембрана: двойной слой фосфолипидов (гидрофильные головки снаружи, гидрофобные хвосты внутри) и белки'],['Жай диффузия: O₂, CO₂ концентрациясы жоғары жерден төменге, энергиясыз өтеді','Простая диффузия: O₂, CO₂ идут из области высокой концентрации в низкую без затрат энергии'],['Жеңілдетілген диффузия: глюкоза арна-ақуыз арқылы концентрация бойымен өтеді','Облегчённая диффузия: глюкоза проходит через белок-канал по градиенту'],['Осмос: су молекулалары аквапорин арқылы өтеді','Осмос: молекулы воды проходят через аквапорины'],['Белсенді тасымал: Na⁺ иондары тасымалдаушы ақуыз арқылы концентрацияға ҚАРСЫ, АТФ энергиясымен айдалады','Активный транспорт: ионы Na⁺ перекачиваются белком-переносчиком ПРОТИВ градиента за счёт энергии АТФ']],
 build(g){seed(24);const W=7,D=3.2,sp=.3;const prot=[{p:V(-1.6,0,0),r:.55},{p:V(.4,0,.3),r:.45},{p:V(2.2,0,-.2),r:.6}];
  const pos=[];for(let x=-W/2;x<=W/2;x+=sp)for(let z=-D/2;z<=D/2;z+=sp){if(prot.some(q=>Math.hypot(x-q.p.x,z-q.p.z)<q.r+.12))continue;pos.push([x,z])}
  const hm=new T.InstancedMesh(new T.SphereGeometry(.13,14,10),PM(0xffb703,{r:.4,em:0xffb703,ei:.08}),pos.length*2),tm=new T.InstancedMesh(new T.CylinderGeometry(.03,.03,.5,6),PM(0xfde68a,{r:.6}),pos.length*4);
  const M4=new T.Matrix4();let hi=0,ti=0;pos.forEach(([x,z])=>{[1,-1].forEach(s=>{M4.makeTranslation(x,s*.62,z);hm.setMatrixAt(hi++,M4);[-.05,.05].forEach(o=>{M4.makeTranslation(x+o,s*.3,z);tm.setMatrixAt(ti++,M4)})})});g.add(hm,tm);
  const ch=add(g,new T.LatheGeometry([new T.Vector2(.22,-.85),new T.Vector2(.5,-.8),new T.Vector2(.55,0),new T.Vector2(.5,.8),new T.Vector2(.22,.85),new T.Vector2(.2,0),new T.Vector2(.22,-.85)],32),PM(0x06d6a0,{r:.35,cc:.6}),prot[0].p);
  const aq=add(g,new T.LatheGeometry([new T.Vector2(.12,-.85),new T.Vector2(.42,-.8),new T.Vector2(.45,0),new T.Vector2(.42,.8),new T.Vector2(.12,.85),new T.Vector2(.1,0),new T.Vector2(.12,-.85)],28),PM(0x4cc9f0,{r:.35,cc:.6}),prot[1].p);
  const pu=sph(g,.62,0xef476f,prot[2].p,[1,1.45,1],{r:.35,cc:.6});const atp=sph(g,.16,0xffd60a,V(2.2,-1.2,.7),null,{em:0xffd60a,ei:.8});const atpT=txt(g,'АТФ',V(2.7,-1.25,.7),.32,{bg:'#b08900dd'});
  bounds(g,7.2,4.8,3.2);const top=txt(g,['Жасушадан тыс','Снаружи клетки'],V(-2.6,2.3,0),.3,{bg:'#0b525bcc'}),bot=txt(g,'Цитоплазма',V(-2.6,-2.1,0),.3,{bg:'#5a189acc'});
  const R=(a,b)=>a+rnd()*(b-a);const P=(n,c,r,fn)=>{const a=[];for(let i=0;i<n;i++){const m=sph(g,r,c,V(),null,{em:c,ei:.35});m.userData=fn(i);a.push(m)}return a};
  const o2=P(16,0xff5d5d,.09,i=>({x:R(-3.3,3.3),z:R(-1.4,1.4),ph:rnd(),pass:i<6}));const glu=P(8,0xffd166,.13,i=>({ph:rnd(),pass:i<5,x:R(-3,-.6),z:R(-1.3,1.3)}));const wa=P(10,0x48cae4,.08,i=>({ph:rnd(),pass:i<6,x:R(-.8,1.5),z:R(-1.3,1.3)}));const na=P(9,0xb5179e,.11,i=>({ph:rnd(),x:R(1.2,3.3),z:R(-1.3,1.3),pass:i<4}));
  const res={steps:this.steps,labels:[L('Фосфолипидтің гидрофильді басы','Гидрофильная головка фосфолипида',V(-3,.62,1.4),hm),L('Гидрофобты құйрықтар','Гидрофобные хвосты',V(-3.2,0,1.5),tm),L('Арна-ақуыз','Белок-канал',V(-1.6,.9,0),ch,['Белгілі бір молекуланы концентрация бойымен өткізеді.','Пропускает определённые молекулы по градиенту.']),L('Аквапорин (су арнасы)','Аквапорин (водный канал)',V(.4,.95,.3),aq),L('Тасымалдаушы ақуыз (сорғы)','Белок-переносчик (насос)',V(2.2,1.0,-.2),pu,['АТФ энергиясын жұмсайды.','Расходует энергию АТФ.']),L('O₂ / CO₂','O₂ / CO₂',o2[0],o2,null,1,1),L('Глюкоза','Глюкоза',glu[0],glu,null,2,2),L('Су (H₂O)','Вода (H₂O)',wa[0],wa,null,3,3),L('Na⁺ иондары','Ионы Na⁺',na[0],na,null,4,4)]};
  const hi_=(m,x,z,y)=>m.position.set(x,y,z);
  res.anim=(p,t)=>{const on=i=>p>=i&&p<i+1;
   o2.forEach(m=>{const u=m.userData;m.visible=on(1);if(!m.visible)return;const f=(t*.25+u.ph)%1;if(u.pass)hi_(m,u.x+.2*Math.sin(t+u.ph*6),u.z,lerp(2.0,-1.9,f));else hi_(m,u.x+.3*Math.sin(t*.8+u.ph*9),u.z+.2*Math.cos(t+u.ph*5),1.2+.6*Math.sin(t*.7+u.ph*7))});
   glu.forEach(m=>{const u=m.userData;m.visible=on(2);if(!m.visible)return;const f=(t*.22+u.ph)%1;if(u.pass){const a=V(u.x,1.9,u.z),b=V(-1.6,1.0,0),c=V(-1.6,-1.0,0),d=V(-1.6+(u.ph-.5)*2,-1.9,(u.ph-.5));m.position.copy(f<.4?lv(a,b,f/.4):f<.6?lv(b,c,(f-.4)/.2):lv(c,d,(f-.6)/.4))}else hi_(m,u.x+.3*Math.sin(t+u.ph*9),u.z,1.3+.5*Math.sin(t*.6+u.ph*7))});
   wa.forEach(m=>{const u=m.userData;m.visible=on(3);if(!m.visible)return;const f=(t*.3+u.ph)%1;if(u.pass){const a=V(u.x,1.9,u.z),b=V(.4,.95,.3),c=V(.4,-.95,.3),d=V(.4+(u.ph-.5)*2,-1.9,.3);m.position.copy(f<.4?lv(a,b,f/.4):f<.6?lv(b,c,(f-.4)/.2):lv(c,d,(f-.6)/.4))}else hi_(m,u.x+.3*Math.sin(t+u.ph*9),u.z,1.3+.5*Math.sin(t*.6+u.ph*7))});
   na.forEach((m,i)=>{const u=m.userData;m.visible=on(4);if(!m.visible)return;if(u.pass){const f=(t*.25+i/4)%1;const a=V(2.2+(u.ph-.5),-1.8,u.z*.5),b=V(2.2,-.6,-.2),c=V(2.2,.6,-.2),d=V(u.x,1.7,u.z);m.position.copy(f<.35?lv(a,b,f/.35):f<.6?lv(b,c,(f-.35)/.25):lv(c,d,(f-.6)/.4))}else hi_(m,u.x+.3*Math.sin(t+u.ph*9),u.z,1.4+.4*Math.sin(t*.6+u.ph*7))});
   atp.visible=atpT.visible=on(4);if(atp.visible){const f=(t*.25)%1;atp.position.set(2.2+.5*(1-f),-1.2+.5*f,.7);atp.scale.setScalar(f<.5?1:1-((f-.5)*2))}
   pu.material.emissive.setHex(0xff4d6d);pu.material.emissiveIntensity=on(4)?.2+.2*Math.sin(t*6):0;pu.scale.set(1,1.45+(on(4)?.08*Math.sin(t*6):0),1);
   ch.material.emissive.setHex(0x06d6a0);ch.material.emissiveIntensity=on(2)?.3:0;aq.material.emissive.setHex(0x4cc9f0);aq.material.emissiveIntensity=on(3)?.3:0;hm.material.emissiveIntensity=p<1?.25+.1*Math.sin(t*4):.08};
  return res}};

/* ================= БУДАНДАСТЫРУ (Мендель, генетика) ================= */
function wrinkled(r){const g=new T.SphereGeometry(r,48,32),p=g.attributes.position,v=V(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=NH.noise(v.x*6,v.y*6,v.z*6);v.multiplyScalar(1-.18*Math.abs(n-.5)*2);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
function pea(g,p,s,yellow,smooth){const m=add(g,smooth===false?wrinkled(.32):new T.SphereGeometry(.32,32,24),PM(yellow?0xffd60a:0x70e000,{r:.35,cc:.8}),p);m.scale.setScalar(s||1);return m}
function bloom(g,p,s,c){const gr=new T.Group();g.add(gr);gr.position.copy(p);gr.scale.setScalar(s||1);for(let i=0;i<5;i++){const a=i/5*6.28;const pe=sph(gr,.2,c,V(Math.cos(a)*.22,Math.sin(a)*.22,0),[1,.65,.35],{r:.4});pe.rotation.z=a}sph(gr,.1,0xffd60a,V(0,0,.06));return gr}
function drop(g,p,s,c){const gr=new T.Group();g.add(gr);gr.position.copy(p);gr.scale.setScalar(s||1);sph(gr,.25,c,V(0,0,0),null,{r:.25,cc:1});add(gr,new T.ConeGeometry(.22,.4,24),PM(c,{r:.25,cc:1}),V(0,.3,0));return gr}
function person(g,p,s,c){const gr=new T.Group();g.add(gr);gr.position.copy(p);gr.scale.setScalar(s||1);sph(gr,.16,0xffd6a5,V(0,.42,0));add(gr,new T.CylinderGeometry(.13,.24,.55,20),PM(c,{r:.4}),V(0,0,0));return gr}
const GX={
 '':{t:['Моногибридті будандастыру (Мендельдің І және ІІ заңы)','Моногибридное скрещивание (I и II законы Менделя)'],P:[['AA',1],['aa',0]],F1:['Aa',1],gam:['A','a'],grid:[['AA',1],['Aa',1],['Aa',1],['aa',0]],ratio:['Фенотип 3 : 1  ·  Генотип 1 : 2 : 1','Фенотип 3 : 1  ·  Генотип 1 : 2 : 1'],kind:'pea'},
 di:{t:['Дигибридті будандастыру (Мендельдің ІІІ заңы)','Дигибридное скрещивание (III закон Менделя)'],P:[['AABB',[1,1]],['aabb',[0,0]]],F1:['AaBb',[1,1]],gam:['AB','Ab','aB','ab'],ratio:['9 сары тегіс : 3 сары бүрісті : 3 жасыл тегіс : 1 жасыл бүрісті','9 жёлт. глад. : 3 жёлт. морщ. : 3 зел. глад. : 1 зел. морщ.'],kind:'pea2'},
 inc:{t:['Толымсыз доминанттылық (түнгі сұлу)','Неполное доминирование (ночная красавица)'],P:[['AA',2],['aa',0]],F1:['Aa',1],gam:['A','a'],grid:[['AA',2],['Aa',1],['Aa',1],['aa',0]],ratio:['1 қызыл : 2 қызғылт : 1 ақ (фенотип = генотип)','1 красный : 2 розовых : 1 белый (фенотип = генотип)'],kind:'flower'},
 test:{t:['Талдаушы будандастыру','Анализирующее скрещивание'],kind:'test',ratio:['AA × aa → бәрі сары (100%)   ·   Aa × aa → 1 сары : 1 жасыл','AA × aa → все жёлтые (100%)   ·   Aa × aa → 1 жёлтый : 1 зелёный']},
 sex:{t:['Жынысты анықтау (XX / XY)','Определение пола (XX / XY)'],P:[['XX',0],['XY',1]],gam2:[['X','X'],['X','Y']],grid:[['XX',0],['XX',0],['XY',1],['XY',1]],ratio:['1 қыз : 1 ұл (50% : 50%)','1 девочка : 1 мальчик (50% : 50%)'],kind:'sex'},
 abo:{t:['Қан топтарының тұқым қуалауы (АВ0)','Наследование групп крови (АВ0)'],P:[['I^Ai^0',1],['I^Bi^0',2]],gam2:[['I^A','i^0'],['I^B','i^0']],grid:[['I^AI^B',3],['I^Bi^0',2],['I^Ai^0',1],['i^0i^0',0]],ratio:['IV(AB) : II(A) : III(B) : I(0) = 1 : 1 : 1 : 1','IV(AB) : II(A) : III(B) : I(0) = 1 : 1 : 1 : 1'],kind:'abo'}};
MODELS.cross={n:['Будандастыру (Мендель заңдары)','Скрещивание (законы Менделя)'],view:[0,.05,1],stNorm:['Моногибридті','Моногибридное'],stLabel:['Будандастыру түрі','Тип скрещивания'],
 about:['Г. Мендель бұршақпен тәжірибе жасап, тұқым қуалау заңдарын ашты (1865). Әр белгіні жұп ген (аллель) анықтайды: A – доминантты (сары), a – рецессивті (жасыл). Гаметаға әр жұптан бір ген түседі (гаметалар тазалығы).','Г. Мендель в опытах с горохом открыл законы наследственности (1865). Каждый признак определяется парой генов (аллелей): A – доминантный (жёлтый), a – рецессивный (зелёный). В гамету попадает один ген из пары (чистота гамет).'],
 states:[{id:'di',n:['Дигибридті','Дигибридное'],d:['Екі белгі (түсі және пішіні) тәуелсіз тұқым қуалайды: F₂-де 9 : 3 : 3 : 1.','Два признака (цвет и форма) наследуются независимо: в F₂ 9 : 3 : 3 : 1.'],v:1},{id:'inc',n:['Толымсыз доминанттылық','Неполное доминирование'],d:['Гетерозигота (Aa) аралық белгі береді: қызыл × ақ → қызғылт.','Гетерозигота (Aa) имеет промежуточный признак: красный × белый → розовый.'],v:1},{id:'test',n:['Талдаушы будандастыру','Анализирующее скрещивание'],d:['Генотипі белгісіз доминантты дараны рецессивті гомозиготамен (aa) будандастырады.','Особь с доминантным признаком и неизвестным генотипом скрещивают с рецессивной гомозиготой (aa).'],v:1},{id:'sex',n:['Жынысты анықтау','Определение пола'],d:['Әйелде XX, ерде XY жыныс хромосомалары. Баланың жынысын әкенің сперматозоиды (X немесе Y) анықтайды.','У женщин половые хромосомы XX, у мужчин XY. Пол ребёнка определяет сперматозоид отца (X или Y).'],v:1},{id:'abo',n:['Қан топтары (АВ0)','Группы крови (АВ0)'],d:['Ген I үш аллельді: Iᴬ, Iᴮ, i⁰. Iᴬ мен Iᴮ – кодоминантты, i⁰ – рецессивті.','Ген I имеет три аллеля: Iᴬ, Iᴮ, i⁰. Iᴬ и Iᴮ кодоминантны, i⁰ рецессивен.'],v:1}],
 build(g,st0){seed(25);const X=GX[st0||'']||GX[''];const LGc=0;const items=[];
  const W='#ffffff',BG='#10304acc';const lab=(s,p,h,bg)=>txt(g,s,p,(h||.32)*1.3,{bg:bg||BG,ro:12});
  const ind=(gen,ph,p,s)=>{let m;if(X.kind==='pea'||X.kind==='test')m=pea(g,p,s,ph===1);else if(X.kind==='pea2')m=pea(g,p,s,ph[0]===1,ph[1]===1);else if(X.kind==='flower')m=bloom(g,p,s,[0xffffff,0xff8fab,0xe5383b][ph]);else if(X.kind==='sex')m=person(g,p.clone().add(V(0,.05,0)),s,ph?0x3a86ff:0xff5d8f);else if(X.kind==='abo')m=drop(g,p,s,[0xc9184a,0xe85d04,0x7209b7,0x2b9348][ph]);return m};
  const steps=[];const objs={};const tl=lab(X.t,V(0,3.15,0),.36,'#0b6e4fdd');
  /* сол жақ: P → гаметалар → F1 */
  if(X.kind==='test'){
   const A=[['AA','A','A',1],['Aa','A','a',.5]];const grids=[];
   A.forEach((c,ci)=>{const ox=ci?2.2:-2.2;const p1=ind(c[0],1,V(ox-.8,2.2,0),1.1);const p2=ind('aa',0,V(ox+.8,2.2,0),1.1);[p1,p2].forEach(m=>{m&&(m.userData.k=0)});lab('? '+c[0],V(ox-.8,1.6,0),.28);lab('aa',V(ox+.8,1.6,0),.28);lab('×',V(ox,2.2,0),.4,'#0000');
    const gs=[c[1],c[2]].map((s,i)=>{const m=sph(g,.17,0xffffff,V(ox-.5+i*1.0,.95,0),null,{op:.9});const tt=lab(s,V(ox-.5+i*1.0,.95,.25),.24,'#5a189add');return [m,tt]});
    const off=[0,1].map(i=>{const gen=(i?c[2]:c[1])+'a';const ph=gen.includes('A')?1:0;const m=ind(gen,ph,V(ox-.5+i*1.0,-.4,0),.9);const tt=lab(gen,V(ox-.5+i*1.0,-1.0,0),.26);return [m,tt]});
    const r=lab(ci?'1 : 1':'100%',V(ox,-1.75,0),.36,'#9d0208dd');grids.push({gs,off,r})});
   steps.push(['Доминантты белгілі дара (AA ме, Aa ма?) рецессивті гомозиготамен (aa) будандастырылады','Особь с доминантным признаком (AA или Aa?) скрещивают с рецессивной гомозиготой (aa)'],['Гаметалар: aa дарасы тек a гаметасын береді','Гаметы: особь aa даёт только гаметы a'],['Ұрпақ бірдей болса – дара AA (гомозигота); 1 : 1 ажыраса – Aa (гетерозигота)','Если потомство единообразно – особь AA (гомозигота); расщепление 1 : 1 – Aa (гетерозигота)']);
   const res={steps,labels:[L('Генотипі белгісіз дара','Особь с неизвестным генотипом',V(-3,2.2,0)),L('Рецессивті гомозигота (aa)','Рецессивная гомозигота (aa)',V(3,2.2,0)),L('Ұрпақ','Потомство',V(-2.7,-.4,0),null,null,2)],still:1};
   res.anim=(p,t)=>{grids.forEach(G=>{G.gs.forEach(([m,tt])=>{m.visible=tt.visible=p>=1});G.off.forEach(([m,tt])=>{const k=ez(st(p,2,.6));m.visible=tt.visible=p>=2;m.scale.setScalar(.9*k)});G.r.visible=p>=2.5})};
   return res}
  const two=X.P;const P1=ind(two[0][0],two[0][1],V(-3.9,1.9,0),1.15),P2=ind(two[1][0],two[1][1],V(-1.7,1.9,0),1.15);lab('P',V(-5.1,1.9,0),.38,'#9d0208dd');lab(two[0][0],V(-3.9,1.2,0),.3);lab(two[1][0],V(-1.7,1.2,0),.3);lab('×',V(-2.8,1.9,0),.45,'#0000');
  const isMulti=!!X.F1;const gam2=X.gam2||[[X.gam[0]],[X.gam[X.gam.length-1]]];
  const pg=[];if(isMulti){[[X.P[0][0],-3.9],[X.P[1][0],-1.7]].forEach(([gen,x],i)=>{const s=i?X.gam[X.gam.length-1]:X.gam[0];const m=sph(g,.16,0xffffff,V(x,.55,0),null,{op:.9});const tt=lab(s,V(x,.55,.25),.24,'#5a189add');pg.push([m,tt,V(x,1.6,0),V(x,.55,0)])})}
  let F1=null,F1t=null,F1b=null;if(isMulti){F1=ind(X.F1[0],X.F1[1],V(-2.8,-.75,0),1.15);F1t=lab('F₁: '+X.F1[0],V(-2.8,-1.45,0),.3);F1b=lab(st0==='inc'?['F₁ – аралық белгі','F₁ – промежуточный признак']:['F₁ – біркелкі (І заң)','F₁ – единообразие (I закон)'],V(-2.8,-2.05,0),.26,'#0b6e4fdd')}
  /* оң жақ: Пеннет торы */
  const gm=X.gam2?X.gam2:[X.gam,X.gam];const n=gm[0].length,cs=n>2?.78:1.1,gx0=1.25,gy0=1.3;const top=[],left=[],cells=[];
  gm[0].forEach((s,i)=>{const p=V(gx0+cs*(i+.5),gy0+.45,0);const m=sph(g,.15,0xffffff,p,null,{op:.9});top.push([m,lab(s,p.clone().add(V(0,0,.25)),.22,'#ff006edd')])});
  gm[1].forEach((s,j)=>{const p=V(gx0-.45,gy0-cs*(j+.5),0);const m=sph(g,.15,0xffffff,p,null,{op:.9});left.push([m,lab(s,p.clone().add(V(0,0,.25)),.22,'#3a0ca3dd')])});
  const gridM=new T.Group();g.add(gridM);for(let i=0;i<=n;i++){const a=add(gridM,new T.BoxGeometry(cs*n,.03,.03),PM(0xffffff,{em:0xffffff,ei:.4}),V(gx0+cs*n/2,gy0-cs*i,0));const b=add(gridM,new T.BoxGeometry(.03,cs*n,.03),PM(0xffffff,{em:0xffffff,ei:.4}),V(gx0+cs*i,gy0-cs*n/2,0))}
  const tile=add(g,new T.BoxGeometry(cs*n,cs*n,.04),PM(0x14365c,{op:.55}),V(gx0+cs*n/2,gy0-cs*n/2,-.05));
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let gen,ph;if(X.grid){[gen,ph]=X.grid[j*n+i]}else{const a=gm[0][i],b=gm[1][j];const A=(a[0]==='A'||b[0]==='A')?1:0,B=(a[1]==='B'||b[1]==='B')?1:0;gen=[a[0],b[0]].sort().join('')+[a[1],b[1]].sort().join('');gen=gen.replace(/aA/,'Aa').replace(/bB/,'Bb');ph=[A,B]}
   const c=V(gx0+cs*(i+.5),gy0-cs*(j+.5),0);const m=ind(gen,ph,c.clone().add(V(0,n>2?.06:.1,.1)),n>2?.62:.85);const tt=lab(gen,c.clone().add(V(0,n>2?-.24:-.36,.3)),n>2?.17:.22,'#000a');cells.push([m,tt,i+j*.6])}
  const ratio=lab(X.ratio,V(gx0+cs*n/2,gy0-cs*n-.45,0),n>2?.27:.3,'#9d0208dd');
  if(isMulti){steps.push(['P: ата-аналық дараларды будандастыру','P: скрещивание родительских особей'],['Гаметалар: әр дарадан аллельдің біреуі ғана (гаметалар тазалығы)','Гаметы: от каждой особи только один аллель (чистота гамет)'],[st0==='inc'?'F₁: барлығы Aa – аралық (қызғылт) белгі':'F₁: барлығы '+X.F1[0]+' – біркелкі, доминантты белгі көрінеді',st0==='inc'?'F₁: все Aa – промежуточный (розовый) признак':'F₁: все '+X.F1[0]+' – единообразие, проявляется доминантный признак'],['F₁ × F₁: гаметалар Пеннет торына жазылады','F₁ × F₁: гаметы записываются в решётку Пеннета'],['F₂: ажырау – '+X.ratio[0],'F₂: расщепление – '+X.ratio[1]])}
  else steps.push(['P: ата-аналар генотипі','P: генотипы родителей'],['Гаметалар Пеннет торына жазылады','Гаметы записываются в решётку Пеннета'],['Ұрпақ: '+X.ratio[0],'Потомство: '+X.ratio[1]]);
  const tg=isMulti?3:1,tf=isMulti?4:2;
  const res={steps,still:1,labels:[L('Ата-аналар (P)','Родители (P)',V(-2.8,2.5,0)),L('Пеннет торы','Решётка Пеннета',V(gx0+cs*n,gy0+.1,0),tile,['Жоғарыда – бір дараның, сол жақта – екінші дараның гаметалары.','Сверху – гаметы одной особи, слева – другой.'])]};
  res.anim=(p,t)=>{pg.forEach(([m,tt,a,b])=>{m.visible=tt.visible=p>=1;const k=ez(st(p,1,.7));m.position.copy(lv(a,b,k));tt.position.copy(m.position).add(V(0,0,.25))});
   if(F1){const k=ez(st(p,2,.6));F1.visible=F1t.visible=F1b.visible=p>=2;F1.scale.setScalar(1.15*k)}
   top.concat(left).forEach(([m,tt],i)=>{m.visible=tt.visible=p>=tg;const k=ez(st(p,tg,.6));m.scale.setScalar(k)});gridM.visible=tile.visible=p>=tg;
   cells.forEach(([m,tt,d])=>{const k=ez(cl((p-tf-d*.12)/.4));m.visible=tt.visible=p>=tf;m.scale.setScalar(k*(n>2?.62:.85))});ratio.visible=p>=tf+.6};
  return res}};

/* ================= БИОТЕХНОЛОГИЯ: ИНСУЛИН ================= */
MODELS.biotech={n:['Биотехнология: инсулин өндіру','Биотехнология: производство инсулина'],view:[0,.2,1],
 about:['Гендік инженерия: адамның инсулин генін бактерия плазмидасына енгізеді. Бактерия көбейіп, адам инсулинін түзеді – қант диабетін емдеуге қолданылады.','Генная инженерия: ген инсулина человека встраивают в плазмиду бактерии. Бактерия размножается и синтезирует человеческий инсулин – для лечения сахарного диабета.'],
 steps:[['Адам жасушасының ДНҚ-сынан инсулин гені рестриктаза ферментімен кесіліп алынады','Из ДНК клетки человека ферментом рестриктазой вырезают ген инсулина'],['Бактериядан (E. coli) плазмида бөлініп, сол ферментпен кесіледі','Из бактерии (E. coli) выделяют плазмиду и разрезают тем же ферментом'],['Лигаза ферменті генді плазмидаға жалғайды – рекомбинантты ДНҚ','Фермент лигаза вшивает ген в плазмиду – рекомбинантная ДНК'],['Рекомбинантты плазмида бактерияға енгізіледі','Рекомбинантную плазмиду вводят в бактерию'],['Ферментерде бактериялар көбейіп, инсулин түзеді','В ферментёре бактерии размножаются и синтезируют инсулин'],['Инсулин тазартылып, дәрі ретінде шығарылады','Инсулин очищают и выпускают как лекарство']],
 build(g){seed(26);const hc=cellBall(g,1.1,0xffadad,V(-4,1.4,0));const hn=sph(g,.45,0xb5179e,V(-4,1.4,0),null,{op:.5});
  const dnaP=[];for(let i=0;i<=40;i++){const x=-5.3+i*.065;dnaP.push(V(x,.0+.12*Math.sin(i*.8),.12*Math.cos(i*.8)))}const dna=tube(g,dnaP,.05,0x4361ee);
  const gene=tube(g,[V(-4.3,0,0),V(-4.0,.05,0),V(-3.7,0,0)],.09,0xffd60a,{em:0xffb703,ei:.5});
  const sc=new T.Group();g.add(sc);[-1,1].forEach(s=>{const b=add(sc,new T.BoxGeometry(.5,.07,.05),PM(0xadb5bd,{r:.3}),V(.2,s*.06,0));b.rotation.z=s*.35;sph(sc,.09,0xe63946,V(-.1,s*.18,0),[1,1,.4])});sc.position.set(-4.4,.55,.3);
  const bac=sph(g,.55,0x80ed99,V(-1.4,1.6,0),[1.8,1,1],{op:.45});const pl=add(g,new T.TorusGeometry(.32,.05,10,48,Math.PI*1.8),PM(0xff6d00,{r:.35}),V(-1.4,1.6,0),null,[0,0,.3]);
  const rec=add(g,new T.TorusGeometry(.32,.05,10,48),PM(0xff6d00,{r:.35}),V(-1.4,.0,0));const recG=add(g,new T.TorusGeometry(.32,.09,10,12,Math.PI*.35),PM(0xffd60a,{em:0xffb703,ei:.5}),V(-1.4,.0,0));
  const bac2=sph(g,.55,0x80ed99,V(.9,.6,0),[1.8,1,1],{op:.5});
  const tank=add(g,new T.CylinderGeometry(1.0,1.0,2.4,40,1,true),PM(0xcfe8ff,{op:.25,ds:true,r:.1}),V(3.2,.6,0));const liq=add(g,new T.CylinderGeometry(.95,.95,1.8,40),PM(0x9bf6ff,{op:.45}),V(3.2,.3,0));cyl(g,V(3.2,1.8,0),V(3.2,2.5,0),.1,.1,0x6c757d);add(g,new T.SphereGeometry(1.0,32,16,0,6.28,0,1.57),PM(0xadb5bd,{r:.3}),V(3.2,1.8,0));
  const bs=[];for(let i=0;i<24;i++){bs.push(sph(g,.11,0x57cc99,V(3.2+(rnd()-.5)*1.5,-.4+rnd()*1.4,(rnd()-.5)*1.4),[1.8,1,1]))}const ins=[];for(let i=0;i<14;i++)ins.push(sph(g,.06,0xff70a6,V(3.2,0,0),null,{em:0xff70a6,ei:.6}));
  const vials=[];for(let i=0;i<3;i++){const v=new T.Group();g.add(v);v.position.set(5.2+i*.45,-.5,0);add(v,new T.CylinderGeometry(.16,.16,.6,20),PM(0xe0fbfc,{op:.6}),V(0,0,0));add(v,new T.CylinderGeometry(.13,.13,.4,20),PM(0xff70a6,{op:.8}),V(0,-.06,0));add(v,new T.CylinderGeometry(.17,.17,.12,20),PM(0xff9f1c,{r:.4}),V(0,.36,0));vials.push(v)}
  txt(g,'Инсулин',V(5.65,.25,0),.28,{bg:'#c9184acc'});
  const a1=arrow(g,V(-3.2,1.4,0),V(-2.3,1.6,0),0xffffff,.035),a2=arrow(g,V(-1.4,.95,0),V(-1.4,.45,0),0xffffff,.035),a3=arrow(g,V(-.9,.1,0),V(.3,.5,0),0xffffff,.035),a4=arrow(g,V(1.6,.6,0),V(2.1,.6,0),0xffffff,.035),a5=arrow(g,V(4.25,.0,0),V(4.95,-.3,0),0xffffff,.035);
  const res={steps:this.steps,labels:[L('Адам жасушасы, ДНҚ','Клетка человека, ДНК',V(-4,2.4,0),[hc,hn,dna]),L('Инсулин гені','Ген инсулина',gene,gene,['ДНҚ-ның инсулин ақуызын кодтайтын бөлігі.','Участок ДНК, кодирующий белок инсулин.']),L('Рестриктаза («қайшы»)','Рестриктаза («ножницы»)',sc,sc,null,0,1),L('Бактерия және плазмида','Бактерия и плазмида',V(-1.4,2.3,0),[bac,pl]),L('Рекомбинантты плазмида','Рекомбинантная плазмида',V(-1.4,-.5,0),[rec,recG],null,2),L('Түрлендірілген бактерия','Трансформированная бактерия',V(.9,1.2,0),bac2,null,3),L('Ферментер (биореактор)','Ферментёр (биореактор)',V(3.2,2.2,0),tank,['Қолайлы температура, қоректік орта, O₂.','Оптимальная температура, питательная среда, O₂.'],4)]};
  res.anim=(p,t)=>{const s=i=>st(p,i);sc.visible=p<2;sc.position.copy(p<1?V(-4.4,.55,.3):V(-1.4,2.2,.3));sc.rotation.z=.25*Math.sin(t*6);
   gene.position.copy(p<2?lv(V(0,0,0),V(0,.35,0),ez(cl(s(0)*2))):lv(V(0,.35,0),V(2.6,.0,0),ez(s(2))));gene.visible=p<2.8;
   pl.visible=p<2;pl.position.copy(p<1?V(-1.4,1.6,0):lv(V(-1.4,1.6,0),V(-1.4,.0,0),ez(s(1))));rec.visible=recG.visible=p>=2.6&&p<3.8;
   if(p>=3){const k=ez(s(3));rec.position.copy(lv(V(-1.4,0,0),V(.9,.6,0),k));recG.position.copy(rec.position);rec.scale.setScalar(1-.5*k);recG.scale.setScalar(1-.5*k)}else{rec.position.set(-1.4,0,0);recG.position.set(-1.4,0,0);rec.scale.setScalar(1);recG.scale.setScalar(1)}
   bac2.visible=p>=3;bs.forEach((b,i)=>{b.visible=p>=4&&i<Math.floor(3+21*ez(cl(s(4)*1.3)));b.position.y+=Math.sin(t*2+i)*.002});
   ins.forEach((m,i)=>{m.visible=p>=4.4;const f=(t*.3+i/ins.length)%1;m.position.set(3.2+.7*Math.sin(i*2.3),-.5+f*1.6,.6*Math.cos(i*1.7))});
   vials.forEach((v,i)=>{v.visible=p>=5;v.scale.setScalar(ez(cl((p-5-i*.15)/.4)))});[a1,a2,a3,a4,a5].forEach((a,i)=>a.visible=p>=[0,1.5,2.8,3.8,4.8][i])};
  return res}};

/* ================= БҰЛШЫҚЕТ ЖИЫРЫЛУЫ ================= */
MODELS.muscle={n:['Бұлшықеттің жиырылуы','Сокращение мышцы'],view:[.05,.12,1],
 about:['Бұлшықет талшықтарының миофибрилдерінде актин (жіңішке) және миозин (жуан) жіпшелері бар. Жиырылғанда актин миозин бойымен сырғып, саркомер қысқарады. Энергия – АТФ.','В миофибриллах мышечных волокон есть нити актина (тонкие) и миозина (толстые). При сокращении актин скользит вдоль миозина, саркомер укорачивается. Энергия – АТФ.'],
 steps:[['Бұлшықет → талшықтар → миофибрилдер; саркомер – жиырылу бірлігі (Z-сызықтар арасы)','Мышца → волокна → миофибриллы; саркомер – единица сокращения (между Z-линиями)'],['Жүйке импульсі келеді → Ca²⁺ иондары бөлінеді','Приходит нервный импульс → высвобождаются ионы Ca²⁺'],['Миозин бастары актинге жабысып, АТФ энергиясымен тартады','Головки миозина цепляются за актин и тянут его за счёт энергии АТФ'],['Актин сырғып, саркомер қысқарады – екі басты бұлшықет жиырылып, қол бүгіледі','Актин скользит, саркомер укорачивается – бицепс сокращается, рука сгибается'],['Жиі әрі ұзақ жиырылуда O₂ жетпейді → анаэробты тыныс алу → сүт қышқылы жиналып, бұлшықет қажиды','При частых и долгих сокращениях не хватает O₂ → анаэробное дыхание → накапливается молочная кислота, мышца утомляется']],
 build(g){seed(27);const arm=new T.Group();g.add(arm);arm.position.set(-3.2,0,0);
  const hum=cyl(arm,V(0,2.2,0),V(0,0,0),.16,.13,0xf1e3c6,{r:.5});const sh=sph(arm,.28,0xf1e3c6,V(0,2.25,0));const el=sph(arm,.17,0xf1e3c6,V(0,0,0));
  const fa=new T.Group();arm.add(fa);cyl(fa,V(0,0,0),V(2.0,0,.08),.12,.09,0xf1e3c6,{r:.5});cyl(fa,V(0,-.05,-.08),V(2.0,-.05,-.1),.08,.07,0xe9d8b4,{r:.5});const hand=sph(fa,.22,0xffd6a5,V(2.2,0,0),[1.2,.8,.5]);
  const bi=sph(arm,.32,0xd62839,V(.3,1.1,0),[.9,2.6,.9],{r:.45});const tri=sph(arm,.28,0xa4161a,V(-.32,1.1,0),[.8,2.6,.8],{r:.45});
  const ten=tube(arm,[V(.3,.2,0),V(.35,-.05,0)],.05,0xf8f9fa);
  const nv=tube(arm,[V(.9,2.6,0),V(.7,1.8,.2),V(.55,1.3,.3)],.025,0xffd60a,{em:0xffd60a,ei:.5});
  /* саркомер (үлкейтілген) */
  const sg=new T.Group();g.add(sg);sg.position.set(1.8,.6,0);const zs=[],ac=[],my=[],heads=[];const Wd=1.6;
  const frame=add(sg,new T.BoxGeometry(4.6,2.2,.05),PM(0x10304a,{op:.5}),V(0,0,-.6));txt(sg,'× 100 000',V(1.7,1.25,0),.26,{bg:'#0008'});
  [-1,1].forEach(s=>{const z=add(sg,new T.BoxGeometry(.08,1.9,.6),PM(0x2b2d42,{r:.4,em:0x6c757d,ei:.2}),V(s*Wd,0,0));zs.push(z)});
  for(let r=0;r<4;r++){const y=-.7+r*.47;[-1,1].forEach(s=>{const a=add(sg,new T.CylinderGeometry(.035,.035,1.25,8),PM(0x4cc9f0,{r:.4,em:0x4cc9f0,ei:.15}),V(0,0,0));a.rotation.z=Math.PI/2;a.userData={s,y};ac.push(a)});
   if(r<3){const m=add(sg,new T.CylinderGeometry(.075,.075,1.5,10),PM(0xef476f,{r:.4}),V(0,y+.235,0));m.rotation.z=Math.PI/2;my.push(m);for(let k=0;k<10;k++){const x=-.65+k*.144;if(Math.abs(x)<.12)continue;const h=sph(sg,.05,0xff8fab,V(x,y+.235+(k%2?.11:-.11),0));h.userData={x,y:y+.235,k};heads.push(h)}}}
  const ca=[];for(let i=0;i<14;i++)ca.push(sph(sg,.04,0xffd60a,V((rnd()-.5)*3,(rnd()-.5)*1.6,.3),null,{em:0xffd60a,ei:.8}));const la=[];for(let i=0;i<10;i++)la.push(sph(arm,.06,0xf8f9fa,V(.3+(rnd()-.5)*.4,.4+rnd()*1.4,.35),null,{em:0xffffff,ei:.3}));
  const lab=txt(g,['Сүт қышқылы','Молочная кислота'],V(-3,-1.2,0),.26,{bg:'#6a040fdd'});const imp=sph(arm,.07,0xfff3b0,V(.9,2.6,0),null,{em:0xffd60a,ei:1.5});
  const res={steps:this.steps,labels:[L('Екі басты бұлшықет (бицепс)','Двуглавая мышца (бицепс)',V(.55,1.2,0).add(arm.position),bi,['Жиырылғанда қолды бүгеді.','При сокращении сгибает руку.']),L('Үш басты бұлшықет (трицепс)','Трёхглавая мышца (трицепс)',V(-.6,1.0,0).add(arm.position),tri,['Қолды жазады – бицепстің антагонисі.','Разгибает руку – антагонист бицепса.']),L('Сіңір','Сухожилие',V(.35,.1,0).add(arm.position),ten),L('Жүйке','Нерв',V(.8,2.3,.1).add(arm.position),nv),L('Z-сызық (саркомер шекарасы)','Z-линия (граница саркомера)',V(-Wd,.95,0).add(sg.position),zs),L('Актин (жіңішке жіпше)','Актин (тонкая нить)',V(-1.0,-.7,0).add(sg.position),ac),L('Миозин (жуан жіпше) және бастары','Миозин (толстая нить) и головки',V(0,.48,0).add(sg.position),my.concat(heads))]};
  res.anim=(p,t)=>{const s=i=>st(p,i);let c=0;if(p>=3&&p<4)c=ez(cl(s(3)*1.5));else if(p>=4)c=.5+.5*Math.sin(t*5);else if(p>=2)c=.12*ez(s(2));
   const fat=p>=4?cl((p-4)/1):0;const amp=p>=4?(1-.55*fat):1;c*=amp;
   fa.rotation.z=c*1.9;bi.scale.set(.9+.35*c,2.6-.6*c,.9+.35*c);bi.position.y=1.1-.1*c;tri.scale.set(.8-.1*c,2.6+.2*c,.8);
   const half=Wd-.45*c;zs[0].position.x=-half;zs[1].position.x=half;ac.forEach(a=>{a.position.set(a.userData.s*(half-.62),a.userData.y,0)});
   heads.forEach(h=>{const ph=Math.sin(t*10+h.userData.k);h.position.x=h.userData.x+(p>=2?.03*ph*Math.sign(h.userData.x):0);h.material.emissive.setHex(0xff4d6d);h.material.emissiveIntensity=p>=2?.3+.3*ph:0});
   ca.forEach((m,i)=>{m.visible=p>=1&&p<4.5;m.position.x+=Math.sin(t*3+i)*.003});imp.visible=p>=1&&p<2;if(imp.visible){const f=(t*.8)%1;imp.position.copy(lv(V(.9,2.6,0),V(.55,1.3,.3),f))}
   la.forEach((m,i)=>{m.visible=p>=4&&i<Math.floor(10*fat)});lab.visible=p>=4;nv.material.emissiveIntensity=p>=1?.5+.4*Math.sin(t*9):.2};
  return res}};
})();

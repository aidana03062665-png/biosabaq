/* «Жасуша ішіне саяхат»: жасуша → ядро → хромосома → ДНҚ → транскрипция → трансляция */
(function(){
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
const PM=(c,o)=>{o=o||{};return new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.32,metalness:0,clearcoat:.7,clearcoatRoughness:.25},o.op!=null?{transparent:true,opacity:o.op,depthWrite:o.op>.6}:{},o.ds?{side:T.DoubleSide}:{},o.em?{emissive:o.em,emissiveIntensity:o.ei||.5}:{}))};
const add=(g,geo,mat,p,s,r)=>{const m=new T.Mesh(geo,mat);if(p)m.position.copy(p);if(s)Array.isArray(s)?m.scale.set(...s):m.scale.setScalar(s);if(r)m.rotation.set(...r);g.add(m);return m};
const sph=(g,r,c,p,s,o)=>add(g,new T.SphereGeometry(r,40,28),PM(c,o),p,s);
const tube=(g,pts,r,c,o,seg)=>add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg||80,r,10,false),PM(c,o));
const cyl=(g,a,b,r,c,o)=>{const d=b.clone().sub(a);const m=add(g,new T.CylinderGeometry(r,r,d.length(),12),PM(c,o));m.position.copy(a.clone().add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m};
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const L=(kz,ru,p,h,info,from,to)=>({t:[kz,ru],p,h:h?[].concat(h):[],info,from,to,dis:from!=null?1:0});
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function bumpy(geo,amp,f){const p=geo.attributes.position,v=V(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*f)*Math.sin(v.y*f*1.3)*Math.sin(v.z*f*.9);v.multiplyScalar(1+amp*n);p.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();return geo}
const cut=(r,c,o,ph)=>new T.Mesh(new T.SphereGeometry(r,64,40,0,ph||Math.PI*1.55),PM(c,Object.assign({ds:true},o)));
const glow=(ms,on,t)=>ms.forEach(m=>{if(!m.material||!m.material.emissive)return;if(m.userData.e0==null){m.userData.e0=m.material.emissive.getHex();m.userData.i0=m.material.emissiveIntensity}if(on){m.material.emissive.setHex(0x41e0c8);m.material.emissiveIntensity=.35+.25*Math.sin(t*5)}else{m.material.emissive.setHex(m.userData.e0);m.material.emissiveIntensity=m.userData.i0}});
const BASE={A:0xe63946,T:0xffb703,G:0x2a9d8f,C:0x4361ee,U:0xff7b00},PAIR={A:'T',T:'A',G:'C',C:'G'},RPAIR={A:'U',T:'A',G:'C',C:'G'};

/* 1. Жасуша */
function cell(g){const parts={};
 const mem=cut(3,0xf6a98a,{op:.3,clearcoat:1});mem.rotation.y=-.6;g.add(mem);const mem2=cut(2.93,0xffd0b5,{op:.14});mem2.rotation.y=-.6;g.add(mem2);
 const cyto=new T.Mesh(new T.SphereGeometry(2.9,48,32),PM(0x9fd3ff,{op:.07}));g.add(cyto);
 const nu=cut(1.05,0x7b5cc4,{op:.95},Math.PI*1.6);nu.rotation.y=-.6;nu.position.set(-.3,.2,0);g.add(nu);const nl=sph(g,.36,0x3d2580,V(-.25,.25,.2));
 const chrom=[];for(let i=0;i<10;i++){const pts=[];let p=V(-.3,.2,0);for(let k=0;k<8;k++){p=p.clone().add(V((rnd()-.5)*.5,(rnd()-.5)*.5,(rnd()-.5)*.5));if(p.distanceTo(V(-.3,.2,0))>.85)p.lerp(V(-.3,.2,0),.5);pts.push(p)}chrom.push(tube(g,pts,.025,0xc77dff))}
 const er=[];for(let i=0;i<5;i++){const t=add(g,new T.TorusGeometry(1.25+i*.16,.06,10,64,Math.PI*1.15),PM(0x2ec4b6),V(-.3,.2,0),[1,1,1.4],[.35*i,.6,2.1]);er.push(t)}
 const rib=new T.Points(new T.BufferGeometry().setFromPoints(Array.from({length:900},()=>{const v=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(1.3+rnd()*1.4);return v})),new T.PointsMaterial({color:0x1d3557,size:.045}));g.add(rib);
 const go=[];for(let i=0;i<6;i++){go.push(add(g,new T.TorusGeometry(.62-i*.07,.07,12,40,Math.PI*.9),PM(0xffd166),V(1.5,-.6+i*.15,.5),[1,1,.6],[0,0,-.5]))}for(let i=0;i<6;i++)go.push(sph(g,.07,0xffd166,V(1.1+rnd()*.9,-.9+rnd()*.9,.5+rnd()*.4)));
 const mi=[];[[1.7,1.0,.4,.4],[-1.8,-.9,.7,1.2],[.5,-1.6,1,2],[-1.4,1.4,-.4,.7],[1.3,.3,-1.4,2.4],[.2,1.8,.9,.1]].forEach(([x,y,z,r])=>{const m=new T.Group();m.position.set(x,y,z);m.rotation.set(r,r*1.7,r*.6);g.add(m);const s=add(m,new T.SphereGeometry(1,32,20,0,Math.PI*1.6),PM(0xff6b4a,{ds:true}),null,[.22,.22,.52]);for(let k=0;k<5;k++)add(m,new T.BoxGeometry(.3,.025,.06),PM(0xffb4a2),V(0,(k%2?.04:-.04),-.35+k*.17));mi.push(s)});
 const ly=[];[[.8,1.5,.8],[-1,-1.6,-.3],[2.1,-.2,.7],[-2,.4,.9]].forEach(p=>ly.push(sph(g,.17,0x80ed99,V(...p))));
 const ce=new T.Group();ce.position.set(.9,1.1,-1);g.add(ce);for(let a=0;a<2;a++)for(let k=0;k<9;k++){const ang=k/9*Math.PI*2;const c=cyl(ce,V(Math.cos(ang)*.12,-.15,Math.sin(ang)*.12),V(Math.cos(ang)*.12,.15,Math.sin(ang)*.12),.025,0x4895ef);if(a)c.position.applyAxisAngle(V(1,0,0),Math.PI/2).add(V(0,0,.32)),c.rotation.x+=Math.PI/2}
 const cs=[];for(let i=0;i<18;i++){const a=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(2.7),b=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(2.6);cs.push(tube(g,[a,a.clone().lerp(b,.5).multiplyScalar(.6),b],.012,0xadb5bd,{op:.6}))}
 Object.assign(parts,{mem:[mem,mem2],nu:[nu],nl:[nl],er,go,mi,ly,ce:ce.children,cs});
 const steps=[["Жасуша мембранасы – жасушаны қоршап, заттардың өтуін реттейді","Клеточная мембрана – ограничивает клетку и регулирует транспорт веществ"],["Ядро – тұқым қуалау ақпаратын (ДНҚ) сақтайды; ішінде ядрошық","Ядро – хранит наследственную информацию (ДНК); внутри ядрышко"],["Эндоплазмалық тор – рибосомалары бар бүдірлі ЭПТ ақуыз синтездейді","ЭПС – шероховатая ЭПС с рибосомами синтезирует белок"],["Гольджи кешені – заттарды жинап, қаптап, тасымалдайды","Комплекс Гольджи – накапливает, упаковывает и транспортирует вещества"],["Митохондриялар – АТФ түзеді (жасушаның энергия станциясы)","Митохондрии – синтезируют АТФ (энергетические станции)"],["Лизосомалар – ферменттерімен заттарды ыдыратады","Лизосомы – расщепляют вещества ферментами"],["Жасуша орталығы – бөліну ұршығын түзеді; цитоқаңқа – жасуша «қаңқасы»","Клеточный центр – образует веретено деления; цитоскелет – «скелет» клетки"]];
 const seq=[parts.mem,[...parts.nu,nl],parts.er,parts.go,parts.mi,parts.ly,[...parts.ce,...cs]];
 return{steps,focus:{p:V(0,0,0),d:10.5},view:[.25,.2,1],labels:[L("Жасуша мембранасы","Клеточная мембрана",V(2.2,1.9,-.6),parts.mem,["Фосфолипидтердің қос қабаты; жартылай өткізгіш.","Двойной слой фосфолипидов; полупроницаема."]),L("Ядро","Ядро",V(-.6,.9,.6),parts.nu),L("Ядрошық","Ядрышко",nl),L("Хроматин","Хроматин",V(-.7,-.2,.5),chrom),L("ЭПТ","ЭПС",er[2]),L("Рибосомалар","Рибосомы",V(-1.9,-1.4,1),[]),L("Гольджи кешені","Комплекс Гольджи",V(1.6,-.2,.6),go),L("Митохондрия","Митохондрия",mi[0]),L("Лизосома","Лизосома",ly[0]),L("Жасуша орталығы","Клеточный центр",ce),L("Цитоплазма","Цитоплазма",V(-1.6,1.9,1.4),[])],
  anim(p,t){const i=Math.min(seq.length-1,Math.floor(p));seq.forEach((ms,j)=>glow(ms,j===i,t))}}}

/* 2. Ядро */
function nucleus(g){const env=cut(2.6,0x8e6bd8,{op:.55},Math.PI*1.5);env.rotation.y=-.7;g.add(env);const env2=cut(2.5,0xb69cf0,{op:.35},Math.PI*1.5);env2.rotation.y=-.7;g.add(env2);
 const pores=[];for(let i=0;i<90;i++){const v=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize();const u=v.clone().applyAxisAngle(V(0,1,0),.7);const phi=(Math.atan2(u.z,-u.x)+Math.PI*2)%(Math.PI*2);if(phi>Math.PI*1.5)continue;const r=add(g,new T.TorusGeometry(.12,.04,8,20),PM(0xf4d35e),v.clone().multiplyScalar(2.58));r.lookAt(0,0,0);pores.push(r)}
 const nl=add(g,bumpy(new T.SphereGeometry(.7,48,32),.12,9),PM(0x3c1874),V(.3,.4,.2));
 const chrom=[];for(let i=0;i<26;i++){const pts=[];let p=V((rnd()-.5)*3,(rnd()-.5)*3,(rnd()-.5)*3);for(let k=0;k<12;k++){p=p.clone().add(V((rnd()-.5)*.7,(rnd()-.5)*.7,(rnd()-.5)*.7));if(p.length()>2.2)p.multiplyScalar(.7);pts.push(p)}chrom.push(tube(g,pts,.035,[0xc77dff,0x9d4edd,0xe0aaff][i%3],null,120))}
 const xs=[];for(let i=0;i<6;i++){const x=new T.Group();x.position.set(-1.2+(i%3)*1.1,i<3?.7:-.8,.4);x.rotation.z=rnd();g.add(x);[1,-1].forEach(s=>{cyl(x,V(-.08*s,0,0),V(-.25*s,.45,0),.09,0xe056fd);cyl(x,V(-.08*s,0,0),V(-.25*s,-.45,0),.09,0xe056fd)});x.scale.setScalar(.001);xs.push(x)}
 const mr=[];for(let i=0;i<8;i++){mr.push(sph(g,.06,0xff9f1c,V(0,0,0),null,{em:0xff9f1c,ei:.6}))}const target=pores[3]?pores[3].position.clone():V(2.5,0,0);
 const steps=[["Ядро қабықшасы – екі мембранадан тұрады","Ядерная оболочка – состоит из двух мембран"],["Ядро тесіктері (поралар) – иРНҚ цитоплазмаға осы арқылы шығады","Ядерные поры – через них иРНК выходит в цитоплазму"],["Ядрошық – рибосома суббірліктері түзіледі","Ядрышко – здесь образуются субъединицы рибосом"],["Хроматин – ДНҚ мен ақуыздың (гистон) кешені","Хроматин – комплекс ДНК и белков-гистонов"],["Бөлінер алдында хроматин спиральданып, хромосомаларға айналады","Перед делением хроматин спирализуется и превращается в хромосомы"]];
 return{steps,focus:{p:V(0,0,0),d:9},view:[.3,.2,1],labels:[L("Ядро қабықшасы (2 мембрана)","Ядерная оболочка (2 мембраны)",V(-1.8,1.6,-.4),[env,env2]),L("Ядро тесігі","Ядерная пора",pores[0]||V(0,2.6,0),pores),L("Ядрошық","Ядрышко",nl),L("Хроматин","Хроматин",V(-1,-.3,.9),chrom),L("иРНҚ шығып жатыр","Выход иРНК",target,mr,null,1),L("Хромосомалар","Хромосомы",V(-1.2,1.3,.6),xs.flatMap(x=>x.children),null,4)],
  anim(p,t){glow([env,env2],p<1,t);glow(pores,p>=1&&p<2,t);glow([nl],p>=2&&p<3,t);mr.forEach((m,i)=>{const u=((t*.25+i/8)%1);m.visible=p>=1&&p<2.2;m.position.copy(V(0,0,0).lerp(target,u).multiplyScalar(1+.4*Math.max(0,u-.9)))});
   const c=sm(3.6,4.4,p);chrom.forEach(m=>{m.material.transparent=true;m.material.opacity=1-c;m.visible=c<.98});xs.forEach(x=>x.scale.setScalar(.001+c))}}}

/* 3. Хромосома */
function chromosome(g){const arms=[],bands=[0x9d4edd,0x7b2cbf,0xc77dff,0x5a189a];
 const chromatid=(sx)=>{for(const sy of [1,-1]){const pts=[];const L=sy>0?2.2:3;for(let i=0;i<=320;i++){const t=i/320,y=sy*(.25+t*L),a=t*90,r=.38*(1-.15*Math.pow(t,6));pts.push(V(sx*(.55+.05*Math.sin(t*3))+Math.cos(a)*r,y,Math.sin(a)*r))}
   const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),900,.16,10,false);const cols=new Float32Array(geo.attributes.position.count*3),pc=geo.attributes.position;for(let i=0;i<pc.count;i++){const b=Math.floor(Math.abs(pc.getY(i))*2.2)%4;new T.Color(bands[b]).toArray(cols,i*3)}geo.setAttribute('color',new T.BufferAttribute(cols,3));
   arms.push(add(g,geo,new T.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:.4,clearcoat:.6})))}};
 chromatid(1);chromatid(-1);const cen=sph(g,.42,0xff6b6b,V(0,0,0),[1.9,.7,.9]);
 const tel=[];[[.55,2.45],[-.55,2.45],[.55,-3.25],[-.55,-3.25]].forEach(([x,y])=>tel.push(sph(g,.34,0xffd166,V(x,y,0))));
 const nuc=new T.Group();nuc.position.set(3.4,0,0);g.add(nuc);const ns=[];const dpts=[];for(let i=0;i<7;i++){const c=V(0,-2.4+i*.8,0);ns.push(sph(nuc,.28,0x3a86ff,c,[1,.7,1]));for(let k=0;k<=24;k++){const a=k/24*Math.PI*3.4;dpts.push(V(Math.cos(a)*.34,c.y-.2+k/24*.4+0,Math.sin(a)*.34))}if(i<6)for(let k=0;k<=6;k++)dpts.push(V(.34,c.y+.2+k/6*.4,0))}
 tube(nuc,dpts,.03,0xff9f1c,null,1200);nuc.scale.setScalar(.001);
 const steps=[["Хромосома екі хроматидадан тұрады (ДНҚ екі еселенгеннен кейін)","Хромосома состоит из двух хроматид (после удвоения ДНК)"],["Центромера – хроматидаларды байланыстырады, бөлінуде ұршық жіпшелері бекінеді","Центромера – соединяет хроматиды, к ней крепятся нити веретена"],["Теломералар – хромосома ұштарын қорғайды","Теломеры – защищают концы хромосомы"],["Нуклеосома: ДНҚ гистон ақуыздарына «моншақ» сияқты оралған","Нуклеосомы: ДНК намотана на белки-гистоны, как «бусы»"],["Адамда 46 хромосома (23 жұп); әрқайсысында ұзын ДНҚ молекуласы","У человека 46 хромосом (23 пары); в каждой – длинная молекула ДНК"]];
 return{steps,view:[0,.1,1],labels:[L("Хроматида","Хроматида",V(1.1,1.4,.2),arms),L("Центромера","Центромера",cen),L("Теломера","Теломера",tel[0],tel),L("Нуклеосома (гистон + ДНҚ)","Нуклеосома (гистоны + ДНК)",V(3.4,1.6,0),ns,null,3),L("ДНҚ жіпшесі","Нить ДНК",V(3.8,-.4,0),[],null,3)],
  anim(p,t){glow(arms,p<1,t);glow([cen],p>=1&&p<2,t);glow(tel,p>=2&&p<3,t);nuc.scale.setScalar(.001+sm(2.8,3.4,p));nuc.rotation.y=t*.4}}}

/* 4. ДНҚ */
function dna(g){const N=24,seq='ATGCCGTATAGCGTACCGATTGCA'.split(''),s1=[],s2=[],bs=[],hb=[],ph=[],su=[],grpA=new T.Group(),grpB=new T.Group();g.add(grpA,grpB);
 for(let i=0;i<N;i++){const a=i*2*Math.PI/10,y=(i-N/2)*.34,b=seq[i];const p1=V(Math.cos(a)*1.25,y,Math.sin(a)*1.25),p2=V(Math.cos(a+2.4)*1.25,y,Math.sin(a+2.4)*1.25);s1.push(p1);s2.push(p2);
  su.push(add(grpA,new T.DodecahedronGeometry(.13),PM(0xf1faee),p1));su.push(add(grpB,new T.DodecahedronGeometry(.13),PM(0xf1faee),p2));
  ph.push(sph(grpA,.11,0xffd60a,p1.clone().add(V(0,.17,0))));ph.push(sph(grpB,.11,0xffd60a,p2.clone().add(V(0,-.17,0))));
  const mid=p1.clone().lerp(p2,.5),q1=p1.clone().lerp(p2,.12),q2=p2.clone().lerp(p1,.12);
  const m1=cyl(grpA,q1,mid.clone().lerp(p1,.08),.11,BASE[b]),m2=cyl(grpB,q2,mid.clone().lerp(p2,.08),.11,BASE[PAIR[b]]);m1.userData.b=b;bs.push(m1,m2);
  const nb=(b==='G'||b==='C')?3:2;for(let k=0;k<nb;k++){const o=V(0,(k-(nb-1)/2)*.06,0);hb.push(cyl(g,mid.clone().lerp(p1,.06).add(o),mid.clone().lerp(p2,.06).add(o),.012,0xffffff,{em:0xffffff,ei:.6}))}}
 const bb1=tube(grpA,s1,.05,0xdee2e6,null,240),bb2=tube(grpB,s2,.05,0xdee2e6,null,240);
 const nt=new T.Group();nt.position.set(3.2,1.6,0);g.add(nt);const ntS=add(nt,new T.DodecahedronGeometry(.26),PM(0xf1faee)),ntP=sph(nt,.22,0xffd60a,V(-.55,.35,0)),ntB=cyl(nt,V(.25,0,0),V(.95,0,0),.2,0xe63946);cyl(nt,V(-.35,.25,0),V(-.1,.1,0),.05,0xdee2e6);nt.scale.setScalar(.001);
 const e5=[V(1.4,4.3,0),V(-1.4,-4.3,0)];
 const steps=[["ДНҚ – қос спираль; екі тізбек бір-біріне оралған (Уотсон, Крик, 1953)","ДНК – двойная спираль из двух цепей (Уотсон и Крик, 1953)"],["Нуклеотид = дезоксирибоза + фосфат + азоттық негіз (А, Т, Г, Ц)","Нуклеотид = дезоксирибоза + фосфат + азотистое основание (А, Т, Г, Ц)"],["Комплементарлық: А–Т (2 сутектік байланыс), Г–Ц (3 байланыс)","Комплементарность: А–Т (2 водородные связи), Г–Ц (3 связи)"],["Тізбектер антипараллель: 5′→3′ және 3′→5′; бір айналым = 10 жұп = 3,4 нм","Цепи антипараллельны: 5′→3′ и 3′→5′; виток = 10 пар = 3,4 нм"],["Репликация: геликаза тізбектерді ажыратады, әр тізбекке жаңасы жиналады","Репликация: геликаза расплетает цепи, к каждой достраивается новая"]];
 return{steps,labels:[L("Қант-фосфат қаңқасы","Сахаро-фосфатный остов",s1[20],[bb1,bb2]),L("Фосфат","Фосфат",ph[30],ph),L("Дезоксирибоза","Дезоксирибоза",su[30],su),L("Азоттық негіздер","Азотистые основания",bs[10],bs),L("Нуклеотид","Нуклеотид",nt,[ntS,ntP,ntB],null,1,2),L("Сутектік байланыстар","Водородные связи",hb[12],hb,null,2),L("5′ ұшы","5′-конец",e5[0],[],null,3),L("3′ ұшы","3′-конец",e5[1],[],null,3),L("Жаңа тізбектер","Новые цепи",V(2.4,-3,0),[],null,4)],
  anim(p,t){g.rotation.y=p<4?t*.2:g.rotation.y;nt.scale.setScalar(.001+sm(.9,1.4,p)*(1-sm(1.9,2.3,p)));glow(hb,p>=2&&p<3,t);glow([bb1,bb2],p>=3&&p<4,t);
   const r=sm(4,4.7,p);grpA.position.x=-r*1.6;grpB.position.x=r*1.6;hb.forEach(h=>h.visible=r<.2);if(!g.userData.nw&&r>0){g.userData.nw=1;}}}}

/* 5. Транскрипция */
function transcription(g){const N=36,seq='TACGGATCCGTAGCATTACGGCTAGCATCGTTACGA'.split('');const top=[],bot=[];const X=i=>(i-N/2)*.32;
 for(let i=0;i<N;i++){top.push(cyl(g,V(X(i),.18,0),V(X(i),.55,0),.08,BASE[PAIR[seq[i]]]));bot.push(cyl(g,V(X(i),-.18,0),V(X(i),-.55,0),.08,BASE[seq[i]]))}
 const bbT=cyl(g,V(X(0)-.2,.6,0),V(X(N-1)+.2,.6,0),.06,0xdee2e6),bbB=cyl(g,V(X(0)-.2,-.6,0),V(X(N-1)+.2,-.6,0),.06,0xdee2e6);
 const pol=add(g,bumpy(new T.SphereGeometry(1.05,48,32),.06,6),PM(0x48cae4,{op:.45,clearcoat:1}),V(X(2),0,0),[1.3,1,1]);
 const rna=[];for(let i=0;i<N;i++){const m=cyl(g,V(0,0,0),V(0,.32,0),.08,BASE[RPAIR[seq[i]]]);m.visible=false;rna.push(m)}const rbb=[];
 const free=[];for(let i=0;i<30;i++){const b='AUGC'[i%4];free.push(sph(g,.09,BASE[b],V((rnd()-.5)*10,(rnd()-.5)*4,(rnd()-.5)*3+1.5)))}
 const prom=sph(g,.001,0,V(X(1),0,0));
 const steps=[["Инициация: РНҚ-полимераза ДНҚ-ның промотор бөлігіне бекінеді","Инициация: РНК-полимераза присоединяется к промотору ДНК"],["ДНҚ тізбектері ажырап, «көпіршік» түзіледі","Цепи ДНК расходятся, образуется «пузырёк»"],["Элонгация: матрицалық тізбекке комплементар иРНҚ жиналады (А–У, Т–А, Г–Ц, Ц–Г)","Элонгация: по матричной цепи собирается комплементарная иРНК (А–У, Т–А, Г–Ц, Ц–Г)"],["Терминация: полимераза стоп-учаскеге жетіп, иРНҚ босайды","Терминация: полимераза доходит до стоп-участка, иРНК освобождается"],["иРНҚ ядро тесігі арқылы цитоплазмаға – рибосомаға шығады","иРНК выходит через ядерную пору в цитоплазму – к рибосоме"]];
 return{steps,view:[0,.25,1],labels:[L("ДНҚ (матрицалық тізбек)","ДНК (матричная цепь)",V(X(30),-.7,0),bot),L("РНҚ-полимераза","РНК-полимераза",pol,[pol]),L("Бос нуклеотидтер (А, У, Г, Ц)","Свободные нуклеотиды (А, У, Г, Ц)",free[0],free),L("иРНҚ","иРНК",V(0,1.8,0),rna,null,2),L("Промотор","Промотор",prom,[],null,0,1)],
  anim(p,t){const el=sm(2,3,p),k=Math.floor(el*(N-4))+2;const px=X(Math.min(N-1,k));pol.position.x=p<2?X(2):px;pol.position.y=p<1?.9-.9*sm(0,1,p):0;
   const open=sm(1,1.8,p);for(let i=0;i<N;i++){const d=Math.abs(X(i)-pol.position.x),o=open*Math.max(0,1-d/1.4);top[i].position.y=.37+o*.5;bot[i].position.y=-.37-o*.5}
   const gone=sm(3,3.6,p),out=sm(3.8,4.7,p);rna.forEach((m,i)=>{const made=p>=2&&i<k;m.visible=made;if(made){const age=(k-i)*.32;m.position.set(X(i)+out*1.5,.95+Math.min(.9,age*.12)+gone*.4+out*.4,-out*.8);m.rotation.z=0}});
   free.forEach((f,i)=>{f.position.y+=Math.sin(t*2+i)*.004;f.position.x+=Math.cos(t+i)*.004})}}}

/* 6. Трансляция */
function translation(g){const cod=['AUG','GCU','UUC','GGA','AAG','UGG','CAU','UAA'],AA=['Мет','Ала','Фен','Гли','Лиз','Три','Гис','Стоп'],AC=[0xff595e,0xffca3a,0x8ac926,0x1982c4,0x6a4c93,0xf15bb5,0x00bbf9,0x999999];const W=.36,X=i=>(i-4)*W*3;
 const m=[];cod.forEach((c,ci)=>c.split('').forEach((b,k)=>{const x=X(ci)+(k-1)*W;m.push(cyl(g,V(x,-.9,0),V(x,-.55,0),.1,BASE[b]))}));const mbb=cyl(g,V(X(0)-1,-.95,0),V(X(7)+1,-.95,0),.06,0xdee2e6);
 const big=add(g,bumpy(new T.SphereGeometry(1.2,48,32),.05,7),PM(0x4cc9f0,{op:.5,clearcoat:1}),V(0,.55,0),[1.35,.9,1]),small=add(g,bumpy(new T.SphereGeometry(.9,48,32),.05,7),PM(0x4895ef,{op:.55,clearcoat:1}),V(0,-1.25,0),[1.4,.45,.9]);
 const mkT=(c,i)=>{const t=new T.Group();g.add(t);tube(t,[V(-.25,0,0),V(-.25,.8,0),V(0,1.1,0),V(.25,.8,0),V(.25,0,0)],.08,0xb5179e);c.split('').forEach((b,k)=>cyl(t,V((k-1)*.24,-.05,0),V((k-1)*.24,.1,0),.07,BASE[RPAIR[b]==='U'?'A':({A:'U',U:'A',G:'C',C:'G'})[b]]));const aa=sph(t,.2,AC[i],V(0,1.35,0),null,{em:AC[i],ei:.25});t.userData.aa=aa;return t};
 const trnas=cod.slice(0,7).map(mkT);const chain=[];for(let i=0;i<7;i++){chain.push(sph(g,.2,AC[i],V(0,0,0),null,{em:AC[i],ei:.25}))}const bonds=[];for(let i=0;i<6;i++)bonds.push(cyl(g,V(0,0,0),V(0,.1,0),.04,0xffffff,{em:0xffffff,ei:.8}));
 const rel=sph(g,.25,0xadb5bd,V(0,0,0));
 const steps=[["Инициация: рибосома иРНҚ-ның АУГ (старт) кодонына бекінеді, Мет-тРНҚ келеді","Инициация: рибосома садится на старт-кодон АУГ, приходит Мет-тРНК"],["тРНҚ антикодоны иРНҚ кодонына комплементар бекінеді","Антикодон тРНК комплементарно связывается с кодоном иРНК"],["Пептидтік байланыс: амин қышқылдары бір-біріне жалғанады","Пептидная связь: аминокислоты соединяются друг с другом"],["Рибосома бір кодонға (3 нуклеотид) жылжиды – тізбек ұзарады","Рибосома сдвигается на один кодон (3 нуклеотида) – цепь растёт"],["Терминация: стоп-кодон (УАА) – ақуыз босайды","Терминация: стоп-кодон (УАА) – белок освобождается"],["Полипептид оралып, ақуыздың кеңістік құрылымы түзіледі","Полипептид сворачивается – образуется пространственная структура белка"]];
 return{steps,view:[0,.2,1],labels:[L("иРНҚ кодондары","Кодоны иРНК",V(X(6),-1.1,0),m),L("Рибосома (үлкен суббірлік)","Рибосома (большая субъединица)",big,[big]),L("Кіші суббірлік","Малая субъединица",small,[small]),L("тРНҚ (антикодон)","тРНК (антикодон)",trnas[1],trnas[1].children,null,1),L("Пептидтік байланыс","Пептидная связь",bonds[0],bonds,null,2),L("Полипептид (ақуыз)","Полипептид (белок)",chain[0],chain,null,3),L("Стоп-кодон","Стоп-кодон",V(X(7),-1.1,0),[],null,4)],
  anim(p,t){const n=p<1?1:p<3?2:Math.min(7,2+Math.floor((p-3)*3.2));const rx=X(Math.min(6,n-1))+(p>=3&&p<4.5?((p-3)*3.2%1)*W*3*sm(0,.4,(p-3)*3.2%1):0);
   big.position.x=small.position.x=rx;
   trnas.forEach((tr,i)=>{const inSite=i<n&&i>=n-2&&p<4.6;const ap=i===n-1?sm(0,1,(p<1?p:p<3?p-1:(p-3)*3.2%1)):1;tr.visible=inSite;tr.position.set(X(i),-.5+(1-ap)*2.4,(1-ap)*1.2);tr.userData.aa.visible=i===n-1&&p<2.6});
   const fold=sm(5,5.7,p),relz=sm(4.2,4.9,p);const ctr=V(rx+.4,2.3,0);chain.forEach((c,i)=>{const made=i<n-1||(p>=2.6&&i<n);c.visible=made&&!(i===6&&p<4);const k=n-1-i;const base=V(rx-.3-.42*k,1.5+.12*Math.sin(k)+relz*.5,.2*Math.cos(k*1.3));const fl=ctr.clone().add(V(Math.cos(i*1.9)*.42,Math.sin(i*1.3)*.42,Math.sin(i*2.1)*.42));c.position.copy(base.lerp(fl,fold))});
   bonds.forEach((b,i)=>{const a=chain[i],c=chain[i+1];b.visible=a.visible&&c.visible;if(b.visible){const d=c.position.clone().sub(a.position);b.position.copy(a.position.clone().add(c.position).multiplyScalar(.5));b.scale.set(1,d.length()/.1,1);b.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}});
   glow(bonds,p>=2&&p<3,t);rel.visible=false}}}

const STAGES=[['',["Жасуша","Клетка"],cell],['nuc',["Ядро","Ядро"],nucleus],['chr',["Хромосома","Хромосома"],chromosome],['dna',["ДНҚ","ДНК"],dna],['tx',["Транскрипция","Транскрипция"],transcription],['tl',["Трансляция","Трансляция"],translation]];
MODELS.journey={n:["Жасуша ішіне саяхат","Путешествие в клетку"],journey:1,stLabel:["Деңгейлер: үлкейту","Уровни: приближение"],stNorm:STAGES[0][1],
 states:STAGES.slice(1).map(([id,n])=>({id,n,d:null})),
 build(g,st){sd=11;const S=STAGES.find(s=>s[0]===(st||''))||STAGES[0];const r=S[2](g);r.journey=1;return r}};
})();

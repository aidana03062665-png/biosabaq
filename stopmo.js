/* Стоп-моушн (қағаз қиындылары) фильмдері: canvas 2D, 12 кадр/сек, «тірі» қағаз жиектері.
   SM.films[id] = {dur, cues:[[t0,t1,[kz,ru]]], draw(g, t)}; g — сурет салу құралдары */
(function(){
const W=1280,H=720,FPS=12;
let tex=null;
function mkTex(){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');const id=x.createImageData(512,512);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<id.data.length;i+=4){const v=200+r()*55;id.data[i]=v;id.data[i+1]=v;id.data[i+2]=v;id.data[i+3]=255}x.putImageData(id,0,0);
 x.globalAlpha=.08;x.strokeStyle='#5a4020';for(let i=0;i<140;i++){x.lineWidth=.5+r();x.beginPath();const a=r()*512,b=r()*512;x.moveTo(a,b);x.quadraticCurveTo(a+r()*30-15,b+r()*30-15,a+r()*60-30,b+r()*60-30);x.stroke()}return c}
const hash=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295};
function G(x,t){const f=Math.floor(t*FPS),boil=Math.floor(f/2);let pat=null;
 const g={x,t:f/FPS,f,boil,W,H,
  rnd:(i,k=0)=>hash(boil*31+k,i),
  /* қағаз фон */
  bg(col='#d8b98a'){if(!tex)tex=mkTex();x.fillStyle=col;x.fillRect(0,0,W,H);if(!pat)pat=x.createPattern(tex,'repeat');x.save();x.globalCompositeOperation='multiply';x.globalAlpha=.55;x.fillStyle=pat;x.fillRect(0,0,W,H);x.restore();
   const v=x.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(40,20,0,.35)');x.fillStyle=v;x.fillRect(0,0,W,H)},
  /* жиегі «дірілдейтін» көпбұрыш */
  jit(pts,a=1.4,k=0){return pts.map((p,i)=>[p[0]+(hash(boil*7+k,i)-.5)*2*a,p[1]+(hash(boil*13+k,i+999)-.5)*2*a])},
  ell(cx,cy,rx,ry,n=40,rot=0){const o=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const px=Math.cos(a)*rx,py=Math.sin(a)*ry;o.push([cx+px*Math.cos(rot)-py*Math.sin(rot),cy+px*Math.sin(rot)+py*Math.cos(rot)])}return o},
  rect(x0,y0,w,h,r=10){const o=[];const seg=(ax,ay,bx,by,n)=>{for(let i=0;i<n;i++)o.push([ax+(bx-ax)*i/n,ay+(by-ay)*i/n])};const n=8;
   seg(x0+r,y0,x0+w-r,y0,n);for(let i=0;i<4;i++){const a=-Math.PI/2+i/4*Math.PI/2;o.push([x0+w-r+Math.cos(a)*r,y0+r+Math.sin(a)*r])}seg(x0+w,y0+r,x0+w,y0+h-r,n);for(let i=0;i<4;i++){const a=i/4*Math.PI/2;o.push([x0+w-r+Math.cos(a)*r,y0+h-r+Math.sin(a)*r])}
   seg(x0+w-r,y0+h,x0+r,y0+h,n);for(let i=0;i<4;i++){const a=Math.PI/2+i/4*Math.PI/2;o.push([x0+r+Math.cos(a)*r,y0+h-r+Math.sin(a)*r])}seg(x0,y0+h-r,x0,y0+r,n);for(let i=0;i<4;i++){const a=Math.PI+i/4*Math.PI/2;o.push([x0+r+Math.cos(a)*r,y0+r+Math.sin(a)*r])}return o},
  heartShape(cx,cy,s){const o=[];for(let i=0;i<48;i++){const a=i/48*Math.PI*2;const px=16*Math.pow(Math.sin(a),3),py=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));o.push([cx+px*s,cy+py*s])}return o},
  path(pts){x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()},
  /* қағаз бөлігі: көлеңке + түс + текстура + ақ жиек */
  paper(pts,col,o={}){const p=g.jit(pts,(o.j==null?1.3:o.j),o.k||0);x.save();if(o.a!=null)x.globalAlpha=o.a;
   x.shadowColor='rgba(40,20,0,.38)';x.shadowBlur=(o.sb==null?7:o.sb);x.shadowOffsetX=(o.so==null?4:o.so);x.shadowOffsetY=((o.so==null?4:o.so))+2;g.path(p);x.fillStyle=o.edge||'#fbf6ec';x.fill();x.restore();
   x.save();if(o.a!=null)x.globalAlpha=o.a;const q=o.edge===false?p:p.map(v=>v);g.path(q);x.clip();
   const cx=q.reduce((a,v)=>a+v[0],0)/q.length,cy=q.reduce((a,v)=>a+v[1],0)/q.length;
   x.beginPath();g.path(g.jit(pts.map(v=>[cx+(v[0]-cx)*.985-.6,cy+(v[1]-cy)*.985-.6]),1.3,o.k||0));x.fillStyle=col;x.fill();
   if(!pat)pat=x.createPattern(tex||(tex=mkTex()),'repeat');x.globalCompositeOperation='multiply';x.globalAlpha=((o.a==null?1:o.a))*.35;x.fillStyle=pat;x.fillRect(cx-400,cy-400,800,800);x.restore()},
  /* қағаз жолақ-түтік */
  tube(pts,w,col,o={}){const L=[],R=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const ww=typeof w==='function'?w(i/(pts.length-1)):w;L.push([pts[i][0]-dy*ww/2,pts[i][1]+dx*ww/2]);R.push([pts[i][0]+dy*ww/2,pts[i][1]-dx*ww/2])}g.paper(L.concat(R.reverse()),col,o)},
  /* белгі: ақ қағаз + скотч */
  tag(s,px,py,o={}){x.save();x.font=`800 ${o.fs||22}px Inter,Arial,sans-serif`;const tw=x.measureText(s).width,w=tw+26,h=(o.fs||22)+18;const rot=((hash(o.k||px,py|0)-.5)*.08);
   x.translate(px,py);x.rotate(rot);const r=g.rect(-w/2,-h/2,w,h,4);g.paper(r,o.bg||'#fffdf6',{j:.8,k:o.k,sb:4,so:2});
   x.fillStyle='rgba(255,236,160,.75)';x.fillRect(-14,-h/2-7,28,13);x.fillStyle=o.c||'#2b1d10';x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,1);x.restore()},
  /* үлкен жазу */
  text(s,px,py,o={}){x.save();x.font=`${o.w||900} ${o.fs||40}px Inter,Arial,sans-serif`;x.textAlign=o.al||'center';x.textBaseline='middle';x.translate(px,py);x.rotate(o.rot||0);x.fillStyle='rgba(40,20,0,.3)';x.fillText(s,3,4);x.fillStyle=o.c||'#2b1d10';x.fillText(s,0,0);x.restore()},
  arrow(ax,ay,bx,by,col='#2b1d10',w=5){const a=Math.atan2(by-ay,bx-ax);x.save();x.strokeStyle=col;x.fillStyle=col;x.lineWidth=w;x.lineCap='round';x.setLineDash([12,9]);x.lineDashOffset=-g.f*3;x.beginPath();x.moveTo(ax,ay);x.lineTo(bx-Math.cos(a)*14,by-Math.sin(a)*14);x.stroke();x.setLineDash([]);x.beginPath();x.moveTo(bx,by);x.lineTo(bx-Math.cos(a-.45)*22,by-Math.sin(a-.45)*22);x.lineTo(bx-Math.cos(a+.45)*22,by-Math.sin(a+.45)*22);x.closePath();x.fill();x.restore()},
  /* t0..t1 аралығында 0→1 (кадрлап) */
  k:(t0,t1)=>Math.max(0,Math.min(1,(f/FPS-t0)/(t1-t0))),
  ease:v=>v<.5?2*v*v:1-Math.pow(-2*v+2,2)/2,
  pop:(t0)=>{const v=Math.max(0,Math.min(1,(f/FPS-t0)/.5));return v<1?(v<.6?v/.6*1.15:1.15-(v-.6)/.4*.15):1},
  lerp:(a,b,v)=>a+(b-a)*v,
  along(pts,v){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const d=v*L[L.length-1];let i=1;while(i<L.length-1&&L[i]<d)i++;const u=(d-L[i-1])/((L[i]-L[i-1])||1);return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*u,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*u]},
  scale(s,cx,cy,fn){x.save();x.translate(cx,cy);x.scale(s,s);x.translate(-cx,-cy);fn();x.restore()}};
 return g}
const mixc=(a,b,v)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return'#'+A.map((c,i)=>Math.round(c+(B[i]-c)*v).toString(16).padStart(2,'0')).join('')};

/* ---------- Фильм: Жүрек және қан айналымы ---------- */
const RED='#d6333a',BLUE='#3b6fd6',PINK='#f19aa6',YEL='#f2c14e',DRED='#8e1f2a';
/* жүрек сызбасы: экранның сол жағы — науқастың оң жағы */
function heartDiagram(g,cx,cy,s,o={}){const P=(a,b)=>[cx+a*s,cy+b*s];const pts=a=>a.map(v=>P(v[0],v[1]));const dark=o.mi;
 // ірі тамырлар (тегіс қисықтар)
 const bz=(a,b,c,d,n=14)=>{const o=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;o.push([v*v*v*a[0]+3*v*v*u*b[0]+3*v*u*u*c[0]+u*u*u*d[0],v*v*v*a[1]+3*v*v*u*b[1]+3*v*u*u*c[1]+u*u*u*d[1]])}return o};
 g.tube(pts([[-110,-270],[-108,-160],[-100,-90]]),46*s,BLUE,{k:21});// жоғарғы қуыс вена
 g.tube(pts([[-110,270],[-108,200],[-100,140]]),46*s,BLUE,{k:22});// төменгі қуыс вена
 g.tube(pts(bz([-25,-170],[-90,-200],[-160,-205],[-235,-190])),36*s,BLUE,{k:23});g.tube(pts(bz([-25,-170],[30,-205],[120,-215],[200,-205])),34*s,BLUE,{k:24});// өкпе артериясының тармақтары
 g.tube(pts([[140,-95],[200,-120],[270,-125]]),30*s,RED,{k:26});g.tube(pts([[140,-50],[205,-45],[272,-30]]),30*s,RED,{k:27});// өкпе веналары
 const ao=bz([45,30],[35,-170],[70,-300],[170,-290]).concat(bz([170,-290],[260,-280],[262,-200],[250,-120]).slice(1)).concat([[245,0],[240,150]]);
 g.tube(pts(ao),o.ath?(v=>(v>.78&&v<.9?30:52)*s):52*s,RED,{k:25});// қолқа
 g.tube(pts(bz([-60,30],[-60,-60],[-40,-130],[-25,-175])),46*s,mixc(BLUE,'#2c4f9c',.15),{k:28});// өкпе сабауы
 // камералар
 g.paper(g.ell(P(-80,-40)[0],P(-80,-40)[1],95*s,82*s,36),BLUE,{k:31});// оң жүрекше
 g.paper(g.ell(P(110,-60)[0],P(110,-60)[1],85*s,72*s,36),RED,{k:32});// сол жүрекше
 g.paper(pts([[-170,40],[-10,40],[-10,150],[-40,215],[-90,215],[-160,140]]),mixc(BLUE,'#2c4f9c',.2),{k:33});// оң қарынша
 g.paper(pts([[10,30],[195,30],[190,140],[120,250],[60,265],[20,200]]),mixc(RED,'#a52a31',.15),{k:34});// сол қарынша
 if(dark){g.paper(g.ell(P(120,180)[0],P(120,180)[1],55*s*dark,40*s*dark,24,.4),'#5a3a3a',{k:35})}
 // перде
 g.paper(pts([[-6,-20],[8,-20],[10,230],[-4,230]]),'#f3e3c9',{k:36,j:.8});
 // қақпақшалар
 const vo=(o.valve==null?0:o.valve);g.paper(pts([[-170,30],[-90+vo*-20,40+vo*45],[-90,30]]),'#fff6e0',{k:37,j:.6,sb:3});g.paper(pts([[-90,30],[-15+vo*-10,40+vo*45],[-15,30]]),'#fff6e0',{k:38,j:.6,sb:3});
 g.paper(pts([[15,22],[95+vo*10,32+vo*45],[95,22]]),'#fff6e0',{k:39,j:.6,sb:3});g.paper(pts([[95,22],[190+vo*-10,32+vo*45],[190,22]]),'#fff6e0',{k:40,j:.6,sb:3});
 if(o.ath){const gr=o.ath;g.paper(g.ell(P(232,-10)[0],P(232,-10)[1],18*s*gr,26*s*gr,18),YEL,{k:41})}}
const HEART={id:'heart',dur:118,
 cues:[[0,7,['Жүрек және қан айналымы','Сердце и кровообращение']],
  [7,13,['Жүрек — қанды бүкіл денеге айдайтын бұлшықетті сорғы.','Сердце — мышечный насос, который гонит кровь по всему телу.']],
  [13,19,['Ол кеуде қуысында, екі өкпенің арасында, сол жаққа қарай ығысып орналасқан.','Оно лежит в грудной полости между лёгкими, смещено влево.']],
  [19,27,['Адам жүрегі төрт камералы: екі жүрекше және екі қарынша.','Сердце человека четырёхкамерное: два предсердия и два желудочка.']],
  [27,35,['Оң жағында — көктамыр қаны (көк), сол жағында — артерия қаны (қызыл). Оларды перде бөліп тұрады.','Справа — венозная кровь (синяя), слева — артериальная (красная). Их разделяет перегородка.']],
  [35,47,['Кіші қан айналым шеңбері: оң қарынша → өкпе артериясы → өкпе. Мұнда қан оттегімен қаныққан.','Малый круг: правый желудочек → лёгочная артерия → лёгкие. Здесь кровь насыщается кислородом.']],
  [47,60,['Үлкен қан айналым шеңбері: сол қарынша → қолқа → дене мүшелері → қуыс веналар → оң жүрекше.','Большой круг: левый желудочек → аорта → органы тела → полые вены → правое предсердие.']],
  [60,68,['Қақпақшалар есік сияқты: қанды тек бір бағытта өткізеді.','Клапаны работают как дверцы: пропускают кровь только в одну сторону.']],
  [68,76,['Жүрек циклі 0,8 секунд: жүрекшелер — 0,1 с, қарыншалар — 0,3 с, жалпы үзіліс — 0,4 с.','Сердечный цикл — 0,8 с: предсердия — 0,1 с, желудочки — 0,3 с, общая пауза — 0,4 с.']],
  [76,86,['Атеросклероз: артерия қабырғасына холестерин бляшкасы жиналып, тамыр тарылады.','Атеросклероз: на стенке артерии растёт холестериновая бляшка, сосуд сужается.']],
  [86,96,['Тәж артерия бітелсе, жүрек бұлшықетінің бір бөлігі оттегісіз өледі — миокард инфарктісі. Бірден 103-ке қоңырау шалыңыз!','Если венечная артерия закупорится, часть мышцы сердца погибает — инфаркт миокарда. Сразу звоните 103!']],
  [96,110,['Жүректі сақтау үшін: күнде қозғалыс, дұрыс тамақтану және темекісіз өмір.','Чтобы беречь сердце: ежедневное движение, правильное питание и жизнь без курения.']],
  [110,118,['BioSabaq — биология мұғалімінен мұғалімдерге','BioSabaq — от учителя биологии учителям']]],
 draw(g,t,lg){const x=g.x;g.bg();
  if(t<7){// титр
   const ttl=lg?['Сердце и','кровообращение']:['Жүрек және','қан айналымы'];
   const b=g.pop(.3);g.scale(b*(1+.06*Math.max(0,Math.sin(g.t*7.5))),W/2,250,()=>g.paper(g.heartShape(W/2,250,9),RED,{k:1}));
   ttl.forEach((s,i)=>{const v=g.k(1.2+i*.6,1.7+i*.6);if(v>0)g.text(s,W/2,420+i*72-(1-v)*40,{fs:64,rot:(i?.02:-.02),c:i?DRED:'#2b1d10'})});
   if(t>3)g.tag(lg?'Стоп-моушн урок':'Стоп-моушн сабақ',W/2,610,{k:3,bg:'#fff3c4'});return}
  if(t<19){// дене
   const cx=W/2,cy=380;const sl=Math.round((1-g.k(7,8.5))*6)/6;x.save();x.translate(0,sl*400);
   g.paper(g.ell(cx,150,62,70,30),'#f2c9a0',{k:2});g.paper(g.rect(cx-130,215,260,330,90),'#f2c9a0',{k:3});
   g.tube([[cx-120,250],[cx-190,380],[cx-205,520]],52,'#f2c9a0',{k:4});g.tube([[cx+120,250],[cx+190,380],[cx+205,520]],52,'#f2c9a0',{k:5});
   g.paper(g.ell(cx-62,340,52,92,24,.08),PINK,{k:6});g.paper(g.ell(cx+65,340,48,88,24,-.08),PINK,{k:7});
   const beat=1+.12*Math.max(0,Math.sin(g.t*7.5));g.scale(beat,cx+22,365,()=>g.paper(g.heartShape(cx+22,365,2.4),RED,{k:8}));x.restore();
   if(t>9){g.tag(lg?'Сердце':'Жүрек',cx+260,370,{k:9,c:DRED});g.arrow(cx+200,370,cx+60,366,DRED,4)}
   if(t>13){g.tag(lg?'Лёгкие':'Өкпе',cx-290,300,{k:10});g.arrow(cx-220,300,cx-110,320,'#7a3b45',4)}
   if(t>15)g.tag(lg?'смещено влево':'сол жаққа ығысқан',cx+250,450,{k:11,fs:18,bg:'#fff3c4'});return}
  if(t<35){// камералар
   const sc=g.ease(g.k(19,20.5));heartDiagram(g,W/2-30,H/2+10,.85*Math.max(.05,sc));
   const L=[[19.8,lg?'Правое предсердие':'Оң жүрекше',W/2-30-80*.85-250,H/2+10-40*.85,BLUE],[21.6,lg?'Правый желудочек':'Оң қарынша',W/2-30-250-80,H/2+10+130*.85,BLUE],[23.4,lg?'Левое предсердие':'Сол жүрекше',W/2-30+110*.85+250,H/2+10-60*.85,RED],[25.2,lg?'Левый желудочек':'Сол қарынша',W/2-30+250+80,H/2+10+130*.85,RED]];
   L.forEach((l,i)=>{if(t>l[0]){const v=g.pop(l[0]);g.scale(v,l[2],l[3],()=>g.tag(l[1],l[2],l[3],{k:50+i,c:l[4]===RED?DRED:'#1f3f8a'}))}});
   if(t>27)g.tag(lg?'Перегородка':'Перде',W/2-30,H/2+10+250*.85+28,{k:60,bg:'#fff3c4'});
   if(t>29){g.tag(lg?'Аорта':'Қолқа',W/2-30+280,H/2+10-320*.85,{k:61,c:DRED})}
   if(t>30.5)g.tag(lg?'Лёгочная артерия':'Өкпе артериясы',W/2-30-330,H/2+10-250*.85,{k:62,c:'#1f3f8a'});
   if(t>32)g.tag(lg?'Полые вены':'Қуыс веналар',W/2-30-300,H/2+10+200*.85,{k:63,c:'#1f3f8a',fs:18});return}
  if(t<60){// қан айналым шеңберлері (сызба)
   const cx=W/2,cy=H/2;g.paper(g.rect(cx-150,40,300,110,40),PINK,{k:70});g.paper(g.ell(cx-60,95,45,48,20),'#f6b3bd',{k:71});g.paper(g.ell(cx+60,95,45,48,20),'#f6b3bd',{k:72});
   g.text(lg?'ЛЁГКИЕ':'ӨКПЕ',cx,95,{fs:30,c:'#7a2b36'});
   g.paper(g.rect(cx-200,560,400,110,40),'#e9c79b',{k:73});g.text(lg?'ОРГАНЫ ТЕЛА':'ДЕНЕ МҮШЕЛЕРІ',cx,615,{fs:30,c:'#5a3a1a'});
   // жүрек ортада (схема)
   g.paper(g.rect(cx-150,250,140,90,30),BLUE,{k:74});g.paper(g.rect(cx-150,350,140,110,30),mixc(BLUE,'#2c4f9c',.25),{k:75});
   g.paper(g.rect(cx+10,250,140,90,30),RED,{k:76});g.paper(g.rect(cx+10,350,140,110,30),mixc(RED,'#a52a31',.2),{k:77});
   g.text(lg?'ПП':'ОЖ',cx-80,295,{fs:24,c:'#fff'});g.text(lg?'ПЖ':'ОҚ',cx-80,405,{fs:24,c:'#fff'});g.text(lg?'ЛП':'СЖ',cx+80,295,{fs:24,c:'#fff'});g.text(lg?'ЛЖ':'СҚ',cx+80,405,{fs:24,c:'#fff'});
   const small=[[cx-80,400],[cx-250,400],[cx-250,100],[cx-150,95],[cx+150,95],[cx+250,100],[cx+250,290],[cx+150,295],[cx+80,295],[cx+80,400]];
   const big=[[cx+80,400],[cx+330,420],[cx+330,615],[cx+200,615],[cx-200,615],[cx-330,615],[cx-330,290],[cx-150,295],[cx-80,295],[cx-80,400]];
   const smallOn=t<47||t>=55,bigOn=t>=47;
   const half=(r,a,b)=>r.slice(a,b);x.save();x.globalAlpha=1;
   g.tube(half(small,0,4),26,'#6f93e0',{k:84,j:.8,sb:4,a:smallOn?1:.45});g.tube(half(small,4,10),26,'#e77a80',{k:85,j:.8,sb:4,a:smallOn?1:.45});
   g.tube(half(big,0,5),26,'#e77a80',{k:86,j:.8,sb:4,a:bigOn?1:.45});g.tube(half(big,4,10),26,'#6f93e0',{k:87,j:.8,sb:4,a:bigOn?1:.45});x.restore();
   g.paper(g.rect(cx-150,250,140,90,30),BLUE,{k:74});g.paper(g.rect(cx-150,350,140,110,30),mixc(BLUE,'#2c4f9c',.25),{k:75});
   g.paper(g.rect(cx+10,250,140,90,30),RED,{k:76});g.paper(g.rect(cx+10,350,140,110,30),mixc(RED,'#a52a31',.2),{k:77});
   g.text(lg?'ПП':'ОЖ',cx-80,295,{fs:24,c:'#fff'});g.text(lg?'ПЖ':'ОҚ',cx-80,405,{fs:24,c:'#fff'});g.text(lg?'ЛП':'СЖ',cx+80,295,{fs:24,c:'#fff'});g.text(lg?'ЛЖ':'СҚ',cx+80,405,{fs:24,c:'#fff'});
   g.paper(g.rect(cx-150,40,300,110,40),PINK,{k:70});g.paper(g.ell(cx-60,95,45,48,20),'#f6b3bd',{k:71});g.paper(g.ell(cx+60,95,45,48,20),'#f6b3bd',{k:72});g.text(lg?'ЛЁГКИЕ':'ӨКПЕ',cx,95,{fs:30,c:'#7a2b36'});
   g.paper(g.rect(cx-200,560,400,110,40),'#e9c79b',{k:73});g.text(lg?'ОРГАНЫ ТЕЛА':'ДЕНЕ МҮШЕЛЕРІ',cx,615,{fs:30,c:'#5a3a1a'});
   x.save();x.globalAlpha=smallOn?1:.35;g.arrow(cx-250,380,cx-250,140,'#1f3f8a');g.arrow(cx+250,140,cx+250,270,DRED);x.restore();
   x.save();x.globalAlpha=bigOn?1:.35;g.arrow(cx+330,440,cx+330,590,DRED);g.arrow(cx-330,590,cx-330,320,'#1f3f8a');x.restore();
   const N=7;const cell=(route,ph,c0,c1,sw)=>{for(let i=0;i<N;i++){const v=((g.t*.09+i/N+ph)%1);const p=g.along(route,v);const col=v<sw?c0:c1;g.paper(g.ell(p[0],p[1],13,13,14),col,{k:100+i+(ph*10|0),j:.7,sb:3,so:2})}};
   if(smallOn)cell(small,0,BLUE,RED,.4);if(bigOn)cell(big,.5,RED,BLUE,.45);
   g.tag(lg?'Малый круг':'Кіші шеңбер',cx-430,250,{k:80,c:'#1f3f8a',bg:smallOn?'#fff3c4':'#fffdf6'});g.tag(lg?'Большой круг':'Үлкен шеңбер',cx+440,520,{k:81,c:DRED,bg:bigOn?'#fff3c4':'#fffdf6'});
   if(t>40&&t<47)g.tag('O₂ ↑   CO₂ ↓',cx,185,{k:82,fs:20,bg:'#e5f7ee'});if(t>52)g.tag('O₂ → '+(lg?'клеткам':'жасушаларға'),cx,520,{k:83,fs:18,bg:'#e5f7ee'});return}
  if(t<76){// қақпақшалар мен цикл
   const ph=(g.t%0.8)/0.8;const vo=ph<.12?0:ph<.5?1:0;heartDiagram(g,430,H/2+20,.8,{valve:vo});
   g.tag(lg?'Клапаны':'Қақпақшалар',430,H/2+20+30*.8-60,{k:90,bg:'#fff3c4'});
   if(t>=68){const R=150,cx=990,cy=330;const segs=[[0,.125,lg?'Предсердия 0,1 с':'Жүрекшелер 0,1 с',BLUE],[.125,.5,lg?'Желудочки 0,3 с':'Қарыншалар 0,3 с',RED],[.5,1,lg?'Пауза 0,4 с':'Үзіліс 0,4 с','#6bb36b']];
    segs.forEach((s,i)=>{const p=[[cx,cy]];for(let a=s[0];a<=s[1]+.001;a+=.02)p.push([cx+Math.cos(-Math.PI/2+a*Math.PI*2)*R,cy+Math.sin(-Math.PI/2+a*Math.PI*2)*R]);g.paper(p,s[3],{k:91+i})});
    const a=-Math.PI/2+ph*Math.PI*2;x.save();x.strokeStyle='#2b1d10';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*(R-14),cy+Math.sin(a)*(R-14));x.stroke();x.restore();
    g.paper(g.ell(cx,cy,14,14,12),'#2b1d10',{k:95});segs.forEach((s,i)=>g.tag(s[2],cx,cy+R+40+i*48,{k:96+i,fs:19,c:i===1?DRED:i?'#2f6b2f':'#1f3f8a'}));g.text('0,8 с',cx,cy-R-40,{fs:44})}
   else{const b=1+.1*Math.max(0,Math.sin(g.t*7.85));g.scale(b,990,330,()=>g.paper(g.heartShape(990,330,6),RED,{k:98}));g.text(lg?'тук-тук':'дүк-дүк',990,520,{fs:40,c:DRED,rot:-.05})}return}
  if(t<96){// атеросклероз → инфаркт
   const y0=300,y1=420;const gr=t<86?Math.min(1,Math.floor(g.k(77,85)*6)/6):1;
   g.paper(g.rect(60,y0-50,W-120,50,14),RED,{k:110});g.paper(g.rect(60,y1,W-120,50,14),RED,{k:111});x.save();x.fillStyle='rgba(255,220,220,.55)';x.fillRect(66,y0,W-132,y1-y0);x.restore();
   const pw=gr*95;if(gr>0){g.paper(g.ell(W/2,y0,150*gr+20,pw,28),YEL,{k:112});g.paper(g.ell(W/2,y1,150*gr+20,pw*.8,28),YEL,{k:113})}
   for(let i=0;i<12;i++){const sp=t>=88?.15:1-gr*.55;const v=((g.t*.12*sp+i/12)%1);let px=60+v*(W-120),py=(y0+y1)/2+Math.sin(i*2.3)*40;const near=Math.abs(px-W/2)<200;if(near)py=(y0+y1)/2+Math.sin(i*2.3)*40*(1-gr*.8);if(t>=88&&px>W/2-160&&px<W/2+20)px=W/2-160-((i%4)*30);g.paper(g.ell(px,py,16,16,14),RED,{k:120+i,j:.7,sb:3,so:2})}
   if(t>=86){g.paper(g.ell(W/2-80,(y0+y1)/2,46,40,20),DRED,{k:130})}
   g.tag(lg?'Холестериновая бляшка':'Холестерин бляшкасы',W/2,y0-110,{k:131,c:'#7a5a10',bg:'#fff3c4'});g.tag(lg?'Артерия':'Артерия',160,y1+110,{k:132,c:DRED});
   if(t>=86){g.tag(lg?'Тромб':'Тромб',W/2-80,y1+110,{k:133,c:DRED});const v=g.pop(88);g.scale(v,W/2+330,610,()=>{g.paper(g.rect(W/2+150,570,360,80,20),'#e5484d',{k:134});g.text(lg?'ИНФАРКТ → 103':'ИНФАРКТ → 103',W/2+330,610,{fs:34,c:'#fff'})})}return}
  if(t<110){// сау өмір
   const cards=[[96.5,lg?'Движение':'Қозғалыс','#6bb36b'],[99,lg?'Питание':'Тамақтану','#f2a516'],[101.5,lg?'Без курения':'Темекісіз','#3b82f6']];
   cards.forEach((c,i)=>{if(t<c[0])return;const cx=250+i*390,cy=330;const v=g.pop(c[0]);g.scale(v,cx,cy,()=>{g.paper(g.rect(cx-160,cy-190,320,380,26),'#fffdf6',{k:140+i});g.paper(g.rect(cx-160,cy-190,320,70,26),c[2],{k:150+i});g.text(c[1],cx,cy-155,{fs:30,c:'#fff'});
     if(i===0){const st=Math.floor(g.t*6)%2;g.paper(g.ell(cx,cy-60,26,26,16),'#f2c9a0',{k:160});g.tube([[cx,cy-30],[cx+6,cy+50]],22,'#3b82f6',{k:161});g.tube([[cx+2,cy-10],[cx+(st?45:-40),cy+25]],14,'#f2c9a0',{k:162});g.tube([[cx+6,cy+45],[cx+(st?-35:40),cy+120]],16,'#2b1d10',{k:163});g.tube([[cx+6,cy+45],[cx+(st?40:-30),cy+115]],16,'#2b1d10',{k:164})}
     if(i===1){g.paper(g.ell(cx,cy+20,80,74,30),RED,{k:165});g.paper(g.ell(cx+20,cy-70,30,14,14,-.6),'#2f9e44',{k:166});g.tube([[cx,cy-50],[cx-4,cy-80]],8,'#7a4a1a',{k:167})}
     if(i===2){g.paper(g.rect(cx-110,cy-10,200,36,8),'#fffdf6',{k:168});g.paper(g.rect(cx+60,cy-10,30,36,6),'#f2a516',{k:169});x.save();x.strokeStyle='#e5484d';x.lineWidth=14;x.beginPath();x.arc(cx-10,cy+8,110,0,7);x.moveTo(cx-88,cy-70);x.lineTo(cx+68,cy+86);x.stroke();x.restore()}})});return}
  // соңы
  const v=g.pop(110.3);g.scale(v,W/2,280,()=>g.text('BioSabaq',W/2,280,{fs:110,c:'#0f6f66'}));
  if(t>111.5)g.text(lg?'От учителя биологии — учителям':'Биология мұғалімінен — мұғалімдерге',W/2,400,{fs:36,w:800});
  if(t>113)g.tag(lg?'Сисекенова А. М., СШ №1 г. Хромтау':'Сисекенова А. М., №1 Хромтау орта мектебі',W/2,500,{k:170,fs:22})}};
function subs(g,f,t,lg){const c=f.cues.find(c=>t>=c[0]&&t<c[1]);if(!c||t<7)return;const x=g.x,s=c[2][lg];x.save();x.font='700 30px Inter,Arial,sans-serif';const ws=s.split(' '),L=[];let q='';ws.forEach(w=>{const n=q?q+' '+w:w;if(x.measureText(n).width>1040&&q){L.push(q);q=w}else q=n});if(q)L.push(q);
 const h=L.length*40+26,y=H-h-22;g.paper(g.rect(W/2-560,y,1120,h,10),'#fffdf6',{k:999,j:.9,sb:5,so:3});x.fillStyle='#2b1d10';x.textAlign='center';x.textBaseline='middle';L.forEach((l,i)=>x.fillText(l,W/2,y+13+20+i*40));x.restore()}
window.SM={W,H,FPS,G,films:{heart:HEART},render(id,ctx,t,lg,sub){const f=this.films[id];ctx.save();ctx.clearRect(0,0,W,H);const g=G(ctx,t);g.bg();const bg=g.bg;g.bg=()=>{};const k=.86;ctx.save();ctx.translate(W/2*(1-k),8);ctx.scale(k,k);f.draw(g,Math.min(t,f.dur-.001),lg);ctx.restore();g.bg=bg;if(sub)subs(g,f,t,lg);ctx.restore()}};
})();

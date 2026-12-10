/* NH2 — жаңа процесс-модельдерге ортақ көмекшілер (мәтін-спрайт, көрсеткі, ағын, мөлдірлік) */
(function(){
const {T,V,C,PM,add,sph,cyl,tube,sm,L}=NH;
const cl=(x,a,b)=>Math.max(a==null?0:a,Math.min(b==null?1:b,x));
const st=(p,i,d)=>cl((p-i)/(d||1));          // i-қадамның ішкі прогресі 0..1
const ez=t=>t*t*(3-2*t);
const lerp=(a,b,t)=>a+(b-a)*t;
const lv=(a,b,t)=>a.clone().lerp(b,t);
function rr(x,l,t,w,h,r){x.beginPath();x.moveTo(l+r,t);x.arcTo(l+w,t,l+w,t+h,r);x.arcTo(l+w,t+h,l,t+h,r);x.arcTo(l,t+h,l,t,r);x.arcTo(l,t,l+w,t,r);x.closePath()}
/* мәтін спрайт: txt(g,'Aa',V(),биіктік,{c:'#fff',bg:'#0008',stroke:'#000'}) */
const lg=()=>{try{return +(localStorage.getItem('bios_lang')||0)}catch(e){return 0}};
const tr=a=>Array.isArray(a)?a[lg()]||a[0]:a;
function txt(g,s,p,h,o){o=o||{};s=tr(s);const fs=96,pad=o.bg?30:10,cv=document.createElement('canvas'),x=cv.getContext('2d');const F=k=>`${o.w||800} ${Math.round(fs*k)}px Nunito,"Segoe UI",Arial,sans-serif`;
 const parts=[];String(s).split(/(\^.)/).forEach(t=>{if(!t)return;if(t[0]==='^'&&t.length===2)parts.push([t[1],1]);else parts.push([t,0])});
 let w=0;parts.forEach(q=>{x.font=F(q[1]?.62:1);q[2]=x.measureText(q[0]).width;w+=q[2]});w=Math.ceil(w)+pad*2;cv.width=Math.max(w,cv.height=Math.round(fs*1.3+pad));const y=cv.getContext('2d');
 if(o.bg){y.fillStyle=o.bg;rr(y,1,1,cv.width-2,cv.height-2,cv.height/2-1);y.fill();if(o.bc){y.lineWidth=6;y.strokeStyle=o.bc;y.stroke()}}
 y.textAlign='left';y.textBaseline='middle';let cx=(cv.width-(w-pad*2))/2;parts.forEach(q=>{y.font=F(q[1]?.62:1);const yy=cv.height/2+4-(q[1]?fs*.3:0);if(o.stroke){y.lineJoin='round';y.lineWidth=14;y.strokeStyle=o.stroke;y.strokeText(q[0],cx,yy)}y.fillStyle=o.c||'#ffffff';y.fillText(q[0],cx,yy);cx+=q[2]});
 const tx=new T.CanvasTexture(cv);tx.anisotropy=4;const m=new T.SpriteMaterial({map:tx,transparent:true,depthTest:o.dt===true,depthWrite:false});const sp=new T.Sprite(m);sp.renderOrder=o.ro||10;
 sp.scale.set(h*cv.width/cv.height,h,1);sp.position.copy(p||V(0,0,0));sp.userData.noHR=1;sp.userData.h=h;sp.userData.ar=cv.width/cv.height;g.add(sp);return sp}
function retxt(sp,s,o){const p=sp.position.clone(),h=sp.userData.h,par=sp.parent;par.remove(sp);sp.material.map.dispose();sp.material.dispose();return txt(par,s,p,h,o)}
/* көрсеткі */
function arrow(g,a,b,c,r,o){r=r||.06;const gr=new T.Group();g.add(gr);const d=b.clone().sub(a),Ln=d.length(),hl=Math.min(Ln*.45,r*5);const m=PM(c,Object.assign({r:.35,em:c,ei:.25},o||{}));
 const sh=new T.Mesh(new T.CylinderGeometry(r,r,Math.max(1e-3,Ln-hl),14),m);sh.position.y=(Ln-hl)/2;const hd=new T.Mesh(new T.ConeGeometry(r*2.6,hl,18),m);hd.position.y=Ln-hl/2;gr.add(sh,hd);
 gr.position.copy(a);gr.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());gr.userData.m=m;return gr}
/* қисық көрсеткі (нүктелер арқылы) */
function carrow(g,pts,c,r,o){r=r||.05;const cu=new T.CatmullRomCurve3(pts);const gr=new T.Group();g.add(gr);const m=PM(c,Object.assign({r:.35,em:c,ei:.25},o||{}));
 gr.add(new T.Mesh(new T.TubeGeometry(cu,64,r,8,false),m));const e=cu.getPoint(1),t=cu.getTangent(1);const hd=new T.Mesh(new T.ConeGeometry(r*2.8,r*7,16),m);hd.position.copy(e.clone().add(t.clone().multiplyScalar(r*2)));hd.quaternion.setFromUnitVectors(V(0,1,0),t);gr.add(hd);gr.userData.m=m;return gr}
/* мөлдірлік (0..1) */
function op(o,a){if(!o)return;o.visible=a>.01;o.traverse(x=>{const ms=x.material?(Array.isArray(x.material)?x.material:[x.material]):[];ms.forEach(m=>{if(m.userData.o0==null){m.userData.o0=m.transparent?m.opacity:1}m.transparent=true;m.opacity=m.userData.o0*a;m.depthWrite=a>.95&&m.userData.o0>.9})})}
function along(cu,f){return cu.getPoint(((f%1)+1)%1)}
/* бөлшектер ағыны: flow(g,[нүктелер],саны,түс,радиус) → {set(t,on,жылд.)} */
function flow(g,pts,n,c,r,o){const cu=pts.isCurve?pts:new T.CatmullRomCurve3(pts);const gr=new T.Group();g.add(gr);const m=PM(c,Object.assign({em:c,ei:.6,r:.3},o||{}));const geo=new T.SphereGeometry(r||.07,14,10);const ps=[];
 for(let i=0;i<n;i++){const s=new T.Mesh(geo,m);gr.add(s);ps.push(s)}
 return {g:gr,cu,set(t,on,sp,fill){gr.visible=!!on;if(!on)return;ps.forEach((s,i)=>{const f=(i/n+t*(sp||.25))%1;const k=fill==null?1:fill;s.visible=f<=k;s.position.copy(cu.getPoint(f))})}}}
/* жылжыту: moveTo(obj, a, b, t) */
const mv=(o,a,b,t)=>o.position.copy(a).lerp(b,ez(cl(t)));
/* тегіс жапсырма-тақта (мәтін жоқ, түс блогы) */
function plate(g,w,h,c,p,o){const m=add(g,new T.BoxGeometry(w,h,.06),PM(c,Object.assign({r:.5,cc:.2},o||{})),p);return m}
/* өсімдік жапырағы / шөп / ағаш */
function tree(g,p,s,c1,c2){const gr=new T.Group();g.add(gr);gr.position.copy(p);gr.scale.setScalar(s||1);cyl(gr,V(0,0,0),V(0,1.1,0),.12,.08,c2||0x8b5a2b,{r:.7});
 [[0,1.5,0,.62],[.3,1.25,.15,.45],[-.3,1.3,-.1,.48],[0,1.95,0,.42]].forEach(([x,y,z,r])=>sph(gr,r,c1||0x2fbf4a,V(x,y,z),[1,.9,1],{r:.6}));return gr}
function pine(g,p,s){const gr=new T.Group();g.add(gr);gr.position.copy(p);gr.scale.setScalar(s||1);cyl(gr,V(0,0,0),V(0,.5,0),.08,.07,0x7a4a22,{r:.7});[0,1,2].forEach(i=>add(gr,new T.ConeGeometry(.55-i*.13,.7,18),PM(0x1f9a52,{r:.6}),V(0,.75+i*.42,0)));return gr}
function grass(g,p,n,h,c){const gr=new T.Group();g.add(gr);gr.position.copy(p);for(let i=0;i<(n||7);i++){const a=i/(n||7)*6.28,r=.05+NH.rnd()*.12;const b=add(gr,new T.ConeGeometry(.025,h||.45,5),PM(c||0x5ad13c,{r:.6}),V(Math.cos(a)*r,(h||.45)/2,Math.sin(a)*r));b.rotation.z=(NH.rnd()-.5)*.5;b.rotation.x=(NH.rnd()-.5)*.5}return gr}
/* жасуша-шар (мөлдір) */
const bounds=(g,w,h,d,p)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));if(p)m.position.copy(p);m.userData.noHR=1;g.add(m);return m};
const cellBall=(g,r,c,p,s)=>sph(g,r,c,p,s,{op:.22,r:.15,cc:1,ds:false});
window.NH2={lg,tr,bounds,cl,st,ez,lerp,lv,txt,retxt,arrow,carrow,op,along,flow,mv,plate,tree,pine,grass,cellBall};
})();

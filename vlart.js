/* Виртуалды зертхана мен медициналық симуляцияларға ортақ сурет құралдары (window.VART).
   organic – микроскоп препаратын табиғи етеді; pipe/spline – түтік пен тамыр; glass, tube, vial, tiles, person – құралдар мен көрсеткіштер. */
(function(){
const V=window.VLAB,{cl,lerp,mix,R,rr,font,dot}=V;
const tt=a=>V.tt(a);
/* ---- тегіс шу ---- */
function noise(seed,n){const r=R(seed),g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=r();return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);const a=((yi%n+n)%n)*n,b=((yi+1)%n+n)%n*n,c=(xi%n+n)%n,d=((xi+1)%n+n)%n;return lerp(lerp(g[a+c],g[a+d],sx),lerp(g[b+c],g[b+d],sx),sy)}}
/* Сызылған препаратты табиғи түрге келтіреді: пішінін сәл қисайтады, бояуын біркелкі емес етеді, түйір қосады */
const OG={cork:16,parench:12,onion:9,epith:11,striated:8,smooth:9,cardiac:9,stem:9,root:8,leafx:9,bone:8,nerve:5,mitosis:7,epid:4,cheek:4,xylem:7,elodea:6,blood:2,bacillus:2};
function organic(c,kind,seed){const W=c.width,H=c.height,x=c.getContext('2d'),k=W/1800,amp=(OG[kind]==null?7:OG[kind])*k;let src;try{src=x.getImageData(0,0,W,H)}catch(e){return}
 const S=new Uint32Array(src.data.buffer),out=x.createImageData(W,H),D=new Uint32Array(out.data.buffer),n1=noise(seed+1,64),n2=noise(seed+2,64),n3=noise(seed+3,64);
 const B=6,gw=Math.ceil(W/B)+2,gh=Math.ceil(H/B)+2,ox=new Float32Array(gw*gh),oy=new Float32Array(gw*gh),sh=new Float32Array(gw*gh),q=B/k;
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const a=i*q,b=j*q,o=j*gw+i;ox[o]=((n1(a/70,b/70)-.5)*2.4+(n1(a/19+9,b/19)-.5)*.9)*amp;oy[o]=((n2(a/70,b/70)-.5)*2.4+(n2(a/19,b/19+5)-.5)*.9)*amp;sh[o]=.93+.1*n3(a/130,b/130)+.06*(n3(a/11+3,b/11)-.5)}
 const r=R(seed+5),G=new Float32Array(4096);for(let i=0;i<4096;i++)G[i]=(r()-.5)*.05;let gi=0;
 for(let y=0;y<H;y++){const j=y/B|0,fy=(y%B)/B;for(let i=0;i<W;i++){const u=i/B|0,fx=(i%B)/B,o=j*gw+u,w0=(1-fx)*(1-fy),w1=fx*(1-fy),w2=(1-fx)*fy,w3=fx*fy,p=o+gw;
   let X=i+(ox[o]*w0+ox[o+1]*w1+ox[p]*w2+ox[p+1]*w3)|0,Y=y+(oy[o]*w0+oy[o+1]*w1+oy[p]*w2+oy[p+1]*w3)|0;X=X<0?0:X>=W?W-1:X;Y=Y<0?0:Y>=H?H-1:Y;const v=S[Y*W+X],m=sh[o]*w0+sh[o+1]*w1+sh[p]*w2+sh[p+1]*w3+G[gi=(gi*5+i+1)&4095];
   let a=(v&255)*m,b=(v>>8&255)*m,d=(v>>16&255)*m;D[y*W+i]=0xff000000|(d>255?255:d)<<16|(b>255?255:b)<<8|(a>255?255:a)}}
 x.save();x.setTransform(1,0,0,1,0,0);x.putImageData(out,0,0);x.restore()}

/* ---- қисық жол ---- */
function spline(pts,step){const P=[];const g=i=>pts[cl(i,0,pts.length-1)];for(let i=0;i<pts.length-1;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let t=0;t<1;t+=.05){const u=t*t,w=u*t;P.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*w)))}}P.push(pts[pts.length-1]);
 const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const len=L[L.length-1];
 const at=s=>{const d=cl(s,0,1)*len;let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m]<=d?a=m:b=m}const f=(d-L[a])/((L[b]-L[a])||1),p=P[a],q=P[b],an=Math.atan2(q[1]-p[1],q[0]-p[0]);return[lerp(p[0],q[0],f),lerp(p[1],q[1],f),an]};
 /* нүктеге ең жақын s */const near=(x,y)=>{let bi=0,bd=1e9;P.forEach((p,i)=>{const d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;bi=i}});return L[bi]/len};
 return{P,len,at,near}}
const path=(x,sp,a,b)=>{x.beginPath();const n=sp.P.length;for(let i=Math.floor((a||0)*n);i<Math.ceil((b==null?1:b)*n);i++)x.lineTo(sp.P[i][0],sp.P[i][1])};
/* көлемді түтік: қабырға + қуыс */
function pipe(x,sp,w,wall,lum,o){o=o||{};x.save();x.lineCap=o.cap||'round';x.lineJoin='round';const st=(c,lw,dx,dy)=>{x.save();x.translate(dx||0,dy||0);path(x,sp);x.strokeStyle=c;x.lineWidth=lw;x.stroke();x.restore()};
 st('rgba(0,0,0,.28)',w+3,2,4);st(mix(wall,'#000000',.32),w);st(wall,w-3);st(mix(wall,'#ffffff',.38),w*.55,-w*.12,-w*.14);st(wall,w*.62,w*.02,w*.03);if(lum){st(mix(wall,'#000000',.45),w*.56);st(lum,w*.48)}
 if(o.nuc){const r=R(7);for(let d=6;d<sp.len;d+=o.nuc){const [a,b,an]=sp.at(d/sp.len);[-1,1].forEach(s=>{const q=w*.39*s;x.fillStyle=o.nc||'rgba(90,40,110,.6)';x.beginPath();x.ellipse(a-Math.sin(an)*q,b+Math.cos(an)*q,w*.085+r()*.8,w*.065,an,0,7);x.fill()})}}x.restore()}
/* түсі бар сұйық құйылған шыны ыдыс; f 0..1 */
function glass(x,X,Y,w,h,col,f,o){o=o||{};const r=o.r||12;x.save();rr(x,X,Y,w,h,r);x.clip();x.fillStyle='rgba(225,242,250,.20)';x.fillRect(X,Y,w,h);
 if(f>0){const y=Y+h*(1-f);const g=x.createLinearGradient(X,0,X+w,0);const C=typeof col==='string'?col:'#ddd';g.addColorStop(0,mix2(C,'#000000',.22));g.addColorStop(.18,C);g.addColorStop(.6,C);g.addColorStop(1,mix2(C,'#000000',.18));x.globalAlpha=o.a||.88;x.fillStyle=g;x.fillRect(X,y,w,h);x.globalAlpha=1;x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(X+w/2,y,w/2,Math.min(6,w*.08),0,0,7);x.fill();if(o.turb){x.fillStyle=`rgba(255,255,255,${o.turb*.45})`;x.fillRect(X,y,w,h)}}
 const g2=x.createLinearGradient(X,0,X+w,0);g2.addColorStop(0,'rgba(255,255,255,.5)');g2.addColorStop(.1,'rgba(255,255,255,.08)');g2.addColorStop(.16,'rgba(255,255,255,.4)');g2.addColorStop(.24,'rgba(255,255,255,0)');g2.addColorStop(.9,'rgba(255,255,255,0)');g2.addColorStop(1,'rgba(255,255,255,.35)');x.fillStyle=g2;x.fillRect(X,Y,w,h);x.restore();x.strokeStyle=o.st||'rgba(200,225,235,.8)';x.lineWidth=2;rr(x,X,Y,w,h,r);x.stroke();
 if(o.lip){x.fillStyle='rgba(225,240,248,.65)';rr(x,X-4,Y-4,w+8,8,4);x.fill()}if(o.marks){x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=1.5;font(x,12,700);x.fillStyle='#e6f4f1';x.textAlign='left';for(let i=1;i<=o.marks[0];i++){const y=Y+h*(1-i/o.marks[0]);x.beginPath();x.moveTo(X+w-12,y+2);x.lineTo(X+w,y+2);x.stroke();x.fillText(o.marks[1](i),X+w+5,y+6)}}}
const mix2=(a,b,t)=>{if(a[0]==='#')return mix(a,b,t);const m=a.match(/[\d.]+/g).map(Number),h=mix(b,b,0).match(/\d+/g).map(Number);return'rgb('+[0,1,2].map(i=>Math.round(lerp(m[i],h[i],t))).join(',')+')'};
/* қойылған құрал: сандық көрсеткіштер */
function tiles(x,X,Y,w,items,o){o=o||{};const cols=o.cols||1,h=o.h||46,gw=(w-(cols-1)*8)/cols;items.forEach((q,i)=>{const a=X+(i%cols)*(gw+8),b=Y+Math.floor(i/cols)*(h+7);x.fillStyle='rgba(18,32,25,.86)';rr(x,a,b,gw,h,10);x.fill();const c=q[3]===2?'#ff8a80':q[3]===1?'#ffd54f':'#a9d3b5';x.fillStyle=c;rr(x,a,b+6,4,h-12,2);x.fill();font(x,o.fs||12,700);x.fillStyle='#b9ccbf';x.textAlign='left';x.fillText(tt(q[0]),a+12,b+17,gw-18);let vs=(o.fs||12)+7;font(x,vs,800);while(vs>10&&x.measureText(q[1]).width>gw-20)font(x,--vs,800);x.fillStyle=c;x.fillText(q[1],a+12,b+h-8);const nw=x.measureText(q[1]).width;if(q[2]&&gw-nw>34){font(x,o.fs||12,600);x.fillStyle='#8fb3bb';x.fillText(tt(q[2]),a+18+nw,b+h-9,Math.max(10,gw-nw-24))}})}
/* белгі: сызықпен */
function tag(x,s,X,Y,tx,ty,o){o=o||{};font(x,o.fs||14,800);const t=tt(s),w=x.measureText(t).width+16;const L=o.al==='r'?tx-w:o.al==='c'?tx-w/2:tx;if(X!=null){x.strokeStyle=o.c||'#e0f7fa';x.lineWidth=1.8;x.beginPath();x.moveTo(X,Y);x.lineTo(cl(X,L,L+w),ty);x.stroke();dot(x,X,Y,3.5,o.c||'#e0f7fa')}x.fillStyle=o.bg||'rgba(18,32,25,.9)';rr(x,L,ty-13,w,26,9);x.fill();x.fillStyle=o.fc||'#fff';x.textAlign='left';x.fillText(t,L+8,ty+5)}
/* эритроцит */
function rbc(x,a,b,r,rot,sick){x.save();x.translate(a,b);x.rotate(rot||0);if(sick){x.fillStyle='#b71c1c';x.beginPath();x.moveTo(-r*1.5,0);x.quadraticCurveTo(0,-r*1.2,r*1.5,0);x.quadraticCurveTo(0,-r*.35,-r*1.5,0);x.fill()}else{const g=x.createRadialGradient(0,0,r*.12,0,0,r);g.addColorStop(0,'#c94a4a');g.addColorStop(.45,'#d32f2f');g.addColorStop(.8,'#e85a55');g.addColorStop(1,'#a81d1d');x.fillStyle=g;x.beginPath();x.ellipse(0,0,r,r*(rot?.72:.95),0,0,7);x.fill()}x.restore()}
/* фон: ұлпа */
function tissue(x,w,h,c1,c2,seed){const g=x.createLinearGradient(0,0,w*.4,h);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,w,h);const r=R(seed||3);for(let i=0;i<260;i++){x.fillStyle=`rgba(${r()<.5?'255,220,210':'60,10,20'},${.02+r()*.05})`;x.beginPath();x.ellipse(r()*w,r()*h,10+r()*46,6+r()*22,r()*3,0,7);x.fill()}}
/* бір рет салынатын қабат */
function layer(C,fn){const c=document.createElement('canvas');c.width=C.c.width;c.height=C.c.height;const y=c.getContext('2d');y.scale(c.width/C.w,c.height/C.h);fn(y);return()=>C.x.drawImage(c,0,0,C.w,C.h)}
/* басқару элементтері */
const chips=(key,arr,on)=>`<div class="vl-row">${arr[0]?`<span class="vl-lbl">${tt(arr[0])}</span>`:''}${arr[1].map((o,i)=>`<button class="chip ${i===on?'on':''}" data-${key}="${i}">${V.esc(tt(o))}</button>`).join('')}</div>`;
const slider=(key,n,min,max,step,v,u)=>`<label class="vl-sl wide">${tt(n)}: <b data-v-${key}>${v}</b> ${u?tt(u):''}<input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-${key}></label>`;
function bind(c,key,fn){const s=c.querySelector(`input[data-${key}]`);if(s){const b=c.querySelector(`[data-v-${key}]`);s.oninput=()=>{if(b)b.textContent=s.value;fn(+s.value)};return}c.querySelectorAll(`[data-${key}]`).forEach(b=>b.onclick=()=>{c.querySelectorAll(`[data-${key}]`).forEach(z=>z.classList.toggle('on',z===b));fn(+b.dataset[key])})}
/* дыбыс: бір ортақ AudioContext */
let AC=null;const audio=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC};
window.VART={noise,organic,spline,path,pipe,glass,tiles,tag,rbc,tissue,layer,chips,slider,bind,audio,mix2};
})();

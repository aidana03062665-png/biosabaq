/* Жасуша материалы. cell(mesh) – шыны шардың орнына ашық қима: көрерменге қараған беті шейдерде кесіледі,
   артқы қабырғасынан түйіршікті цитоплазма, шетінен мембрана қалыңдығы көрінеді (қай жағынан қараса да).
   nuc(mesh) – ядро: қою және ашық хроматин, ядро тесіктері. Пішіні қозғалса да, созылса да жұмыс істейді. */
(function(){'use strict';
const T=window.THREE;
const NZ='float cmH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}'+
 'float cmN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(cmH(i),cmH(i+vec3(1,0,0)),f.x),mix(cmH(i+vec3(0,1,0)),cmH(i+vec3(1,1,0)),f.x),f.y),mix(mix(cmH(i+vec3(0,0,1)),cmH(i+vec3(1,0,1)),f.x),mix(cmH(i+vec3(0,1,1)),cmH(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
 /* шу мен оның градиенті: бедер экран пиксельдеріне емес, пішінге байланады */
 'vec4 cmD(vec3 x){vec3 i=floor(x),w=fract(x),u=w*w*(3.-2.*w),d=6.*w*(1.-w);float a=cmH(i),b=cmH(i+vec3(1,0,0)),c=cmH(i+vec3(0,1,0)),e=cmH(i+vec3(1,1,0)),f=cmH(i+vec3(0,0,1)),g=cmH(i+vec3(1,0,1)),h=cmH(i+vec3(0,1,1)),k=cmH(i+vec3(1,1,1));float k1=b-a,k2=c-a,k3=f-a,k4=a-b-c+e,k5=a-c-f+h,k6=a-b-f+g,k7=-a+b+c-e+f-g-h+k;return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}\n'+
 'float cmF(vec3 q){return 1.-smoothstep(.012,.05,length(fwidth(q)));}'+
 'vec3 cmB(vec3 n,vec3 e,vec3 g){vec3 dx=dFdx(e),dy=dFdy(e),a=cross(dy,n),b=cross(n,dx);float d=dot(dx,a);g*=min(1.,(length(dx)+length(dy))/max(1e-9,length(dFdx(vCm))+length(dFdy(vCm))));return normalize(max(abs(d),1e-9)*n-sign(d)*(dot(g,dFdx(vCm))*a+dot(g,dFdy(vCm))*b));}\n';
const rad=m=>{const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();return Math.max(1e-3,g.boundingSphere.radius)};
const base=(m,U,key,frag,nrm)=>{const mt=m.material;m.userData.noNat=1;mt.userData.nat=1;
 mt.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader='varying vec3 vCm;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCm=position;');
  q.fragmentShader='uniform float uCr,uCc;uniform vec3 uCi;varying vec3 vCm;\n'+NZ+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+frag).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+nrm)};
 mt.customProgramCacheKey=()=>key;mt.needsUpdate=true;return m};
/* o.cut – қандай бөлігі ашық (0,25–0,6; аз болса – көбірек ашық), o.ci – ішінің түсі, o.keep – мөлдірлігін код өзі өзгертеді */
const cell=(m,o)=>{o=o||{};const mt=m.material,av=(mt.color.r+mt.color.g+mt.color.b)/3;if(av>.62)mt.color.multiplyScalar(.62/av);const c=mt.color.clone();mt.transparent=!!o.keep;mt.opacity=1;mt.depthWrite=true;mt.side=T.DoubleSide;mt.roughness=.75;if(mt.emissive)mt.emissiveIntensity=0;if(mt.clearcoat!=null)mt.clearcoat=.25;if(!o.keep)m.renderOrder=0;
 const ci=o.ci!=null?new T.Color(o.ci):c.clone().multiplyScalar(.62).lerp(new T.Color(0x7d5f58),.25);
 return base(m,{uCr:{value:1/(o.r||rad(m))},uCc:{value:o.cut==null?.42:o.cut},uCi:{value:ci}},'cmCell',
 'vec3 cp=vCm*uCr;float fc=dot(normalize(vViewPosition),normalize(vNormal));float ce=uCc+.05*(cmN(cp*7.)-.5);if(gl_FrontFacing&&fc>ce)discard;float ff=cmF(cp);float gn=mix(.5,cmN(cp*30.),ff),gm=cmN(cp*9.);'+
 'if(gl_FrontFacing){float s=smoothstep(ce-.13,ce-.10,fc),s2=smoothstep(ce-.07,ce-.05,fc)*(1.-smoothstep(ce-.05,ce-.02,fc));diffuseColor.rgb*=.80+.34*cmN(cp*22.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.80,.66),s*.75);diffuseColor.rgb*=1.-.42*s2;}'+
 'else{diffuseColor.rgb=uCi*(.68+.36*gm+.18*gn);totalEmissiveRadiance+=uCi*(.18+.16*gm);diffuseColor.rgb*=mix(.55,1.05,smoothstep(0.,.75,-fc));diffuseColor.rgb=mix(diffuseColor.rgb,uCi*.45,.55*ff*smoothstep(.74,.80,cmN(cp*24.+7.)));}',
 '{vec3 q=vCm*uCr;normal=cmB(normal,-vViewPosition,(cmD(q*22.).yzw*13.2*cmF(q)+cmD(q*9.).yzw*6.3)*.040);}')};
const nuc=(m,o)=>{o=o||{};const mt=m.material,c=mt.color,gy=(c.r+c.g+c.b)/3;if(!mt.userData.cm){mt.userData.cm=1;c.lerp(new T.Color(gy,gy,gy),.38)}mt.roughness=.6;if(mt.clearcoat!=null)mt.clearcoat=.2;
 const ci=o.ci!=null?new T.Color(o.ci):c.clone().multiplyScalar(.46);
 return base(m,{uCr:{value:1/rad(m)},uCc:{value:o.f||1},uCi:{value:ci}},'cmNuc',
 'vec3 cp=vCm*uCr*uCc;float hc=smoothstep(.44,.62,.62*cmN(cp*3.4+3.)+.38*cmN(cp*9.));diffuseColor.rgb=mix(diffuseColor.rgb*(.92+.25*cmN(cp*26.)),uCi,hc*.85);diffuseColor.rgb*=1.-.35*smoothstep(.78,.84,cmN(cp*20.+11.));',
 '{vec3 q=vCm*uCr*uCc;normal=cmB(normal,-vViewPosition,(cmD(q*9.).yzw*7.2+cmD(q*24.).yzw*8.4)*uCc*.050);}')};
/* Мембрана белгісі: нүкте көрермен қай жақтан қараса да жасушаның шетінде тұрады (a – бағыты, радиан). m – сол жасушаның торы */
const rim=(m,par,r,a)=>{const o=new T.Object3D(),c=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3();par.add(o);o.position.set(r*Math.cos(a),r*Math.sin(a),0);m.onBeforeRender=(rn,sc,cam)=>{par.getWorldPosition(c);x.setFromMatrixColumn(cam.matrixWorld,0).multiplyScalar(r*Math.cos(a));y.setFromMatrixColumn(cam.matrixWorld,1).multiplyScalar(r*Math.sin(a));o.position.copy(par.worldToLocal(c.add(x).add(y)))};return o};
window.CELLMAT={cell,nuc,rim};
})();

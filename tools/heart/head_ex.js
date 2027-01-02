const fs=require('fs');const L=fs.readFileSync(''+__dirname+'/../../head3.js','utf8').split('\n');let sp=L[4].match(/SPN=\[\[\[.*?\]\]\]/);const spn=sp?sp[0]:null;if(!spn){console.log('no spn',L[4].indexOf('SPN'),L[4].slice(L[4].indexOf('SPN'),L[4].indexOf('SPN')+300));process.exit()}
let src='const '+spn+';\n'+L.slice(5,60).join('\n');
src=src.replace(/const F=\(P,c,h,raw\)=>\{[\s\S]*?\}\}\;const S=|  const F=.*?;const S=/,'  const S0=0;const S=');
// қарапайым: F,S,CL жолдарын алмастыру
const ls=src.split('\n');const iF=ls.findIndex(l=>/S0=0|const F=\(P/.test(l)),iC=ls.findIndex(l=>/const CL=/.test(l));
ls[iF]="const F=(P,c,h,raw)=>{OPS.push({t:'F',P:raw?P:crv(P,1),c,h,k:clip.slice()})},S=(P,c,w,h,cls,raw)=>{OPS.push({t:'S',P:raw?P:crv(P,cls),c,w,h,cls:cls?1:0,k:clip.slice()})};";
ls[iC]="const CL=(P,f)=>{clip.push(crv(P,1));f();clip.pop()};";
const code='const OPS=[],clip=[];const noise=()=>0;const V=()=>0;'+ls.join('\n')+'\npaint(null,null,1);return OPS;';
const o=new Function(code)();fs.writeFileSync('/tmp/h/head_ops.json',JSON.stringify(o));o.forEach((e,i)=>{const z=e.P.map(p=>p[0]),y=e.P.map(p=>p[1]);if(e.k.length<2)console.log(i,e.t,(e.c==null?'-':e.c.toString(16)),e.w||'',e.h,Math.round(Math.min(...z)),Math.round(Math.max(...z)),Math.round(Math.min(...y)),Math.round(Math.max(...y)))});

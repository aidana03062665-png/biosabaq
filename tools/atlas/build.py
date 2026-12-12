import numpy as np,fast_simplification as fs,os,json,base64,sys,collections
exec(open('/home/claude/work/atlas/classify.py').read())
def readobj(f):
  V=[];F=[]
  for l in open(DIR+f+'.obj'):
    if l.startswith('v '):V.append(l.split()[1:4])
    elif l.startswith('f '):F.append([int(x.split('/')[0]) for x in l.split()[1:4]])
  V=np.array(V,float);F=np.array(F,np.int64)-1
  V=np.stack([V[:,0],V[:,2],-V[:,1]],1)/1000.0   # BP3D (x,y,z мм) → three (x, биіктік, алға)
  u,inv=np.unique(np.round(V,6),axis=0,return_inverse=True);F=inv.reshape(-1)[F]   # қайталанған төбелерді біріктіру
  F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
  return u,F
def simp(V,F,ratio,minf=40):
  if len(F)<=minf or ratio>=.98:return V,F
  tr=1-max(ratio,minf/len(F))
  try:
    v,f=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_reduction=min(.97,tr));return v.astype(float),f.astype(np.int64)
  except Exception as e:return V,F
def normals(V,F):
  n=np.zeros_like(V);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
  for k in range(3):np.add.at(n,F[:,k],fn)
  l=np.linalg.norm(n,axis=1,keepdims=True);l[l==0]=1;return n/l
def build(setname,groups,budget,flip=False):
  # groups: {gid:[fj,...]}
  tot=0;cache={}
  for g,fl in groups.items():
    for f in fl:
      if f not in cache:cache[f]=readobj(f)
      tot+=len(cache[f][1])
  ratio=budget/max(1,tot);print(setname,'tris',tot,'ratio',round(ratio,3),flush=True)
  out={};allV=[]
  for g,fl in groups.items():
    Vs=[];Fs=[];o=0
    for f in fl:
      V,F=cache[f];Vs.append(V);Fs.append(F+o);o+=len(V)
    if not Vs:continue
    V=np.concatenate(Vs);F=np.concatenate(Fs)
    if ratio<.98:
      try:
        v,f=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_reduction=1-ratio,agg=5);V,F=v.astype(float),f.astype(np.int64)
      except Exception as e:print('simp fail',g,e)
    out[g]=(V,F);allV.append(V)
  A=np.concatenate(allV);c=(A.min(0)+A.max(0))/2;e=float(np.abs(A-c).max())*1.0001
  buf=bytearray();G=[]
  def pad():
    while len(buf)%4:buf.append(0)
  for g,(V,F) in out.items():
    N=normals(V,F);q=np.round((V-c)/e*16383.5).astype(np.int16);n8=np.round(N*127).astype(np.int8)
    i32=int(len(V)>65535);ix=F.reshape(-1).astype(np.uint32 if i32 else np.uint16)
    p=len(buf);buf+=q.tobytes();pad();nn=len(buf);buf+=n8.tobytes();pad();ii=len(buf);buf+=ix.tobytes();pad()
    G.append({'id':g,'vc':len(V),'ic':len(ix),'i32':i32,'p':p,'n':nn,'i':ii})
  b64=base64.b64encode(bytes(buf)).decode()
  open(f'/home/claude/biosabaq/m/{setname}.js','w').write(f'(window.__BIN=window.__BIN||{{}})["{setname}"]="{b64}";\n')
  print(setname,'tris out',sum(g['ic']//3 for g in G),'KB',len(b64)//1024,flush=True)
  return {'c':c.tolist(),'e':e,'g':G}

import sys,glob,os,numpy as np
from PIL import Image
def new(w,h):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);d=np.sqrt(((x/w-.5)/.9)**2+((y/h-.38)/.9)**2)/1.0
    c=np.array([[0x7d,0x97,0x8a],[0x52,0x70,0x5f],[0x2e,0x42,0x38]],np.float32);t=np.clip(d,0,1)[...,None]
    return np.where(t<.48,c[0]+(c[1]-c[0])*t/.48,c[1]+(c[2]-c[1])*(t-.48)/.52)
def go(p,o):
    im=np.asarray(Image.open(p).convert('RGB')).astype(np.float32);h,w,_=im.shape
    # фон: жиектегі пиксельдерден тегіс бет (2-дәрежелі)
    y,x=np.mgrid[0:h,0:w];x=x/w-.5;y=y/h-.5;B=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y],-1).astype(np.float32)
    lum=im.sum(-1);cand=(im[...,2]>=im[...,0]+4)&(lum<330)&(np.abs(im[...,1]-im[...,2])<60);cand&=(np.abs(x)>.3)|(np.abs(y)>.32)
    if cand.mean()<.04:return 0
    m=cand.copy()
    for _ in range(4):
        K=np.linalg.lstsq(B[m],im[m],rcond=None)[0];bg=np.clip(B@K,0,255);e=np.abs(im-bg).sum(-1);m=cand&(e<max(18,np.percentile(e[cand],60)))
    # екінші жуықтау: ортадағы фон да есепке алынады, көкшіл жарқыл қалмайды
    r2=x*x+y*y;B2=np.concatenate([B,np.stack([r2*r2,r2*x,r2*y],-1)],-1).astype(np.float32)
    for _ in range(3):
        m2=(e<70)&(im[...,2]>=im[...,0]+4)
        if m2.mean()<.05:break
        bg=np.clip(B2@np.linalg.lstsq(B2[m2],im[m2],rcond=None)[0],0,255);e=np.abs(im-bg).sum(-1)
    s=np.exp(-(e/62)**2)[...,None]
    hue=np.clip((im[...,2]-im[...,0]-14)/40,0,1)*np.clip((250-lum)/110,0,1);s=np.maximum(s,(hue*np.exp(-(e/150)**2))[...,None]);out=im+(new(w,h)-bg)*s
    r=Image.fromarray(np.clip(out,0,255).astype(np.uint8));c=int(h*.065);k=(h-c)/h;dx=int(w*(1-k)/2);r.crop((dx,c,w-dx,h)).resize((w,h),Image.LANCZOS).save(o,quality=84);return 1
# тек бастапқы (қою көгілдір фонды) суретке бір рет қолданылады
if __name__=='__main__':
    n=0;bad=[]
    for p in sorted(glob.glob(sys.argv[1]+'/*.webp')):
        if go(p,sys.argv[2]+'/'+os.path.basename(p)):n+=1
        else:bad.append(os.path.basename(p))
    print(n,bad)

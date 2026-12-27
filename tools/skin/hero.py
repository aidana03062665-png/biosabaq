import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from bio import *
N=240
def build():
    s=reset();mats();rig(s);world(s,'#2a86ff','#0b36d0','#05165f',.70,.52,.95);cam(s,(0,-9,0),lens=42,focus=8.4,f=.22);R=random.Random(3);it=[]
    def add(o,loc,sc,rot,amp=.16,spin=.35):o.location=loc;o.scale=(sc,)*3;o.rotation_euler=rot;it.append((o,Vector(loc),rot,amp,spin,R.uniform(0,TAU),R.uniform(0,TAU)))
    def h(f):
        g=empty();o=f(g);return g
    add(volvox(),(1.75,0,.12),1.72,(.4,.3,.2),.10,.5)
    add(volvox(n=300,seed=3),(4.4,5,2.7),1.1,(1,0,2));add(volvox(n=300,seed=5),(-1.6,8,-3.1),1.0,(2,0,1))
    add(h(centric),(4.05,1.2,-1.45),.78,(1.0,.5,.2));add(h(centric),(-5.6,6,2.9),.9,(1.3,-.5,.2));add(h(centric),(-.55,1.4,2.05),.40,(.9,-.6,1))
    add(h(pennate),(-.5,-.2,-1.95),.55,(.7,.5,.5),.18,.5);add(h(pennate),(3.6,-2.2,1.35),.5,(1.1,.9,.3),.2,.5);add(h(pennate),(-4.6,3,-2.6),.8,(1,-.5,.4));add(h(pennate),(6.3,5,.3),.9,(.4,1.2,.9))
    add(pollen(),(-3.5,9,1.2),.7,(0,1,0));add(pollen(),(-4.0,-3.6,-1.75),.36,(1,0,1),.12,.6)
    # ұсақ бөлшектер
    me=sphere(.03,8);me.materials.append(M['gold'])
    for i in range(90):
        o=obj('p',me,None,None,(0,0,0));add(o,(R.uniform(-7,7),R.uniform(-5,9),R.uniform(-4,4)),R.uniform(.4,1.3),(0,0,0),.3,0)
    return s,it
def pose(it,f):
    a=TAU*f/N
    for o,l,r,amp,sp,p,q in it:
        o.location=l+Vector((amp*math.sin(a+p),amp*.6*math.sin(a+q),amp*math.cos(a+q)));o.rotation_euler=(r[0]+sp*.5*math.sin(a+q),r[1]+sp*.4*math.cos(a+p),r[2]+sp*math.sin(a+p))
if __name__=='__main__':
    a,b,st=map(int,sys.argv[1:4]);w,h,sm=map(int,sys.argv[4:7]);s,it=build();s.cycles.samples=sm;s.cycles.use_animated_seed=False;c=s.cycles;c.max_bounces=4;c.transparent_max_bounces=10;c.transmission_bounces=3;c.glossy_bounces=2;c.diffuse_bounces=2;c.use_adaptive_sampling=True;c.adaptive_threshold=.05
    if len(sys.argv)>7:s.render.threads_mode='FIXED';s.render.threads=int(sys.argv[7])
    import time
    for f in range(a,b,st):
        t=time.time();pose(it,f);out(s,f'/tmp/skin/h{f:03d}_{w}.jpg',w,h,95);print('F',f,round(time.time()-t,1),flush=True)

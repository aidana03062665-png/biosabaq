import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from bio import *
import time
def scene(k):
    s=reset();mats();rig(s);world(s);cam(s,(0,-7,0),lens=60,focus=6.6,f=.35);R=random.Random(9)
    if k=='5':
        g=empty();a=centric(g);a.scale=(1.35,)*3;g.rotation_euler=(1.05,.35,.2)
        for loc,sc,r in(((-1.6,2.2,1.5),.8,(1.2,1,.4)),((2.2,3,-1.2),.9,(.5,.6,2)),((1.5,-1.6,1.35),.42,(1,.2,1))):p=pennate(empty(loc));p.scale=(sc,)*3;p.rotation_euler=r
    if k=='6':
        for loc,sc,r in(((0,0,0),1.35,(.3,.4,0)),((-2.4,3.5,1.4),1,(1,1,0)),((2.3,4,-1.5),1.1,(2,1,0)),((1.55,-1.8,1.3),.32,(0,1,1))):g=pollen();g.location=loc;g.scale=(sc,)*3;g.rotation_euler=r
    if k=='7':
        g=volvox();g.scale=(1.6,)*3;g.rotation_euler=(.4,.3,.2);b=volvox(n=300,seed=3);b.location=(2.4,3.5,1.6);b.scale=(.9,)*3;b=volvox(n=300,seed=4);b.location=(-2.6,4,-1.7);b.scale=(.8,)*3
    if k=='8':
        for i in range(30):
            o=rbc();o.location=(R.uniform(-3.4,3.4),R.uniform(-.6,7),R.uniform(-3,3));o.scale=(R.uniform(.75,.95),)*3;o.rotation_euler=[R.uniform(0,6) for _ in range(3)]
        o=rbc();o.location=(-.1,-.3,.05);o.scale=(1.3,)*3;o.rotation_euler=(1.0,.5,0)
    if k=='9':
        g=dna();g.rotation_euler=(.25,.62,.3);g.scale=(1.05,)*3;b=dna();b.location=(2.6,5,0);b.rotation_euler=(-.2,-.5,1)
    if k=='10':g=cell();g.scale=(1.18,)*3;g.rotation_euler=(.5,.2,.3)
    if k=='11':g=neuron();g.location=(-.7,.3,.25);g.scale=(.92,)*3;g.rotation_euler=(.3,.35,.1)
    if k=='v':g=virus();g.scale=(1.5,)*3;b=virus();b.location=(2.4,4,1.7);b=virus();b.location=(-2.5,4.5,-1.5)
    return s
if __name__=='__main__':
    sz=int(sys.argv[1]);sm=int(sys.argv[2])
    for k in sys.argv[3].split(','):
        t=time.time();s=scene(k);s.cycles.samples=sm;t1=time.time();out(s,f'/tmp/skin/t{k}.jpg',sz,sz);print('DONE',k,round(t1-t,1),round(time.time()-t1,1),flush=True)

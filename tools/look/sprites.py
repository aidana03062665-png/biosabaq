import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from bio import *
for k in('volvox','pollen','diatom'):
    s=reset();mats();rig(s);cam(s,(0,-7,0),lens=60);w=bpy.data.worlds.new('w');s.world=w;s.cycles.samples=24
    if k=='volvox':g=volvox();g.scale=(1.75,)*3;g.rotation_euler=(.4,.3,.2)
    if k=='pollen':g=pollen();g.scale=(1.6,)*3
    if k=='diatom':g=empty();centric(g).scale=(1.8,)*3;g.rotation_euler=(1.05,.35,.2)
    out(s,f'/tmp/skin/s_{k}.png',480,480,alpha=True);print('SPR',k,flush=True)

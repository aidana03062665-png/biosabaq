import bpy,math,random,sys
import numpy as np
from mathutils import Vector,Matrix
TAU=math.tau
def srgb(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return [((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in v]+[1]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=40;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=8;c.transparent_max_bounces=16;c.transmission_bounces=6;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=4
    s.view_settings.view_transform='Standard';s.view_settings.look='None';s.render.use_persistent_data=True
    return s
def nt(name):
    m=bpy.data.materials.new(name);
    try:m.use_nodes=True
    except Exception:pass
    n=m.node_tree.nodes;n.clear();return m,n,m.node_tree.links
def shell(name,rim,core,alpha=.12,strength=1.1,blend=.45,gloss=.25):
    "Қараңғы өріс микроскобындағыдай: ортасы мөлдір, жиегі жарқырайды"
    m,n,l=nt(name);o=n.new('ShaderNodeOutputMaterial');lw=n.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=blend
    e=n.new('ShaderNodeEmission');e.inputs[0].default_value=srgb(rim);e.inputs[1].default_value=strength
    p=n.new('ShaderNodeBsdfPrincipled');p.inputs['Base Color'].default_value=srgb(core);p.inputs['Roughness'].default_value=.25
    a=n.new('ShaderNodeAddShader');l.new(e.outputs[0],a.inputs[0]);l.new(p.outputs[0],a.inputs[1])
    t=n.new('ShaderNodeBsdfTransparent');mx=n.new('ShaderNodeMixShader')
    mr=n.new('ShaderNodeMapRange');mr.inputs[3].default_value=alpha;mr.inputs[4].default_value=.95;l.new(lw.outputs[1],mr.inputs[0])
    l.new(mr.outputs[0],mx.inputs[0]);l.new(t.outputs[0],mx.inputs[1]);l.new(a.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],o.inputs[0]);return m
def solid(name,col,rough=.35,sss=.0,emit=0,rim=None,bump=0,scale=8,trans=0,ior=1.3):
    m,n,l=nt(name);o=n.new('ShaderNodeOutputMaterial');p=n.new('ShaderNodeBsdfPrincipled');p.inputs['Base Color'].default_value=srgb(col);p.inputs['Roughness'].default_value=rough
    p.inputs['Subsurface Weight'].default_value=sss;p.inputs['Subsurface Radius'].default_value=(.4,.25,.12);p.inputs['Coat Weight'].default_value=.3;p.inputs['Transmission Weight'].default_value=trans;p.inputs['IOR'].default_value=ior
    if emit or rim:
        lw=n.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35;mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=emit or .6;l.new(lw.outputs[1],mu.inputs[0]);l.new(mu.outputs[0],p.inputs['Emission Strength']);p.inputs['Emission Color'].default_value=srgb(rim or col)
    if bump:
        nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=4;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],nz.inputs['Vector']);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.1;l.new(nz.outputs[0],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
    l.new(p.outputs[0],o.inputs[0]);return m
def obj(name,me,mat,par=None,loc=(0,0,0),sc=1,rot=(0,0,0)):
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    if mat and not me.materials:me.materials.append(mat)
    o.location=loc;o.scale=(sc,)*3 if not hasattr(sc,'__len__') else sc;o.rotation_euler=rot
    if par:o.parent=par
    return o
def empty(loc=(0,0,0),par=None):
    o=bpy.data.objects.new('e',None);bpy.context.scene.collection.objects.link(o);o.location=loc
    if par:o.parent=par
    return o
def mesh(v,f,smooth=True):
    me=bpy.data.meshes.new('m');me.from_pydata([tuple(map(float,x)) for x in v],[],f);me.update()
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return me
def grid(P,cu=False,cv=False):
    "P[i,j,3] -> mesh"
    a,b=P.shape[:2];f=[]
    for i in range(a if cu else a-1):
        for j in range(b if cv else b-1):
            i2=(i+1)%a;j2=(j+1)%b;f.append((i*b+j,i2*b+j,i2*b+j2,i*b+j2))
    return mesh(P.reshape(-1,3),f)
def sphere(r=1,n=32,disp=None):
    u=np.linspace(0,math.pi,n);v=np.linspace(0,TAU,2*n,endpoint=False);U,V=np.meshgrid(u,v,indexing='ij')
    P=np.stack([np.sin(U)*np.cos(V),np.sin(U)*np.sin(V),np.cos(U)],-1)*r
    if disp is not None:P=P*(1+disp(P/r))[...,None]
    return grid(P,cv=True)
def fib(n):
    i=np.arange(n)+.5;ph=np.arccos(1-2*i/n);th=math.pi*(1+5**.5)*i
    return np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],-1)
def merge(parts):
    V=[];F=[];o=0
    for v,f in parts:V.append(np.asarray(v));F+= [tuple(k+o for k in q) for q in f];o+=len(v)
    return mesh(np.concatenate(V),F)
def raw(me):return np.array([v.co[:] for v in me.vertices]),[tuple(p.vertices) for p in me.polygons]
def tube(pts,r,k=8,taper=None):
    pts=np.asarray(pts,float);T=np.gradient(pts,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    n=np.cross(T[0],[0,0,1.]);n=n if np.linalg.norm(n)>1e-3 else np.cross(T[0],[0,1.,0]);n/=np.linalg.norm(n);P=[]
    for i in range(len(pts)):
        n=n-T[i]*n.dot(T[i]);n/=np.linalg.norm(n);b=np.cross(T[i],n);rr=r*(taper[i] if taper is not None else 1)
        P.append([pts[i]+rr*(math.cos(a)*n+math.sin(a)*b) for a in np.linspace(0,TAU,k,endpoint=False)])
    return grid(np.array(P),cv=True)
def placed(rawm,dirs,R,s=1):
    out=[]
    for d in dirs:
        q=Vector(d).to_track_quat('Z','Y').to_matrix();M=np.array(q);out.append((rawm[0]@M.T*s+np.asarray(d)*R,rawm[1]))
    return out
M={}
def mats():
    M.update(shell=shell('shell','#ffd23f','#ffb400',.10,1.0),green=solid('green','#b8d400',.3,.3,.7,'#eaff5a'),gold=solid('gold','#ffb300',.3,.25,.6,'#ffe27a',.25,6),
     amber=solid('amber','#ffb52e',.12,0,.55,'#fff0b0',trans=.55,ior=1.25),red=solid('red','#e5263a',.28,.35,.55,'#ff8f7a',.12,3),coral=solid('coral','#ff5a4a',.3,.3,.5,'#ffc0a0'),
     white=solid('white','#f4f8ff',.3,.3,.4,'#ffffff'),cyan=solid('cyan','#19b8ff',.3,.2,.4,'#bff0ff'),nuc=solid('nuc','#ff7a2e',.35,.4,.5,'#ffd08a',.4,4),
     mem=shell('mem','#ffe27a','#ffc12e',.05,.9,.5),bshell=shell('bshell','#8fe3ff','#3aa8ff',.06,.8,.5))
def volvox(par=None,n=620,seed=1):
    g=empty(par=par);obj('s',sphere(1,48),M['shell'],g)
    c=raw(sphere(.026,8));obj('c',merge(placed(c,fib(n),1.0)),M['green'],g)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=.995);w=bpy.context.object;w.parent=g;w.modifiers.new('w','WIREFRAME').thickness=.0055;w.data.materials.append(M['green'])
    rnd=random.Random(seed)
    for i,d in enumerate(fib(6)):
        r=rnd.uniform(.17,.27);q=np.array(d)*rnd.uniform(.38,.55);k=empty(tuple(q),g);obj('d',sphere(r*.93,24),M['gold'],k);obj('dc',merge(placed(raw(sphere(.022,7)),fib(190),r)),M['green'],k)
    return g
def centric(par=None,arms=24,seed=0):
    nr,na=150,900;r=np.linspace(.0,1,nr);a=np.linspace(0,TAU,na,endpoint=False);R,A=np.meshgrid(r,a,indexing='ij')
    ribs=np.abs(np.cos(A*arms/2))**10*np.clip((R-.28)/.1,0,1);k=np.round(R*26);cells=np.maximum(6,np.round(R*26)*6);pore=(np.cos(A*cells+ (k%2)*math.pi)*.5+.5)*(np.cos(R*26*TAU)*.5+.5)
    h=.10*np.cos(R*TAU*.9)*.5+.05*ribs-.055*np.clip(pore*1.7-.5,0,1)*(R<.93)*(R>.08)+.10*np.exp(-((R-.965)/.022)**2)+.05*np.exp(-((R-.27)/.02)**2)
    top=np.stack([R*np.cos(A),R*np.sin(A),h+.09],-1);bot=np.stack([R*np.cos(A),R*np.sin(A),-h-.09],-1)[::-1]
    return obj('dia',grid(np.concatenate([top,bot]),cv=True),M['amber'],par)
def pennate(par=None,L=1.6,W=.32):
    nu,nv=560,72;u=np.linspace(-1,1,nu);v=np.linspace(0,TAU,nv,endpoint=False);U,V=np.meshgrid(u,v,indexing='ij')
    w=W*np.sqrt(np.clip(1-np.abs(U)**2.6,0,1))+.004;x=U*L;y=np.cos(V)*w;top=np.sin(V);rib=(np.cos(U*150+np.abs(y)*9)*.5+.5)*(np.abs(y)>.05)*(np.abs(y)<w*.9)*(np.abs(U)<.95)
    z=np.sign(top)*np.abs(top)**.6*w*.55*(1-.22*rib)-0*U
    return obj('pen',grid(np.stack([x,y,z],-1),cv=True),M['amber'],par)
def pollen(par=None,n=90,mat='gold'):
    g=empty(par=par);obj('b',sphere(.82,64,lambda p:.03*np.sin(p[...,0]*14)*np.sin(p[...,1]*14)*np.sin(p[...,2]*14)),M[mat],g)
    t=np.linspace(0,1,8);k=np.linspace(0,TAU,12,endpoint=False);T,K=np.meshgrid(t,k,indexing='ij');r=.075*(1-T)**1.6+.004;c=grid(np.stack([r*np.cos(K),r*np.sin(K),T*.26-.03],-1),cv=True)
    obj('sp',merge(placed(raw(c),fib(n),.82)),M[mat],g);return g
def virus(par=None):
    g=empty(par=par);obj('b',sphere(.72,48,lambda p:.02*np.sin(p[...,0]*22)*np.sin(p[...,1]*22+1)*np.sin(p[...,2]*22)),M['gold'],g)
    st=raw(tube([(0,0,-.02),(0,0,.12),(0,0,.24)],.022));hd=raw(sphere(.062,10));d=fib(64);obj('st',merge(placed(st,d,.71)),M['amber'],g)
    hs=[]
    for o in((.045,0,.26),(-.022,.04,.26),(-.022,-.04,.26)):hs.append((hd[0]+np.array(o),hd[1]))
    v=np.concatenate([x[0] for x in hs]);f=[];o=0
    for x in hs:f+=[tuple(i+o for i in q) for q in x[1]];o+=len(x[0])
    obj('hd',merge(placed((v,f),d,.71)),M['coral'],g);return g
_rbc=[None]
def rbc(par=None):
    if _rbc[0] is None:
        t=np.linspace(0,math.pi,40);x=np.sin(t);z=np.cos(t)
        # профиль: екі жағы ойыс диск
        r=np.concatenate([np.linspace(0,.99,34),[1.0],np.linspace(.99,0,34)]);h=.5*np.sqrt(np.clip(1-r**2,0,1))*(.207+2.003*r**2-1.123*r**4)*1.15;s=np.concatenate([np.ones(34),[0],-np.ones(34)])
        a=np.linspace(0,TAU,64,endpoint=False);P=np.array([[(ri*math.cos(q),ri*math.sin(q),hi*si) for q in a] for ri,hi,si in zip(r,h,s)]);_rbc[0]=grid(P,cv=True)
        _rbc[0].materials.append(M['red'])
    return obj('rbc',_rbc[0],None,par)
def dna(par=None,turns=3.2,H=5.2,R=.72):
    g=empty(par=par);t=np.linspace(-.5,.5,260);ph=2.3
    for k,(o,m) in enumerate(((0,'gold'),(ph,'amber'))):
        a=t*turns*TAU+o;obj('st',tube(np.stack([R*np.cos(a),R*np.sin(a),t*H],-1),.105,14),M['gold'],g)
        ps=raw(sphere(.15,12));obj('ph',merge([(ps[0]+np.array([R*math.cos(q),R*math.sin(q),z]),ps[1]) for q,z in zip(a[::8],(t*H)[::8])]),M['gold'],g)
    n=int(turns*10);cols=[('coral','cyan'),('cyan','coral'),('white','green'),('green','white')];rnd=random.Random(4)
    for i in range(n):
        s=(i+.5)/n-.5;a=s*turns*TAU;p=Vector((R*math.cos(a),R*math.sin(a),s*H));q=Vector((R*math.cos(a+ph),R*math.sin(a+ph),s*H));m=p.lerp(q,.5);c=cols[rnd.randrange(4)]
        for A,B,mt in((p,p.lerp(q,.48),c[0]),(q,q.lerp(p,.48),c[1])):obj('bp',tube([A,A.lerp(B,.5),B],.075,10),M[mt],g)
    return g
def mito(par=None):
    g=empty(par=par);t=np.linspace(-1,1,40);prof=lambda t:.42*np.sqrt(np.clip(1-np.abs(t)**3.2,0,1))+.003
    a=np.linspace(0,TAU,32,endpoint=False);P=np.array([[(x,prof(x)*math.cos(q),prof(x)*math.sin(q)) for q in a] for x in t]);obj('o',grid(P,cv=True),M['mem'],g)
    x=np.linspace(-.88,.88,260);y=np.clip(prof(x)-.07,0,1)*np.tanh(3*np.sin(x*26))
    obj('cr',tube(np.stack([x,y,0*x],-1),.05,8),M['nuc'],g).scale=(1,1,3.2);return g
def cell(par=None):
    g=empty(par=par);obj('m',sphere(1.5,64,lambda p:.02*np.sin(p[...,0]*5)*np.cos(p[...,2]*4)),M['bshell'],g);obj('n',sphere(.55,48),M['nuc'],g,(.1,0,.1));obj('n2',sphere(.68,48),M['shell'],g,(.1,0,.1))
    rnd=random.Random(5)
    for i,d in enumerate(fib(11)):
        m=mito(g);m.location=Vector(d)*1.05;m.scale=(.27,)*3;m.rotation_euler=[rnd.uniform(0,6) for _ in range(3)]
    for i in range(46):
        d=Vector([rnd.gauss(0,1) for _ in range(3)]).normalized()*rnd.uniform(.8,1.36);obj('v',sphere(rnd.uniform(.03,.10),14),M[rnd.choice(['green','coral','cyan','white'])],g,tuple(d))
    for k in range(5):
        a=np.linspace(-1.0,1.0,60);r=.80+.07*k;obj('er',tube(np.stack([-r*np.cos(a)+.1,r*np.sin(a),.05*np.sin(a*9+k)],-1),.022,8),M['green'],g).scale=(1,1,5)
    return g
def neuron(par=None):
    g=empty(par=par);rnd=np.random.default_rng(12);parts=[]
    def branch(p,d,r,L,dep):
        n=26;pts=[p];d=d/np.linalg.norm(d)
        for i in range(n):
            d=d+rnd.normal(0,.10,3);d/=np.linalg.norm(d);pts.append(pts[-1]+d*L/n)
        e=.62 if dep else .15;parts.append(raw(tube(pts,r,10,np.linspace(1,e,n+1))))
        if dep:
            for s in range(2 if rnd.random()<.85 else 3):branch(pts[-1],d+rnd.normal(0,.55,3),r*e*.95,L*.72,dep-1)
    for d in fib(8):
        if d[0]>.75:continue
        branch(np.array(d)*.30,np.array(d),.115,1.05,3)
    obj('dn',merge(parts),M['gold'],g);obj('soma',sphere(.46,48,lambda p:.10*np.sin(p[...,0]*3+1)*np.cos(p[...,1]*4)),M['gold'],g)
    x=np.linspace(.3,4.6,80);ax=np.stack([x,.22*np.sin(x*1.3),.15*np.cos(x)],-1);obj('ax',tube(ax,.06,10),M['amber'],g)
    for i in range(7):
        k=8+i*10;sg=ax[k:k+9];obj('my',tube(sg,.15,14,.35+.65*np.sin(np.linspace(.15,math.pi-.15,len(sg)))**.4),M['white'],g)
    return g
def light(s,loc,size,power,col):
    d=bpy.data.lights.new('a','AREA');d.size=size;d.energy=power;d.color=srgb(col)[:3];o=bpy.data.objects.new('a',d);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def world(s,c0='#1a6bff',c1='#0a2fc4',c2='#061a7a',cx=.5,cy=.52,sc=1.0):
    w=bpy.data.worlds.new('w');s.world=w
    try:w.use_nodes=True
    except Exception:pass
    n=w.node_tree.nodes;l=w.node_tree.links;n.clear();o=n.new('ShaderNodeOutputWorld');b=n.new('ShaderNodeBackground');tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeVectorMath');mp.operation='DISTANCE';mp.inputs[1].default_value=(cx,cy,0);cr=n.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].color=srgb(c0);e[1].color=srgb(c2);e[1].position=.85*sc;k=e.new(.38*sc);k.color=srgb(c1)
    # терезе координаты: z=0
    sep=n.new('ShaderNodeSeparateXYZ');com=n.new('ShaderNodeCombineXYZ');l.new(tc.outputs['Window'],sep.inputs[0]);l.new(sep.outputs[0],com.inputs[0]);l.new(sep.outputs[1],com.inputs[1]);l.new(com.outputs[0],mp.inputs[0]);l.new(mp.outputs['Value'],cr.inputs[0]);l.new(cr.outputs[0],b.inputs[0]);l.new(b.outputs[0],o.inputs[0]);return w
def cam(s,loc,look=(0,0,0),lens=50,focus=None,f=1.2):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();s.camera=o
    if focus:c.dof.use_dof=True;c.dof.focus_distance=focus;c.dof.aperture_fstop=f
    return o
def rig(s):
    light(s,(-4,-5,6),4,900,'#fff4d6');light(s,(6,2,3),4,600,'#8fd0ff');light(s,(0,6,-4),5,900,'#ffd060')
def out(s,p,w,h,q=90,alpha=False):
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.filepath=p;im=s.render.image_settings;im.file_format='PNG' if alpha else 'JPEG';im.color_mode='RGBA' if alpha else 'RGB';im.quality=q;s.render.film_transparent=alpha
    bpy.ops.render.render(write_still=True)

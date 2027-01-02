# Бүкіл қаңқа (BodyParts3D → /tmp/h/bones.json, bone_ex.js): әр бөлік тегістеліп, қашықтық өрісіне айналады → /tmp/h/bones_f.bin + bones_bb.json
import json, numpy as np, trimesh
from scipy import ndimage as nd
from brain_fill import fill
B = json.load(open('/tmp/h/bones.json')); S = 3.
def g(k, f=lambda b: True): return [b for b in B if b['g'] == k and f(b)]
R = lambda b: b['hi'][0] + b['lo'][0] < -.01
ve = lambda b: b['n'] >= 270 and b['hi'][2] - b['lo'][2] > .098
ar = sorted(g('arm', R), key=lambda b: -b['hi'][1]); lg = g('leg', R); hq = {b['i']: b for b in g('hq')}
def box(L): return np.min([b['lo'] for b in L], 0), np.max([b['hi'] for b in L], 0)
def two(b):  # at_leg/shank ішінде бұлшықет те бар: тек екі сүйек алынады
    m = trimesh.Trimesh(np.round(np.array(b['P']).reshape(-1, 3), 5), np.array(b['F']).reshape(-1, 3)); m.merge_vertices(); q = [c for c in m.split(only_watertight=False) if len(c.vertices) in (469, 284)]; assert len(q) == 2; q = trimesh.util.concatenate(q); return dict(b, P=q.vertices.ravel().tolist(), F=q.faces.ravel().tolist())
hq['shank'] = two(hq['shank'])
def fit(k, L):  # дәлірек тор (at_leg) осы қаңқаның орнына қойылады
    b = dict(hq[k]); lo, hi = box(L); P = np.array(b['P']).reshape(-1, 3); a, c = P.min(0), P.max(0); b['P'] = ((P - a) / (c - a) * (hi - lo) + lo).ravel().tolist(); b['lo'], b['hi'] = lo.tolist(), hi.tolist(); return [b]
fe = [b for b in lg if b['hi'][1] > .5]; sh = [b for b in lg if b['lo'][1] < -.5]; pa = [b for b in lg if b not in fe and b not in sh]; ft = [b for b in g('foot', R)]
P = {2: g('spine', lambda b: ve(b) or b['i'] == 53), 3: g('spine', lambda b: b['n'] > 40 and not ve(b) and b['i'] != 53), 4: g('ribs', lambda b: not (b['lo'][2] > .03 and abs(b['lo'][0] + b['hi'][0]) > .04 and b['n'] < 160)), 5: g('ribs', lambda b: b['lo'][2] > .03 and abs(b['lo'][0] + b['hi'][0]) > .04 and b['n'] < 160),
     6: g('shoulder', lambda b: R(b) and b['n'] > 600), 7: g('shoulder', lambda b: R(b) and b['n'] < 200), 8: ar[:1], 9: ar[1:], 10: g('hand', R), 11: fit('hip', g('pelvis', R)), 12: fit('femur', fe), 13: fit('shank', sh), 14: fit('foot', ft), 15: fit('pat', pa)}
HH = {6: .0058, 4: .009, 5: .009, 10: .0065, 14: .0075, 15: .008, 9: .009, 7: .008}
def weld(b):
    m = trimesh.Trimesh(np.round(np.array(b['P']).reshape(-1, 3), 5), np.array(b['F']).reshape(-1, 3), process=True); m.merge_vertices(); return m
def pieces(L):
    for b in L:
        m = weld(b)
        for q in (m.split(only_watertight=False) if len(L) == 1 else [m]): yield q
def sd(M, H, s=.75, g=.95, t=.40):
    F = nd.gaussian_filter(M.astype(np.float32), s); I = F > t; d = nd.distance_transform_edt(~I) - nd.distance_transform_edt(I); near = np.clip((t - F) * s * 2.5, -1.2, 1.2); return nd.gaussian_filter((np.where(np.abs(d) < 1.6, near, d - np.sign(d) * .5) * H).astype(np.float32), g)
out = open('/tmp/h/bones_f.bin', 'wb'); J = {}; off = 0
for p in P:
    H = HH.get(p, .011); lo, hi = box(P[p]); A = lo * S - 9 * H; N = [int(v) for v in np.ceil((hi * S + 9 * H - A) / H)]; V = np.zeros(N, np.uint8); c = 0
    for m in pieces(P[p]):
        if len(m.faces) < 12: continue
        for _ in range(3 if len(m.vertices) < 120 else 2 if len(m.vertices) < 700 else 1):
            try: v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, 1); m = trimesh.Trimesh(v, f, process=False)
            except Exception as e: print('loop', p, str(e)[:60]); break
        W = np.zeros(N, np.uint8); fill(W, (m.vertices * S)[m.faces], A, H, 1); V |= W; c += 1
    if p == 6: V = nd.binary_dilation(nd.binary_closing(V, iterations=2)).astype(np.uint8)  # жауырынның жұқа қалақшасы
    D = sd(V, H, t=.48 if p == 6 else .40); D.astype(np.float32).tofile(out); J[p] = dict(a=A.tolist(), n=N, h=H, o=off); off += D.size; print(p, c, N, int(V.sum()), flush=True)
json.dump(J, open('/tmp/h/bones_bb.json', 'w'))
# ірі жеке сүйектер (bzs_shape.py): әрқайсысы өз ортасында, 6 есе ірі
S = 6.; out = open('/tmp/h/bz_f.bin', 'wb'); J = {}; off = 0; sp = {b['i']: b for b in g('spine')}
for p, L in {0: [sp[22]], 1: [sp[23]], 2: [sp[17]], 3: [sp[8]], 4: fit('femur', fe)}.items():
    H = .0125; lo, hi = box(L)
    if p == 4: lo = np.array([lo[0], hi[1] - .40, lo[2]])
    C = (lo + hi) / 2; A = (lo - C) * S - 9 * H; N = [int(v) for v in np.ceil(((hi - C) * S + 9 * H - A) / H)]; V = np.zeros(N, np.uint8)
    for m in pieces(L):
        if len(m.faces) < 12: continue
        for _ in range(3):
            try: v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, 1); m = trimesh.Trimesh(v, f, process=False)
            except Exception as e: print('loop', p, str(e)[:60]); break
        W = np.zeros(N, np.uint8); fill(W, ((m.vertices - C) * S)[m.faces], A, H, 1); V |= W
    D = sd(V, H, .9, 1.2); D.astype(np.float32).tofile(out); J[p] = dict(a=A.tolist(), n=N, h=H, o=off, c=C.tolist()); off += D.size; print(p, N, int(V.sum()))
json.dump(J, open('/tmp/h/bz_bb.json', 'w'))

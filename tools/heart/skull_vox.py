# Бас сүйек (BodyParts3D, m/skeleton.js → /tmp/h/skull.json, tools/heart/skull_ex.js): әр сүйек тегістеліп, қашықтық өрісіне айналады → /tmp/h/skull_*.bin
import json, numpy as np, trimesh
from scipy import ndimage as nd
from numba import njit
from brain_fill import fill
B = json.load(open('/tmp/h/skull.json')); H = .0066; S = 3.4; CC = np.array([0, 2.40, -.05]); A = np.array([-.54, -.94, -.70]); N = (164, 236, 232)
P = {0: [46], 1: [51], 2: [60], 3: [53], 4: [61], 5: [56], 6: [63, 30, 64], 7: [54], 8: [62], 9: [48, 50], 10: [57, 59], 11: [49, 58], 12: [55]}; LO = [i for i in range(30) if B[i]['hi'][1] < 2.215]; UP = [i for i in range(30) if i not in LO]
def mesh(i, lv=2):
    b = B[i]; m = trimesh.Trimesh(np.array(b['P']).reshape(-1, 3), np.array(b['F']).reshape(-1, 3), process=False)
    for _ in range(lv):
        try: v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, 1); m = trimesh.Trimesh(v, f, process=False)
        except Exception as e: print('loop', i, e); break
    return ((m.vertices - CC) * S)[m.faces]
def vox(ids, lv=2):
    V = np.zeros(N, np.uint8)
    for i in ids: W = np.zeros(N, np.uint8); fill(W, mesh(i, lv), A, H, 1); V |= W
    return V
def sd(M, s=.8, g=1.25):
    F = nd.gaussian_filter(M.astype(np.float32), s); I = F > .42; d = nd.distance_transform_edt(~I) - nd.distance_transform_edt(I); near = np.clip((.42 - F) * s * 2.5, -1.2, 1.2); return nd.gaussian_filter((np.where(np.abs(d) < 1.6, near, d - np.sign(d) * .5) * H).astype(np.float32), g)
D = []
for p in range(13): v = vox(P[p]); D.append(sd(v)); print(p, int(v.sum()), flush=True)
T = np.stack([sd(vox(q, 1), .6, .7) for q in (UP, LO)]); D = np.stack(D); U = D[:12].min(0); s = np.argsort(D[:12], 0); mn = np.sort(D[:12], 0)[:2]; lab = s[0]
# сүйектер арасындағы саңылауды толтыру: одақты тұйықтау
CL = nd.binary_closing(U < 0, iterations=3); U2 = np.minimum(U, sd(CL, .9)); U2.astype(np.float32).tofile('/tmp/h/skull_u.bin')
# нәрестенің ми қабығы: барлық саңылауы жабылған тұтас дене (nbs_shape.py)
I = np.argwhere(nd.binary_erosion(U < 0)); I = I[I[:, 1] * H + A[1] > -.25]; h = trimesh.convex.convex_hull(I * H + A); V = np.zeros(N, np.uint8); fill(V, np.array(h.triangles), A, H, 1); sd(V, 1.2, 1.6).tofile('/tmp/h/skull_c.bin')
M = np.stack([(D[p] - np.where(lab == p, mn[1], mn[0])) * .5 for p in range(12)]).astype(np.float32); M = np.stack([nd.gaussian_filter(m, .8) for m in M]); M.astype(np.float32).tofile('/tmp/h/skull_m.bin'); D[12].tofile('/tmp/h/skull_j.bin'); T.tofile('/tmp/h/skull_t.bin')
bb = []
for p in range(13):
    b = np.array([np.r_[np.array(B[i]['lo']), np.array(B[i]['hi'])] for i in P[p]]); lo = (b[:, :3].min(0) - CC) * S; hi = (b[:, 3:].max(0) - CC) * S; bb.append([(lo - .045).tolist(), (hi + .045).tolist()])
t = [[B[i]['lo'], B[i]['hi']] for i in UP]; json.dump(dict(bb=bb), open('/tmp/h/skull_bb.json', 'w')); print(bb[0], bb[12])

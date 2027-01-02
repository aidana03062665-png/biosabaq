# BodyParts3D миын (m/brain.js, tools/heart/brain_ex.js шығарған /tmp/h/brain.json) тор өрісіне айналдыру: қатпарлар, ақ зат, сүйелді дене, ядролар, мишық, баған → /tmp/h/brain.npz
import json, sys, numpy as np, scipy.sparse as sp
from scipy.sparse.csgraph import connected_components as cc
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from numba import njit
H = .0072; A = np.array([-1.20, -1.12, -.90]); N = (330, 270, 250)
def map_(P): return np.stack([-(P[:, 2] + .02), P[:, 1] - 1.645, P[:, 0]], 1) / .18  # маңдайы солға, сол сыңары көрерменге
@njit
def fill(V, t, a, h, lab, dtype_dummy=0):
    nx, ny, nz = V.shape; C = np.zeros((nx, ny, nz + 1), np.uint8)
    for q in range(len(t)):
        p0, p1, p2 = t[q]; x0 = min(p0[0], p1[0], p2[0]); x1 = max(p0[0], p1[0], p2[0]); y0 = min(p0[1], p1[1], p2[1]); y1 = max(p0[1], p1[1], p2[1]); D = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0])
        if abs(D) < 1e-14: continue
        for i in range(max(0, int((x0 - a[0]) / h)), min(nx, int((x1 - a[0]) / h) + 2)):
            x = a[0] + i * h + 1.3e-5
            for j in range(max(0, int((y0 - a[1]) / h)), min(ny, int((y1 - a[1]) / h) + 2)):
                y = a[1] + j * h + 2.1e-5; u = ((x - p0[0]) * (p2[1] - p0[1]) - (y - p0[1]) * (p2[0] - p0[0])) / D; v = ((p1[0] - p0[0]) * (y - p0[1]) - (p1[1] - p0[1]) * (x - p0[0])) / D
                if u >= 0 and v >= 0 and u + v <= 1:
                    z = p0[2] + u * (p1[2] - p0[2]) + v * (p2[2] - p0[2]); k = int((z - a[2]) / h) + 1
                    if 0 <= k <= nz: C[i, j, k] ^= 1
    for i in range(nx):
        for j in range(ny):
            s = 0
            for k in range(nz):
                s ^= C[i, j, k]
                if s: V[i, j, k] = lab
def sd(M, s=1.0):  # тегістелген таңбалы қашықтық
    F = nd.gaussian_filter(M.astype(np.float32), s); I = F > .5; d = nd.distance_transform_edt(~I) - nd.distance_transform_edt(I); near = np.clip((.5 - F) * s * 2.5, -1.2, 1.2); return (np.where(np.abs(d) < 1.6, near, d - np.sign(d) * .5) * H).astype(np.float32)
D = json.load(open('/tmp/h/brain.json')); G = np.zeros(N, np.int16); out = {}; lab = 0; LN = {}
def comps(o):
    P = map_(np.array(o['P']).reshape(-1, 3)); F = np.array(o['ix']).reshape(-1, 3); u, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); F = inv.reshape(-1)[F]; n = len(u); c, l = cc(sp.coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(n, n)), False)
    for i in range(c):
        f = F[l[F[:, 0]] == i]
        if len(f) > 40: yield u[f]
for k in ('front', 'par', 'temp', 'occ', 'ins'):
    for t in comps(D['brain:' + k]): lab += 1; LN[lab] = k; fill(G, t, A, H, lab)
print('қатпар', lab); M = {}
for k in ('wm', 'cc', 'deep', 'cb', 'bs'):
    V = np.zeros(N, np.uint8)
    for t in comps(D['brain:' + k]): fill(V, t, A, H, 1)
    M[k] = V > 0; print(k, M[k].sum())
gm = G > 0; core = M['wm'] | M['cc']; print('сұр зат', gm.sum(), 'қабаттасу', (gm & core).sum())
# қатпарлар арасындағы жүлгелер: көршілес екі түрлі қатпардың шекарасы сыртқы беттен ішке қарай тереңдейді
e = np.zeros(N, bool)
for ax in range(3):
    a = np.roll(G, 1, ax); b = (a > 0) & (G > 0) & (a != G); e |= b
solid = gm | core | M['deep']; solid = nd.binary_closing(solid, iterations=2) | solid; solid = nd.binary_fill_holes(solid); dep = nd.distance_transform_edt(nd.binary_closing(np.pad(solid, 14), iterations=12)[14:-14, 14:-14, 14:-14]) * H
e &= (dep < .17) & ~core; gr = nd.gaussian_filter(np.minimum(nd.distance_transform_edt(~e) * H, .2).astype(np.float32), 1.3)
LO = np.array([0] + [('front', 'par', 'temp', 'occ', 'ins').index(LN[i + 1]) + 1 for i in range(lab)], np.uint8)[G]; ix = nd.distance_transform_edt(LO == 0, return_distances=False, return_indices=True); LO = LO[ix[0], ix[1], ix[2]]
np.stack([sd(solid, 1.5), gr, dep.astype(np.float32), sd(M['cc'], .9), sd(M['deep'], 1.2), sd(M['cb'], 2.), sd(M['bs'], 1.6)]).astype(np.float32).tofile('/tmp/h/brain_f.bin'); LO.tofile('/tmp/h/brain_l.bin')
# артериялар: беті нүктелермен толтырылып, сәл қалыңдатылады
AR = np.zeros(N, bool)
for k in ('mcaL', 'art'):
    o = D['brain:' + k]; P = map_(np.array(o['P']).reshape(-1, 3)); F = np.array(o['ix']).reshape(-1, 3); t = P[F]; r = np.random.default_rng(1); ar = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1); m = 1500000; q = r.choice(len(F), m, p=ar / ar.sum()); u = r.random((m, 2)); w = u.sum(1) > 1; u[w] = 1 - u[w]; p = t[q, 0] + (t[q, 1] - t[q, 0]) * u[:, :1] + (t[q, 2] - t[q, 0]) * u[:, 1:]; c = np.round((p - A) / H).astype(int); AR[c[:, 0], c[:, 1], c[:, 2]] = 1
    V = np.zeros(N, np.uint8)
    for t in comps(o): fill(V, t, A, H, 1)
    AR |= V > 0
AR[:, 258:] = 0; AR = nd.binary_dilation(AR)
sd(AR, 1.0).tofile('/tmp/h/brain_a.bin')

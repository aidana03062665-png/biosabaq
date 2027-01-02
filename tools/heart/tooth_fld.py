# Нақты тіс түсірілімі (g/z_tooth.glb) → қашықтық өрісі /tmp/h/tooth_d.bin; координаталары tooth3.js base()-тегідей (биіктігі 1, кесінді z = 0)
import json, struct, numpy as np, os, math
from scipy import ndimage as nd
from scipy.spatial import cKDTree
H = .008; A = np.array([-.66, -.78, -.66]); N = (166, 172, 92); ANG = 127 * math.pi / 180
b = open(os.path.dirname(os.path.abspath(__file__)) + '/../../g/z_tooth.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; p = j['meshes'][0]['primitives'][0]
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = {5122: '<i2', 5123: '<u2', 5125: '<u4'}[a['componentType']]; k = {'VEC3': 3, 'SCALAR': 1}[a['type']]; st = v.get('byteStride', np.dtype(dt).itemsize * k); o = v.get('byteOffset', 0) + a.get('byteOffset', 0); return np.array([np.frombuffer(B, dt, k, o + q * st) for q in range(a['count'])])
P = acc(p['attributes']['POSITION']) / 32767.; F = acc(p['indices']).reshape(-1, 3).astype(int); lo, hi = P.min(0), P.max(0); P = (P - (lo + hi) / 2) / (hi[1] - lo[1]); c, s = math.cos(ANG), math.sin(ANG); P = np.stack([P[:, 0] * c + P[:, 2] * s, P[:, 1], -P[:, 0] * s + P[:, 2] * c], 1)
t = P[F]; nf = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); ar = np.linalg.norm(nf, axis=1); nf /= ar[:, None] + 1e-12; r = np.random.default_rng(1); m = 700000; q = r.choice(len(t), m, p=ar / ar.sum()); u = r.random((m, 2)); k = u.sum(1) > 1; u[k] = 1 - u[k]
S = t[q, 0] + (t[q, 1] - t[q, 0]) * u[:, :1] + (t[q, 2] - t[q, 0]) * u[:, 1:]; NS = nf[q]; G = np.stack(np.meshgrid(*[A[i] + np.arange(N[i]) * H for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
d, k = cKDTree(S).query(G, 6, workers=-1); s = np.einsum('ijk,ijk->ij', G[:, None] - S[k], NS[k]).mean(1); D = nd.gaussian_filter((d[:, 0] * np.sign(s)).reshape(N).astype(np.float32), .8); print('іші', (D < 0).mean()); D.tofile('/tmp/h/tooth_d.bin')
# z = 0 кесіндісіндегі 2D қашықтық (іші оң)
k0 = -A[2] / H; i0 = int(k0); w = k0 - i0; Z = nd.zoom(D[:, :, i0] * (1 - w) + D[:, :, i0 + 1] * w, 2, order=1, grid_mode=False); M = Z < 0; h2 = H * (N[0] - 1) / (M.shape[0] - 1); E = nd.gaussian_filter((nd.distance_transform_edt(M) - nd.distance_transform_edt(~M)) * h2, 1.2).astype(np.float32); print(M.shape); E.tofile('/tmp/h/tooth_2.bin')
X = A[0] + np.arange(M.shape[0]) * h2; RT = [[], []]; y = -.485
while y < -.16:
    c_ = M[:, int(round((y - A[1]) / (H * (N[1] - 1) / (M.shape[1] - 1))))].astype(int); e = np.nonzero(np.diff(c_))[0]; x = X[e]
    if len(x) >= 4: RT[0].append(((x[0] + x[1]) / 2, y)); RT[1].append(((x[2] + x[3]) / 2, y))
    elif len(x) == 2: z = (x[0] + x[1]) / 2; RT[0 if z < 0 else 1].append((z, y))
    y += .03
json.dump(RT, open('/tmp/h/tooth_rt.json', 'w')); print([len(a) for a in RT])

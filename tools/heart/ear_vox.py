# Нақты құлақ қалқанының түсірілімі (g/n_ear3.glb, CC BY: g/CREDITS.md) → қашықтық өрісі /tmp/h/ear_p.bin
import json, struct, numpy as np, os
from scipy import ndimage as nd
from scipy.spatial import cKDTree
H = .0125; A = np.array([-.42, -1.06, -.92]); N = (70, 170, 148)
b = open(os.path.dirname(os.path.abspath(__file__)) + '/../../g/n_ear3.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; p = j['meshes'][0]['primitives'][0]
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = {5122: '<i2', 5123: '<u2', 5125: '<u4'}[a['componentType']]; k = {'VEC3': 3, 'SCALAR': 1}[a['type']]; st = v.get('byteStride', np.dtype(dt).itemsize * k); o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.array([np.frombuffer(B, dt, k, o + q * st) for q in range(a['count'])])
Q = acc(p['attributes']['POSITION']) / 32767.; F = acc(p['indices']).reshape(-1, 3).astype(int)
P = np.stack([Q[:, 0], Q[:, 1], Q[:, 2]], 1)  # x – ішке, y – жоғары, z – алға (бетке) қараған
t = P[F]; nf = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); ar = np.linalg.norm(nf, axis=1); nf /= ar[:, None] + 1e-12; r = np.random.default_rng(1); m = 900000; q = r.choice(len(t), m, p=ar / ar.sum()); u = r.random((m, 2)); u[u.sum(1) > 1] = 1 - u[u.sum(1) > 1]
S = t[q, 0] + (t[q, 1] - t[q, 0]) * u[:, :1] + (t[q, 2] - t[q, 0]) * u[:, 1:]; NS = nf[q]; G = np.stack(np.meshgrid(*[A[i] + np.arange(N[i]) * H for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
d, k = cKDTree(S).query(G, 6, workers=-1); s = np.einsum('ijk,ijk->ij', G[:, None] - S[k], NS[k]).mean(1); D = (d[:, 0] * np.sign(s)).reshape(N).astype(np.float32); print('сыртқа', nf.mean(0), (D < 0).mean()); nd.gaussian_filter(D, .7).tofile('/tmp/h/ear_p.bin')

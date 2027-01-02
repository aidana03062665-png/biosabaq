# жоба түбірінен: python3 tools/heart/build.py ht 0123 (жүрек), ha 41 (қалқасы тесік) : пішін → тор → атлас (түс, нормаль) → glb
import sys, json, struct, time, os, tempfile, numpy as np, math
os.environ['NUMBA_CACHE_DIR'] = tempfile.mkdtemp()  # кэш ескі пішінді сақтап қалмасын: әр жолы жаңа папка
from numba import njit, prange
from skimage.measure import marching_cubes
from scipy import ndimage
import xatlas, fast_simplification as fs
from PIL import Image
import importlib
from kit import *; MD = os.environ.get('PART', ''); SH = importlib.import_module(MD + 'shape'); PN = importlib.import_module(MD + 'paint'); sdf = SH.sdf; shade = PN.shade
name, parts, SZ = sys.argv[1], [int(c, 36) for c in sys.argv[2]], int(sys.argv[3]) if len(sys.argv) > 3 else 2048
BOX = {0: ((-1.22, -1.42, -.98), (1.46, 1.72, .05), .0068, 62000), 1: ((-.85, -.46, -.36), (.80, .14, .03), .0042, 24000), 2: ((-.48, .32, -.74), (.86, 1.80, .58), .0078, 11000), 3: ((-.24, -.06, -.26), (1.46, 1.12, .70), .0078, 10000)}; BOX[4] = BOX[0]; BOX = getattr(SH, 'BOX', BOX); DIV = getattr(SH, 'DIV', 1.)
@njit(parallel=True, fastmath=True)
def grid(a, n, h, p):
    G = np.empty((n[0], n[1], n[2]), np.float32)
    for i in prange(n[0]):
        for j in range(n[1]):
            k = 0
            while k < n[2]:
                d = sdf(a[0] + i * h, a[1] + j * h, a[2] + k * h, p); G[i, j, k] = d; m = min(int(abs(d) * .5 / h), 12)  # алыста жиі есептемейді
                for q in range(1, m + 1):
                    if k + q < n[2]: G[i, j, k + q] = d
                k += m + 1
    return G
@njit
def raster(uv, f, SZ):
    I = np.full((SZ, SZ), -1, np.int32); B = np.zeros((SZ, SZ, 2), np.float32)
    for t in range(len(f)):
        a, b, c = uv[f[t, 0]] * SZ, uv[f[t, 1]] * SZ, uv[f[t, 2]] * SZ; D = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(D) < 1e-9: continue
        for j in range(max(0, int(min(a[1], b[1], c[1]) - 1)), min(SZ, int(max(a[1], b[1], c[1]) + 2))):
            for i in range(max(0, int(min(a[0], b[0], c[0]) - 1)), min(SZ, int(max(a[0], b[0], c[0]) + 2))):
                x = i + .5; y = j + .5; u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / D; v = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / D
                if u > -.02 and v > -.02 and u + v < 1.02: I[j, i] = t; B[j, i, 0] = u; B[j, i, 1] = v
    return I, B
T0 = time.time(); V = []; Fc = []; PT = []; n0 = 0
for p in parts:
    a, b, h, tris = BOX[p]; n = np.array([int((b[k] - a[k]) / h) + 1 for k in range(3)]); G = grid(np.array(a), n, h, p); v, f, _, _ = marching_cubes(G, 0., spacing=(h,) * 3); v = v + np.array(a); del G
    f = f[:, ::-1]; c = ndimage  # сыртқа қараған бет
    import scipy.sparse as sp; m = sp.coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), shape=(len(v),) * 2); k, lb = sp.csgraph.connected_components(m, False); cnt = np.bincount(lb); keep = cnt[lb] > max(getattr(SH, 'MINC', 400), getattr(SH, 'KEEP', {}).get(p, 0) * cnt.max()); f = f[keep[f[:, 0]]]; u, inv = np.unique(f, return_inverse=True); v = v[u]; f = inv.reshape(-1, 3)
    full = len(f); v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), 1 - tris / len(f), agg=4); print(p, n, full, '→', len(f), round(time.time() - T0), flush=True); V.append(v); Fc.append(f + n0); PT += [p] * len(f); n0 += len(v)
v = np.vstack(V); f = np.vstack(Fc); PT = np.array(PT)
# бағытын тексеру
t = v[f]; nf = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); area = np.linalg.norm(nf, axis=1); vol = np.einsum('ij,ij->i', t[:, 0], nf).sum(); 
if vol < 0: f = f[:, ::-1]; nf = -nf
if hasattr(SH, 'drop'): kp = ~SH.drop(v[f].mean(1), nf / (np.linalg.norm(nf, axis=1, keepdims=True) + 1e-12), PT); f = f[kp]; nf = nf[kp]; PT = PT[kp]  # көрінбейтін арғы беттер атласқа кірмейді
A = xatlas.Atlas(); A.add_mesh(v, f.astype(np.uint32)); co = xatlas.ChartOptions(); co.max_iterations = 1; co.max_cost = getattr(SH, 'COST', 3.); po = xatlas.PackOptions(); po.resolution = SZ; po.padding = 3; po.bruteForce = False; A.generate(co, po); vm, fi, uv = A[0]; print('атлас', A.chart_count, A.width, A.height, 'толуы', round(float(A.utilization), 2), round(time.time() - T0), flush=True)
uv = uv.astype(np.float64); S = max(A.width, A.height) / SZ; uv[:, 0] *= A.width / SZ / S; uv[:, 1] *= A.height / SZ / S; I, B = raster(uv, fi.astype(np.int64), SZ); ys, xs = np.nonzero(I >= 0); ti = I[ys, xs]; b = B[ys, xs]; q = v[vm][fi[ti]]; P = q[:, 0] * (1 - b[:, :1] - b[:, 1:]) + q[:, 1] * b[:, :1] + q[:, 2] * b[:, 1:]; N = nf[ti] / (np.linalg.norm(nf[ti], axis=1, keepdims=True) + 1e-12)
# нүктені нақты бетке түсіру
@njit(parallel=True, fastmath=True)
def snap(P, pt):
    for i in prange(len(P)):
        for _ in range(2):
            x, y, z = P[i]; p = pt[i]; e = .002; d = sdf(x, y, z, p); gx = (sdf(x + e, y, z, p) - d) / e; gy = (sdf(x, y + e, z, p) - d) / e; gz = (sdf(x, y, z + e, p) - d) / e; l = gx * gx + gy * gy + gz * gz + .05; s = max(-.01, min(.01, d)) / l; P[i, 0] -= s * gx; P[i, 1] -= s * gy; P[i, 2] -= s * gz
P = P.astype(np.float64); snap(P, PT[ti]); C, M = shade(P, N.astype(np.float64), PT[ti], np.array([p for p in parts]), 1.0); print('бояу', len(P), round(time.time() - T0), flush=True)
def sheet(X):
    im = np.zeros((SZ, SZ, 3), np.float32); im[ys, xs] = X; k = ndimage.distance_transform_edt(I < 0, return_distances=False, return_indices=True); return im[k[0], k[1]]
Image.fromarray((np.clip(sheet(C), 0, 1) * 255).astype(np.uint8)).save(f'/tmp/h/{name}_c.png'); Image.fromarray(((sheet(M) * .5 + .5) * 255).round().astype(np.uint8)).save(f'/tmp/h/{name}_n.png')
# glb
X = v[vm].astype(np.float32); g = np.zeros_like(X); np.add.at(g, fi.reshape(-1), np.repeat(nf[:len(fi)], 3, 0)); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-12
buf = b''; bv = []; ac = []; ms = []; nd = []
def view(b, tg, st=None):
    global buf
    buf += b'\0' * (-len(buf) % 4); w = {'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(b), 'target': tg}
    if st: w['byteStride'] = st
    bv.append(w); buf += b; return len(bv) - 1
NM = {0: 'body', 4: 'body', 1: 'valve', 2: 'aorta', 3: 'pulm'}; NM = getattr(SH, 'NM', NM); X = X / DIV
FP = PT.copy()
if hasattr(PN, 'split'): FP = PN.split(v[f].mean(1), nf / (np.linalg.norm(nf, axis=1, keepdims=True) + 1e-12), PT)  # торды бөліктерге жіктеу
for p in sorted(set(FP.tolist())):
    F = fi[FP == p]; u, inv = np.unique(F, return_inverse=True); x = X[u]; c = (x.max(0) + x.min(0)) / 2; s = float(abs(x - c).max()); k = len(ac); q = np.zeros((len(u), 4), np.int16); q[:, :3] = np.round((x - c) / s * 32767); nn = np.zeros((len(u), 4), np.int8); nn[:, :3] = np.round(g[u] * 127); w = np.round(np.clip(uv[u], 0, 1) * 65535).astype(np.uint16)
    ac += [{'bufferView': view(q.tobytes(), 34962, 8), 'componentType': 5122, 'normalized': True, 'count': len(u), 'type': 'VEC3', 'min': (q[:, :3].min(0) / 32767).tolist(), 'max': (q[:, :3].max(0) / 32767).tolist()}, {'bufferView': view(nn.tobytes(), 34962, 4), 'componentType': 5120, 'normalized': True, 'count': len(u), 'type': 'VEC3'}, {'bufferView': view(w.tobytes(), 34962, 4), 'componentType': 5123, 'normalized': True, 'count': len(u), 'type': 'VEC2'}, {'bufferView': view(inv.reshape(-1).astype(np.uint16 if len(u) < 65536 else np.uint32).tobytes(), 34963), 'componentType': 5123 if len(u) < 65536 else 5125, 'count': int(F.size), 'type': 'SCALAR'}]
    ms.append({'name': NM[p], 'primitives': [{'attributes': {'POSITION': k, 'NORMAL': k + 1, 'TEXCOORD_0': k + 2}, 'indices': k + 3, 'material': 0}]}); nd.append({'name': NM[p], 'mesh': len(ms) - 1, 'translation': c.tolist(), 'scale': [s] * 3})
buf += b'\0' * (-len(buf) % 4); j = json.dumps({'asset': {'version': '2.0', 'generator': 'BioSabaq tools/heart'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scene': 0, 'scenes': [{'nodes': list(range(len(nd)))}], 'nodes': nd, 'meshes': ms, 'materials': [{'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .6}}], 'accessors': ac, 'bufferViews': bv, 'buffers': [{'byteLength': len(buf)}]}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(f'/tmp/h/{name}.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(buf)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(buf), b'BIN\0') + buf); print(name, len(buf), round(time.time() - T0))
from PIL import Image as Im
for k, q in (('c', 84), ('n', 88)):
    a = Im.open(f'/tmp/h/{name}_{k}.png'); a.save(f'g/{name}_{k}.webp', quality=q, method=6); a.resize((SZ // 2,) * 2, Im.LANCZOS).save(f'g/{name}_{k}s.webp', quality=q, method=6)
import shutil; shutil.copy(f'/tmp/h/{name}.glb', f'g/{name}.glb')

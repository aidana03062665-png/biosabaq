# Ірі нәруыз кешендерінің беті (молекулалық пішіні) → g/p_resp.glb, g/p_photo.glb
# Деректер: Protein Data Bank (CC0), mmCIF .gz. pip install numpy scipy scikit-image fast_simplification biopython
# Іске қосу: python3 tools/surf.py <mmCIF қалтасы>
# Әр кешен мембранаға тік қойылады: мембраналық спиральдар бойынша y осі табылады, y=0 – мембрана ортасы, өлшемі ангстреммен
import gzip, sys, json, struct
import numpy as np
from Bio.PDB.MMCIF2Dict import MMCIF2Dict
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import fast_simplification as fs
D = sys.argv[1] if len(sys.argv) > 1 else "."; HY = set('ALA VAL LEU ILE MET PHE TRP GLY CYS TYR SER THR'.split())
def load(i):
    d = MMCIF2Dict(gzip.open(f'{D}/{i}.cif.gz', 'rt')); C = {}; seen = set(); a = '_atom_site.'
    for at, ch, res, seq, x, y, z in zip(d[a + 'label_atom_id'], d[a + 'auth_asym_id'], d[a + 'label_comp_id'], d[a + 'auth_seq_id'], d[a + 'Cartn_x'], d[a + 'Cartn_y'], d[a + 'Cartn_z']):
        if at == 'CA' and res != 'CA' and (ch, seq) not in seen: seen.add((ch, seq)); C.setdefault(ch, []).append((int(seq), res, float(x), float(y), float(z)))
    return C
def frame(C, up, down, tm=None):
    T = np.zeros((3, 3)); mids = []
    for ch, l in C.items():
        if tm and ch not in tm: continue
        X = np.array([r[2:] for r in l]); n = 18
        for i in range(0, len(l) - n, 3):
            v = X[i + n] - X[i]; e = np.linalg.norm(v)
            if 24 < e < 30 and (tm or sum(l[k][1] in HY for k in range(i, i + n)) >= 14): v /= e; T += np.outer(v, v); mids.append(X[i:i + n].mean(0))
    w, V = np.linalg.eigh(T); y = V[:, 2]; mids = np.array(mids); c = np.median(mids @ y); ref = np.mean([r[2:] for ch in (up or down) for r in C[ch]], 0) @ y - c
    if (ref > 0) != bool(up): y = -y; c = -c
    A = np.array([r[2:] for l in C.values() for r in l]); P = A - np.outer(A @ y, y); m = P.mean(0); _, _, W = np.linalg.svd(P - m, full_matrices=False); x = W[0] - (W[0] @ y) * y; x /= np.linalg.norm(x); R = np.array([x, y, np.cross(x, y)])
    return R, R @ (m + y * c), len(mids)
def surf(C, chs, R, o, tris, sig=3.6, vox=2.2, lev=.42, cut=None):  # cut – осы z-тен алдыңғы бөлігі кесіледі
    P = []; I = []
    for k, ch in enumerate(chs):
        for r in C[ch]: P.append(R @ np.array(r[2:]) - o); I.append(k)
    P = np.array(P); I = np.array(I); lo = P.min(0) - 14; n = np.ceil((P.max(0) + 14 - lo) / vox).astype(int); G = np.zeros(n)
    np.add.at(G, tuple(((P - lo) / vox).round().astype(int).T), 1); G = gaussian_filter(G, sig / vox); G /= np.percentile(G[tuple(((P - lo) / vox).round().astype(int).T)], 50)
    if cut is not None: G[:, :, int((cut - lo[2]) / vox):] = 0
    v, f, _, _ = marching_cubes(G, lev); v = v * vox + lo
    import scipy.sparse.csgraph as cg, scipy.sparse as sp
    e = np.vstack([f[:, :2], f[:, 1:]]); _, lb = cg.connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(v), len(v)))); cnt = np.bincount(lb); f = f[cnt[lb[f[:, 0]]] > 150]
    u, inv = np.unique(f, return_inverse=True); v = v[u]; f = inv.reshape(-1, 3)
    v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=min(tris, len(f) - 1)); N = np.zeros_like(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3): np.add.at(N, f[:, k], fn)
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    if ((v - v.mean(0)) * N).sum() < 0: N = -N; f = f[:, ::-1]
    if cut is not None: k = v[:, 2] > v[:, 2].max() - 1.2; N[k] = (0, 0, 1)
    _, j = cKDTree(P).query(v); g = (np.array([(k * 0.618) % 1 for k in range(len(chs))])[I[j]] * 75 + 180).astype(np.uint8)
    dens = G[tuple(np.clip(((v + N * 7 - lo) / vox).round().astype(int), 0, np.array(G.shape) - 1).T)]; g = (g * np.clip(1.05 - .9 * dens, .55, 1)).astype(np.uint8)  # ойықтарда көлеңке
    print('  ', len(chs), 'chains', len(v), len(f), v.min(0).round(), v.max(0).round()); return v, N, g, f
def glb(path, M):
    buf = b''; bv = []; ac = []; ms = []; nd = []
    def view(b, tgt, st=None):
        nonlocal buf
        buf += b'\0' * (-len(buf) % 4); x = {'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(b), 'target': tgt}
        if st: x['byteStride'] = st
        bv.append(x); buf += b; return len(bv) - 1
    for name, (v, N, g, f) in M.items():
        c = (v.max(0) + v.min(0)) / 2; s = float(abs(v - c).max()); q = np.zeros((len(v), 4), np.int16); q[:, :3] = np.round((v - c) / s * 32767); n = np.zeros((len(v), 4), np.int8); n[:, :3] = np.round(N * 127); col = np.stack([g, g, g, np.full_like(g, 255)], 1); b = len(ac)
        ac += [{'bufferView': view(q.tobytes(), 34962, 8), 'componentType': 5122, 'normalized': True, 'count': len(v), 'type': 'VEC3', 'min': (q[:, :3].min(0) / 32767).tolist(), 'max': (q[:, :3].max(0) / 32767).tolist()}, {'bufferView': view(n.tobytes(), 34962, 4), 'componentType': 5120, 'normalized': True, 'count': len(v), 'type': 'VEC3'}, {'bufferView': view(col.tobytes(), 34962, 4), 'componentType': 5121, 'normalized': True, 'count': len(v), 'type': 'VEC4'}, {'bufferView': view(f.astype(np.uint16).tobytes(), 34963), 'componentType': 5123, 'count': int(f.size), 'type': 'SCALAR'}]
        ms.append({'name': name, 'primitives': [{'attributes': {'POSITION': b, 'NORMAL': b + 1, 'COLOR_0': b + 2}, 'indices': b + 3, 'material': 0}]}); nd.append({'name': name, 'mesh': len(ms) - 1, 'translation': c.tolist(), 'scale': [s] * 3})
    buf += b'\0' * (-len(buf) % 4)
    j = json.dumps({'asset': {'version': '2.0', 'generator': 'tools/surf.py', 'copyright': 'Protein Data Bank, CC0'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scene': 0, 'scenes': [{'nodes': list(range(len(nd)))}], 'nodes': nd, 'meshes': ms, 'materials': [{'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .6}}], 'accessors': ac, 'bufferViews': bv, 'buffers': [{'byteLength': len(buf)}]}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    open(path, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(buf)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(buf), b'BIN\0') + buf); print(path, 28 + len(j) + len(buf))
def one(M, key, i, chains=None, up='', down='', parts=None, tris=3000, tm=None, center=None):
    C = load(i); C = {k: v for k, v in C.items() if len(v) > 12 and (chains is None or k in chains)}; R, o, n = frame(C, up, down, tm); print(key, i, len(C), 'TM', n)
    if center: o = o.copy(); m = np.mean([R @ np.array(r[2:]) for ch in center for r in C[ch]], 0); o[0], o[2] = m[0], m[2]
    for name, chs, t in (parts or [('', None, tris)]): M[key + name] = surf(C, [c for c in (chs or C) if c in C], R, o, t)
if __name__ == '__main__':
    M = {}
    one(M, 'c1', '5ldw', down='G', tris=5200); one(M, 'c3', '1bgy', down='AB', tris=3600); one(M, 'c4', '1occ', chains='ABCDEFGHIJKLM', up='B', tris=2600)
    one(M, 'as', '5ara', down='ABCDEF', tm='JKLMNOPQ', center='JKLMNOPQ', parts=[('_r', 'GHIJKLMNOPQ', 2600), ('_ab', 'ABCDEF', 3200), ('_s', 'STUVW', 1500)])
    C = load('1hrc'); X = np.mean([r[2:] for r in C['A']], 0); M['cc'] = surf(C, ['A'], np.eye(3), X, 420); glb('g/p_resp.glb', M)
    M = {}
    one(M, 'p2', '3wu2', chains='ABCDEFHIJKLMOTUVXYZ', down='O', tris=4200); one(M, 'b6', '1vf5', down='CP', tris=2800); one(M, 'p1', '1jb0', up='CDE', tris=4200)
    one(M, 'as', '6fkf', up='ABCDEF', tm='SNOPQRMTGHLKJI', center='SNOPQRMTGHLKJI', parts=[('_r', 'geSNOPQRMTGHLKJI', 2800), ('_ab', 'ABCDEF', 3200), ('_s', 'dpba', 1500)]); glb('g/p_photo.glb', M)
    # g/p_gen.glb: гистон октамері (ДНҚ оралған жолымен), Taq-полимераза, порин (OmpC үштігі), антидене, РНҚ-полимераза II
    M = {}
    def simple(key, i, chs, tris, R=None, o=None):
        C = load(i); C = {k: v for k, v in C.items() if k in chs and len(v) > 12}; A = np.array([r[2:] for l in C.values() for r in l]); m = A.mean(0) if o is None else o
        if R is None:
            w, V = np.linalg.eigh(np.cov((A - m).T)); k = 0 if abs(w[0] - w[1]) > abs(w[2] - w[1]) else 2  # y – ерекше ось
            y = V[:, k]; x = V[:, 1]; R = np.array([x, y, np.cross(x, y)])
        M[key] = surf(C, list(C), R, R @ m, tris); return R, m
    R, m = simple('hist', '1aoi', 'ABCDEFGH', 2200)
    d = MMCIF2Dict(gzip.open(f'{D}/1aoi.cif.gz', 'rt')); a = '_atom_site.'; P = {}
    for at, ch, x, y, z in zip(d[a + 'label_atom_id'], d[a + 'auth_asym_id'], d[a + 'Cartn_x'], d[a + 'Cartn_y'], d[a + 'Cartn_z']):
        if at == 'P' and ch in 'IJ': P.setdefault(ch, []).append([round(float(q), 1) for q in R @ (np.array([float(x), float(y), float(z)]) - m)])
    simple('taq', '1taq', 'A', 2200); simple('por', '2j1n', 'ABC', 2600); simple('igg', '1igt', 'ABCD', 3000); simple('rnap', '2e2i', 'ABCEFHIJKL', 2600); glb('g/p_gen.glb', M)
    open('gen7d.js', 'w').write('/* tools/surf.py жасайды: нуклеосомадағы ДНҚ-ның фосфат жолы (PDB 1AOI, CC0) */\nwindow.NUCP=' + json.dumps(P, separators=(',', ':')) + ';\n'); print({k: len(v) for k, v in P.items()})

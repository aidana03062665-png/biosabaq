# glb-дан көрінбейтін арғы беттерді (нормалі −z) алып тастау: python3 tools/heart/trim.py кіріс.glb шығыс.glb [қалатын бөліктер,үтірмен] [шек] [толық қалатындар]
import sys, json, struct, numpy as np
a, o = sys.argv[1:3]; keep = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] else None; lim = float(sys.argv[4]) if len(sys.argv) > 4 else -.35
full = sys.argv[5].split(',') if len(sys.argv) > 5 else []; b = open(a, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def rd(k):
    A = j['accessors'][k]; v = j['bufferViews'][A['bufferView']]; d = np.dtype(CT[A['componentType']]); c = NC[A['type']]; s = v.get('byteStride', d.itemsize * c); off = v.get('byteOffset', 0) + A.get('byteOffset', 0); raw = np.frombuffer(B, 'u1', s * A['count'] if s * A['count'] + off <= len(B) else len(B) - off, off); raw = np.pad(raw, (0, s * A['count'] - len(raw))).reshape(A['count'], s); return raw, d, c, A
out = b''; vs = []; ac = []; ms = []; nd = []; T = [0, 0]
def put(x, tgt, stride=None):
    global out
    out += b'\0' * (-len(out) % 4); v = {'buffer': 0, 'byteOffset': len(out), 'byteLength': len(x), 'target': tgt}
    if stride: v['byteStride'] = stride
    vs.append(v); out += x; return len(vs) - 1
for N in j['nodes']:
    M = j['meshes'][N['mesh']]
    if keep and M['name'] not in keep: continue
    P = M['primitives'][0]; raw, d, c, A = rd(P['indices']); F = raw.copy().view(d).reshape(-1, 3).astype(np.int64); raw, d, c, A = rd(P['attributes']['POSITION']); p = raw[:, :d.itemsize * 3].copy().view(d).reshape(-1, 3).astype(float)
    f = np.cross(p[F[:, 1]] - p[F[:, 0]], p[F[:, 2]] - p[F[:, 0]]); f /= np.linalg.norm(f, axis=1)[:, None] + 1e-12; T[0] += len(F); F = F[(f[:, 2] > lim) | (M['name'] in full)]; T[1] += len(F); u, F = np.unique(F, return_inverse=True); at = {}
    for k, i in P['attributes'].items():
        raw, d, c, A = rd(i); A = dict(A); A['count'] = len(u); A['byteOffset'] = 0; A['bufferView'] = put(raw[u].tobytes(), 34962, raw.shape[1]); ac.append(A); at[k] = len(ac) - 1
    F = F.reshape(-1).astype(np.uint16 if len(u) < 65536 else np.uint32); ac.append({'bufferView': put(F.tobytes(), 34963), 'componentType': 5123 if len(u) < 65536 else 5125, 'count': int(F.size), 'type': 'SCALAR'}); ms.append({'name': M['name'], 'primitives': [{'attributes': at, 'indices': len(ac) - 1, 'material': 0}]}); N = dict(N); N['mesh'] = len(ms) - 1; nd.append(N)
out += b'\0' * (-len(out) % 4); j.update(nodes=nd, meshes=ms, accessors=ac, bufferViews=vs, buffers=[{'byteLength': len(out)}], scenes=[{'nodes': list(range(len(nd)))}]); J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
open(o, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(out)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(out), b'BIN\0') + out); print(o, T, len(out))

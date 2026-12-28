# Cas9 нәруызы бағыттаушы РНҚ-мен және ДНҚ-мен (PDB 5F9R, CC0) → g/p_cas.glb
# cas – нәруыз, алды кесілген (ДНҚ арнасы көрінеді), sg – бағыттаушы РНҚ. x – ДНҚ осі, 0 – ДНҚ-ның ортасы, ангстреммен
# Іске қосу: python3 tools/surf5.py <mmCIF қалтасы>
import gzip, os, sys
import numpy as np
from Bio.PDB.MMCIF2Dict import MMCIF2Dict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from surf import load, surf, glb, D
d = MMCIF2Dict(gzip.open(f'{D}/5f9r.cif.gz', 'rt')); a = '_atom_site.'; N = {}; P = {}
for at, ch, res, seq, x, y, z in zip(*[d[a + k] for k in ('label_atom_id', 'auth_asym_id', 'label_comp_id', 'auth_seq_id', 'Cartn_x', 'Cartn_y', 'Cartn_z')]):
    if res in ('A', 'G', 'C', 'U', 'DA', 'DG', 'DC', 'DT'):
        q = (0, res, float(x), float(y), float(z)); N.setdefault(ch, []).append(q)
        if at == 'P': P.setdefault(ch, []).append(q[2:])
print({k: len(v) for k, v in P.items()}); C = load('5f9r'); pr = max(C, key=lambda k: len(C[k])); rna = max(P, key=lambda k: len(P[k])); dna = np.array(sum((P[k] for k in P if k != rna), []))
m = dna.mean(0); w, V = np.linalg.eigh(np.cov((dna - m).T)); x = V[:, 2]; c = np.mean([r[2:] for r in C[pr]], 0); s = np.mean([r[2:] for r in N[rna]], 0)
z = m - c; z -= (z @ x) * x; z /= np.linalg.norm(z); y = np.cross(z, x)
if (s - m) @ y < 0: x, y = -x, -y
R = np.array([x, y, z]); print('protein', (R @ (c - m)).round(), 'rna', (R @ (s - m)).round()); M = {}
M['cas'] = surf(C, [pr], R, R @ m, 5200, sig=2.6, vox=1.7, lev=.4, cut=-3); M['sg'] = surf({'r': N[rna]}, ['r'], R, R @ m, 2400, sig=1.7, vox=1.4, lev=.35, cut=1)
for k, (v, *_) in M.items(): print(k, 'center', ((v.max(0) + v.min(0)) / 2).round(1))
glb('g/p_cas.glb', M)

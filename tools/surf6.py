# Эстроген рецепторы мен фенилаланингидроксилаза (адамдыкі, Protein Data Bank, CC0) → g/p_horm.glb
# 1HCQ рецептордың ДНҚ-мен байланысатын бөлігі (x – ДНҚ осі, ДНҚ төменде), 1ERE гормонмен байланысатын бөлігі, 2PAH фенилаланингидроксилаза (төрт тізбек)
# Іске қосу: python3 tools/surf6.py <mmCIF қалтасы>
import gzip, os, sys
import numpy as np
from Bio.PDB.MMCIF2Dict import MMCIF2Dict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from surf import load, surf, glb, D
M = {}; K = dict(sig=2.6, vox=1.6, lev=.4); XY = lambda C: np.array([r[2:] for l in C.values() for r in l])
def axes(A): m = A.mean(0); w, V = np.linalg.eigh(np.cov((A - m).T)); return m, np.array([V[:, 2], V[:, 1], np.cross(V[:, 2], V[:, 1])])
C = load('1hcq'); C = {k: C[k] for k in 'AB'}; d = MMCIF2Dict(gzip.open(f'{D}/1hcq.cif.gz', 'rt')); a = '_atom_site.'
P = np.array([[float(x), float(y), float(z)] for at, c, x, y, z in zip(d[a + 'label_atom_id'], d[a + 'auth_asym_id'], d[a + 'Cartn_x'], d[a + 'Cartn_y'], d[a + 'Cartn_z']) if at == 'P' and c in 'CD'])
x = axes(P)[1][0]; c = XY(C).mean(0); y = c - P.mean(0); y -= (y @ x) * x; print('ДНҚ-дан қашықтығы', np.linalg.norm(y).round(1)); y /= np.linalg.norm(y); R = np.array([x, y, np.cross(x, y)]); M['erd'] = surf(C, ['A', 'B'], R, R @ c, 1600, **K)
C = load('1ere'); C = {k: C[k] for k in 'AB'}; m, R = axes(XY(C)); M['erl'] = surf(C, ['A', 'B'], R, R @ m, 2200, **K)
# тетрамер: симметрия амалдары
d = MMCIF2Dict(gzip.open(f'{D}/2pah.cif.gz', 'rt')); a = '_pdbx_struct_oper_list.'; n = len(d[a + 'id']); C = load('2pah'); print('ops', n, {k: len(v) for k, v in C.items()}); E = {}
for k in range(n):
    q = np.array([[float(d[a + f'matrix[{i}][{j}]'][k]) for j in (1, 2, 3)] for i in (1, 2, 3)]); t = np.array([float(d[a + f'vector[{i}]'][k]) for i in (1, 2, 3)])
    for c in C: E[f'{c}{k}'] = [(r[0], r[1], *(q @ np.array(r[2:]) + t)) for r in C[c]]
m, R = axes(XY(E)); M['pah'] = surf(E, list(E), R, R @ m, 3000, **K)
glb('g/p_horm.glb', M)

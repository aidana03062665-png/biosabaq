# Вирус рецепторы мен ДНҚ-лигаза – нақты пішіндер (адамдыкі, Protein Data Bank, CC0) → g/p_vir.glb
# 6M17 АПФ2 рецепторы (екі тізбек, y=0 – мембрана ортасы, жасуша іші төменде), 1X9N ДНҚ-лигаза I, 1ERI EcoRI рестриктазасы (бактериянікі)
# Іске қосу: python3 tools/surf4.py <mmCIF қалтасы>
import gzip, os, sys
import numpy as np
from Bio.PDB.MMCIF2Dict import MMCIF2Dict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from surf import load, surf, glb, frame, D
M = {}
C = load('6m17'); C = {k: C[k] for k in 'ABCDEF'}; R, o, n = frame(C, 'EF', '', 'AC'); c = np.mean([r[2:] for k in 'BD' for r in C[k]], 0); o = np.array([(R @ c)[0], o[1], (R @ c)[2]]); M['ace2'] = surf(C, ['B', 'D'], R, o, 2200)
C = load('1x9n'); A = np.array([r[2:] for r in C['A']]); m = A.mean(0); w, V = np.linalg.eigh(np.cov((A - m).T)); R = np.array([V[:, 2], V[:, 1], np.cross(V[:, 2], V[:, 1])]); M['lig'] = surf(C, ['A'], R, R @ m, 2400, sig=2.6, vox=1.6, lev=.4)
# EcoRI рестриктазасы: екінші жартысы симметрия амалымен салынады, x – ДНҚ осі
d = MMCIF2Dict(gzip.open(f'{D}/1eri.cif.gz', 'rt')); a = '_pdbx_struct_oper_list.'; n = len(d[a + 'id']); op = [(np.array([[float(d[a + f'matrix[{i}][{j}]'][k]) for j in (1, 2, 3)] for i in (1, 2, 3)]), np.array([float(d[a + f'vector[{i}]'][k]) for i in (1, 2, 3)])) for k in range(n)]; print('ops', n)
C = load('1eri'); E = {f'{c}{k}': [(r[0], r[1], *(q @ np.array(r[2:]) + t)) for r in C[c]] for k, (q, t) in enumerate(op[:2]) for c in C if len(C[c]) > 100}
N = [np.array([float(x), float(y), float(z)]) for at, x, y, z in zip(d['_atom_site.label_atom_id'], d['_atom_site.Cartn_x'], d['_atom_site.Cartn_y'], d['_atom_site.Cartn_z']) if at == 'P']; N = np.array([q @ p + t for q, t in op[:2] for p in N])
A = np.array([r[2:] for c in E.values() for r in c]); m = N.mean(0); w, V = np.linalg.eigh(np.cov((N - m).T)); x = V[:, 2]; y = m - A.mean(0); y -= (y @ x) * x; y /= np.linalg.norm(y); R = np.array([x, np.cross(y, x), y]); M['eco'] = surf(E, list(E), R, R @ A.mean(0), 2600, sig=2.6, vox=1.6, lev=.4)
# 6YYT коронавирустың РНҚ-полимеразасы (nsp12 + nsp7 + nsp8)
C = load('6yyt'); A = np.array([r[2:] for k in 'ABCD' for r in C[k]]); m = A.mean(0); w, V = np.linalg.eigh(np.cov((A - m).T)); R = np.array([V[:, 2], V[:, 1], np.cross(V[:, 2], V[:, 1])]); M['rdrp'] = surf(C, list('ABCD'), R, R @ m, 2400, sig=2.8, vox=1.8, lev=.4)
glb('g/p_vir.glb', M)

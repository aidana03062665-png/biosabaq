# Мембрана нәруыздары, рибосома, РНҚ-полимераза, геликаза – нақты пішіндер (адамдыкі, Protein Data Bank, CC0) → g/p_mem.glb, g/p_gexp.glb
# 7E1Z/7E20 натрий-калий сорғысы (E1, E2), 6RV2 калий каналы TASK-1, 7SLA SGLT1, 4NEF аквапорин-2, 7DW9 V2 рецепторы мен вазопрессин,
# 6Y0G рибосома (тРНҚ, аРНҚ), 5IYB РНҚ-полимераза II, 6XTX геликаза CMG, 6TNY ДНҚ-полимераза дельта
# Іске қосу: python3 tools/surf3.py <mmCIF қалтасы>   (tools/surf.py функцияларын қолданады)
import gzip, os, sys
import numpy as np
from Bio.PDB.MMCIF2Dict import MMCIF2Dict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from surf import load, surf, glb, frame, D
HI = dict(sig=2.4, vox=1.5, lev=.40)
X = lambda C, chs=None, a=-999, b=99999: np.array([r[2:] for k in (chs or C) for r in C[k] if a <= r[0] <= b])
unit = lambda v: v / np.linalg.norm(v)
def basis(x, y): x = unit(x); y = unit(y - (y @ x) * x); return np.array([x, y, np.cross(x, y)])
def atoms(i, names):  # C-альфа мен фосфор (РНҚ, ДНҚ), лигандтар
    d = MMCIF2Dict(gzip.open(f'{D}/{i}.cif.gz', 'rt')); a = '_atom_site.'; C = {}; seen = set()
    for at, ch, res, seq, x, y, z in zip(*(d[a + k] for k in ('label_atom_id', 'auth_asym_id', 'label_comp_id', 'auth_seq_id', 'Cartn_x', 'Cartn_y', 'Cartn_z'))):
        if at in names and (ch, seq, at) not in seen: seen.add((ch, seq, at)); C.setdefault(ch, []).append((int(seq), res, float(x), float(y), float(z)))
    return C
M = {}
# сорғы: екі күйі мембраналық спиральдары бойынша беттестірілген
C1, C2 = load('7e1z'), load('7e20'); R, o, n = frame(C1, 'B', ''); x = X(C1, 'A', 830, 1010).mean(0); o = np.array([(R @ x)[0], o[1], (R @ x)[2]])
p = {r[0]: r[2:] for r in C1['A'] if r[0] > 830}; q = {r[0]: r[2:] for r in C2['A'] if r[0] > 830}; K = sorted(set(p) & set(q)); P = np.array([p[k] for k in K]); Q = np.array([q[k] for k in K])
U, S, W = np.linalg.svd((Q - Q.mean(0)).T @ (P - P.mean(0))); F = (U @ np.diag([1, 1, np.sign(np.linalg.det(U @ W))]) @ W).T; print('E1/E2 rmsd', np.sqrt((((F @ (Q - Q.mean(0)).T).T + P.mean(0) - P) ** 2).sum(1).mean()))
M['nak1'] = surf(C1, list('ABC'), R, o, 4200); R2 = R @ F; o2 = R2 @ Q.mean(0) - R @ P.mean(0) + o; M['nak2'] = surf(C2, list('ABC'), R2, o2, 4200)
C = load('6rv2'); C = {k: C[k] for k in 'AB'}; R, o, n = frame(C, '', 'A', 'AB'); cap = (R @ X(C, 'AB', 30, 70).mean(0) - o)[1]; F = np.diag([-1., -1, 1]) if cap < 0 else np.eye(3); M['task'] = surf(C, list('AB'), F @ R, F @ o, 2600, **HI)
C = load('7sla'); R, o, n = frame(C, 'B', '', 'A'); M['sglt'] = surf(C, ['A'], R, o, 2800, **HI)
C = load('4nef'); R, o, n = frame(C, '', 'A', 'ABCD'); d = np.mean([(R @ X(C, k, 1, 8).mean(0) - o)[1] for k in 'ABCD']); F = np.diag([-1., -1, 1]) if d > 0 else np.eye(3); M['aqp'] = surf(C, list('ABCD'), F @ R, F @ o, 3600, **HI)
c = X(C, 'A', 1, 220).mean(0); F = F @ R; M['aqp1'] = surf(C, ['A'], F, np.array([(F @ c)[0], (np.diag([1., 1, 1]) @ (F @ R.T @ o))[1], (F @ c)[2]]), 1500, **HI)
C = load('7dw9'); R, o, n = frame({'R': C['R']}, '', 'R', 'R'); h = (R @ X(C, 'C').mean(0) - o)[1]; F = np.diag([-1., -1, 1]) if h < 0 else np.eye(3); M['v2r'] = surf(C, ['R'], F @ R, F @ o, 1600, **HI); M['avp'] = surf(atoms('7dw9', ('CA', 'CB', 'C', 'N', 'CG')), ['C'], F @ R, F @ o, 240, sig=1.8, vox=1.1, lev=.4)
glb('g/p_mem.glb', M); M = {}
C = load('5iyb'); N = atoms('5iyb', ('P',)); X1 = X(N, ['X']); Y1 = X(N, ['Y']); pol = list('ABCDEFGHIJKL'); A = X(C, pol); dna = np.vstack([X1, Y1]); act = np.array([r[2:] for r in C['A'] if r[0] in (481, 483, 485, 495, 497, 499)]).mean(0); far = X(C, 'P').mean(0); near = dna[((dna - act) ** 2).sum(1) ** .5 < 75]
w, V = np.linalg.eigh(np.cov(near.T)); ax = V[:, 2]; ax = ax if (act - far) @ ax > 0 else -ax; z = dna[((dna - act) ** 2).sum(1) ** .5 < 45].mean(0) - A.mean(0); z = unit(z - (z @ ax) * ax); R = np.array([ax, np.cross(z, ax), z]); M['pol2'] = surf(C, pol, R, R @ act, 4200); M['pol2c'] = surf(C, pol, R, R @ act, 4600, cut=22); print('DNA', (R @ near.mean(0) - R @ act).round())
C = load('6xtx'); N = atoms('6xtx', ('P',)); mc = list('234567'); T = X(C, mc).mean(0); s = np.array([X(C, k).mean(0) for k in mc]) - T; ax = np.linalg.svd(s)[2][2]; l = X(N, ['M']) if 'M' in N else X(N); ax = ax if (l[-1] - l[0]) @ ax > 0 else -ax; e = X(C, 'E').mean(0) - T; R = basis(ax, e); M['cmg'] = surf(C, mc, R, R @ T, 4200)
C = load('6tny'); N = atoms('6tny', ('P',)); l = X(N, 'PT'); ax = unit(X(C, 'A').mean(0) - X(C, 'EFG').mean(0)); w, V = np.linalg.eigh(np.cov(l.T)); ax = V[:, 2] * np.sign(V[:, 2] @ ax); e = l.mean(0) - X(C, 'A').mean(0); e -= (e @ ax) * ax; R = basis(ax, np.cross(e, ax)); M['pold'] = surf(C, ['A'], R, R @ X(C, 'A').mean(0), 3000, **HI)  # ДНҚ x бойымен, көрерменге қарай
MR = atoms('6y0g', ('P',)); C = atoms('6y0g', ('CA', 'CB', 'C', 'P', "C4'", 'N1', 'C2', 'C5', 'N3')); m = X(MR, ['A4']); Ls = [k for k in C if k[0] == 'L']; Ss = [k for k in C if k[0] == 'S']; L0, S0 = X(C, Ls).mean(0), X(C, Ss).mean(0); mid = X(C, ['B4', 'D4']).mean(0); mm = m[((m - S0) ** 2).sum(1) ** .5 < 200]
seq = sorted(MR['A4']); v = np.array(seq[-1][2:]) - np.array(seq[0][2:]); y = unit(L0 - S0); R = basis(v - (v @ y) * y, y); o = R @ m.mean(0); print('mRNA', len(seq), (R @ v).round(), 'tRNA', [(k, (R @ X(C, [k]).mean(0) - o).round()) for k in ('B4', 'D4')])
kw = dict(sig=3.4, vox=2.2, lev=.34); M['rl'] = surf(C, Ls, R, o, 7600, cut=6, **kw); M['rs'] = surf(C, Ss, R, o, 5200, cut=6, **kw); M['rl0'] = surf(C, Ls, R, o, 2600, sig=5.5, vox=3, lev=.4); M['rs0'] = surf(C, Ss, R, o, 1800, sig=5.5, vox=3, lev=.4)  # кесінді және бүтін (шағын)
glb('g/p_gexp.glb', M)

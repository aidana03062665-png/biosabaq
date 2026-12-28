# Ас қорыту ферменттері, инсулин рецепторы, GLUT4 – нақты пішіндер (адамдыкі, Protein Data Bank, CC0) → g/p_dig.glb
# 1SMD сілекей амилазасы, 1PSN пепсин, 1TRN трипсин, 1LPB липаза + колипаза, 6SOF инсулин рецепторы 4 инсулинмен, 1IRK киназа домені, 7WSM GLUT4
# Іске қосу: python3 tools/surf2.py <mmCIF қалтасы>   (tools/surf.py функцияларын қолданады)
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from surf import load, surf, glb, frame
M = {}
def basis(a, b):  # a → белсенді орталық бағыты, b – көмекші ось
    a = a / np.linalg.norm(a); b = b - (b @ a) * a; b /= np.linalg.norm(b); return np.array([a, b, np.cross(a, b)])
def enz(key, i, ch, act, tris, extra=''):
    C = load(i); C = {k: v for k, v in C.items() if k in ch + extra}; A = np.array([r[2:] for r in C[ch]]); m = A.mean(0)
    s = np.mean([r[2:] for r in C[ch] if r[0] in act], 0) - m; w, V = np.linalg.eigh(np.cov((A - m).T))
    src = basis(s, V[:, 2]); dst = basis(np.array([0, -.75, .66]), np.array([1., 0, 0])); R = dst.T @ src  # орталық төмен әрі алға қарайды
    M[key] = surf(C, [ch], R, R @ m, tris, sig=2.4, vox=1.5, lev=.40)
    if extra: M[key + '_c'] = surf(C, [extra], R, R @ m, 600, sig=2.4, vox=1.5, lev=.40)
enz('amy', '1smd', 'A', (197, 233, 300), 3000); enz('pep', '1psn', 'A', (32, 215), 2600); enz('try', '1trn', 'A', (57, 102, 195), 2200); enz('lip', '1lpb', 'B', (152, 176, 263), 2800, 'A')
# рецептор: екі жартысы C2 осі бойынша симметриялы, ось – y, мембрана төменде
C = load('6sof'); P = {r[0]: np.array(r[2:]) for r in C['A']}; Q = {r[0]: np.array(r[2:]) for r in C['C']}; K = sorted(set(P) & set(Q)); p = np.array([P[k] for k in K]); q = np.array([Q[k] for k in K])
U, S, W = np.linalg.svd((p - p.mean(0)).T @ (q - q.mean(0))); d = np.sign(np.linalg.det(W.T @ U.T)); Rt = W.T @ np.diag([1, 1, d]) @ U.T; ev, vec = np.linalg.eig(Rt); y = np.real(vec[:, np.argmin(abs(ev - 1))])
A = np.array([r[2:] for k in 'ABCD' for r in C[k]]); m = A.mean(0); end = np.mean([r[2:] for k in 'BD' for r in C[k][-6:]], 0); y = y if (end - m) @ y < 0 else -y
D = A - m; D = D - np.outer(D @ y, y); w, V = np.linalg.eigh(np.cov(D.T)); x = V[:, 2]; R = np.array([x, y, np.cross(x, y)]); o = R @ m; o[1] = min((R @ np.array(r[2:]))[1] for k in 'BD' for r in C[k][-6:])
print('rotation', np.degrees(np.arccos((np.trace(Rt) - 1) / 2)))
M['ir'] = surf(C, list('ABCD'), R, o, 5200)
for n, (a, b) in enumerate(('EF', 'GH', 'IJ', 'KL')): print(a, b, (R @ np.mean([r[2:] for k in (a, b) for r in C[k]], 0) - o).round()); M['ins%d' % n] = surf({k: C[k] for k in (a, b)}, [a, b], R, o, 420, sig=2.6, vox=1.6)
C = load('1irk'); m = np.mean([r[2:] for r in C['A']], 0); w, V = np.linalg.eigh(np.cov(np.array([r[2:] for r in C['A']]).T)); R = np.array([V[:, 1], V[:, 2], np.cross(V[:, 1], V[:, 2])]); M['kin'] = surf(C, ['A'], R, R @ m, 1500, sig=2.8, vox=1.7)
C = load('7wsm'); R, o, n = frame(C, '', 'A'); h = R @ np.mean([r[2:] for r in C['A'] if 225 <= r[0] <= 265], 0) - o; F = np.diag([-1., -1, 1]) if h[1] > 0 else np.eye(3); R, o = F @ R, F @ o; print('ICH', h.round()); M['glut'] = surf(C, ['A'], R, o, 2400, sig=2.4, vox=1.5, lev=.40)
glb('g/p_dig.glb', M)

# Биополимерлер деректері: poly3.js пайдаланатын poly3d.js файлын жасайды.
# Нақты нәруыз құрылымдары – Protein Data Bank (CC0): 4HHB, 1MBN, 1IGT, 5PEP, 4INS, 1BKV, 1UBQ.
# Кіші молекулалар – RDKit (pip install rdkit scipy). Іске қосу: python3 tools/poly.py <pdb .gz қалтасы>
import gzip, sys, json, math, random
import numpy as np
from rdkit import Chem
from rdkit.Chem import AllChem
from rdkit.Chem import rdMolTransforms as MT
from scipy.optimize import minimize
D = sys.argv[1]; OUT = {}
q = lambda v: [int(round(float(x) * 10)) for x in v]
qq = lambda v: [int(round(float(x) * 100)) for x in v]

# ---------- нәруыздар: CA жолы, O бағыты, екінші реттік құрылым ----------
def pdb(i):
    at, ss, het = {}, {}, {}
    for l in gzip.open(f'{D}/{i}.gz', 'rt'):
        t = l[:6].strip()
        if t == 'ENDMDL': break
        if t == 'HELIX':
            for r in range(int(l[21:25]), int(l[33:37]) + 1): ss[(l[19], r)] = 1
        if t == 'SHEET':
            for r in range(int(l[22:26]), int(l[33:37]) + 1): ss[(l[21], r)] = 2
        if t in ('ATOM', 'HETATM') and l[16] in ' A':
            p = np.array([float(l[30:38]), float(l[38:46]), float(l[46:54])]); n = l[12:16].strip(); c = l[21]
            if t == 'ATOM': at.setdefault(c, {}).setdefault((int(l[22:26]), l[26]), {'res': l[17:20]})[n] = p
            elif l[17:20] == 'HEM': het.setdefault(c, []).append((n, p))
            elif c in at and l[17:20] not in ('HOH',): at[c].setdefault((int(l[22:26]), l[26]), {'res': l[17:20]})[n] = p
    return at, ss, het
def bonds(P, d=1.75): return [[a, b, 1] for a in range(len(P)) for b in range(a) if np.linalg.norm(P[a][1] - P[b][1]) < (2.2 if 'Fe' in (P[a][0], P[b][0]) else d)]
def prot(key, i, chains, turn=1):
    at, ss, het = pdb(i); A = []
    for c in chains:
        A.append([(r, v) for r, v in sorted(at[c].items()) if 'CA' in v and 'C' in v and 'O' in v])
    pts = np.array([v['CA'] for ch in A for _, v in ch]); mid = pts.mean(0)
    _, _, W = np.linalg.svd(pts - mid, full_matrices=False)
    if np.linalg.det(W) < 0: W[2] *= -1
    R = W if turn else np.eye(3)
    f = lambda p: R @ (p - mid)
    o = {'c': []}
    for c, ch in zip(chains, A):
        flat = []; s = ''
        for r, v in ch:
            n = R @ (v['O'] - v['C']); n /= np.linalg.norm(n); flat += q(f(v['CA'])) + q(n); s += str(ss.get((c, r[0]), 0))
        o['c'].append([flat, s])
    if het:
        o['h'] = []
        for c in chains:
            P = [('Fe' if n == 'FE' else n[0], p) for n, p in het.get(c, [])]
            if P: o['h'].append({'a': [[e] + q(f(p)) for e, p in P], 'b': bonds(P)})
    OUT[key] = o
prot('hb', '4hhb', 'ABCD'); prot('mb', '1mbn', 'A' if 'A' in pdb('1mbn')[0] else ' '); prot('ig', '1igt', 'ABCD'); prot('pep', '5pep', 'A'); prot('ins', '4ins', 'AB'); prot('col', '1bkv', 'ABC')

# нақты альфа-спираль мен бета-қабат қиындысы (атомдарымен)
def piece(key, i, c, spans):
    at = pdb(i)[0][c]; P = []; idx = {}; mid = []
    for s, (a, b) in enumerate(spans):
        for r in range(a, b + 1):
            for n in ('N', 'CA', 'C', 'O', 'CB'):
                v = at.get((r, ' '), {}).get(n)
                if v is not None: idx[(r, n)] = len(P); P.append([n[0], v, s])
    X = np.array([p[1] for p in P]); m = X.mean(0); _, _, W = np.linalg.svd(X - m, full_matrices=False)
    if np.linalg.det(W) < 0: W[2] *= -1
    B = [[a, b, 1] for a in range(len(P)) for b in range(a) if np.linalg.norm(X[a] - X[b]) < 1.65]
    H = [[idx[k], idx[l]] for k in idx if k[1] == 'O' for l in idx if l[1] == 'N' and abs(k[0] - l[0]) > 2 and np.linalg.norm(X[idx[k]] - X[idx[l]]) < 3.3]
    ca = [[qq(W @ (P[idx[(r, 'CA')]][1] - m)) + q(W @ (P[idx[(r, 'O')]][1] - P[idx[(r, 'C')]][1])) for r in range(a, b + 1)] for a, b in spans]
    OUT[key] = {'a': [[p[0]] + qq(W @ (p[1] - m)) for p in P], 'b': B, 'h': H, 'ca': ca}
c1 = 'A' if 'A' in pdb('1mbn')[0] else ' '
piece('hel', '1mbn', c1, [(126, 143)]); piece('sht', '1ubq', 'A', [(2, 7), (11, 16), (65, 71), (41, 45)])

# ---------- кіші молекулалар ----------
def mol(smi, seed=7, h=True):
    m = Chem.AddHs(Chem.MolFromSmiles(smi)); AllChem.EmbedMolecule(m, randomSeed=seed) < 0 and AllChem.EmbedMolecule(m, randomSeed=seed, useRandomCoords=True); AllChem.MMFFOptimizeMolecule(m, maxIters=4000)
    return m
def dump(m, R=None, mid=None, keep=None):
    X = m.GetConformer().GetPositions(); keep = keep if keep is not None else range(m.GetNumAtoms()); keep = list(keep)
    if mid is None: mid = X[keep].mean(0)
    if R is None:
        hv = [a for a in keep if m.GetAtomWithIdx(a).GetSymbol() != 'H'] or keep
        _, _, R = np.linalg.svd(X[hv] - X[hv].mean(0), full_matrices=False) if len(hv) > 2 else (0, 0, np.eye(3))
        if np.linalg.det(R) < 0: R[2] *= -1
    ix = {a: i for i, a in enumerate(keep)}
    return {'a': [[m.GetAtomWithIdx(a).GetSymbol()] + qq(R @ (X[a] - mid)) for a in keep], 'b': [[ix[b.GetBeginAtomIdx()], ix[b.GetEndAtomIdx()], int(b.GetBondTypeAsDouble() + .4)] for b in m.GetBonds() if b.GetBeginAtomIdx() in ix and b.GetEndAtomIdx() in ix]}
GLCA = 'OC[C@H]1O[C@H](O)[C@H](O)[C@@H](O)[C@@H]1O'; GLCB = 'OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1O'
OUT['glc'] = dump(mol(GLCA)); OUT['fru'] = dump(mol('OC[C@H]1O[C@](O)(CO)[C@@H](O)[C@@H]1O'))
suc = mol('OC[C@H]1O[C@H](O[C@]2(CO)O[C@H](CO)[C@@H](O)[C@@H]2O)[C@H](O)[C@@H](O)[C@@H]1O'); OUT['suc'] = dump(suc)
OUT['aa'] = dump(mol('C[C@H](N)C(=O)O')); OUT['nuc'] = dump(mol('C1[C@@H]([C@H](O[C@H]1N2C=NC3=C(N=CN=C32)N)COP(=O)(O)O)O', 11))  # ДНҚ нуклеотиді (дезоксиаденозинмонофосфат)

# дәрумендер: A (ретинол), B1 (тиамин), C (аскорбин қышқылы), D3 (холекальциферол)
OUT['va'] = dump(mol('CC1=C(C(CCC1)(C)C)/C=C/C(=C/C=C/C(=C/CO)/C)/C')); OUT['vb'] = dump(mol('CC1=C(SC=[N+]1CC2=CN=C(N=C2N)C)CCO'))
OUT['vc'] = dump(mol('OC[C@H](O)[C@H]1OC(=O)C(O)=C1O')); OUT['vd'] = dump(mol('C[C@H](CCCC(C)C)[C@H]1CC[C@@H]2[C@@]1(CCC/C2=C\\C=C/3\\C[C@H](CCC3=C)O)C'))
# екі бөлікке бөлу: байланыс жасалғанға дейінгі екі молекула (бөлінген су атомдарымен)
def split(m, a, b, oh):  # a–b байланысы үзіледі; oh='a' болса, a-ға OH, b-ға H қосылады
    X = m.GetConformer().GetPositions(); e = Chem.EditableMol(m); e.RemoveBond(a, b); fr = Chem.GetMolFrags(e.GetMol()); fr = sorted(fr, key=lambda f: a not in f)
    u = (X[b] - X[a]) / np.linalg.norm(X[b] - X[a]); s = np.cross(u, [0.3, 1, .2]); s /= np.linalg.norm(s)
    O = X[a] + u * 1.36; H1 = O + (u * .35 + s * .9); H2 = X[b] - u * .98
    return fr, O, H1, H2
def pair(key, m, a, b):
    X = m.GetConformer().GetPositions(); fr, O, H1, H2 = split(m, a, b, 'a'); hv = [x.GetIdx() for x in m.GetAtoms() if x.GetSymbol() != 'H']
    mid = X[hv].mean(0); _, _, W = np.linalg.svd(X[hv] - mid, full_matrices=False)
    if (W[0] @ (X[b] - X[a])) < 0: W[0] *= -1
    if np.linalg.det(W) < 0: W[2] *= -1
    f = lambda p: qq(W @ (p - mid))
    o = {'p': [dump(m, W, mid, x) for x in fr], 'O': f(O), 'H1': f(H1), 'H2': f(H2), 'A': f(X[a]), 'B': f(X[b])}; OUT[key] = o
dip = mol('N[C@@H](C)C(=O)N[C@@H](CO)C(=O)O', 5); ps = dip.GetSubstructMatch(Chem.MolFromSmarts('NCC(=O)[NX3]CC(=O)[OX2]')); 
MT.SetDihedralDeg(dip.GetConformer(), ps[0], ps[1], ps[2], ps[4], 150); MT.SetDihedralDeg(dip.GetConformer(), ps[2], ps[4], ps[5], ps[6], -140); pair('dip', dip, ps[2], ps[4])
mal = mol('OC[C@H]1O[C@H](O[C@H]2[C@H](O)[C@@H](O)[C@@H](O)O[C@@H]2CO)[C@H](O)[C@@H](O)[C@@H]1O', 5)
hy = AllChem.ReactionFromSmarts('[C;R:1]([O;R:5])-[O;!R:2]-[C;R:3][C;R:4]>>[C:1]([O:5])O.[O:2]-[C:3][C:4]')
got = {Chem.MolToSmiles(Chem.MolFromSmiles(Chem.MolToSmiles(x))) for r in hy.RunReactants((Chem.RemoveHs(mal),)) for x in r}; assert got <= {Chem.CanonSmiles(GLCA), Chem.CanonSmiles(GLCB)}, got
ps = mal.GetSubstructMatch(Chem.MolFromSmarts('[C;R]([O;R])-[O;!R]-[C;R]')); pair('mal', mal, ps[0], ps[2])

# атф: Pγ–O байланысы үзіледі; ең созылған конформер таңдалады
best = None
for sd in range(40):
    m = mol('Nc1ncnc2c1ncn2[C@@H]1O[C@H](COP(=O)(O)OP(=O)(O)OP(=O)(O)O)[C@@H](O)[C@H]1O', sd); X = m.GetConformer().GetPositions(); w = np.ptp(X @ np.linalg.svd(X - X.mean(0), full_matrices=False)[2][0])
    if best is None or w > best[0]: best = (w, m)
ps = best[1].GetSubstructMatch(Chem.MolFromSmarts('[PX4]([OH])([OH])(=O)O[PX4]')); pair('atp', best[1], ps[0], ps[4]); print('atp', round(best[0], 1))
# энергия алмасуы мен фотосинтез молекулалары
OUT['met'] = {k: dump(mol(v, 3)) for k, v in dict(pyr='CC(=O)C(=O)O', lac='C[C@H](O)C(=O)O', eth='CCO', co2='O=C=O', ace='CC(=O)S', cit='OC(=O)CC(O)(CC(=O)O)C(=O)O', akg='OC(=O)CCC(=O)C(=O)O', suc='OC(=O)CCC(=O)O', mal='OC(=O)C[C@H](O)C(=O)O', oaa='OC(=O)CC(=O)C(=O)O', rubp='O=C(COP(=O)(O)O)[C@H](O)[C@H](O)COP(=O)(O)O', pga='OC(=O)[C@H](O)COP(=O)(O)O', g3p='O=C[C@H](O)COP(=O)(O)O').items()}

# ---------- крахмал спиралі мен целлюлоза: қалдықтың орнын геометриядан табу ----------
def helix(smi, ang, rise, r0):
    m = mol(smi, 3); X = m.GetConformer().GetPositions(); p = m.GetSubstructMatch(Chem.MolFromSmarts('OCC1OC(O)C(O)C(O)C1O'))
    C5, O5, C1, O1, C4, O4 = p[2], p[3], p[4], p[5], p[10], p[11]
    dead = [O1] + [n.GetIdx() for i in (O1, O4) for n in m.GetAtomWithIdx(i).GetNeighbors() if n.GetSymbol() == 'H']
    kp = [i for i in range(m.GetNumAtoms()) if i not in dead]; hv = [i for i in kp if m.GetAtomWithIdx(i).GetSymbol() != 'H']; X = X - X[hv].mean(0); a = math.radians(ang)
    Rz = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
    def eul(e):
        cx, sx, cy, sy, cz, sz = math.cos(e[0]), math.sin(e[0]), math.cos(e[1]), math.sin(e[1]), math.cos(e[2]), math.sin(e[2])
        return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    an = lambda u, v, w: math.degrees(math.acos(np.clip((u - v) @ (w - v) / np.linalg.norm(u - v) / np.linalg.norm(w - v), -1, 1)))
    def cost(e, full=0):
        Y = X @ eul(e[:3]).T + np.array([e[3], 0, 0]); N = Y @ Rz.T + np.array([0, 0, rise]); d = np.linalg.norm(Y[C1] - N[O4])
        A1 = an(Y[C1], N[O4], N[C4]); A2 = an(Y[O5], Y[C1], N[O4]); c = 60 * (d - 1.41) ** 2 + ((A1 - 117) / 7) ** 2 + ((A2 - 110) / 7) ** 2
        for k in range(1, 8):
            Rk = np.linalg.matrix_power(Rz, k); M = Y @ Rk.T + np.array([0, 0, rise * k]); dd = np.linalg.norm(Y[hv][:, None] - M[hv][None], axis=2)
            if k == 1: dd[[hv.index(C1)], :] += 2; dd[:, [hv.index(O4)]] += 2; dd = dd + .25
            c += 8 * np.clip(3.0 - dd, 0, None).__pow__(2).sum()
        return (c, d, A1, A2) if full else c
    best = None; rng = random.Random(4)
    for _ in range(200):
        r = minimize(cost, [rng.uniform(-3, 3), rng.uniform(-3, 3), rng.uniform(-3, 3), r0 * rng.uniform(.6, 1.2)], method='Powell', options={'maxiter': 60})
        if best is None or r.fun < best.fun: best = r
    print('helix', ang, rise, [round(float(x), 2) for x in cost(best.x, 1)], 'r', round(best.x[3], 2))
    Y = X @ eul(best.x[:3]).T + np.array([best.x[3], 0, 0]); m.GetConformer().SetPositions(Y.astype(float)); o = dump(m, np.eye(3), np.zeros(3), kp); o['ang'] = ang; o['rise'] = rise; o['c1'] = kp.index(C1); o['o4'] = kp.index(O4); return o
OUT['amy'] = helix(GLCA, -60, 1.33, 5); OUT['cel'] = helix(GLCB, 180, 5.18, 1)

# ---------- липидтер: созылған тізбектер ----------
def lipid(smi, heads, seeds=400):
    m = mol(smi, 9); cf = m.GetConformer(); rot = m.GetSubstructMatches(Chem.MolFromSmarts('[!#1]~[!#1]-!@[!#1]~[!#1]')); T = {}
    ch = set(sum(m.GetSubstructMatches(Chem.MolFromSmarts('[CH3,CH2;$([CH3][CH2]),$([CH2]([CH2,CH3,CH1])[CH2,CH3,CH1,CX3])]')), ()))
    for t in rot: T.setdefault(tuple(sorted(t[1:3])), t)
    db = Chem.MolFromSmarts('[CH1]=[CH1]'); cis = m.GetSubstructMatches(db); free = []
    for k, t in T.items():
        if tuple(k) in [tuple(sorted(c)) for c in cis]: continue
        if len([a for a in t if a in ch]) >= 3 or (len(set(k) & ch) == 2): MT.SetDihedralDeg(cf, *t, 180)
        else: free.append(t)
    if cis:  # олеин: қос байланыс жанында иін
        c = cis[0]
        for x, y in ((c[0], c[1]), (c[1], c[0])):
            n = [a.GetIdx() for a in m.GetAtomWithIdx(x).GetNeighbors() if a.GetSymbol() == 'C' and a.GetIdx() != y][0]; n2 = [a.GetIdx() for a in m.GetAtomWithIdx(n).GetNeighbors() if a.GetSymbol() == 'C' and a.GetIdx() != x][0]
            MT.SetDihedralDeg(cf, y, x, n, n2, 120 if x == c[0] else -120); free = [t for t in free if set(t[1:3]) != {x, n}]
    ends = [a.GetIdx() for a in m.GetAtoms() if a.GetSymbol() == 'C' and a.GetTotalNumHs(includeNeighbors=True) == 3 and len(m.GetSubstructMatches(Chem.MolFromSmarts('[CH3][CH2]'))) and a.GetNeighbors()[0].GetSymbol() == 'C']
    ac = [t[0] for t in m.GetSubstructMatches(Chem.MolFromSmarts('[CX3](=O)O'))]; pr = []
    for e in ends:
        pr.append((min(ac, key=lambda c: len(Chem.GetShortestPath(m, e, c))), e))
    hv = [a.GetIdx() for a in m.GetAtoms() if a.GetSymbol() != 'H']; dm = Chem.GetDistanceMatrix(m)[np.ix_(hv, hv)] > 3; rng = random.Random(2)
    def score():
        X = cf.GetPositions(); v = [(X[e] - X[c]) for c, e in pr]; v = [x / np.linalg.norm(x) for x in v]; s = sum(v[i] @ v[j] for i in range(len(v)) for j in range(i)); d = np.linalg.norm(X[hv][:, None] - X[hv][None], axis=2)
        tops = [X[c] for c, e in pr]; ax = sum(v); ax /= np.linalg.norm(ax) + 1e-6; z = [t @ ax for t in tops]
        P = [i for i in m.GetSubstructMatches(Chem.MolFromSmarts('P'))]; hp = sum(max(0, (X[i[0]] - tops[0]) @ ax + 3) for i in P)
        return 6 * s - 3 * (np.clip(3.7 - d, 0, None) ** 2 * dm).sum() - .5 * (max(z) - min(z)) - hp
    best = (-1e9, None)
    for _ in range(6):
        cur = {t: rng.choice([60, 180, -60, 120, -120]) for t in free}
        for t in free:
            MT.SetDihedralDeg(cf, *t, cur[t])
        s0 = score()
        for it in range(1800):
            t = rng.choice(free); o = MT.GetDihedralDeg(cf, *t); est = m.GetAtomWithIdx(t[1]).GetSymbol() + m.GetAtomWithIdx(t[2]).GetSymbol()
            isest = {'C', 'O'} == set(est) and any(m.GetAtomWithIdx(x).GetHybridization() == Chem.HybridizationType.SP2 and m.GetAtomWithIdx(x).GetSymbol() == 'C' for x in t[1:3])
            n = (rng.choice([0, 180]) if isest else rng.choice([o + rng.uniform(-25, 25), rng.uniform(-180, 180)])); MT.SetDihedralDeg(cf, *t, n); s1 = score()
            if s1 > s0 or rng.random() < math.exp((s1 - s0) * (.5 + it / 200)): s0 = s1
            else: MT.SetDihedralDeg(cf, *t, o)
        if s0 > best[0]: best = (s0, cf.GetPositions().copy())
    cf.SetPositions(best[1]); X = best[1]; print('lipid', round(best[0], 2), len(pr))
    ax = sum((X[e] - X[c]) / np.linalg.norm(X[e] - X[c]) for c, e in pr); ax /= np.linalg.norm(ax); P = np.array([X[c] for c, e in pr] + [X[e] for c, e in pr]); Y = P - P.mean(0); Y = Y - np.outer(Y @ ax, ax); _, _, W = np.linalg.svd(Y); x = W[0] - (W[0] @ ax) * ax; x /= np.linalg.norm(x); y = -ax; R = np.array([x, y, np.cross(x, y)])
    return m, R, X[hv].mean(0)
m, R, mid = lipid('CCCCCCCCCCCCCCCC(=O)OCC(OC(=O)CCCCCCCCCCCCCCC)COC(=O)CCCCCCCCCCCCCCC', 3)
X = m.GetConformer().GetPositions(); em = Chem.EditableMol(m); es = [(t[0], t[2]) for t in m.GetSubstructMatches(Chem.MolFromSmarts('[CX3](=O)[OX2]C'))]; W = []
f = lambda p: qq(R @ (p - mid))
for a, b in es:
    em.RemoveBond(a, b); _, O, H1, H2 = split(m, a, b, 'a'); W.append({'O': f(O), 'H1': f(H1), 'H2': f(H2), 'A': f(X[a]), 'B': f(X[b])})
fr = Chem.GetMolFrags(em.GetMol()); gl = [x for x in fr if es[0][1] in x][0]; OUT['tag'] = {'g': dump(m, R, mid, gl), 'f': [dump(m, R, mid, [x for x in fr if a in x][0]) for a, b in es], 'w': W}
m, R, mid = lipid('CCCCCCCCCCCCCCCC(=O)O', 1); OUT['pal'] = dump(m, R, mid)
m, R, mid = lipid('CCCCCCCC/C=C\\CCCCCCCC(=O)O', 1); OUT['ole'] = dump(m, R, mid)
m, R, mid = lipid('CCCCCCCCCCCCCCCC(=O)OCC(OC(=O)CCCCCCC/C=C\\CCCCCCCC)COP(=O)([O-])OCC[N+](C)(C)C', 3); OUT['pl'] = dump(m, R, mid)
s = '/* tools/poly.py жасайды – қолмен өзгертпе. Нәруыздар: Protein Data Bank (CC0) */\nwindow.POLYD=' + json.dumps(OUT, separators=(',', ':')) + ';\n'
open('poly3d.js', 'w').write(s); print(len(s), {k: len(v.get('a', v.get('c', []))) for k, v in OUT.items()})

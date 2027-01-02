# Бүйрек кесіндісі. Өлшемі: g/h_kidney.glb координаталары × 3 (жолдар мен ауру ошақтары kreal.js-те сол координатада)
import numpy as np, math, re, json, os
from numba import njit, prange
from kit import *
DIV = 3.
KP = json.loads(re.search(r'/\*KP\*/(\{.*?\})/\*KP\*/', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'kreal.js'), encoding='utf8').read()).group(1))
def way(k): a = np.array(KP[k], float).reshape(-1, 3) / 1000 * 3; return a
ZC = .235  # кесінді жазықтығы
# пирамидалар: негізі, ұшы, жартылай ені
PYR = np.array([[.56, 1.10, .24, .90, .20], [.12, 1.20, .05, .90, .19], [-.37, 1.12, -.25, .93, .19], [-.74, .74, -.44, .56, .22], [-.93, .22, -.52, .19, .22], [-.92, -.28, -.60, -.19, .21], [-.77, -.70, -.44, -.50, .20], [-.40, -1.04, -.30, -.73, .20], [-.02, -1.04, -.10, -.76, .17]])
PAP = np.array([[p[2] + (p[0] - p[2]) * .35, p[3] + (p[1] - p[3]) * .35, .15, .098, p[2] - (p[0] - p[2]) * .07, p[3] - (p[1] - p[3]) * .07, .165, .050] for p in PYR])
COR = chain([[.44, .90, -.02, .43], [.05, .99, -.03, .45], [-.38, .82, -.04, .47], [-.63, .40, -.05, .50], [-.66, -.05, -.05, .50], [-.56, -.50, -.05, .49], [-.27, -.78, -.04, .45], [-.02, -.84, -.02, .38]], 26)
def rr(P, r): return np.hstack([P, np.asarray(r, float)[:, None]])
U = {k: way(k) for k in ('U1', 'U2', 'U3', 'U4', 'U5')}; UL = []
def cut_(P):  # қосылатын жеріне дейін
    j = next((i for i, v in enumerate(P) if v[0] > .165 and v[1] < .063), len(P) - 1); return P[:j + 1]
mp = U['U2']; n = len(mp); rad = np.interp(np.arange(n) / (n - 1), [0, .12, .32, .5, .62, 1], [.085, .062, .115, .115, .082, .066]); UL.append(chain(rr(mp, rad), 46))
for k in ('U1', 'U3', 'U4', 'U5'): P = cut_(U[k]); m = len(P); UL.append(chain(rr(P, np.interp(np.arange(m) / (m - 1), [0, .25, .7, 1], [.088, .058, .066, .09])), 20))
EX = [[(-.42, .55), (-.26, .47), (-.08, .36), (.05, .30)], [(-.42, -.49), (-.30, -.40), (-.18, -.30), (-.06, -.14)], [(-.10, -.74), (-.16, -.60), (-.20, -.50), (-.22, -.42)], [(.05, .88), (.03, .78), (.03, .66), (.02, .56)]]
for e in EX: UL.append(chain([[*p, .20, r] for p, r in zip(e, [.086, .056, .056, .062])], 14))
UR = np.vstack(UL)
def vess(ks, r0, r1, sg, seed):  # тамырлар: бір жол – бір тізбек, радиусы тармақталған сайын азаяды
    g = np.random.default_rng(seed); o = []
    for k in ks:
        P = way(k); P = P if k[0] == 'A' else P[::-1]; m = len(P); P = P.copy(); t = np.arange(m) / (m - 1); R_ = r0 * (1 - t) ** 1.15 + r1; P[:, 2] += .01 * sg - R_ * .92 + .010; C = chain(rr(P, R_), 34); o.append(C)
        for i in range(14, 33, 5):  # ұсақ бұтақтар
            a = C[i]; d = a[4:7] - a[:3]; d /= np.linalg.norm(d) + 1e-9; s = 1 if (i // 5) % 2 else -1; q = np.array([-d[1] * s, d[0] * s, 0]) * .7 + d * .7; L = .14 + .09 * g.random(); b = a[:3] + q * L * .5; e = a[:3] + q * L + d * .05; zc = ZC + .012; b[2] = max(zc, a[2] * .6 + zc * .4); e[2] = zc
            o.append(chain([[*a[:3], a[3] * .55], [*b, a[3] * .42], [*e, .010]], 6))
    return np.vstack(o)
AR = vess(['A1', 'A2', 'A3', 'A4', 'A5'], .066, .013, 0, 3); VE = vess(['V1', 'V2', 'V3', 'V4'], .096, .014, 1, 5)
GA = np.arange(0, len(AR)); BOX = {0: ((-1.28, -1.62, -.62), (1.0, 1.58, .42), .0062, 74000), 1: ((-1.3, -1.45, .0), (1.34, 1.55, .78), .0072, 15000), 2: ((-1.3, -1.45, .0), (1.1, 1.55, .92), .0072, 17000)}
NM = {0: 'Cortex', 1: 'RED', 2: 'BLUE', 3: 'pyramid', 4: 'Capsule', 5: 'ureter'}
@njit(**J)
def tubes(x, y, z, S, k):
    d = 9.
    for i in range(len(S)): d = smin(d, cap(x, y, z, S, i)[0], k)
    return d
@njit(**J)
def tub(x, y, z, S, k):
    d = 9.
    for i in range(len(S)):
        if abs(x - S[i, 0]) + abs(y - S[i, 1]) > 1.2: continue
        q = cap(x, y, z, S, i)[0]; d = smin(d, q, k) if k > 0 else min(d, q)
    return d
@njit(**J)
def outer(x, y, z):
    d = tubes(x, y, (z + .04) * .74, COR, .06) - .02; return d + .014 * (fbm(x * 3, y * 3, z * 3, 2) - .5) * 2
@njit(**J)
def pyr(x, y, i):  # 2D: пирамида (теріс – ішінде), t 0 ұшы – 1 негізі
    P = PYR[i]; dx = P[0] - P[2]; dy = P[1] - P[3]; L = math.sqrt(dx * dx + dy * dy); dx /= L; dy /= L; u = (x - P[2]) * dx + (y - P[3]) * dy; v = abs(-(x - P[2]) * dy + (y - P[3]) * dx); t = u / L
    w = .045 + (P[4] - .045) * ss(-.05, .85, t); return max(v - w, -u - .015, u - L - .05 * (1 - (v / P[4]) ** 2)) * .9, t
@njit(**J)
def pyrs(x, y):
    d = 9.; t = 0.; k = 0
    for i in range(len(PYR)):
        q, u = pyr(x, y, i)
        if q < d: d = q; t = u; k = i
    return d, t, k
@njit(**J)
def sinus(x, y):  # май толтырған қойнау
    d = 9.
    d = smin(ellp(x + .02, y - .48, .33, .42), ellp(x + .06, y + .12, .36, .48), .12); d = smin(d, ellp(x - .40, y - .10, .42, .34), .12); return d + .05 * (fbm(x * 6, y * 6, 3., 2) - .5)
@njit(**J)
def ellp(x, y, a, b): k = math.sqrt((x / a) ** 2 + (y / b) ** 2); return (k - 1) * min(a, b)
@njit(**J)
def sdf(x, y, z, p):
    if p == 1 or p == 2:
        S = AR if p == 1 else VE; d = tub(x, y, z, S, .004); d += .004 * (fbm(x * 9, y * 9, z * 9, 2) - .5); ex = (.39 if p == 1 else .30) * 3; c = S[0]; l = math.sqrt((c[4] - c[0]) ** 2 + (c[5] - c[1]) ** 2 + (c[6] - c[2]) ** 2); h = ((x - c[0]) * (c[4] - c[0]) + (y - c[1]) * (c[5] - c[1]) + (z - c[2]) * (c[6] - c[2])) / l
        if h < .12 and abs(x - c[0]) < .4 and abs(y - c[1]) < .4: d = smax(d, -h, .01); r = math.sqrt(max(0., (x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 - h * h)); d = smax(d, -max(r - c[3] * .74, h - .10), .008)
        return d
    o = outer(x, y, z); ur = tub(x, y, z, UR, .03)
    if min(o, ur) > .25: return min(o, ur)
    d, t, k = pyrs(x, y); s = sinus(x, y)
    # кесінді беті: пирамидалар сәл көтеріңкі, қойнауы терең
    zc = ZC + .012 * ss(.02, -.05, d) - .005 * ss(.02, .0, abs(d)) + .006 * (fbm(x * 8, y * 8, 1., 2) - .5); dep = ss(.03, -.14, s) * ss(-.03, .03, d); fat = .5 * (fbm(x * 7, y * 7, z * 7, 2)) + .5 * (1 - worley(x * 7, y * 7, z * 7)[0]); zc -= dep * (.17 - .14 * fat); zc -= .05 * ss(.10, .03, ur) * ss(.25, .02, t) * ss(.02, -.01, d)
    b = smax(o, (z - zc) * .8, .025)
    wall = ur - .024 - .006 * fbm(x * 14, y * 14, z * 14, 2); cut = z - (.205 + .012 * (noise(x * 9, y * 9, 4.) - .5)); tube = smax(wall, cut, .012); b = smin(b, tube, .02); b = smax(b, -ur, .012)
    # емізікшесі: пирамида ұшы тостағаншаға кіріп тұр
    if d < .14 and t < .8: e = cap(x, y, z, PAP, k)[0]; b = smin(b, smax(e, z - .232, .02), .022)
    return b

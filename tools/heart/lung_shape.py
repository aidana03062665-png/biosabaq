# Өкпе: алдыңғы жартысы алынған түрі (0), бронх ағашы (1), өкпе артериясы (2), веналары (3), алдыңғы жартысы (4), көкет (5)
import numpy as np, math
from numba import njit, prange
from kit import *
DIV = 2.2; ZC = .06
R = chain([[-.47, .74, -.06, .25], [-.57, .30, -.05, .40], [-.63, -.20, -.04, .47], [-.66, -.62, -.04, .49]], 12)
LL = chain([[.47, .76, -.06, .24], [.56, .30, -.05, .38], [.62, -.20, -.04, .44], [.65, -.66, -.04, .46]], 12)
@njit(**J)
def tubes(x, y, z, S, k):
    d = 9.
    for i in range(len(S)): d = smin(d, cap(x, y, z, S, i)[0], k)
    return d
@njit(**J)
def dome(x, z):  # көкет күмбезінің биіктігі
    a = abs(x); h = -.73 - .03 * ss(-.3, .3, x); u = max(0., a - .50) / .70; return h - .40 * u * u - .035 * (1 - ss(.0, .5, a)) - .82 * (z + .02) ** 2
@njit(**J)
def fiss(x, y, z):  # бөлік арасындағы саңылауға дейінгі қашықтық
    w = .05 * (fbm(x * 2.5, y * 2.5, z * 2.5, 2) - .5) * 2
    f = (y + .16 + 1.25 * z + .10 * (abs(x) - .6) + w) * .62
    if x < 0 and f > 0: g = y - .02 + .22 * (x + .6) - .10 * z + w; return min(abs(f), abs(g))
    return abs(f)
@njit(**J)
def lung(x, y, z):  # бүтін өкпенің беті
    if x < 0: d = tubes(x, y, z * .80, R, .05); m = ell(x - .10, y + .22, z - .02, .37, .62, .60); m = smin(m, ell(x + .03, y - .5, z + .05, .25, .5, .5), .15)
    else: d = tubes(x, y, z * .80, LL, .05); m = ell(x - .13, y + .32, z - .18, .46, .50, .62); m = smin(m, ell(x, y - .42, z + .05, .24, .55, .5), .12)
    if d > .3: return d
    d = smax(d, -m, .05); d = smax(d, (dome(x, z) + .035 - y) * .75, .045)
    d += .010 * (fbm(x * 4, y * 4, z * 4, 2) - .5) * 2; q = smax(d, .010 - fiss(x, y, z), .035); return min(q, d + .05)
# ---------- бронх ағашы: өкпе кесіндісіндегі нүктелерге қарай тармақталады
rng = np.random.default_rng(11)
def inside(x, y, e): return lung(x, y, ZC) < -e
def pts(box, r, e, f=None):  # бір-бірінен r алыс нүктелер
    o = []
    for _ in range(9000):
        x = rng.uniform(box[0], box[1]); y = rng.uniform(box[2], box[3])
        if inside(x, y, e) and (f is None or f(x, y)) and all((x - a) ** 2 + (y - b) ** 2 > r * r for a, b in o): o.append((x, y))
    return np.array(o)
def obl(x, y): return y + .16 + 1.25 * ZC + .10 * (abs(x) - .6)
def hor(x, y): return y - .02 + .22 * (x + .6)
WAY = []
def grow(p, d, Q, r0, out, gen=0, way=()):  # p – түйін, d – бағыты, Q – жететін нүктелер
    n = len(Q); r = max(.0085, r0 * (n / grow.N) ** .42)
    if n == 1:
        e = Q[0]; m = (p + e) / 2 + d * .03; out.append((p, m, e, r, .0065, gen)); WAY.append(list(way) + [(*p, r), (*m, r), (*e, .0065)]); return
    c = Q.mean(0); v = c - p; L = np.linalg.norm(v); f = .42 if n > 3 else .5; e = p + v * f; m = (p + e) / 2 + d * L * f * .12; out.append((p, m, e, r, max(.0085, r0 * (n / grow.N) ** .42 * .93), gen))
    w = Q - e; u = v / (L + 1e-9); a = np.arctan2(w[:, 0] * -u[1] + w[:, 1] * u[0], w @ u); s = np.argsort(a); k = int(np.clip(round(n * (.5 if gen % 2 else .42)), 1, n - 1)); nd = (e - m) / (np.linalg.norm(e - m) + 1e-9)
    way = list(way) + [(*p, r), (*m, r)]; grow(e, nd, Q[s[:k]], r0, out, gen + 1, way); grow(e, nd, Q[s[k:]], r0, out, gen + 1, way)
def tree(roots, lift, zr=None):
    o = []
    for p, d, Q, r0 in roots: grow.N = len(Q); grow(np.array(p, float), np.array(d, float), Q, r0, o)
    S = []
    for a, m, b, r, q, g in o:
        z = lambda P, r: ZC - .35 * r + lift * min(1, r / .03) + .004
        S.append(chain([[*a, z(a, r), r], [*m, z(m, r), (r + q) / 2], [*b, z(b, q), q]], 4 if g > 2 else 6))
    return np.vstack(S)
B0 = (-1.15, -.1, -1., 1.05); B1 = (.1, 1.15, -1., 1.05); E = .05; D0 = .098
def sets(r, e): return [pts(B0, r, e, lambda x, y: obl(x, y) > .03 and hor(x, y) > .03), pts(B0, r, e, lambda x, y: obl(x, y) > .03 and hor(x, y) < -.03), pts(B0, r, e, lambda x, y: obl(x, y) < -.03), pts(B1, r, e, lambda x, y: obl(x, y) > .03), pts(B1, r, e, lambda x, y: obl(x, y) < -.03)]
Q = sets(D0, E); CAR = (0., .36)
MAIN = [[[0, 1.62, -.02, .088], [0, 1.1, -.03, .088], [.004, .70, -.03, .088], [0, .40, -.02, .092]], [[0, .42, -.02, .078], [-.09, .30, .0, .072], [-.20, .18, .03, .070], [-.28, .06, .035, .060], [-.33, -.10, .04, .052]], [[0, .42, -.02, .070], [.10, .31, .0, .064], [.22, .20, .03, .062], [.33, .11, .035, .058]], [[-.19, .19, .03, .050], [-.28, .22, .04, .046], [-.37, .27, .04, .042]], [[.31, .12, .035, .050], [.40, .17, .04, .046], [.45, .24, .04, .042]], [[.32, .12, .035, .052], [.39, .02, .04, .048], [.42, -.10, .04, .044]]]
RT = [((-.37, .27), (-.8, .5), Q[0], .042), ((-.32, -.07), (-.8, -.4), Q[1], .030), ((-.33, -.10), (-.3, -.9), Q[2], .046), ((.45, .24), (.4, .9), Q[3], .042), ((.42, -.10), (.3, -.9), Q[4], .044)]
NM_ = [chain(p, 12) for p in MAIN]; TR = len(NM_[0]); AIR = np.vstack(NM_ + [tree(RT, .0)])
def off(P, a, b): return [[p[0] + a, p[1] + b, *p[2:]] for p in P]
Q2 = [q + np.array([.028, .034]) for q in Q]; Q2 = [np.array([p for p in q if inside(p[0], p[1], .035)]) for q in Q2]
AM = [[[.02, -.02, .22, .105], [.04, .10, .20, .100], [.03, .20, .17, .092]], [[.04, .18, .17, .082], [-.10, .19, .15, .074], [-.22, .13, .13, .066], [-.30, .02, .12, .056], [-.36, -.10, .11, .048]], [[.04, .18, .17, .082], [.16, .26, .14, .074], [.28, .24, .12, .066], [.38, .12, .11, .056], [.45, -.06, .10, .046]], [[-.17, .16, .14, .050], [-.27, .27, .12, .044], [-.36, .34, .11, .038]], [[.27, .24, .12, .048], [.38, .31, .11, .042], [.46, .36, .10, .036]]]
ART = np.vstack([chain(p, 10) for p in AM] + [tree([((-.36, .34), (-.6, .7), Q2[0], .036), ((-.32, -.01), (-.9, -.3), Q2[1], .024), ((-.36, -.10), (-.3, -.9), Q2[2], .040), ((.46, .36), (.4, .9), Q2[3], .034), ((.45, -.06), (.3, -.9), Q2[4], .038)], .022)])
rng = np.random.default_rng(5); Q3 = sets(.128, .05)
VM = [[[-.02, -.16, .16, .085], [-.13, -.12, .15, .060], [-.24, -.02, .14, .050], [-.34, .10, .12, .040]], [[-.02, -.20, .16, .085], [-.14, -.24, .15, .058], [-.27, -.30, .13, .048], [-.38, -.36, .11, .040]], [[.02, -.16, .16, .085], [.16, -.06, .15, .060], [.32, .04, .13, .046], [.42, .12, .12, .038]], [[.02, -.20, .16, .085], [.18, -.22, .15, .056], [.34, -.28, .13, .046], [.46, -.34, .11, .038]]]
def startv(p):
    q = spline(p, 40); k = next(i for i, v in enumerate(q) if abs(v[0]) > .15); q = q[k:]; q[:, 3] = np.maximum(q[:, 3].max() * .78 * (q[:, 3] / q[0, 3]), q[-1, 3]); return q[::3] if len(q) % 3 == 1 else np.vstack([q[::3], q[-1]])
VM = [startv(p) for p in VM]; VS = np.array([[*p[0], *((p[1] - p[0])[:3] / np.linalg.norm((p[1] - p[0])[:3]))] for p in VM])
VEN = np.vstack([chain(p, 10) for p in VM] + [tree([((-.34, .10), (-.5, .8), Q3[0], .036), ((-.25, -.04), (-.9, .0), Q3[1], .022), ((-.38, -.36), (-.7, -.6), Q3[2], .036), ((.42, .12), (.5, .8), Q3[3], .034), ((.46, -.34), (.7, -.6), Q3[4], .036)], .018)])
print('тармақ', len(AIR), len(ART), len(VEN))
@njit(**J)
def tub(x, y, z, S, k):
    d = 9.
    for i in range(len(S)):
        mx = abs(x - S[i, 0]) + abs(y - S[i, 1])
        if mx > .45 and mx > d + .5: continue
        q = cap(x, y, z, S, i)[0]; d = smin(d, q, k) if k > 0 else min(d, q)
    return d
BOX = {0: ((-1.24, -1.25, -.74), (1.2, 1.1, .12), .0068, 32000), 1: ((-1.16, -1.1, -.14), (1.12, 1.56, .16), .0062, 30000), 2: ((-1.16, -1.1, -.02), (1.12, 1.05, .36), .0062, 17000), 3: ((-1.16, -1.1, -.02), (1.12, 1.05, .30), .0062, 13000), 4: ((-1.24, -1.25, .0), (1.2, 1.1, .70), .0075, 16000), 5: ((-1.28, -1.45, -.75), (1.26, -.6, .1), .0085, 6000)}
NM = {0: 'lung', 1: 'airway', 2: 'BLUE', 3: 'RED', 4: 'front', 5: 'diaphragm'}
@njit(**J)
def sdf(x, y, z, p):
    if p == 1:
        d = 9.; b = tub(x, y, z, AIR, .004)
        if y > .40 and abs(x) < .2: b += .010 * (.5 - .5 * math.cos(y * 88.)) * ss(-.10, .0, z + .03)  # кеңірдек сақиналары
        elif b < .05 and abs(x) < .46 and y > -.12: b += .006 * (.5 - .5 * math.cos((abs(x) * .75 - y) * 92.))
        if y > 1.3: b = smax(b, y - 1.50, .012); r = math.sqrt(x * x + (z + .025) ** 2); b = smax(b, -max(r - .066, 1.40 - y), .008)
        return b
    if p == 2:
        d = tub(x, y, z, ART, .003); r = math.sqrt((x - .022) ** 2 + (z - .218) ** 2); return smax(smax(d, -.02 - y if abs(x) < .16 and z > .1 else -9., .01), -max(r - .080, y - .07), .008)
    if p == 3:
        d = tub(x, y, z, VEN, .003)
        if abs(x) < .40 and abs(y) < .45 and z > .05:  # жүрек жағындағы ашық ұштары: осіне тік кесілген
            for i in range(4):
                c = VS[i]; h = (x - c[0]) * c[4] + (y - c[1]) * c[5] + (z - c[2]) * c[6]; r = math.sqrt(max(0., (x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 - h * h))
                if r < .12 and h < .10 and h > -.10: d = smax(smax(d, -h, .008), -max(r - c[3] * .74, h - .07), .006)
        return d
    if p == 5:
        d = abs(y - dome(x, z) + .012) * .62 - .016; e = (math.sqrt((x / 1.20) ** 2 + ((z + .04) / .66) ** 2) - 1) * .6; return smax(smax(d, e, .02), z - ZC, .012)
    d = lung(x, y, z)
    if d > .12: return d
    if p == 4: return smax(d, ZC - z, .006)
    zc = ZC + .005 * (fbm(x * 9, y * 9, 1., 2) - .5)
    if z > ZC - .2:  # құралған арна: бронх пен тамыр ұлпаға батып жатады
        b = tub(x, y, z, AIR, .0); zc -= .012 * ss(.05, .0, b)
    return smax(d, z - zc, .010)

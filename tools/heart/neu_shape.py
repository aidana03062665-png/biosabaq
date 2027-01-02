# Қозғалтқыш нейрон (nreal.js → neuron, g/ne): 0 денесі мен дендриттері (алды ашық), 1 аксон мен ұштары, 2 миелин буындары, 3 Ранвье үзіндісі үлкейтілген
import numpy as np, math
from numba import njit
from kit import *
K = 2.2; DIV = 1.; COST = 6.; MINC = 200; NM = {0: 'soma', 1: 'axon', 2: 'myelin', 3: 'node', 4: 'nodeA', 5: 'nucleus', 6: 'dend'}
g_ = np.random.default_rng(11); R = g_.uniform; D = []; SP = []; BT = []; AS = []
def seg(L, P, r0, r1=None, n=8, e=1.):
    r1 = r0 if r1 is None else r1; Q = spline(P, n); f = lambda i: r0 + (r1 - r0) * (i / n) ** e
    for i in range(n): L.append([*Q[i], f(i), *Q[i + 1], f(i + 1)])
    return Q
def br(p, v, l, r, k):
    q = [p]; c = p.copy(); v = v / np.linalg.norm(v); n = 9
    for i in range(4): v = v + R(-.30, .30, 3) * [1, 1, .6]; v[2] -= .30 * c[2]; v /= np.linalg.norm(v); c = c + v * l / 4; q.append(c)
    Q = seg(D, q, r, r * .42, n, .75)
    if r < .075:
        for i in range(1, n + 1):
            for _ in range(2):
                if R() < .8: b = Q[i - 1] + (Q[i] - Q[i - 1]) * R(); w = R(-1, 1, 3); w -= v * (w @ v); w /= np.linalg.norm(w) + 1e-6; rr = r * (1 - .5 * i / n); SP.append([*(b + w * rr * .5), .009, *(b + w * (rr + .045)), .015])
    if k:
        for s in (-1, 1): a = s * R(.30, .66); w = np.array([v[0] * math.cos(a) - v[1] * math.sin(a), v[0] * math.sin(a) + v[1] * math.cos(a), v[2] + R(-.35, .35)]); br(c, w, l * R(.62, .86), r * .46, k - 1)
for i, (a, l, r) in enumerate(((1.02, .70, .13), (1.78, .74, .15), (2.52, .66, .12), (3.20, .70, .15), (3.92, .66, .12), (4.62, .72, .14), (5.28, .58, .11))): br(np.array([math.cos(a) * .42, math.sin(a) * .40, R(-.10, .04)]), np.array([math.cos(a), math.sin(a), R(-.3, .25)]), l, r, 2)
AX = spline([(.40, -.02, .0), (.85, -.07, .03), (1.5, .05, .06), (2.4, -.07, .02), (3.3, .06, .06), (4.3, -.02, .03)], 80); seg(AS, AX[:13], .17, .055, 12, .45); seg(AS, AX[12:], .055, .050, 68)
E0 = np.array([4.3, -.02, .03])
for i in range(7):
    q = np.array([5.15 + .20 * R(-1, 1), -.88 + i * .29, R(-.25, .25)]); m = E0 + (q - E0) * .55 + [0, (q[1]) * .18, R(-.06, .06)]; Q = seg(AS, [E0, m, q], .036, .018, 8); BT.append([*q, .068])
    for s in (-1, 1):
        if R() < .75: b = Q[5]; t = b + [.30 + .1 * R(), s * R(.08, .20), R(-.15, .15)]; seg(AS, [b, (b + t) / 2 + [0, -.03 * s, 0], t], .016, .013, 4); BT.append([*t, .052])
D = np.array(D); SP = np.array(SP); AS = np.array(AS); BT = np.array(BT); MY = np.array([[1.02 + i * .55, 1.02 + i * .55 + .485] for i in range(6)])
# органоидтар: [x, y, бұрыш, ұзындығы, ені, түрі] 1 Ниссль заты, 2 митохондрия, 3 лизосома
OR = []
def fit(x, y, r):
    if math.hypot(x / 1.06, y) > .46 or math.hypot(x + .03, y - .02) < .235 + r * .8: return False
    return all(math.hypot(x - o[0], y - o[1]) > (r + o[3]) * .84 for o in OR)
for k, n, lo, hi in ((1, 26, .040, .066), (2, 16, .036, .050), (3, 14, .016, .022)):
    c = 0
    for _ in range(9000):
        x, y, r = R(-.5, .5), R(-.48, .48), R(lo, hi)
        if fit(x, y, r): OR.append([x, y, R(0, 3.14), r, r * (.62 if k == 1 else .40 if k == 2 else 1.), k]); c += 1
        if c >= n: break
OR = np.array(OR); BOX = {0: ((-.98, -.94, -.24), (.82, .94, .26), .0054, 62000), 1: ((.17, -.55, -.16), (2.60, .55, .18), .0052, 24000), 2: ((.44, -.10, -.08), (1.95, .11, .14), .0042, 24000), 3: ((-1.25, -.56, -.56), (1.25, .68, .06), .0080, 34000), 4: ((-1.25, -.28, -.28), (1.25, .28, .30), .0070, 9000)}
@njit(**J)
def segs(x, y, z, S, k):
    m = 9.
    for i in range(len(S)):
        if max(min(abs(x - S[i, 0]), abs(x - S[i, 4])), min(abs(y - S[i, 1]), abs(y - S[i, 5]))) > .32: m = min(m, .24); continue
        m = smin(m, cap(x, y, z, S, i)[0], k)
    return m
@njit(**J)
def spin(x, y, z):
    m = 9.
    for i in range(len(SP)):
        if abs(x - SP[i, 0]) > .12 or abs(y - SP[i, 1]) > .12: continue
        m = min(m, cap(x, y, z, SP, i)[0])
    return m
@njit(**J)
def balls(x, y, z, S):
    m = 9.
    for i in range(len(S)): m = min(m, ell(x - S[i, 0], y - S[i, 1], z - S[i, 2], S[i, 3] * 1.15, S[i, 3], S[i, 3] * .9) if abs(x - S[i, 0]) < .2 and abs(y - S[i, 1]) < .2 else .12)
    return m
@njit(**J)
def soma(x, y, z): return ell(x, y, z, .60, .54, .44) - .05 * (noise(x * 3, y * 3, z * 3) - .5)
@njit(**J)
def zc(x, y): return .12 + .035 * (noise(x * 4, y * 4, 2.) - .5) + .34 * ss(.44, .55, math.hypot(x / 1.06, y))  # ашылған бет
@njit(**J)
def org(x, y):  # жақын органоид: (қашықтық, түрі, нөмірі)
    m = 9.; k = 0
    for i in range(len(OR)):
        dx = x - OR[i, 0]; dy = y - OR[i, 1]
        if abs(dx) > .12 or abs(dy) > .12: continue
        c = math.cos(OR[i, 2]); s = math.sin(OR[i, 2]); u = dx * c + dy * s; v = -dx * s + dy * c
        if OR[i, 5] == 2: w = abs(u) - OR[i, 3] + OR[i, 4]; d = math.hypot(max(w, 0.), v) - OR[i, 4]
        else: d = math.hypot(u / OR[i, 3], v / OR[i, 4]); d = (d - 1) * OR[i, 4]
        if OR[i, 5] == 1: d += .012 * (noise(x * 55, y * 55, 1.) - .5)
        if d < m: m = d; k = i
    return m, k
@njit(**J)
def golgi(x, y):  # ядроның жанындағы Гольджи таспалары
    a = math.atan2(y - .02, x + .03); r = math.hypot(x + .03, y - .02); w = ss(1.9, 1.7, abs(a - .9) * 2.2); d = 9.
    for i in range(3): d = min(d, abs(r - .268 - i * .022 - .008 * math.sin(a * 9 + i)) - .0062)
    return d if w > .5 else 9.
@njit(**J)
def nuc(x, y, z): return math.sqrt((x + .03) ** 2 + (y - .02) ** 2 + (z - .10) ** 2)
@njit(**J)
def axc(x, y, z):
    n = len(AX) - 1; i = 0; j = n
    while j - i > 1:
        k = (i + j) // 2
        if AX[k, 0] <= x: i = k
        else: j = k
    u = cl((x - AX[i, 0]) / (AX[j, 0] - AX[i, 0]), 0., 1.); return y - AX[i, 1] * (1 - u) - AX[j, 1] * u, z - AX[i, 2] * (1 - u) - AX[j, 2] * u
@njit(**J)
def mye(x):
    for i in range(6):
        if MY[i, 0] - .03 < x < MY[i, 1] + .03: return (2 * x - MY[i, 0] - MY[i, 1]) / (MY[i, 1] - MY[i, 0]), i
    return 9., -1
@njit(**J)
def spir(x, y, z):  # үлкен үлгідегі миелин орамдары: қабат нөмірінің бөлшегі
    r = math.hypot(y, z); a = math.atan2(y, z) / 6.28318; return (r - .262) / .0245 - a
@njit(**J)
def nend(x): return ss(.155, .30, abs(x))  # үзіндіге жақын орамдар жұқарады
@njit(**J)
def sdf(x, y, z, p):
    if p == 3:  # миелин орамдары, алдыңғы жоғарғы ширегі ашық
        r = math.hypot(y, z); e = nend(x); Rm = .262 + .245 * e ** .55; d = max(r - Rm, .258 - r, .15 - abs(x)); w = 1 - ss(.49, .53, max(abs(y) * 0., r)); d = max(d, z - .012)
        sch = max(r - Rm - .030 - .010 * noise(x * 7, math.atan2(y, z) * 3, 1.), .258 - r, .125 - abs(x), z - .006); q = ell(abs(x) - .72, y - .50, z + .10, .20, .075, .14); sch = smin(sch, max(q, z - .02), .05); d = min(d, sch); return max(d, abs(x) - 1.2) * .85
    if p == 4:
        r = math.hypot(y, z); w = .225 + .022 * ss(.2, .0, abs(x)); d = max(r - w, abs(x) - 1.22); c = z - .0 if x > .32 or x < -.32 else z - 9.; k = smax(d, z - .035 - .2 * ss(.42, .30, abs(x)), .01); return k * .9
    x = x * K; y = y * K; z = z * K
    if p == 0:
        d = smin(soma(x, y, z), segs(x, y, z, D, .04), .09); d = min(d, spin(x, y, z) ); a = segs(x, y, z, AS[:12], .012); d = smin(d, a, .06); d = max(d, x - .90) if abs(y) < .24 and abs(z) < .24 else d
        if math.hypot(x, y) < .62:
            c = z - zc(x, y); o, k = org(x, y); h = .030 * ss(.006, -.010, o) + .024 * ss(.004, -.004, golgi(x, y)); d = smax(d, c - h, .006); n = nuc(x, y, z); d = min(d, max(n - .205, z - .145)); d = min(d, math.sqrt((x - .03) ** 2 + (y - .05) ** 2 + (z - .145) ** 2) - .055)
        return d / K
    if p == 1:
        d = segs(x, y, z, AS, .012); d = smin(d, balls(x, y, z, BT), .014); return max(d, .80 - x) / K
    u, i = mye(x)
    if i < 0: return .03
    a, b = axc(x, y, z); r = math.hypot(a, b); R_ = .150 * max(1e-3, 1 - abs(u) ** 8) ** .5 * (1 + .025 * math.sin(x * 23)) + .006; d = max(r - R_, .060 - r); d = smin(d, ell(x - (MY[i, 0] + MY[i, 1]) / 2 - .03, a - .115 * math.cos(i * 1.9 - .3), b - .115 * math.cos(i * 1.9 - .3) * 0. - .11, .085, .045, .05), .03); d = max(d, .060 - r)
    if i == 3: d = smax(d, min(b - .004, .30 - u), .006)
    return max(d, (abs(u) - 1) * .2) * .8 / K

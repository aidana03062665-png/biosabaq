# Жүйке ұлпасы (tissue.js → tissue|nrv, nv): 0 нейрон (денесі алдынан ашық), 1 миелин, 2 астроцит, 3 олигодендроцит, 4 микроглия, 5 қылтамыр. Сахнадан 2,5 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 2.5; DIV = 1.; COST = 6.; NM = {0: 'soma', 6: 'axon', 7: 'dend', 1: 'myelin', 2: 'astro', 3: 'oligo', 4: 'micro', 5: 'capi'}
BOX = {0: ((-.80, -.66, -.22), (1.56, .66, .26), .0062, 70000), 1: ((.28, -.22, -.08), (1.22, .08, .16), .0044, 16000), 2: ((.20, .0, -.20), (.94, .64, .18), .0050, 26000), 3: ((.40, -.52, -.06), (.96, .02, .18), .0046, 12000), 4: ((-.60, -.60, -.04), (-.20, -.16, .20), .0044, 10000), 5: ((.10, .36, -.26), (1.50, .70, .10), .0058, 14000)}
g_ = np.random.default_rng(23); R = g_.uniform; D = []; BT = []; SP = []
def seg(L, P, r0, r1=None, n=8, e=1.):
    r1 = r0 if r1 is None else r1; Q = spline(P, n); f = lambda i: r0 + (r1 - r0) * (i / n) ** e
    for i in range(n): L.append([*Q[i], f(i), *Q[i + 1], f(i + 1)])
    return Q
def br(p, v, l, r, k):
    q = [p]; c = p.copy(); v = v / np.linalg.norm(v)
    for i in range(4): v = v + R(-.22, .22, 3) * [1, 1, .6]; v[2] -= .25 * c[2]; v /= np.linalg.norm(v); c = c + v * l / 4; q.append(c)
    Q = seg(D, q, r, r * .45, 8, .7)
    if r < .08:
        for i in range(1, 9):
            if R() < .75: w = R(-1, 1, 3); w -= v * (w @ v); w /= np.linalg.norm(w) + 1e-6; SP.append([*(Q[i] + w * r * .5), .010, *(Q[i] + w * (r + .05)), .017])
    if k:
        for s in (-1, 1): a = s * R(.35, .62); w = np.array([v[0] * math.cos(a) - v[1] * math.sin(a), v[0] * math.sin(a) + v[1] * math.cos(a), v[2] + R(-.3, .3)]); br(c, w, l * .74, r * .45, k - 1)
for i in range(7): a = .95 + i / 7 * 6.283 * .84; br(np.array([math.cos(a) * .32, math.sin(a) * .30, R(-.10, .02)]), np.array([math.cos(a), math.sin(a), R(-.3, .25)]), .62, .105, 2)
AX = spline([(.28, -.08, .02), (.62, -.20, .08), (.80, -.22, .1), (1.5, -.12, .15), (2.3, -.25, .1), (3.0, -.1, .05)], 60)
AS = []; seg(AS, AX[:11], .10, .052, 10, .5); seg(AS, AX[10:], .052, .046, 50)
for i in range(6):
    e = np.array([3.0, -.1, .05]); q = np.array([3.45 + .22 * R(), -.62 + i * .21, R(-.2, .25)]); seg(AS, [e, e + (q - e) * .5 + [0, R(-.05, .05), 0], q], .034, .018, 7); BT.append([*q, .058])
    if i % 2: m = e + (q - e) * .6; t = m + [.25, R(-.14, .14), .1]; seg(AS, [m, t], .016, .014, 3); BT.append([*t, .046])
for i in range(9): a = 2.2 + i * .62; z = .12 + .1 * math.sin(i * 3.); r = .445; BT.append([r * math.cos(a) * .98, r * math.sin(a) * .95, z * .6, .050]); d = np.array([math.cos(a), math.sin(a), .5]); seg(AS, [np.array(BT[-1][:3]), np.array(BT[-1][:3]) + d * [.16, .16, .1], np.array(BT[-1][:3]) + d * [.30, .24, .05] + [0, .05, 0]], .012, .009, 4)
D = np.array(D + SP); AS = np.array(AS); BT = np.array(BT); MY = np.array([[.70, 1.14], [1.24, 1.72], [1.82, 2.28], [2.38, 2.84]])
CP = np.array([[.3, 1.18, -.34], [1.1, 1.46, -.30], [2.2, 1.28, -.26], [3.7, 1.52, -.36]]); CS = spline(CP, 30)
AC = np.array([1.35, .72, -.05]); A_ = []
for i in range(22):
    d = R(-1, 1, 3) * [1, 1, .6]; d /= np.linalg.norm(d); l = R(.34, .60); e = AC + d * l; m = AC + d * l * .5 + R(-.05, .05, 3); seg(A_, [AC + d * .10, m, e], .034, .009, 6)
    for s in (-1, 1): w = d + R(-.6, .6, 3); w /= np.linalg.norm(w); seg(A_, [m, m + w * l * .38], .014, .007, 3)
FT = []
for x in (.95, 1.45, 1.9): u = (x - CP[0, 0]) / (CP[-1, 0] - CP[0, 0]); q = CS[int(round(np.argmin(abs(CS[:, 0] - x))))]; FT.append([*q]); seg(A_, [AC + (q - AC) * .2, AC + (q - AC) * .6 + [.03, 0, .1], q + [0, -.06, .09]], .036, .030, 6)
A_ = np.array(A_); FT = np.array(FT); OC = np.array([1.62, -.88, .14]); O_ = []
def axp(x): return AX[np.argmin(abs(AX[:, 0] - x))]
for x, f in ((1.02, .0), (1.48, .1), (2.05, .0)): q = axp(x); seg(O_, [OC, OC + (q - OC) * .45 + [(x - 1.5) * .12, -.02, .06], q + [0, -.115, .02]], .050, .030, 8)
for i in range(4): a = 3.6 + i * .7; seg(O_, [OC, OC + np.array([math.cos(a), math.sin(a), .1]) * .18, OC + np.array([math.cos(a + .2), math.sin(a + .2), .2]) * .32], .030, .008, 5)
O_ = np.array(O_); MC = np.array([-1.0, -.95, .2]); M_ = []
for i in range(8):
    a = i * .785 + R(-.2, .2); d = np.array([math.cos(a), math.sin(a), R(-.4, .4)]); m = MC + d * .20 + R(-.03, .03, 3); seg(M_, [MC + d * .05, m, m + d * .12 + R(-.06, .06, 3)], .032, .014, 5)
    for s in (-1, 1): w = np.array([math.cos(a + s * .6), math.sin(a + s * .6), d[2]]); seg(M_, [m, m + w * .09, m + w * .17 + R(-.03, .03, 3)], .018, .007, 4)
M_ = np.array(M_)
@njit(**J)
def segs(x, y, z, S, k):
    m = 9.
    for i in range(len(S)):
        if max(min(abs(x - S[i, 0]), abs(x - S[i, 4])), min(abs(y - S[i, 1]), abs(y - S[i, 5]))) > .30: m = min(m, .24); continue
        m = smin(m, cap(x, y, z, S, i)[0], k)
    return m
@njit(**J)
def balls(x, y, z, S):
    m = 9.
    for i in range(len(S)): m = min(m, math.sqrt((x - S[i, 0]) ** 2 + (y - S[i, 1]) ** 2 + (z - S[i, 2]) ** 2) - S[i, 3])
    return m
@njit(**J)
def soma(x, y, z): return ell(x, y, z, .46, .42, .36) - .05 * (noise(x * 3, y * 3, z * 3) - .5)
@njit(**J)
def zc(x, y): return .10 + .03 * (noise(x * 5, y * 5, 2.) - .5) + .30 * ss(.30, .42, math.hypot(x / 1.05, y))  # дененің ашылған беті
@njit(**J)
def nuc(x, y, z): return math.sqrt((x + .02) ** 2 + (y - .01) ** 2 + (z - .09) ** 2)
@njit(**J)
def axc(x, y, z):  # аксон осіне дейін, x бойынша
    n = len(AX) - 1; u = 0.; i = 0; j = n
    while j - i > 1:
        k = (i + j) // 2
        if AX[k, 0] <= x: i = k
        else: j = k
    u = cl((x - AX[i, 0]) / (AX[j, 0] - AX[i, 0]), 0., 1.); return y - AX[i, 1] * (1 - u) - AX[j, 1] * u, z - AX[i, 2] * (1 - u) - AX[j, 2] * u
@njit(**J)
def mye(x):  # миелин буыны: −1..1, нөмірі
    for i in range(4):
        if MY[i, 0] - .03 < x < MY[i, 1] + .03: return (2 * x - MY[i, 0] - MY[i, 1]) / (MY[i, 1] - MY[i, 0]), i
    return 9., -1
@njit(**J)
def cax(x, y, z):
    u = (x - CS[0, 0]) / (CS[-1, 0] - CS[0, 0]); i = 0
    for k in range(len(CS) - 1):
        if CS[k, 0] <= x: i = k
    t = cl((x - CS[i, 0]) / (CS[i + 1, 0] - CS[i, 0]), 0., 1.); return y - CS[i, 1] * (1 - t) - CS[i + 1, 1] * t, z - CS[i, 2] * (1 - t) - CS[i + 1, 2] * t
@njit(**J)
def sdf(x, y, z, p):
    x = x * K; y = y * K; z = z * K
    if p == 0:
        d = smin(soma(x, y, z), segs(x, y, z, D, .035), .07); a = segs(x, y, z, AS, .012); d = smin(d, a, .03); d = smin(d, balls(x, y, z, BT), .012)
        if math.hypot(x, y) < .5:
            c = z - zc(x, y); d = smax(d, c, .008); n = nuc(x, y, z); d = min(d, max(n - .155, z - .125)); d = d + .012 * ss(.012, .0, abs(n - .165)) * ss(-.03, -.01, c); d = min(d, math.sqrt((x - .03) ** 2 + (y - .03) ** 2 + (z - .12) ** 2) - .046)
        return d / K
    if p == 1:
        u, i = mye(x)
        if i < 0: return .03
        a, b = axc(x, y, z); r = math.hypot(a, b); R_ = .135 * max(1e-3, 1 - abs(u) ** 7) ** .5 * (1 + .03 * math.sin(x * 21)) + .006; d = max(r - R_, .054 - r)
        if i == 1: d = smax(d, min(b - .004, .30 - u - .0 * a), .006)
        return max(d, (abs(u) - 1) * .2) * .8 / K
    if p == 2:
        d = math.sqrt((x - AC[0]) ** 2 + (y - AC[1]) ** 2 + (z - AC[2]) ** 2) - .125; d = smin(d, segs(x, y, z, A_, .02), .05); a, b = cax(x, y, z); r = math.hypot(a, b)
        for i in range(len(FT)): w = .17 + .05 * math.sin(math.atan2(a, b) * 3 + i); d = smin(d, max(abs(r - .128) - .016, abs(x - FT[i, 0]) - w, -b - .05 + .03 * math.sin(x * 20)), .03)
        return (d - .006 * noise(x * 14, y * 14, z * 14)) / K
    if p == 3: return (smin(math.sqrt((x - OC[0]) ** 2 + (y - OC[1]) ** 2 + (z - OC[2]) ** 2) - .15, segs(x, y, z, O_, .02), .06) - .01 * noise(x * 8, y * 8, z * 8)) / K
    if p == 4: return (smin(ell(x - MC[0], y - MC[1], z - MC[2], .12, .085, .08), segs(x, y, z, M_, .015), .04) - .006 * noise(x * 16, y * 16, z * 16)) / K
    a, b = cax(x, y, z); return max(abs(math.hypot(a, b) - .096) - .012, abs(x - 1.95) - 1.6) / K

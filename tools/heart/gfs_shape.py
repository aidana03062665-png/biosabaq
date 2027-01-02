# Шумақ сүзгісі (kreal.js → gfilter, g/gf): 0 тесікті эндотелий, 1 базальды мембрана, 2 жыртылған мембрана, 3 подоцит, 4 көрші подоциттің аяқшалары, 5–6 аяқшалары жайылған күйі. Сахнадан 2,2 есе кіші
import numpy as np, math
from numba import njit
from kit import *
from lvs_shape import chl
K = 2.2; DIV = 1.; COST = 6.; ZF = .75; W2 = 2.2
NM = {0: 'endo', 1: 'bm', 2: 'bmT', 3: 'pod', 4: 'pod2', 5: 'podE', 6: 'pod2E'}
BOX = {0: ((-1.03, .08, -.37), (1.03, .46, .37), .0062, 42000), 1: ((-1.03, .0, -.37), (1.03, .12, .37), .0066, 16000), 2: ((-1.03, -.02, -.37), (1.03, .14, .37), .0066, 18000), 3: ((-1.03, -.90, -.40), (1.03, .06, .40), .0066, 46000), 4: ((-1.03, -.46, -.50), (1.03, .06, .40), .0066, 26000)}
BOX[5] = BOX[3]; BOX[6] = BOX[4]
HO = np.array([[-2.2 + .22 + i * .33 + (j % 2) * .12, -.75 + .22 + j * .35] for i in range(13) for j in range(4)])
GA = np.array([[-1.15, .50, .20], [-.45, .55, .15], [.28, .48, .19], [.80, .56, .13]])
@njit(**J)
def ze(x, y): return .20 + .55 * ss(.72, 1.0, x) + .03 * math.sin(x * 5) * ss(1., .7, x)
def drop(c, n, p): return (n[:, 2] < -.8) & (p < 3)
@njit(**J)
def und(x, z): return .022 * math.sin(x * 2.3 + 1) + .014 * math.sin(z * 4 + x)
@njit(**J)
def hole(x, z, r):
    m = 9.
    for i in range(len(HO)):
        d = math.hypot(x - HO[i, 0], z - HO[i, 1]) - r * (1 + .18 * (h3(i, 2, 2) - .5))
        if d < m: m = d
    return m
EB = (1.45, .46, .62)
@njit(**J)
def enuc(x, y, z): return math.sqrt(((x - EB[0]) / .30) ** 2 + ((y - .56) / .125) ** 2 + ((z - EB[2]) / .30) ** 2)
@njit(**J)
def ebody(x, y, z): q = math.hypot((x - EB[0]) / .78, (z - EB[2]) / .62); return .30 * ss(1., .15, q)
@njit(**J)
def endo(x, y, z):
    u = und(x, z); b = ebody(x, y, z); h = hole(x, z, .098); tp = .455 + u + b - .020 * ss(.07, .0, h) * (1 - ss(.02, .1, b)); d = max(y - tp, .335 + u * .5 - y); d = smax(d, -(h if b < .05 else h + b), .030); f = (z - ze(x, y) + .010) * .8; rl = .010 * ss(.010, .022, -d); n = enuc(x, y, z); rl -= .018 * ss(1.02, .8, n)
    o = chl(x * 1.2, y * 1.5, z, 13.); rl -= .012 * ss(.32, .2, o) * ss(.025, .04, -d) * ss(1.1, 1.3, n); return max(smax(d, f + rl, .006), abs(x) - W2, -z - ZF)
@njit(**J)
def bmf(x, y, z, t):
    u = und(x, z) * .5; w = .006 * (noise(x * 16, y * 16, z * 16) - .5) + .008 * (noise(x * 34, y * 30, z * 34) - .5); d = max(y - .215 - u - w, .075 + u - y - w)
    if t:
        for i in range(4):
            a = math.atan2(z - GA[i, 1], x - GA[i, 0]); r = math.hypot(x - GA[i, 0], z - GA[i, 1]); g = r - GA[i, 2] * (1 + .28 * math.sin(a * 5 + i) * .6 + .22 * math.sin(a * 9 + 2 * i) + .25 * (noise(a * 6 + 9, float(i), y * 9) - .5)); d = smax(d - .020 * ss(.16, .0, g), -g, .02)
    return max(d, z - ZF - .004 * math.sin(y * 140), abs(x) - W2, -z - ZF)
AR = [(-1.55, -.60), (-.42, -.52), (.72, -.56), (1.72, -.66)]
ARM = np.vstack([chain([[-.25 + (x + .25) * .35, -1.14, .0, .19], [x * .78 - .03, -.90, .06, .165], [x, y, .0, .125]], 10) for x, y in AR])
FX = np.array([-2.07 + .2176 * i for i in range(20)])
ST = []; S2_ = []
for i in range(20):
    fx = FX[i]
    if i % 2 == 0:
        a = min(AR, key=lambda q: abs(q[0] - fx)); ST.append(chain([[a[0], a[1], 0, .085], [(a[0] * .45 + fx * .55), a[1] + .20, .10 * math.sin(i * 2.), .062], [fx, -.10, .06 * math.sin(i * 3.), .052]], 6))
    else: S2_.append(chain([[fx * .96, -.66, -.84, .085], [fx, -.46, -.72, .066], [fx, -.12, -.50, .054]], 6))
TR = chain([[-2.3, -.76, -.88, .13], [-1., -.68, -.86, .15], [.4, -.72, -.88, .16], [1.4, -.66, -.86, .14], [2.3, -.74, -.88, .12]], 16)
ST = np.vstack(ST); S2_ = np.vstack(S2_)
@njit(**J)
def tubes(x, y, z, S, k):
    d = 9.
    for i in range(len(S)):
        q = cap(x, y, z, S, i)[0]; d = smin(d, q, k) if q < d + k and d < q + k else min(d, q)
    return d
@njit(**J)
def foot(x, y, z, i, e):
    fx = FX[i] + .018 * math.sin(z * 7 + i * 2.); w = .078 + .012 * math.sin(z * 9 + i); l = .60
    if e: w = .060 + .060 * ss(.25, .6, noise(z * 2.2 + i, i * .7, 5.)) + .035
    u = und(x, z) * .5; t = cl(z + .02 * (i % 3 - 1), -l, l); d = math.sqrt((x - fx) ** 2 + (z - t) ** 2 + ((y + .012) * (1.1 if not e else 1.9)) ** 2) - w; return smax(d, y - .070 - u, .012) * .8
@njit(**J)
def feet(x, y, z, s, e):
    d = 9.; k = .012 if not e else .05; i0 = int((x + 2.07) / .2176)
    for i in range(max(0, i0 - 2), min(20, i0 + 4)):
        if i % 2 == s: q = foot(x, y, z, i, e); d = smin(d, q, k)
    return d
BC = (-.25, -1.27, -.05)
@njit(**J)
def bodyp(x, y, z): return ell(x - BC[0], y - BC[1], z - BC[2], .88, .50, .64) + .05 * (noise(x * 2.4, y * 2.4, z * 2.4) - .5)
ZC = .26
@njit(**J)
def pnuc(x, y, z): return math.sqrt(((x + .32) / .36) ** 2 + ((y + 1.25) / .25) ** 2 + ((z - .2) / .3) ** 2)
@njit(**J)
def org(x, y): return chl(x * 1.0, y * 1.5, 2., 8.5)
@njit(**J)
def erp(x, y): n = math.hypot((x + .32) / 1.3, (y + 1.25)); return abs(((n * 17 + 1.2 * noise(x * 4, y * 4, 1.)) % 1.) - .5)
@njit(**J)
def pod(x, y, z, e):
    b = bodyp(x, y, z); d = smin(b, tubes(x, y, z, ARM, .05), .14); rl = .022 * ss(.018, .04, -b); n = pnuc(x, y, .2)
    if -b > .04: rl -= .030 * ss(1.03, .8, n) + .022 * ss(.34, .22, org(x, y)) * ss(1.15, 1.35, n) * ss(.06, .09, -b) + .010 * ss(.28, .1, erp(x, y)) * ss(1.06, 1.14, n) * ss(1.9, 1.5, n)
    if y < -.70: d = smax(d, z - ZC + rl, .012)
    d = smin(d, tubes(x, y, z, ST, .03), .05); return max(smin(d, feet(x, y, z, 0, e), .03), abs(x) - W2)
@njit(**J)
def pod2(x, y, z, e): d = smin(tubes(x, y, z, S2_, .02), tubes(x, y, z, TR, .05), .08); return max(smin(d, feet(x, y, z, 1, e), .03), abs(x) - W2)
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K
    if p == 0: return endo(X, Y, Z) / K * .85
    if p < 3: return bmf(X, Y, Z, p == 2) / K * .8
    if p == 3 or p == 5: return pod(X, Y, Z, p == 5) / K * .85
    return pod2(X, Y, Z, p == 6) / K * .85

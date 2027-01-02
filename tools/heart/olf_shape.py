# Иіс сезу аймағы (head3.js → nose|smell): 0 эпителий мен дәнекер ұлпа, 1 торлы сүйек, 2 иіс сезу баданасы, 3/4 иіс сезу жасушалары (3 – қозатын түрі), 5 шумақша. Сахнадан 2,4 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 2.4; DIV = 1.; COST = 6.; NM = {0: 'tissue', 1: 'bone', 2: 'bulb', 3: 'neuA', 4: 'neuB', 5: 'glom'}; HX = np.array([-1.9, -.65, .65, 1.9]) / K
S0 = -1.05 / K; S1 = .02 / K; L1 = .42 / K; B1 = .84 / K; BX = 3.3 / K; C = .25 / K; GY = 1.40 / K
def neu(i):
    x = -2.55 + i * .73; ty = i % 4; hx = HX[i // 2] * K + (.055 if i % 2 else -.055); gx = HX[ty] * K; s = 1 if gx > hx else -1
    A = [(x, -1.03, .00, .050), (x + .01, -.92, .01, .030), (x, -.72, .01, .042), (x, -.60, .0, .115), (x, -.48, .0, .125), (x + .01, -.35, .0, .050), (x + .02, -.22, .0, .030), (x + (hx - x) * .30, .02, .0, .028), (hx, .36, .01, .028), (hx, .62, .0, .028), (hx, .88, .0, .028), (hx + (gx - hx) * .30, 1.01 + .02 * (i % 3), .03 + .02 * (i % 2), .028), (hx + (gx - hx) * .85, 1.06 + .02 * (i % 3), .03, .028), (gx + .02 * s, 1.20, .02, .034)]
    out = [chain([(a / K, b / K, c / K, r / K) for a, b, c, r in A], 90)]
    for j in range(8):
        a = (j - 3.5) * .24; L = .30 + .06 * ((j * 3) % 4) / 3; w = .05 * math.sin(j * 2.3 + i); out.append(chain([(p / K, q / K, c / K, r) for p, q, c, r in [(x, -1.04, .0, .0080), (x + L * .45 * math.sin(a), -1.04 - L * .45 * math.cos(a) , .03 * math.sin(j * 2.), .0072), (x + L * math.sin(a) + w, -1.04 - L * .9 * math.cos(a), .06 * math.sin(j * 2.), .0060)]], 9))
    return np.vstack(out)
NA = np.vstack([neu(0), neu(4)]); NB = np.vstack([neu(i) for i in (1, 2, 3, 5, 6, 7)]); NB_I = np.repeat(np.array([1, 2, 3, 5, 6, 7]), len(neu(1)))
BOX = {0: ((-BX - .02, S0 - .03, -.27), (BX + .02, L1 + .02, .05), .0068, 46000), 1: ((-BX - .02, L1 - .03, -.27), (BX + .02, B1 + .03, .03), .0062, 22000), 2: ((-BX, .92 / K, -.27), (BX, 2.30 / K, .05), .0074, 34000), 3: ((-1.16, -.60, -.06), (.35, .56, .07), .0040, 18000), 4: ((-.85, -.60, -.06), (1.16, .56, .07), .0040, 44000), 5: ((HX[0] - .12, GY - .12, -.10), (HX[0] + .12, GY + .12, .12), .0040, 7000)}
def drop(c, n, p): return ((p < 3) & ((n[:, 2] < -.6) | (c[:, 2] < -.255))) | ((p > 2) & (n[:, 2] < -.5))
@njit(**J)
def nd(x, y, z, A):  # ең жақын нейронға дейін
    m = 9.; k = 0
    for i in range(len(A)):
        if abs(y - A[i, 1]) > .12 or abs(x - A[i, 0]) > .12: continue
        d = cap(x, y, z, A, i)[0]
        if d < m: m = d; k = i
    return m, k
@njit(**J)
def sup(x, y):  # тіреуіш жасуша: нөмірі, ортасынан ауытқуы, шетіне дейін, биіктігі (0 – беті)
    h = (y - S0) / (S1 - S0); w = .010 * math.sin(h * 6. + 2.) + .008 * (noise(x * 4, y * 7, 1.) - .5); q = (x + w) / C; j = math.floor(q); return j, (q - j - .5) * 2, min(q - j, j + 1 - q) * C, h
@njit(**J)
def rnd_(j, k): return (j * .618 + k * .377) % 1.
@njit(**J)
def nucs(x, y):  # 1 тіреуіш, 2 басқа иіс сезу жасушалары, 3 негіздегі жасушалар
    j, u, e, h = sup(x, y); m = math.hypot(u / .50, (h - .24 - .05 * rnd_(j, 1)) / .075); t = 1
    for k in range(3):
        c = .46 + .135 * k + .05 * (rnd_(j, k + 2) - .5); d = math.hypot((u - .9 * (rnd_(j, k + 5) - .5)) / .40, (h - c) / .050)
        if d < m: m = d; t = 2
    v = (x / C * 1.6); i = math.floor(v); d = math.hypot((v - i - .5) / .34, (h - .935) / .036)
    if d < m: m = d; t = 3
    return m, t
AC = np.array([[-2.28, .20], [-.05, .20], [1.28, .22], [2.62, .19]]) / K
@njit(**J)
def gld(x, y):  # Боуман безі: шоғыр мен өзегі
    m = 9.; k = 0
    for i in range(len(AC)):
        for q in range(3):
            a = AC[i, 0] + (q - 1) * .062; b = AC[i, 1] + (.016 if q == 1 else -.006); d = math.hypot(x - a, y - b)
            if d < m: m = d; k = i * 3 + q
    dd = 9.
    for i in range(len(AC)):
        if y < AC[i, 1] and y > S0: dd = min(dd, abs(x - AC[i, 0] - .008 * math.sin(y * 24)))
    return m, k, dd
MC = np.array([[g + s * .19 / K, (1.84 + .03 * s) / K, g + s * .05 / K] for g in HX for s in (-1, 1)])
@njit(**J)
def mit(x, y):  # митралды жасушалар: денесі мен дендриті
    m = 9.
    for i in range(len(MC)):
        a, b, c = MC[i]; dx = x - a; dy = y - b; m = min(m, math.hypot(dx / 1., dy / 1.35) - .030 * (1 - .35 * ss(.0, .05, dy)))
        t = cl((b - y) / (b - 1.56 / K), 0., 1.); m = min(m, math.hypot(x - (a + (c - a) * t), y - (b + (1.56 / K - b) * t)) - .010); m = min(m, max(abs(x - a - .006 * math.sin(y * 40)) - .0055, b - y, y - b - .16))
    return m
@njit(**J)
def bulb(x, y): w = 3.16 / K; return (math.hypot(x / w, (y - 1.62 / K) / (.62 / K)) ** .8 - 1.) * .24
@njit(**J)
def sdf(x, y, z, p):
    if p == 3 or p == 4:
        m, k = nd(x, y, z, NA if p == 3 else NB); return m - .0012 * (noise(x * 60, y * 60, z * 60) - .5)
    if p == 5: r = math.sqrt((x - HX[0]) ** 2 + (y - GY) ** 2 + z * z); a, b = worley(x * 24, y * 24, z * 24); return r - .092 - .010 * (fbm(x * 14, y * 14, z * 14, 2) - .5) + .006 * ss(.16, .0, b - a)
    n = min(nd(x, y, z, NA)[0], nd(x, y, z, NB)[0]) if z > -.07 and p < 2 else 9.
    if p == 0:
        j, u, e, h = sup(x, y); zf = .003 * noise(x * 8, y * 8, 1.)
        if h < 1.: r = ss(1., .97, h); m, t = nucs(x, y); zf += r * (.008 * ss(.0, .016, e) - .006 + .008 * ss(1.1, .6, m))
        else: zf += .012 * (fbm(x * 9, y * 18, 2., 2) - .5)
        g, k, dd = gld(x, y)
        if y > S1 - .02: zf += .012 * ss(.034, .022, g) - .020 * ss(.012, .006, g)
        zf -= .006 * ss(.007, .003, dd); d = smax((S0 + .006 * u * u - y) * .8, z - zf, .008); d = smax(d, .005 - n, .006); return max(d, abs(x) - BX, y - L1, -.26 - z)
    if p == 1:
        d = max(abs(y - (L1 + B1) * .5) - (B1 - L1) * .5 + .012 + .012 * (noise(x * 7, y * 3, z * 7) - .5), z + .004, -z - .26, abs(x) - BX); h = 9.
        for i in range(4): h = min(h, math.hypot(x - HX[i], (z + .02) * .9))
        d = smax(d, .062 + .020 * abs(y - (L1 + B1) * .5) / .09 - h, .022); a, b = worley(x * 11, y * 15, z * 11); return smax(d, .030 - a / 13. + .012 * ss(.05, .02, abs(abs(y - (L1 + B1) * .5) - .07)), .006)
    b = bulb(x, y); zf = .003 * noise(x * 9, y * 9, 1.) + .004 * (fbm(x * 26, y * 26, 1., 2) - .5) + .016 * ss(.006, -.008, mit(x, y)); d = smax(b + .010 * (noise(x * 6, y * 6, z * 6) - .5), z - zf, .02); g = 9.
    for i in range(4): g = min(g, math.sqrt((x - HX[i]) ** 2 + (y - GY) ** 2 + z * z))
    return max(smax(d, .094 - g, .008), -.26 - z)

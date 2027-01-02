# Дәм бүршігі үлкейтілген (mouth|taste, 3-қадам): 0 эпителий, 1 рецептор, 2 тіреуіш жасушалар, 3 жүйке. Сахнадан 2,4 есе кіші
import numpy as np, math
from numba import njit
from kit import *
from epi import *
K = 2.4; DIV = 1.; COST = 6.; NM = {0: 'epi', 1: 'rec', 2: 'sup', 3: 'nerve'}; BX = 2.55; Y0 = -1.28; Y1 = 1.28
BOX = {0: ((-BX / K - .02, -2.42 / K, -.40), (BX / K + .02, 1.72 / K, .06), .0062, 52000), 1: ((-.50, -.60, -.20), (.50, .70, .16), .0046, 22000), 2: ((-.50, -.60, -.20), (.50, .62, .16), .0046, 18000), 3: ((-.45, -1.01, -.05), (.45, -.40, .12), .0044, 10000)}
def drop(c, n, p): return (n[:, 2] < -.6) | ((p == 0) & ((c[:, 2] < -.385) | (n[:, 1] < -.8)))
@njit(**J)
def W(y): h = cl((y - Y0) / (Y1 - Y0), 0., 1.); return .10 + 1.02 * math.sin(math.pi * h ** .88) ** .85 * (1 - .16 * h)
@njit(**J)
def cel(x, y):  # жасуша нөмірі −5..5, ортасы, жарты ені
    w = W(y); u = x / w * 5.5; u += .12 * math.sin(y * 5 + u * .8); j = math.floor(u + .5); j = cl(j, -5., 5.); return j, u - j, w / 11.
NV = np.vstack([chain([(a / K, b / K, c / K, r / K) for a, b, c, r in P], 40) for P in ([(0, -2.55, .0, .13), (-.03, -2.15, .02, .125), (-.14, -1.85, .04, .075), (-.45, -1.50, .05, .05), (-.52, -1.18, .10, .035), (-.42, -.98, .16, .02)], [(.02, -2.2, .03, .10), (.02, -1.8, .06, .075), (.0, -1.45, .08, .055), (.06, -1.12, .14, .035), (.02, -1.00, .18, .02)], [(.03, -2.15, .02, .11), (.16, -1.85, .04, .075), (.50, -1.52, .05, .05), (.56, -1.20, .10, .035), (.44, -1.00, .16, .02)])])
@njit(**J)
def pore(x, y): return math.hypot(x / (.13 + .10 * ss(1.35, 1.60, y)), max(0., 1.22 - y) / .2) - 1.
@njit(**J)
def top(x): return 1.58 + .03 * math.sin(x * 4) + .02 * math.sin(x * 11 + 1)
@njit(**J)
def base(x): return -1.42 - .10 * math.sin(x * 2.6 + 1.5) * ss(.6, 1.2, abs(x)) - .05 * math.sin(x * 7) * ss(.5, .9, abs(x))
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K
    if p == 3:
        m = 9.
        for i in range(len(NV)): m = min(m, cap(x, y, z, NV, i)[0])
        return m - .002 * (noise(x * 40, y * 20, z * 40) - .5)
    j, u, w = cel(X, Y); r = math.sqrt(X * X + Z * Z)
    if p == 1 or p == 2:
        o = int(abs(j)) % 2 == (0 if p == 1 else 1); q = abs(u) * 2 * w; lim = w * (1.02 if p == 1 else .98); zf = .05 + (1.9 * math.sqrt(max(0., 1 - (min(abs(u), .5) * 1.96) ** 2)) * w if o else -1.) + .05 * math.sin(j * 2.3); d = 9.
        if o: n = math.hypot(u / .30, (Y + .15 + .28 * math.sin(j * 2.1)) / .20); zf += .018 * ss(1.1, .6, n); d = max(smax((abs(u) - .5) * 2 * w * .9, (Z - zf) * .6, .02), Y0 - .06 - Y, Y - Y1, -Z - .4)
        if p == 1 and Y > 1.1:  # микробүрлер
            for i in range(-2, 3):
                a = .030 * i; k = cl((Y - 1.2) / .36, 0., 1.); c = a + 1.1 * a * k + .01 * math.sin(Y * 20 + i); d = min(d, max(math.hypot(X - c, Z - .06 - .03 * (i % 2)) - .021 * (1 - .3 * k), Y - 1.52 - .03 * (i % 2), 1.15 - Y))
        return d / K
    t = (top(X) - Y) / (top(X) - base(X)); d = (Y - top(X)) * .9; zf = .01 * noise(X * 3, Y * 3, 1.); a = abs(X) - W(Y) if Y0 - .1 < Y < Y1 else 9.
    if t < 1.: zf += .035 * ehgt(X * 2.5 + .6 * math.exp(-max(a, 0.) * 2) * Y, t, 8.) - .035
    else: zf += .040 * (fib(X, Y) - .5)
    d = smax(d, Z - zf, .02); d = smax(d, .03 - max(a, Y0 - .1 - Y, Y - Y1), .03) if a < 1. else d; d = smax(d, -max(pore(X, Y) * .13, 1.1 - Y), .03); m = 9.
    if Y < -1.0:
        for i in range(len(NV)): m = min(m, cap(x, y, z, NV, i)[0])
        d = smax(d, .012 - m * K, .02)
    return max(d, abs(X) - BX, -Y - 2.4, -Z - .93) / K

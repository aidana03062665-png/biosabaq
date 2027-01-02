# Бұлшықет ұлпалары (exc3.js → mtypes): 0 қаңқа (ms), 1 бірыңғай салалы (mm), 2 жүрек (mc) – әрқайсысы бөлек glb. Сахнадан 2 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 2.; DIV = 1.; COST = 6.; NM = {0: 'sk', 1: 'sm', 2: 'ca'}; BOX = {0: ((-1.06, -.76, -.53), (1.12, .76, .24), .0066, 90000), 1: ((-1.66, -.62, -.20), (1.66, .62, .20), .0064, 90000), 2: ((-1.06, -.68, -.19), (1.06, .68, .20), .0060, 70000)}
def drop(c, n, p): return ((p == 0) & ((n[:, 2] < -.45) | ((c[:, 2] < -.20) & (n[:, 2] < .1) & (c[:, 0] < .6) & (abs(c[:, 1]) < .55)))) | ((p > 0) & (n[:, 2] < -.5))
FB = np.array([[0, .74, 1.15], [0, -.74, 1.62], [0, 0, 1.38], [-.62, .37, 2.0], [-.62, -.37, 2.0], [-.62, 1.08, 2.0], [-.62, -1.08, 2.0]])  # z, y, қабығы ашылған жері
CA_ = [[(-2.15, 1.0, 0), (-.85, .92, 0)], [(-.85, .92, 0), (.45, 1.02, 0)], [(.45, 1.02, 0), (2.15, .90, 0)], [(-2.15, .05, .05), (-.55, -.02, .05)], [(-.55, -.02, .05), (.85, .06, .05)], [(.85, .06, .05), (2.15, -.02, .05)], [(-2.15, -.95, 0), (-.75, -1.0, 0)], [(-.75, -1.0, 0), (.55, -.92, 0)], [(.55, -.92, 0), (2.15, -1.0, 0)]]; BR = [[(-1.45, .92, 0), (-.70, .03, .05)], [(1.05, .95, 0), (.30, .03, .05)], [(-.10, -.02, .05), (-1.0, -.95, 0)], [(1.60, .0, .05), (.90, -.95, 0)]]
CA = np.array([[*a, .285, *b, .285] for a, b in CA_] + [[*a, .17, *b, .17] for a, b in BR], dtype=float)
NC = np.array([[(a[0] + b[0]) / 2 + .06 * (i % 3 - 1), (a[1] + b[1]) / 2, .0] for i, (a, b) in enumerate(CA_)])
g_ = np.random.default_rng(8); SM = []
for j in range(9):
    for i in range(3): SM.append([(i - 1) * 1.32 + [0, .75, .3, -.5, .55, -.2, .7, .1, -.6][j] + g_.uniform(-.06, .06), (j - 4) * .235, [0, .10, -.10][(j * 2 + i) % 3], g_.uniform(-.05, .05), g_.uniform(1.00, 1.14)])
SM = np.array(SM)
@njit(**J)
def fbr(x, y, z):  # ең жақын талшық: қашықтығы (осьтен), нөмірі
    m = 9.; k = 0
    for i in range(len(FB)):
        w = .022 * math.sin(x * 1.7 + i * 2.1); d = math.hypot(y - FB[i, 1] - w, z - FB[i, 0]) - .355 - .012 * math.sin(x * 3 + i) - .016 * (noise(x * 1.5, y * 3, z * 3 + i) - .5)
        if d < m: m = d; k = i
    return m, k
@njit(**J)
def lat(y, z):  # миофибрилдер торы: ең жақын таяқшаға дейін, нөмірі
    s = .092; r = math.floor(z / (s * .866) + .5); q = math.floor((y - r * .5 * s) / s + .5); return math.hypot(y - (q + r * .5) * s, z - r * s * .866) + (9. if math.hypot((q + r * .5) * s, r * s * .866) > .305 else 0.), q * 7. + r * 3.
@njit(**J)
def nucl(x, k, a): u = x * 1.25 + k * .37; i = math.floor(u); c = ((i * 2.4 + k * 1.3) % 2.2) - .4; return math.hypot((u - i - .5) / .145, (a - c) / .17)  # шеткі ядролар
CP = np.array([[.37, .30], [-.37, .31]])
@njit(**J)
def capl(x, y, z):  # талшық арасындағы қылтамыр
    m = 9.
    for i in range(2): m = min(m, math.hypot(y - CP[i, 0] - .035 * math.sin(x * 2.3 + i * 2) , z - CP[i, 1] + .07 - .03 * math.sin(x * 1.9 + i)) - .042)
    return m
@njit(**J)
def sk(x, y, z):
    d, k = fbr(x, y, z); a = math.atan2(y - FB[k, 1], z - FB[k, 0]); op = FB[k, 2] + .06 * math.sin(a * 3 + k) + .05 * (noise(a * 2, k * 3., 1.) - .5); w = .022 * math.sin(x * 1.7 + k * 2.1); r, n = lat(y - FB[k, 1] - w, z - FB[k, 0]); e = 2.06 + .10 * (noise(n * 3.7, k * 2., 1.) - .5) - (.0 if k < 3 else .04)
    q = d - .020 * ss(1.2, .6, nucl(x, k, a)) * (1 if a > -1.2 and a < 1.9 else 0); q = max(q, x - op, -x - 2.06) if k < 3 else max(q, x - e, -x - 2.06)
    if k < 3 and x > op - .3: q = min(q, max(r - .040 - .004 * math.cos(x * 48.), x - e))
    c = capl(x, y, z); return min(q, max(c, -x - 2.06, x - 2.02))
@njit(**J)
def smc(x, y, z):  # ұршық тәрізді жасуша: қашықтығы, нөмірі, осі бойымен −1..1
    m = 9.; k = 0; t = 0.
    for i in range(len(SM)):
        u = (x - SM[i, 0]) / SM[i, 4]
        if abs(u) > 1.05: continue
        w = SM[i, 1] + SM[i, 3] * u + .05 * math.sin(u * 2.6 + i); r = .170 * max(0., 1 - u * u) ** 1.15 + .004; d = math.hypot(y - w, z - SM[i, 2]) - r
        if d < m: m = d; k = i; t = u
    return m, k, t
@njit(**J)
def smn(x, y, z, k): w = SM[k, 1] + .05 * math.sin(k * 1.); u = (x - SM[k, 0]); return math.hypot(u / .25, (y - w - .012 * math.sin(u * 22)) / .050)
@njit(**J)
def cad(x, y, z):
    m = 9.; k = 0; h = 0.
    for i in range(len(CA)):
        ax = CA[i, 0]; ay = CA[i, 1]; az = CA[i, 2]; bx = CA[i, 4] - ax; by = CA[i, 5] - ay; bz = CA[i, 6] - az; l = bx * bx + by * by + bz * bz; t = cl(((x - ax) * bx + (y - ay) * by + (z - az) * bz) / l, 0., 1.); d = math.sqrt((x - ax - bx * t) ** 2 + (y - ay - by * t) ** 2 + (z - az - bz * t) ** 2) - CA[i, 3] * (1 + (.13 if i < 9 else .25) * abs(2 * t - 1) ** 3)
        if d < m: k = i; h = t
        m = smin(m, d, .10)
    return m, k, h
DX = np.array([[-.85, .92], [.45, 1.02], [-.55, -.02], [.85, .06], [-.75, -1.], [.55, -.92]])
@njit(**J)
def disc(x, y):  # қыстырма диск: сатылы сызық
    m = 9.
    for i in range(len(DX)):
        v = y - DX[i, 1]
        if abs(v) > .36: continue
        st = math.floor(v / .11 + .5); o = .055 * (1 if int(st) % 2 == 0 else -1); d = abs(x - DX[i, 0] - o - .010 * math.sin(v * 60)); f = abs(v / .11 - st) ; 
        if f > .42 and abs(x - DX[i, 0]) < .060: d = min(d, (.5 - f) * .11)
        m = min(m, d)
    return m
@njit(**J)
def canu(x, y): 
    m = 9.
    for i in range(len(NC)): m = min(m, math.hypot((x - NC[i, 0]) / .165, (y - NC[i, 1]) / .085))
    return m
@njit(**J)
def ccap(x, y, z): return min(math.hypot(y - .47 - .05 * math.sin(x * 2.6), z + .10), math.hypot(y + .48 + .05 * math.sin(x * 2.2 + 1), z + .10)) - .050
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K
    if p == 0: return sk(X, Y, Z) / K
    if p == 1:
        m, k, t = smc(X, Y, Z); m -= .016 * ss(1.15, .6, smn(X, Y, Z, k)) * (1. if Z > SM[k, 2] else 0.); return (m - .006 * (noise(X * 2, Y * 22, Z * 22) - .5)) / K
    m, k, h = cad(X, Y, Z); m = m - .020 * ss(1.15, .6, canu(X, Y)) * ss(.0, .1, Z) + .012 * ss(.014, .004, disc(X, Y)) + .006 * (noise(X * 2, Y * 16, Z * 16) - .5); return min(max(m, abs(X) - 2.06), max(ccap(X, Y, Z), abs(X) - 2.04)) / K

# Бас сүйек: әр сүйек бөлек, шеттері бір-біріне тісше болып кіретін жіктермен (joint3.js); өрістері skull_vox.py
import numpy as np, math, json
from numba import njit
from kit import *
DIV = 1.; COST = 6.; H = .0066; AX, AY, AZ = -.54, -.94, -.70; N = (164, 236, 232)
NM = dict(enumerate(['frontal', 'parL', 'parR', 'tempL', 'tempR', 'occ', 'sphen', 'zygL', 'zygR', 'maxL', 'maxR', 'nasal', 'mand']))
FU = np.fromfile('/tmp/h/skull_u.bin', np.float32).reshape(N); FM = np.fromfile('/tmp/h/skull_m.bin', np.float32).reshape((12,) + N); FJ = np.fromfile('/tmp/h/skull_j.bin', np.float32).reshape(N); FT = np.fromfile('/tmp/h/skull_t.bin', np.float32).reshape((2,) + N)
BB = json.load(open('/tmp/h/skull_bb.json'))['bb']; TR = [17000, 15000, 15000, 11000, 11000, 15000, 9000, 4000, 4000, 10000, 10000, 2000, 17000]
BOX = {p: (tuple(BB[p][0]), tuple(BB[p][1]), .0072 if p != 11 else .005, TR[p]) for p in range(13)}
@njit(**J)
def tri(F, x, y, z):
    u = cl((x - AX) / H, 0., 162.99); v = cl((y - AY) / H, 0., 234.99); w = cl((z - AZ) / H, 0., 230.99); i = int(u); j = int(v); k = int(w); u -= i; v -= j; w -= k; s = 0.
    for a in range(2):
        for b in range(2):
            for c in range(2): s += F[i + a, j + b, k + c] * (u if a else 1 - u) * (v if b else 1 - v) * (w if c else 1 - w)
    return s
@njit(**J)
def warp(x, y, z):  # жік ирегі: ми сауытында ірі, бет сүйектерінде ұсақ
    k = .006 + .030 * ss(-.28, -.05, y) * (.55 + .45 * ss(.0, .25, y)); f = 24.; g = 58.; return k * (2 * noise(x * f, y * f, z * f) - 1 + .7 * (2 * noise(x * g, y * g, z * g + 9) - 1)), k * (2 * noise(x * f + 31, y * f, z * f) - 1 + .7 * (2 * noise(x * g + 7, y * g, z * g) - 1)), k * (2 * noise(x * f, y * f + 57, z * f) - 1 + .7 * (2 * noise(x * g, y * g + 5, z * g) - 1))
@njit(**J)
def seam(x, y, z, p): a, b, c = warp(x, y, z); return tri(FM[p], x + a, y + b, z + c) * 1.1 + .0012
@njit(**J)
def teeth(x, y, z, lo): return tri(FT[lo], x, y, z)
@njit(**J)
def rough(x, y, z): return .0030 * (fbm(x * 9, y * 9, z * 9, 3) - .5)
@njit(**J)
def sdf(x, y, z, p):
    if p == 12: d = tri(FJ, x, y, z) + rough(x, y, z); t = teeth(x, y, z, 1) if y < -.60 else 9.; return min(smax(d, .003 - t, .004), t)
    d = tri(FU, x, y, z) + rough(x, y, z)
    if p == 9 or p == 10:
        t = teeth(x, y, z, 0) if y < -.43 else 9.
        if t < .08: d = min(smax(d, .003 - t, .004), t)
    return smax(d, seam(x, y, z, p), .004)

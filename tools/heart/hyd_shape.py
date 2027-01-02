# Гидра (micro3.js → hydra, g/hy): 0 денесі мен бүршігі (алды ашық: эктодерма, мезоглея, энтодерма), 1 түзу қармалауыш (JS иеді), 2 түйгіш жасуша, 3 олжаның (ұсақ шаян) жабыны. DIV .5: нүкте = сахна / 2
import numpy as np, math
from numba import njit
from kit import *
DIV = .5; COST = 4.; MINC = 60
NM = {0: 'ecto', 1: 'mes', 2: 'endo', 3: 'bud', 10: 'tent', 20: 'ncell', 21: 'ncap', 22: 'nnuc', 30: 'prey'}
BOX = {0: ((-.80, -1.26, -.36), (.36, .78, .36), .0062, 130000), 1: ((-.07, -.03, -.07), (.07, 1.13, .07), .0040, 11000), 2: ((-.86, -.48, -.40), (.76, .48, .16), .0062, 46000), 3: ((-.06, -.66, -.34), (.56, .66, .03), .0066, 30000)}
PY = np.array([-2.47, -2.40, -2.05, -1.6, -.9, -.1, .6, 1.0, 1.28, 1.42, 1.50]); PR = np.array([.42, .41, .27, .27, .37, .55, .61, .56, .40, .20, .10])
BU = np.array([-.2, .13, .45, .72, .88, .95]); BR = np.array([.15, .16, .21, .19, .10, .02]); BO = (-.42, -.78, 0.); BD = (-.813, .582)
@njit(**J)
def prof(u, A, B):  # Кэтмулл – Ром
    n = len(A)
    if u <= A[0]: return B[0]
    if u >= A[n - 1]: return B[n - 1]
    i = 0
    while u > A[i + 1]: i += 1
    h = A[i + 1] - A[i]; t = (u - A[i]) / h; m0 = (B[i + 1] - B[i - 1]) / (A[i + 1] - A[i - 1]) * h if i > 0 else B[1] - B[0]; m1 = (B[i + 2] - B[i]) / (A[i + 2] - A[i]) * h if i < n - 2 else B[i + 1] - B[i]
    return (2 * t ** 3 - 3 * t * t + 1) * B[i] + (t ** 3 - 2 * t * t + t) * m0 + (-2 * t ** 3 + 3 * t * t) * B[i + 1] + (t ** 3 - t * t) * m1
@njit(**J)
def bax(x, y): X = x - BO[0]; Y = y - BO[1]; return X * BD[0] + Y * BD[1], X * BD[1] - Y * BD[0]
@njit(**J)
def dep(x, y, z):  # (тереңдігі, қабырға қалыңдығы, бойлық орны, бүршік үлесі)
    r = prof(y, PY, PR); s = (prof(y + .01, PY, PR) - prof(y - .01, PY, PR)) * 50; a = max((math.hypot(x, z) - r) / math.sqrt(1 + min(s * s, 9.)), -2.46 - y, y - 1.5)
    u, v = bax(x, y); q = prof(u, BU, BR); s = (prof(u + .01, BU, BR) - prof(u - .01, BU, BR)) * 50; b = max((math.hypot(v, z) - q) / math.sqrt(1 + min(s * s, 9.)), -.2 - u, u - .95)
    h = cl(.5 + .5 * (a - b) / .09, 0., 1.); d = smin(a, b, .09); return -d, .035 + .245 * min(1., (r * (1 - h) + q * h) / .52), (u + 5 + .3 * v) if h > .5 else y + .22 * x, h
TS = []
for i, f in enumerate((0., .9, 1.57, 2.3, 3.14)):
    e = np.array([.582 * math.cos(f), .813 * math.cos(f), -math.sin(f)]); o = np.array([*BO]); b = np.array([*BD, 0]); P = [o + b * .80 + e * .07, o + b * .93 + e * .20, o + b * 1.03 + e * .32, o + b * (1.05 + .03 * i) + e * .46]
    for k in range(3): TS.append([*P[k], .046 - .009 * k, *P[k + 1], .037 - .009 * k])
TS = np.array(TS)
@njit(**J)
def bt(x, y, z):
    m = .2
    if x > -.7 or y < -.5: return m
    for i in range(len(TS)): m = smin(m, cap(x, y, z, TS, i)[0], .01)
    return m
@njit(**J)
def zc(x, y): return .03 + .75 * ss(1.02, 1.30, y) + .6 * ss(-1.95, -2.25, y)
@njit(**J)
def cells(s, n, k):  # бір қатар жасуша: (бөлікшесі 0..1, нөмірі)
    u = s * n; i = math.floor(u); a = i + .30 * (h3(int(i), k, 7) - .5); b = i + 1 + .30 * (h3(int(i) + 1, k, 7) - .5)
    if u < a: b = a; i -= 1; a = i + .30 * (h3(int(i), k, 7) - .5)
    elif u > b: a = b; i += 1; b = i + 1 + .30 * (h3(int(i) + 1, k, 7) - .5)
    return (u - a) / (b - a), int(i)
@njit(**J)
def body(x, y, z):
    t, W, s, h = dep(x, y, z); a, b = worley(x * 11, y * 11, z * 11); o = .020 * ss(.0, .45, b - a) - .010 + .012 * (noise(x * 24, y * 24, z * 24) - .5)
    d = -t - o
    if z < zc(x, y) + .1: q = t / W; f, i = cells(s + .02 * math.sin(q * 9 + s * 5), 7.5, 2); W += .045 * math.sin(3.14159 * f) ** .7 * W / .28 - .01
    d = smax(d, t - W, .012); d = max(d, -(math.hypot(x, z) - .036 - .03 * ss(1.3, 1.5, y)) if y > .9 else -9.)
    q = t / W; c = 0.
    if q < .37: f, i = cells(s + .012 * math.sin(q * 14), 15., 1); c = .020 * ss(0., .22, min(f, 1 - f)) - .010
    elif q < .45: c = .006
    else: f, i = cells(s + .02 * math.sin(q * 9 + s * 5), 7.5, 2); c = .024 * ss(0., .18, min(f, 1 - f)) - .012
    return min(smax(d, z - zc(x, y) - c, .010), bt(x, y, z))
@njit(**J)
def tR(y): return .084 * (1 - .56 * y / 2.2)
@njit(**J)
def tent(x, y, z):
    Y = cl(y, 0., 2.2); r = tR(Y); a = math.atan2(z, x); A, B = worley(a * 1.6, y * 15, 2.); R = r * (1 + .10 * math.sin(y * 34)) + .016 * ss(.42, .16, A)
    return math.sqrt(x * x + z * z + (y - Y) ** 2) - R
RT = np.array([[-.95, .22, -.05, .13, -1.55, .42, -.12, .035], [-1.0, -.18, -.05, .13, -1.62, -.30, -.10, .035], [-1.0, .02, -.25, .12, -1.5, .05, -.5, .03], [.84, .50, -.02, .055, 1.36, .80, .02, .022]])
@njit(**J)
def capE(x, y, z): return ell(x - .22, y, z, .70, .47, .44)
@njit(**J)
def nucE(x, y, z): return ell(x + .80, y - .02, z - .02, .17, .28, .22)
@njit(**J)
def ncel(x, y, z):
    o = ell(x, y, z, 1.16, .80, .70) - .03 * (noise(x * 4, y * 4, z * 4) - .5)
    for i in range(4): o = smin(o, cap(x, y, z, RT, i)[0], .10 if i < 3 else .04)
    c = capE(x, y, z); a, b = worley(x * 9, y * 9, z * 9); q = .05 + .030 * (noise(x * 7, y * 7, 1.) - .5) + .040 * ss(.44, .15, a)
    if y > .50 and x > .7: q += .5
    d = smax(o, z - q, .02); d = max(d, -(c - .030)); k = max(c, -(c + .060), z - .09); d = min(d, k); d = max(d, -(math.hypot(y, z) - .085) if x > .5 else -9.)
    return min(smax(d, -(nucE(x, y, z) - .02), .01), nucE(x, y, z) - .008 * noise(x * 30, y * 30, z * 30))
@njit(**J)
def skx(x, y, z): return x - .22 * y * y - .16 * z * z - .018 * (noise(y * 5, z * 5, 1.) - .5)  # беткейден тереңдігі
@njit(**J)
def prey(x, y, z):
    t = skx(x, y, z); b = .012 * ss(.02, .12, abs(noise(y * 2.6, z * 2.6, 8.) - .5)); m = max(-t - b, x - .98 - .05 * noise(y * 5, z * 5, 3.), abs(y) - 1.18, -.60 - z); c = .0
    if .15 < t < .34: f, i = cells(y + .02 * math.sin(t * 20), 6., 4); c = .024 * ss(0., .2, min(f, 1 - f)) - .01
    elif t > .36: c = .030 * math.sin(y * 9 + 46 * t + 1.5 * noise(y * 3, t * 3, 2.))
    return smax(m, z + .03 - c, .014)
@njit(**J)
def sdf(x, y, z, p): X = x * 2; Y = y * 2; Z = z * 2; d = body(X, Y, Z) if p == 0 else tent(X, Y, Z) if p == 1 else ncel(X, Y, Z) if p == 2 else prey(X, Y, Z); return max(-.03, d * .42)

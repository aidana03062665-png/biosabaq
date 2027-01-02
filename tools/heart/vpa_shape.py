# Жиекті бүртіктің кесіндісі (mouth|taste, 2-қадам): эпителий, жыра қабырғасындағы дәм бүршіктері, сілекей безі, жүйке. Сахнадан 2,4 есе кіші
import numpy as np, math
from numba import njit
from kit import *
from epi import *
K = 2.4; DIV = 1.; COST = 6.; NM = {0: 'block'}; BX = 3.1; BOX = {0: ((-BX / K - .02, -2.02 / K, -.40), (BX / K + .02, .92 / K, .06), .0062, 76000)}
def drop(c, n, p): return (n[:, 2] < -.6) | (c[:, 2] < -.385) | (n[:, 1] < -.8)
BU = np.array([[s * r, y, s * t] for s in (-1., 1.) for r, t in ((.845, 1.), (1.375, -1.)) for y in (.40, .07, -.26)])
@njit(**J)
def top(x):
    a = abs(x); w = .035 * math.sin(x * 9) + .02 * math.sin(x * 17 + 1)
    return .75 + w if a < 1.1 else .68 + w + .06 * ss(1.3, 1.6, a) * abs(math.sin(x * 6.5))
@njit(**J)
def surf(x, y):  # бетіне дейін (теріс – ішінде)
    a = abs(x); w = .018 * math.sin(y * 11 + x); tr = max(abs(a - 1.11) - .115 - w - .05 * ss(.45, .8, y), -.64 - y); d = smax(y - top(x), -tr, .10); return d
@njit(**J)
def nerv(x, y):  # жүйке: негізінен бүршіктерге тармақталады
    a = abs(x); m = 9.
    for c in range(3):
        yb = .40 - .33 * c; t = cl((y + 2.) / (yb + 2.), 0., 1.); xc = .16 + .03 * c + .50 * t ** (2.2 + .5 * c); 
        if y < yb: m = min(m, abs(a - xc - .02 * math.sin(y * 9 + c)) - (.030 - .012 * t))
    yb = -.30; t = cl((y + 2.) / 1.7, 0., 1.); xc = 2.05 - .50 * t ** 2.4
    if y < yb: m = min(m, abs(a - xc - .03 * math.sin(y * 8)) - .030 + .010 * t)
    return m
AC = np.array([[s * a, b] for s in (-1., 1.) for a, b in ((.98, -1.28), (1.16, -1.34), (1.33, -1.27), (1.06, -1.48), (1.26, -1.50), (1.45, -1.43), (.90, -1.45))])
@njit(**J)
def gl(x, y):
    m = 9.; k = 0
    for i in range(len(AC)):
        d = math.hypot(x - AC[i, 0], y - AC[i, 1])
        if d < m: m = d; k = i
    u = abs(abs(x) - 1.13 - .03 * math.sin(y * 7)) if -1.28 < y < -.60 else 9.; return m, k, u
@njit(**J)
def bud(x, y):  # жақын бүршік: ішкі координаталар (бойымен 0 саңылау…1, көлденең −1..1), пішіні
    m = 9.; k = 0
    for i in range(len(BU)):
        d = math.hypot((x - BU[i, 0]) / .150, (y - BU[i, 1]) / .118)
        if d < m: m = d; k = i
    return m, (x - BU[k, 0]) * BU[k, 2] / .150, (y - BU[k, 1]) / .118
@njit(**J)
def dep(x, y):  # эпителий тереңдігі 0..1
    a = abs(x); s = -surf(x, y); th = .24 + .05 * math.sin(x * 15 + 1.) * ss(.5, .7, y) + .06 * ss(.0, .1, abs(a - 1.1) - .30) * ss(.4, .6, y); return s / th
@njit(**J)
def SX(X, Y): w = ss(.62, .42, Y) * ss(-.72, -.60, Y) * ss(1.75, 1.5, abs(X)); return (X * (1 - w) + Y * w) * 9.
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K; d = surf(X, Y); t = dep(X, Y); zf = .01 * noise(X * 3, Y * 3, 1.); m, u, v = bud(X, Y)
    if t < 1.: zf += .012 * ehgt(SX(X, Y), t, 5.) - .012
    else: zf += .030 * (fib(X, Y) - .5)
    zf = zf * ss(.9, 1.1, m) + .045 * math.sqrt(max(0., 1.1 - m * m)) * ss(1.05, .95, m); n = nerv(X, Y)
    if t > 1.: zf += .035 * ss(.02, -.02, n)
    g, k, q = gl(X, Y); zf += .030 * ss(.095, .07, g) - .05 * ss(.03, .018, g) - .05 * ss(.028, .018, q); return max(smax(d * .8, Z - zf, .012), abs(X) - BX, -Y - 2., -Z - .93) / K

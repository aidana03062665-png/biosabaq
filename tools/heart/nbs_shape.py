# Нәрестенің бас сүйегі: skull_* өрістерінен, беті кіші, маңдайы екі бөлік, жіктері ашық, екі еңбегі бар (joint3.js)
import numpy as np, math
from numba import njit
from kit import *
import skull_shape as K
from skull_shape import tri, FU, FM, FJ, FT
FC = np.fromfile('/tmp/h/skull_c.bin', np.float32).reshape(K.N)
DIV = 1.; COST = 6.; NM = {0: 'skull', 1: 'memb', 2: 'mand'}
BOX = {0: ((-.50, -.56, -.72), (.50, .60, .72), .0078, 76000), 1: ((-.50, -.30, -.72), (.50, .60, .60), .0078, 20000), 2: ((-.42, -.66, -.05), (.42, -.10, .66), .0072, 12000)}
BR = (.499, .211); LA = (.202, -.588)
@njit(**J)
def src(x, y, z):
    k = ss(-.06, -.34, y); s = 1. + .34 * k; f = ss(.25, .55, z) * ss(.25, -.05, y); return x * s, (-.08 + (y + .08) * 1.62 if y < -.08 else y), .05 + (z - .05) * (1. + .10 * k) - .035 * ss(.0, .25, y) * ss(.30, .55, z)
@njit(**J)
def gap(x, y, z):  # жіктер мен еңбектерге дейінгі қашықтық (теріс – жарғақ)
    w = .012 * (noise(x * 16, y * 16, z * 16) - .5) + .010 * (noise(x * 44, y * 44, z * 44) - .5); a = tri(FM[1], x, y, z); b = tri(FM[2], x, y, z); d = 9.
    o = max(a, b)  # төбе сүйектері арасы мен шеттері
    d = min(abs(a), abs(b)) if y > -.10 else 9.
    if a > .0 and b > 0.: d = min(a, b)
    if z > .18 and y > .02: d = min(d, abs(x) * .9 + .03 * ss(.14, .02, y))
    g = d - .016 * ss(-.12, .12, y)
    dz = z - BR[1]; dy = y - BR[0]; l = math.hypot(dz, dy) * (1 if dz > 0 else -1); f1 = (abs(x) / .135 + abs(l - .02) / (.20 if l > .02 else .13) - 1.) * .085
    dz = z - LA[1]; dy = y - LA[0]; l = math.hypot(dz, dy); f2 = (abs(x) / .07 + l / .07 - 1.) * .05; return smin(smin(g, f1, .03), f2, .02) + w
@njit(**J)
def sdf(x, y, z, p):
    if p == 2:  # тіссіз жақ жоғары көтеріліп жабылған
        v = y + .36; w = z - .06; a, b, c = src(x, v * .966 - w * .259 - .36, w * .966 + v * .259 + .06); d = tri(FJ, a, b, c); t = tri(FT[1], a, b, c); return smin(d, max(t, b + .735), .02) * .62 - .003
    a, b, c = src(x, y, z)
    u = tri(FU, a, b, c); g = gap(a, b, c)
    if p == 0:
        t = tri(FT[0], a, b, c) if b < -.43 else 9.; u = smin(u, max(t, -.545 - b), .02) - .003; return smax(u * .72, -g, .012)
    return smax(smax(tri(FC, a, b, c) + .010, g - .016, .01), -y - .25, .01) * .8

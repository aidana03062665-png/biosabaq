import numpy as np, math
from numba import njit
from kit import *
from lar_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c): return .016 * fbm(x * 7, y * 7, z * 7, 3) + .006 * fbm(x * 26, y * 26, z * 26, 2)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 1.2, y * 1.2, z * 1.2, 3); G = fbm(x * 5, y * 5, z * 5, 2); q = mixc((.60, .27, .24), (.80, .48, .42), .55 * F + .45 * G); v = max(0., veins(x, y, z, 1.5, 2.2) - .15)
    if p == 1: return mixc(mixc((.68, .36, .32), (.85, .57, .50), .5 * F + .5 * G), (.50, .12, .12), .5 * v)
    e = leaf(x, y, z); q = mixc(q, mixc((.80, .56, .46), (.90, .72, .60), G), ss(.06, .0, e) * .85); q = mixc(q, (.52, .12, .12), (.62 if e < .03 else .5) * v)
    r = math.hypot(x / 2.42, (y - .12) / 2.58); q = mixc(q, (.84, .60, .52), .5 * ss(.05, .0, many(abs(x), y, z, AE)))
    if z < -.5: q = mixc(q, (.84, .74, .66), .55 * ss(.1, .9, .5 + .5 * math.cos(z * 6.2832 / .46)) * ss(-.85, -.45, y))
    if y > 2.05 and z > 0: a, b = worley(x * 4.2, y * 4.2, z * 4.2); q = mixc(q, (.86, .58, .52), .6 * (1 - ss(.1, .5, a)))
    return mixc(q, (.10, .03, .03), ss(-1.9, -2.9, z) * .93)
shade = mk_shade(sdf, col, hgt, iscut, True)

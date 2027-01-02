import numpy as np, math
from numba import njit
from kit import *
from skull_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def edge(x, y, z, p):  # ашылған жік беті: сүйектің ішінде, шекарада
    if p == 12: return 0.
    return ss(-.004, -.0005, seam(x, y, z, p)) * ss(-.002, -.009, tri(FU, x, y, z))
@njit(**J)
def tooth(x, y, z, p):
    if p not in (9, 10, 12): return 9.
    return teeth(x, y, z, 1 if p == 12 else 0)
@njit(**J)
def hgt(x, y, z, p, c):
    t = tooth(x, y, z, p)
    if t < .003: return .0007 * noise(x * 60, y * 200, z * 60)
    e = edge(x, y, z, p)
    if e > .5: a, b = worley(x * 70, y * 70, z * 70); return .009 * ss(.0, .5, a)
    a, b = worley(x * 52, y * 52, z * 52); pit = ss(.16, .04, a) * ss(.5, .62, fbm(x * 6, y * 6, z * 6, 2)); v = veins(x * 2.6, y * 2.6, z * 2.6, 2., 2.5); return .0020 * fbm(x * 40, y * 40, z * 40, 3) - .0035 * pit - .0006 * max(0., v - .25) + (.0020 * noise(x * 90, y * 24, z * 24) if y > -.3 else .0015 * noise(x * 30, y * 70, z * 30))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 7, y * 7, z * 7, 3); G = fbm(x * 34, y * 34, z * 34, 2); t = tooth(x, y, z, p)
    if t < .003:
        cy = -.60 if p != 12 else -.69; k = ss(.03, .0, (y - cy) if p != 12 else (cy - y)); q = mixc((.80, .68, .48), (.90, .87, .79), k); return mixc(q, (.66, .50, .32), .45 * ss(-.012, .002, t) * 0. + .25 * G)
    q = mixc((.70, .57, .40), (.93, .87, .75), .25 + .45 * F + .30 * G); q = mixc(q, (.62, .44, .28), .40 * ss(.52, .75, fbm(x * 3.5, y * 3.5, z * 3.5 + 4, 3)))
    if p == 12: return mixc(q, (.66, .46, .33), .5 * ss(.014, .003, t))
    if t < .02: q = mixc(q, (.66, .46, .33), .5 * ss(.016, .003, t))
    s = seam(x, y, z, p); q = mixc(q, (.46, .28, .17), .75 * ss(-.012, -.001, s)); e = edge(x, y, z, p)
    if e > .02: a, b = worley(x * 70, y * 70, z * 70); dp = mixc((.42, .15, .11), (.82, .66, .48), ss(.05, .32, b - a)); u = tri(FU, x, y, z); dp = mixc(dp, (.90, .82, .68), ss(-.016, -.009, u)); q = mixc(q, dp, e)
    return q
shade = mk_shade(sdf, col, hgt, iscut, False)

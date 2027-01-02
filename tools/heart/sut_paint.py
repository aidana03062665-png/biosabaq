import numpy as np, math
from numba import njit
from kit import *
from sut_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 2: s = sut(x, y, z); return .004 * noise(s * 30, y * 110, z * 70) + .003 * fbm(x * 30, y * 30, z * 30, 2)
    return .0022 * fbm(x * 24, y * 24, z * 24, 4) + .0012 * noise(x * 20, y * 90, z * 20) - .0007 * max(0., veins(x * 3, y * 3, 1., 2., 2.5) - .25)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 7, y * 7, z * 7, 3); G = fbm(x * 28, y * 28, z * 28, 2); d, h = slab(x, y, z); s = sut(x, y, z)
    if p == 2: q = mixc((.58, .20, .17), (.86, .62, .52), noise(s * 30, y * 110, z * 70)); return mixc(q, (.46, .08, .09), .7 * max(0., veins(x * 5, y * 5, z * 5, 2., 2.5) - .15))
    q = mixc((.72, .60, .43), (.94, .88, .76), .25 + .45 * F + .3 * G); q = mixc(q, (.58, .38, .26), .55 * ss(.045, .012, abs(s)) * ss(.06, .0, h)); q = mixc(q, (.66, .48, .32), .35 * ss(.5, .75, fbm(x * 3, y * 3, 4., 3)))
    if h > .066 and h < .236 and dip(x, y, z) < .004: a, b = worley(x * 60, y * 60, z * 60); q = mixc((.38, .09, .08), (.70, .30, .22), ss(.05, .3, b - a))
    return q
shade = mk_shade(sdf, col, hgt, iscut, True)

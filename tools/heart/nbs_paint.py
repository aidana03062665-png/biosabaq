import numpy as np, math
from numba import njit
from kit import *
from nbs_shape import *
from paint import mixc, veins
OC = np.array([(-.40, .22, -.15), (.40, .22, -.15), (-.20, .17, .58), (.20, .17, .58), (0., -.15, -.62)])
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def ray(x, y, z):  # сүйектену орталықтарынан тарайтын сәулелер
    m = 9.; j = 0
    for i in range(5):
        d = (x - OC[i, 0]) ** 2 + (y - OC[i, 1]) ** 2 + (z - OC[i, 2]) ** 2
        if d < m: m = d; j = i
    r = math.sqrt(m) + 1e-5; a = (x - OC[j, 0]) / r; b = (y - OC[j, 1]) / r; c = (z - OC[j, 2]) / r; return noise(a * 26, b * 26, c * 26 + r * 5), r
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 1: return .0022 * fbm(x * 30, y * 30, z * 30, 3) + .0030 * max(0., veins(x * 4, y * 4, z * 4, 2., 2.5) - .2)
    n, r = ray(x, y, z); return .0016 * fbm(x * 34, y * 34, z * 34, 3) + (.0042 * n * ss(.06, .30, r) if y > -.1 else 0.)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 7, y * 7, z * 7, 3); G = fbm(x * 30, y * 30, z * 30, 2)
    if p == 1: q = mixc((.62, .30, .27), (.84, .58, .52), .5 * F + .5 * G); return mixc(q, (.42, .12, .18), .75 * max(0., veins(x * 4, y * 4, z * 4, 2., 2.5) - .1))
    n, r = ray(x, y, z); q = mixc((.76, .62, .46), (.95, .89, .78), .25 + .35 * F + .2 * G + .2 * n)
    if p == 2: return q
    a, b, d = src(x, y, z); g = gap(a, b, d); return mixc(q, (.70, .40, .32), .65 * ss(.050, .004, g) * (.6 + .4 * n))
shade = mk_shade(sdf, col, hgt, iscut, False)

import numpy as np, math
from numba import njit, prange
from kit import *
from hw_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def flow(x, y, z): return x * .55 + y * .75 + .25 * fbm(x * 3, y * 3, z * 3, 2)  # бұлшықет талшықтарының бағыты (қиғаш)
@njit(**J)
def hgt(x, y, z, p, c):
    if p: return .0014 * fbm(x * 34, y * 34, z * 34, 2) + .0014 * veins(x, y, z, 7., 2.)
    f = flow(x, y, z); return .0048 * (1 - abs(2 * noise(f * 22, (x - y) * 2.5, z * 3) - 1)) * ss(.2, -.1, y) + .0026 * veins(x, y, z, 4., 3.) + .0014 * fbm(x * 30, y * 30, z * 30, 2)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 6, y * 6, z * 6, 3); g = noise(x * 70, y * 70, z * 70)
    if p == 1: q = mixc((.52, .26, .21), (.68, .46, .38), F); q = mixc(q, (.36, .10, .09), .20 * veins(x, y, z, 6., 8.)); return mixc(q, (.80, .64, .54), .45 * ss(.5, .75, F + .2 * (g - .5)))
    if p == 2: q = mixc((.33, .38, .46), (.52, .53, .56), F); q = mixc(q, (.20, .23, .36), .20 * veins(x, y, z, 6., 4.)); q = mixc(q, (.48, .24, .22), .14 * veins(x, y, z, 9., 2.)); q = mixc(q, (.66, .60, .56), .35 * ss(.5, .75, F)); return mixc(q, (.50, .27, .23), ss(.20, .0, y + .15 * (F - .5)))
    if p == 3: return mixc((.46, .13, .11), (.62, .28, .22), F)
    if p == 4: return mixc((.22, .26, .38), (.36, .39, .48), F)
    s = min(tubes(x, y, z, SVC, 0.), tubes(x, y, z, IVC, 0.)); pv = tubes(x, y, z, PVN, 0.); d, a = mass(x, y, z)
    f = flow(x, y, z); st = noise(f * 22, (x - y) * 2.5, z * 3); mu = mixc((.37, .16, .14), (.55, .31, .26), .5 * F + .5 * st); at = mixc((.49, .25, .21), (.65, .43, .36), F); q = mixc(mu, at, ss(-.02, .04, d - a)); au = aur(x, y, z); q = mixc(q, mixc((.42, .15, .14), (.60, .32, .27), F), ss(.02, .0, au))
    gr = groove(x, y, z); w1, w2 = worley(x * 20, y * 20, z * 20); fa = mixc((.70, .56, .36), (.84, .74, .54), ss(.7, .1, w1)); k = ss(.085, .030, gr + .05 * (F - .5)); pt = ss(.60, .68, fbm(x * 3.2, y * 3.2, z * 3.2 + 5, 3) + .06 * math.exp(-((x - .25) / .2) ** 2)); q = mixc(q, fa, .88 * max(k, .75 * pt * ss(.3, .0, y)) * ss(-.0, .02, au))
    v = veins(x, y, z, 4., 3.); q = mixc(q, (.44, .09, .08) if noise(x * 2, y * 2, z * 2 + 7) > .5 else (.24, .25, .38), .55 * v); q = mixc(q, (.50, .16, .14), .35 * veins(x, y, z, 9., 5.)); q = mixc(q, (.74, .55, .48), .16 * ss(.55, .8, fbm(x * 8, y * 8, z * 8 + 2, 2)))
    if s < .03: q = mixc(q, mixc(mixc((.33, .38, .46), (.50, .52, .56), F), (.20, .23, .36), .4 * veins(x, y, z, 6., 1.)), ss(.03, .0, s))
    if pv < .03: q = mixc(q, mixc((.54, .22, .18), (.66, .38, .32), F), ss(.03, .0, pv))
    return q
shade = mk_shade(sdf, col, hgt, iscut)

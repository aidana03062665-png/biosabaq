import numpy as np, math
from numba import njit, prange
from kit import *
from lung_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p):  # 1 кесінді беті, 0 сырты
    if p == 0 and gz > .55 and z > ZC - .05 and lung(x, y, z) < -.008: return 1.
    if p == 5 and gz > .8 and z > ZC - .01: return 1.
    return 0.
@njit(**J)
def cells(x, y, z, s): a, b = worley(x * s, y * s, z * s); return b - a
@njit(**J)
def pores(x, y):  # кеуекті ұлпа: ірі және ұсақ саңылаулар
    a, b = worley(x * 62, y * 62, 3.); c, d = worley(x * 125, y * 125, 7.); e, f = worley(x * 27, y * 27, 5.); q = .5 + .5 * noise(x * 15, y * 15, 2.)
    return max(max(ss(.42, .18, a) * q, .7 * ss(.45, .2, c)), .9 * ss(.20, .08, e))
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 1: return .0010 * fbm(x * 50, y * 50, z * 50, 2)
    if p == 2 or p == 3: return .0014 * fbm(x * 40, y * 40, z * 40, 2)
    if p == 5: return .0025 * (1 - abs(2 * noise(math.atan2(z + .02, x * .5 - (.3 if x > 0 else -.3)) * 26, y * 4, 1.) - 1)) if c == 0. else .002 * noise(x * 60, y * 60, 1.)
    if c == 1.: return -.0042 * pores(x, y) + .0012 * noise(x * 180, y * 180, 1.) + .0016 * ss(.10, .0, cells(x, y, 1., 7.5))
    e = cells(x, y, z, 17.); return -.0009 * ss(.10, .0, e) + .0006 * ss(.0, .5, e) + .0012 * fbm(x * 34, y * 34, z * 34, 2) - .0008 * ss(.16, .0, cells(x, y, z, 44.))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 5, y * 5, z * 5, 3); g = noise(x * 90, y * 90, z * 90)
    if p == 1:
        q = mixc((.74, .56, .49), (.84, .70, .61), F); r = 0.
        if y > .40 and abs(x) < .2: r = (.5 - .5 * math.cos(y * 88.)) * ss(-.10, .0, z + .03)
        elif abs(x) < .46 and y > -.12: r = (.5 - .5 * math.cos((abs(x) * .75 - y) * 92.)) * .9
        q = mixc(q, (.66, .36, .32), .55 * ss(.35, .05, r) * (1. if (abs(x) < .46 and y > -.12) else 0.)); q = mixc(q, (.90, .84, .75), .85 * ss(.35, .75, r)); q = mixc(q, (.58, .24, .21), .35 * veins(x, y, z, 9., 3.))
        if y > 1.30 and y < 1.497 and math.sqrt(x * x + (z + .025) ** 2) < .072: q = (.60, .32, .29)
        return q
    if p == 2: q = mixc((.25, .30, .41), (.42, .46, .54), F); q = mixc(q, (.16, .19, .31), .4 * veins(x, y, z, 8., 2.)); return q
    if p == 3: q = mixc((.52, .18, .15), (.64, .31, .25), F); q = mixc(q, (.34, .08, .07), .4 * veins(x, y, z, 9., 4.)); return q
    if p == 5:
        a = math.sqrt((abs(x) - .30) ** 2 * .8 + (z + .02) ** 2 * 1.6); s = noise(math.atan2(z + .02, x * .5 - (.3 if x > 0 else -.3)) * 26, y * 4, 1.); q = mixc((.42, .15, .13), (.60, .28, .23), s); q = mixc(q, (.78, .68, .58), .8 * ss(.34, .20, a + .06 * (F - .5)) * (1 - c)); return q
    if c == 1.:
        d = lung(x, y, z); h = pores(x, y); q = mixc((.66, .37, .34), (.80, .55, .50), F * .75 + .25 * g); q = mixc(q, (.58, .24, .22), .5 * ss(.55, .8, fbm(x * 3, y * 3, 2., 3))); q = mixc(q, (.34, .12, .12), .85 * h)
        q = mixc(q, (.84, .66, .60), .45 * ss(.09, .01, cells(x, y, 1., 7.5))); a, b = worley(x * 17, y * 17, 9.); q = mixc(q, (.44, .08, .08) if noise(x * 17, y * 17, 4.) > .5 else (.24, .26, .38), .8 * ss(.13, .07, a)); q = mixc(q, (.86, .71, .64), .8 * ss(-.024, -.012, d)); return q
    e = cells(x, y, z, 17.); q = mixc((.62, .39, .37), (.76, .55, .50), F); q = mixc(q, (.55, .28, .29), .5 * ss(.5, .8, fbm(x * 2.2, y * 2.2, z * 2.2 + 3, 3))); q = mixc(q, (.84, .63, .57), .35 * ss(.5, .75, noise(x * 11, y * 11, z * 11)))
    q = mixc(q, (.36, .19, .22), .50 * ss(.075, .0, e) * (.25 + .75 * ss(.3, .7, noise(x * 4, y * 4, z * 4)))); q = mixc(q, (.52, .24, .24), .30 * ss(.14, .0, cells(x, y, z, 44.))); q = mixc(q, (.30, .17, .20), .35 * ss(.72, .86, noise(x * 24, y * 24, z * 24))); q = mixc(q, (.52, .16, .16), .3 * veins(x, y, z, 5., 3.))
    return mixc(q, (.34, .14, .15), .6 * ss(.05, .012, fiss(x, y, z)))
shade = mk_shade(sdf, col, hgt, iscut)

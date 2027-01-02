import numpy as np, math
from numba import njit
from kit import *
from tooth_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if z > -.012 and gz > .6 else 0.
@njit(**J)
def zn(x, y): nk = .105 + .01 * math.sin(x * 9); return nk, (.078 * ss(nk, nk + .12, y) + .012 * ss(nk, nk + .02, y)) if y > nk else 0.
@njit(**J)
def tang(x, y): e = .006; gx = d2(x + e, y) - d2(x - e, y); gy = d2(x, y + e) - d2(x, y - e); l = math.hypot(gx, gy) + 1e-5; return -gy / l * x + gx / l * y
@njit(**J)
def gfib(x, y): return noise((x * .8 + y * .6) * 22 + 2 * noise(x * 8, y * 8, 1.), (y * .8 - x * .6) * 100, 2.)
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 0:
        if not c: k = ss(.07, .15, y); return .0015 * k * fbm(x * 16, y * 16, z * 16, 3) + .003 * (1 - k) * fbm(x * 30, y * 12, z * 30, 3)
        d = d2(x, y); nk, en = zn(x, y); return .0006 * noise(tang(x, y) * 160, d * 30, 1.) * (1. if d > en else .4) - .003 * ss(.006, .0, abs(d - en)) * (1. if y > nk else 0.)
    lo = 0. if p == 1 else 1.; b = btop(x, lo)
    if y > b: return .0030 * gfib(x, y) if c else .0035 * worley(x * 40, y * 40, z * 40)[0] + .003 * fbm(x * 14, y * 14, z * 14, 2)
    return .0016 * fbm(x * 30, y * 30, z * 30, 3) + (.0012 * noise(x * 14, y * 110, 4.) if c else 0.)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 9, y * 9, z * 9, 3); G = fbm(x * 30, y * 30, z * 30, 2)
    if p == 0:
        d = d2(x, y); nk, en = zn(x, y)
        if c:
            t = tang(x, y)
            if d < en: q = mixc((.82, .81, .75), (.93, .925, .89), .25 + .5 * noise(t * 75, d * 24, 3.) + .25 * ss(0., .03, d)); q = mixc(q, (.74, .70, .60), .35 * ss(.62, .8, .5 + .5 * math.sin(d * 300 + 3 * F))); return mixc(q, (.85, .76, .56), .6 * ss(en - .03, en, d))
            st = noise(t * 150, d * 12, 5.); q = mixc((.74, .58, .36), (.90, .78, .56), .45 * F + .55 * st); q = mixc(q, (.56, .41, .24), .5 * ss(.007, .0, d - en) * (1. if y > nk else 0.))
            if y < nk and d < .016: q = mixc((.62, .50, .34), (.76, .66, .48), noise(t * 60, d * 200, 1.))
            f = pulp(x, y); return mixc(q, (.92, .82, .66), .7 * ss(.018, .006, f))
        if d3(x, y, z) < -.012:
            a, b = worley(x * 60, y * 60, z * 60); q = mixc((.56, .22, .20), (.76, .45, .40), .5 * F + .5 * G); q = mixc(q, (.45, .10, .10), .8 * max(0., veins(x * 5, y * 5, z * 5, 2., 2.5) - .1)); return mixc(q, (.84, .62, .54), .5 * ss(-.012, .0, pulp(x, y)))
        if y > nk: q = mixc((.76, .74, .67), (.88, .87, .82), F); return mixc(q, (.62, .48, .30), .5 * ss(.44, .36, y) * ss(.5, .8, ny) * ss(.4, .7, G))
        return mixc((.66, .53, .34), (.84, .73, .53), .5 * F + .5 * G)
    lo = 0. if p == 1 else 1.; b = btop(x, lo); o = d3(x, y, z); tp = gtop(x, z, lo)
    if y > b - .002 and not (c == 0 and o < .02 and y < b + .01):
        if c:
            dn = tp - y; n = gfib(x, y); q = mixc((.62, .28, .26), (.84, .58, .53), .25 * F + .75 * n); q = mixc(q, (.50, .13, .13), .6 * ss(.13, .07, worley(x * 15, y * 15, 2.)[0]))
            pl = .030 + .012 * math.sin(x * 95) + .010 * noise(x * 40, y * 40, 1.); k = ss(pl + .005, pl - .004, dn); s1, s2 = worley(x * 75, y * 75, 1.); e = mixc((.66, .34, .33), (.84, .58, .53), ss(0., .3, s2 - s1)); e = mixc(e, (.44, .20, .28), .55 * ss(.28, .15, s1)); e = mixc(e, (.86, .68, .62), .6 * ss(.010, .0, dn)); q = mixc(q, e, k); return mixc(q, (.80, .58, .50), ss(.020, .008, o))
        q = mixc((.72, .40, .37), (.87, .61, .56), .5 * F + .5 * G); return mixc(q, (.56, .18, .18), .45 * max(0., veins(x * 3, y * 3, z * 3, 2., 2.5) - .15))
    if o < .026 and z > -.06: n = noise(tang(x, y) * 95, o * 40, 3.); return mixc((.60, .32, .29), (.84, .62, .54), n)
    if z < -.014 and trab(x, y, z) < .004:
        k = ss(-.004, -.05, z); s1, s2 = worley(x * 46, y * 46, z * 46); m = mixc((.50, .20, .16), (.78, .56, .34), ss(.35, .65, fbm(x * 7, y * 7, 3., 2))); m = mixc(m, (.34, .11, .10), .5 * ss(.2, .0, s2 - s1)); return mixc(mixc((.74, .60, .44), (.86, .75, .58), G), m, k)
    return mixc((.74, .62, .45), (.91, .84, .70), .4 * F + .4 * G + .2 * noise(x * 14, y * 110, 4.))
shade = mk_shade(sdf, col, hgt, iscut, True)

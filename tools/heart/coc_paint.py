import numpy as np, math
from numba import njit, prange
from kit import *
from coc_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if z > -.008 and gz > .7 else 0.
@njit(**J)
def zone(x, y, z):  # 0 сүйек, 1 кіреберіс сатысы, 2 ортаңғы, 3 дабыл сатысы, 4 жүйке, 5 Корти мүшесі мен негізгі жарғақ
    u, v, s, t = loc(x, y, z); c = duct(u, v, s)
    if nervd(x, y, z) < .012: return 4
    if t < -.1 or t > TM + .1: return 0
    if u < -1.05 and (gang(u, v) * s < .0 or (abs(v + .10 + .03 * math.sin(u * 9)) < .09 and u > -3.)): return 4
    if c < .012:
        if org(u, v) < .035 or (bm(u, v) < .035 and u < .95): return 5
        if abs(rei(u, v)) < .05: return 1
        if v < -.07: return 3
        return 2 if (v - .02) < (u + .34) * .632 and u > -.2 else 1
    return 0
@njit(**J)
def hgt(x, y, z, p, c):
    k = zone(x, y, z)
    if k == 4: return .004 * noise(x * 42, y * 4, z * 42)
    if c: return .0022 * fbm(x * 26, y * 26, 1., 3)
    return .0024 * fbm(x * 16, y * 16, z * 16, 3)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 4, y * 4, z * 4, 3); G = fbm(x * 15, y * 15, z * 15, 2); g = noise(x * 60, y * 60, z * 60); k = zone(x, y, z); u, v, s, t = loc(x, y, z); d = duct(u, v, s)
    if k == 4:
        if nervd(x, y, z) < .012: q = mixc((.66, .51, .27), (.86, .74, .47), noise(x * 42, y * 4, z * 42)); return mixc(q, (.56, .24, .18), .4 * ss(.66, .8, noise(x * 16, y * 1.5, 7.)))
        if gang(u, v) * s > .0: return mixc((.66, .51, .27), (.84, .71, .45), noise(x * 6, y * 60, 3.))
        a, b = worley(x * 34, y * 34, z * 34); q = mixc((.80, .66, .40), (.60, .40, .26), ss(.42, .2, a)); return mixc(q, (.34, .17, .16), ss(.17, .10, a))  # спираль түйін жасушалары
    if k == 5:
        if org(u, v) < .035:
            if c: a = worley(x * 70, y * 70, 1.)[0]; return mixc(mixc((.64, .36, .38), (.80, .56, .54), G), (.36, .16, .28), .8 * ss(.24, .12, a))
            return mixc((.62, .36, .38), (.80, .56, .54), G)
        return mixc((.78, .62, .44), (.88, .76, .58), G)
    if d < .012:
        if rei(u, v) < .05: return mixc((.80, .68, .62), (.90, .82, .76), G)
        if k == 2 and u > .7: q = mixc((.62, .28, .26), (.78, .46, .42), G); return q  # қан тамырлы жолақ
        if k == 2: return mixc((.70, .54, .56), (.82, .68, .68), .5 * F + .5 * G)
        q = mixc((.68, .50, .40), (.84, .68, .56), .5 * F + .5 * G); q = mixc(q, (.56, .44, .46), .25 if k == 1 else .0); return mixc(q, (.58, .22, .18), .35 * max(0., veins(x, y, z, 6., 3.) - .25))
    if lam(u, v) < .03 and t > 0 and t < TM: return mixc((.76, .66, .50), (.90, .83, .69), G)
    if c:
        q = mixc((.72, .60, .43), (.87, .78, .61), .5 * F + .5 * G); q = mixc(q, (.92, .87, .77), .75 * ss(.055, .015, min(d, -outer(x, y, z)))); q = mixc(q, (.66, .38, .28), .30 * ss(.55, .75, fbm(x * 7, y * 7, 2., 3))); return mixc(q, (.56, .36, .25), .30 * ss(.16, .07, worley(x * 46, y * 20, 3.)[0]))
    return mixc((.66, .50, .36), (.86, .77, .61), .4 * F + .6 * G)
shade = mk_shade(sdf, col, hgt, iscut, True)
def split(C, N, PT): return np.array([zone(*c) for c in C.astype(np.float64)])

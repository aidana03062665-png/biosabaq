import numpy as np, math
from numba import njit, prange
from kit import *
from ear_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if p == 0 and z > -.008 and gz > .7 else 0.
@njit(**J)
def zone(x, y, z):  # 1 есту жолы, 2 дабыл қуысы, 3 түтік, 4 лабиринт ұясы, 5 ауа ұяшығы, 0 сырты
    a = cand(x, y, z); b = cavd(x, y, z); c = tube(x, y, z)
    if b < .010: return 2
    if a < .010: return 1
    if c < .010: return 3
    if x > .2 and (laby(x, y, z) < .035 or (x > 1. and ner(x, y, z) < .05)): return 4
    return 5 if solid(x, y, z) < -.03 else 0
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 1: return .0010 * fbm(x * 45, y * 45, z * 45, 2) + .0006 * noise(x * 150, y * 150, z * 150)
    if p == 2: a, b, w = drumc(x, y, z); return .0004 * noise(math.atan2(w, b) * 24, math.hypot(b, w) * 20, 1.)
    if p in (3, 4, 5): return .0010 * fbm(x * 60, y * 60, z * 60, 2)
    if p == 6: return .0016 * fbm(x * 30, y * 30, z * 30, 3)
    if p == 7: return .0030 * noise(x * 4, (y - .1 * x) * 75, z * 75)
    if p == 8: return .002 * fbm(x * 20, y * 20, z * 20, 2)
    if c:
        if x < xb(y): return .0025 * worley(x * 26, y * 26, 1.)[0] + .001 * noise(x * 90, y * 90, 1.)
        return .0016 * fbm(x * 40, y * 40, 1., 3)
    return .0020 * fbm(x * 22, y * 22, z * 22, 3)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 4, y * 4, z * 4, 3); g = noise(x * 70, y * 70, z * 70); G = fbm(x * 14, y * 14, z * 14, 2)
    if p == 1:
        d, qx, qy, qz = pin(x, y, z); q = mixc((.70, .50, .40), (.82, .64, .52), .5 * F + .5 * G); q = mixc(q, (.70, .42, .34), .30 * ss(.45, .7, fbm(x * 3, y * 3, z * 3 + 5, 2)) + .25 * ss(.1, -.3, qx)); q = mixc(q, (.58, .30, .28), .22 * max(0., veins(x, y, z, 7., 2.) - .3)); k = canal(x, y, z)
        return mixc(mixc(q, (.90, .74, .64), .10 * g), (.46, .22, .17), .7 * ss(.06, .0, k))
    if p == 2:
        a, b, w = drumc(x, y, z); r = math.hypot(b, w) / DR; t = math.atan2(w, b); q = mixc((.72, .60, .54), (.84, .75, .68), .5 * F + .5 * noise(t * 20, r * 4, 1.)); q = mixc(q, (.70, .34, .28), .55 * ss(.35, .0, abs(t - 3.1416) * r) * .6 + .3 * ss(.75, .95, r)); return mixc(q, (.90, .83, .72), ss(.96, 1.02, r))
    if p in (3, 4, 5): q = mixc((.74, .62, .46), (.90, .82, .67), .6 * F + .4 * G); return mixc(q, (.62, .36, .26), .30 * ss(.55, .75, fbm(x * 18, y * 18, z * 18, 2)))
    if p == 6:
        s = semi(x, y, z); k = coch(x, y, z); q = mixc((.72, .58, .47), (.87, .77, .65), .5 * F + .5 * G); q = mixc(q, mixc((.66, .42, .38), (.80, .58, .51), G), .75 * ss(.02, -.0, k) * ss(.66, .80, x) * ss(.20, .10, y)); return mixc(q, (.60, .26, .22), .40 * max(0., veins(x, y, z, 9., 3.) - .25))
    if p == 7: q = mixc((.66, .52, .28), (.86, .74, .47), noise(x * 4, (y - .1 * x) * 75, z * 75)); return mixc(q, (.62, .30, .22), .35 * max(0., veins(x, y, z, 8., 3.) - .3))
    if p == 8: q = mixc((.68, .60, .36), (.82, .76, .54), .5 * F + .5 * G); return mixc(q, (.60, .28, .20), .35 * ss(.62, .78, fbm(x * 9, y * 9, z * 9, 3)))
    cn = cand(x, y, z); cv = cavd(x, y, z); tb = tube(x, y, z); out = ss(-.55, -.72, x)
    if c:
        edge = -solid(x, y, z); lb = laby(x, y, z) - .022 if x > .3 else 9.; b = xb(y); nr = ner(x, y, z) if x > 1. else 9.
        cart = cn > .034 and cn < .095 and x < -.60 + .1 * (y > .05) and x > -1.06
        if cn < .034 * (.45 + .55 * out):  # есту жолының терісі
            q = mixc((.70, .46, .38), (.84, .64, .54), .6 * G + .4 * g); return mixc(q, (.58, .36, .16), .8 * out * ss(.25, .12, worley(x * 22, y * 22, 2.)[0]))
        if cart: q = mixc((.62, .66, .64), (.78, .81, .77), G); w = worley(x * 40, y * 40, 5.)[0]; return mixc(q, (.46, .52, .54), .5 * ss(.28, .14, w))
        if x < b - .006:
            sk = x + 1.135 - .008 * noise(y * 9, 1., 1.)
            if sk < .055: return mixc((.66, .42, .34), (.84, .64, .52), ss(.0, .05, sk) * .7 + .3 * g)
            if y > .32 and x > -1.0 + .06 * noise(y * 4, 3., 1.): q = mixc((.38, .13, .11), (.58, .27, .22), noise((x + .15 * y) * 46, y * 5, 2.)); return mixc(q, (.74, .58, .46), .5 * ss(.68, .8, noise(x * 15, y * 3, 5.)))
            a, e = worley(x * 26, y * 26, 1.); q = mixc((.80, .63, .34), (.90, .77, .50), .5 * F + .5 * ss(.0, .5, a)); return mixc(q, (.68, .44, .28), .6 * ss(.07, .0, e - a))
        if tb < .09 and y < -.49: 
            if tb < .022: return mixc((.66, .34, .30), (.80, .50, .44), G)
            return mixc((.64, .66, .62), (.80, .80, .74), G) if y < -.60 and tb < .062 else mixc((.60, .34, .28), (.74, .50, .40), G)
        if min(cv, tb) < .014: return mixc((.68, .34, .30), (.80, .48, .42), G)
        co = min(min(cn, cv), min(tb, min(edge, x - b))); q = mixc((.74, .62, .44), (.88, .79, .62), .5 * F + .5 * G); q = mixc(q, (.70, .44, .30), .35 * ss(.05, .11, min(co, min(lb, nr))) * ss(.3, .7, fbm(x * 8, y * 8, 3., 3))); q = mixc(q, (.91, .86, .75), .8 * ss(.045, .02, co)); q = mixc(q, (.93, .89, .80), .8 * ss(.075, .03, lb))
        h = worley(x * 60, y * 22, 4.)[0]; return mixc(q, (.58, .38, .26), .30 * ss(.16, .06, h))
    k = zone(x, y, z)
    if k == 1: q = mixc((.68, .42, .34), (.83, .61, .50), .5 * F + .5 * G); q = mixc(q, (.55, .33, .14), .7 * out * ss(.24, .08, worley(x * 20, y * 20, z * 20)[0])); return mixc(q, (.60, .24, .20), .35 * max(0., veins(x, y, z, 7., 3.) - .25))
    if k == 2: q = mixc((.64, .30, .26), (.80, .50, .42), .5 * F + .5 * G); return mixc(q, (.50, .14, .12), .55 * max(0., veins(x, y, z, 7., 3.) - .2))
    if k == 3: return mixc((.62, .28, .25), (.78, .46, .40), .5 * F + .5 * G)
    if k == 4: return mixc((.70, .58, .42), (.86, .77, .61), .5 * F + .5 * G)
    if k == 5: q = mixc((.56, .36, .25), (.78, .62, .45), .4 + .6 * G); return mixc(q, (.48, .18, .14), .35 * ss(.5, .7, F))
    if nx < -.5 and x < -.95: return mixc((.70, .46, .36), (.82, .60, .48), .5 * F + .5 * G)
    if x < xb(y): return mixc((.66, .44, .30), (.82, .66, .42), G)
    return mixc((.72, .60, .44), (.87, .78, .62), .5 * F + .5 * G)
shade = mk_shade(sdf, col, hgt, iscut, True)

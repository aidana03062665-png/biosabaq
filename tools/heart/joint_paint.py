import numpy as np, math
from numba import njit
from kit import *
from joint_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if p < 6 and z > -.012 and gz > .6 else 0.
@njit(**J)
def lf(x, y, z, p):  # байлам талшықтары: бойлық өріс
    s = -1. if p == 7 else 1.; r = x * s; u = g2(TG, r, y); k = g2(GG, r, y); w = .012 * math.sin(u * 55 + 3 * noise(z * 14, 1., 1.)); return noise((z + w) * 120, u * 7, (r + w) * 90), noise((z + w) * 46, u * 4, r * 30), u
@njit(**J)
def hgt(x, y, z, p, c):
    if p > 5: a, b, u = lf(x, y, z, p); return .0035 * a + .003 * b
    if p > 3:
        if c: r = math.hypot(x, z * 1.1); return .0022 * noise(g2(GC, r, y) * 190 + 2 * noise(x * 14, y * 14, 1.), g2(TC, r, y) * 24, 3.)
        return .0035 * worley(x * 42, y * 42, z * 42)[0] + .0025 * fbm(x * 20, y * 20, z * 20, 2)
    lo = p & 1; bad = 1 if p > 1 else 0; b = bone(x, y, z, lo, bad)
    if b > .002:
        r = .0012 * noise(x * 120, y * 34, z * 9) if c else .0006 * fbm(x * 30, y * 30, z * 30, 2); return r + (.006 * fbm(x * 34, y * 34, z * 34, 3) if bad else 0.)
    m = ss(.78, .95, abs(y)) * ss(.0, .02, -b - shell(y))
    return .0016 * fbm(x * 30, y * 22, z * 30, 3) + .0008 * noise(x * 90, y * 12, z * 90) - .0035 * m * (1. - ss(.0, .30, worley(x * 34, y * 34, z * 34)[1] - worley(x * 34, y * 34, z * 34)[0]))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 9, y * 9, z * 9, 3); G = fbm(x * 30, y * 30, z * 30, 2)
    if p > 5:
        a, b, u = lf(x, y, z, p); q = mixc((.66, .53, .40), (.94, .88, .76), .55 * a + .45 * b); q = mixc(q, (.74, .50, .42), .35 * max(0., veins(x * 4, y * 4, z * 4, 2., 2.5) - .2))
        if p == 8: k = ss(.16, .0, abs(u - .47)); q = mixc(q, (.55, .12, .11), k * (.45 + .5 * G))
        return q
    if p > 3:
        bad = p - 4; r = math.hypot(x, z * 1.1); d = g2(GC, r, y); t = g2(TC, r, y); fat = min(ell(r - .605, y - .385, 0., .11, .14, .5), ell(r - .615, y + .330, 0., .10, .12, .5))
        syn = mixc((.66, .30, .28), (.86, .55, .50), .5 * F + .5 * G); syn = mixc(syn, (.50, .09, .11), .8 * max(0., veins(x * 5, y * 5, z * 5, 2., 2.5) - .12))
        if bad: syn = mixc(syn, (.56, .09, .09), .55 + .3 * F)
        if c:
            a = noise(d * 190 + 2 * noise(x * 14, y * 14, 1.), t * 24, 3.); fb = mixc((.66, .54, .43), (.90, .83, .72), a); q = mixc(syn, fb, ss(-.020, -.010, d + .012 * (F - .5)) if bad == 0 else ss(.0, .010, d))
            k = ss(-.018, -.034, fat) * ss(-.006, -.016, d + .0)
            if d > -.030: k = 0.
            s1, s2 = worley(x * 34, y * 34, 1.); ft = mixc((.66, .44, .26), (.90, .76, .46), ss(.02, .22, s2 - s1)); return mixc(q, ft, k * (1. - .55 * bad))
        q = mixc(syn, (.88, .72, .50), .45 * ss(.01, -.02, fat) * (1. - bad)); return q if d < .01 else mixc((.66, .52, .42), (.86, .76, .64), .5 * F + .5 * G)
    lo = p & 1; bad = 1 if p > 1 else 0; b = bone(x, y, z, lo, bad); ct = cart(x, y, z, lo, bad)
    if b > .0015 and ct > .004:  # шеміршек
        k = cl(b / ct, 0., 1.); q = mixc((.66, .74, .76), (.86, .91, .91), .4 * F + .6 * k); q = mixc(q, (.56, .66, .71), .35 * noise(x * 120, y * 34, z * 9) * c); q = mixc(q, (.80, .74, .62), .8 * ss(.16, .02, k))
        if bad: q = mixc(q, (.72, .56, .36), .35 + .45 * G); q = mixc(q, (.56, .20, .17), .5 * ss(.02, .004, ct))
        return q
    bn = mixc((.72, .60, .44), (.92, .85, .71), .5 * F + .5 * G)
    if not c and b > -.02:  # сырты: сүйекқап
        q = mixc((.74, .58, .46), (.90, .80, .67), .5 * F + .5 * noise(x * 60, y * 9, z * 60)); q = mixc(q, (.62, .26, .22), .5 * max(0., veins(x * 3, y * 3, z * 3, 2., 2.5) - .2)); return mixc(q, (.62, .22, .18), .6 * bad * ss(.45, .2, abs(y)) * G)
    sh = -b - shell(y); m = ss(.74, .92, abs(y) + .05 * (F - .5))
    if sh > .0 and (z < -.013):
        s1, s2 = worley(x * 40, y * 40, z * 40); e = ss(.02, .22, s2 - s1); red = mixc((.34, .07, .06), (.60, .20, .15), e); red = mixc(red, (.78, .54, .30), .55 * ss(.5, .75, fbm(x * 7, y * 7, 3., 2))); s1, s2 = worley(x * 34, y * 34, z * 34); yel = mixc((.72, .52, .28), (.88, .74, .46), .35 * F + .65 * ss(.0, .34, s2 - s1)); yel = mixc(yel, (.60, .18, .12), .5 * max(0., veins(x * 5, y * 5, 1., 2., 2.5) - .2)); k = mixc(red, yel, m)
        return mixc(bn, k, ss(-.012, -.045, z) if m < .3 else ss(-.012, -.017, z))
    q = mixc(bn, (.95, .89, .77), .6 * ss(.014, .0, gline(x, y, lo)) * ss(.0, .02, sh)); return mixc(q, (.96, .91, .80), .5 * ss(.012, -.012, sh))
shade = mk_shade(sdf, col, hgt, iscut, True)

import numpy as np, math
from numba import njit, prange
from kit import *
from head_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if z > -.03 and gz > .3 else 0.
@njit(**J)
def cls(x, y):  # кесіндідегі ұлпа
    b = 9.; k = 0
    for i in range(1, 20):
        f = fld(i, x, y)
        if f < b: b = f; k = i
    return k if b < .004 else 0
@njit(**J)
def dirn(x, y):  # бұлшықет талшығының бағыты
    if x > .9: return .30 * ss(2.2, 1.0, x) - .12, 1.
    if x < -.3 and y > -1.05 and y < -.3: return 1., .10
    return (.10, 1.)
@njit(**J)
def fib(x, y, f): a, b = dirn(x, y); l = math.hypot(a, b); a /= l; b /= l; u = x * b - y * a; v = x * a + y * b; w = .05 * (fbm(x * 3, y * 3, 5., 2) - .5); return noise((u + w) * f, v * f * .045, 2.)
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 1: return .004 * fbm(x * 22, y * 22, z * 22, 3)
    if p == 2: return .004 * fbm(x * 30, y * 30, 2., 2) if c else .008 * (1 - worley(x * 34, y * 34, z * 34)[0])
    if p > 2: return .002 * fbm(x * 30, y * 30, z * 30, 2)
    if c:
        k = cls(x, y); f = fld(k, x, y) if k else -.02; m = ss(-.003, -.016, f); h = 0.
        if k == 0:
            f = 9.
            for i in range(1, 20): f = min(f, fld(i, x, y))
            m = ss(.005, .016, f)
        if k == 2: h = .010 * fib(x, y, 34.) + .003 * fib(x, y, 90.)
        elif k == 3: h = .011 * (1 - ss(.0, .5, worley(x * 15, y * 15, 1.)[0])) * ss(-.02, -.05, f)
        elif k in (0, 1, 16): h = .010 * worley(x * 11, y * 11, 1.)[0]
        else: h = .003 * fbm(x * 24, y * 24, 1., 2)
        return h * m
    return .005 * fbm(x * 14, y * 14, z * 14, 3)
@njit(**J)
def muco(x, y, z, F, G, a, b, v): q = mixc(a, b, .5 * F + .5 * G); return mixc(q, (.48, .13, .12), v * max(0., veins(x, y, z, 2.6, 3.) - .2))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 2.2, y * 2.2, z * 2.2, 3); G = fbm(x * 8, y * 8, z * 8, 2); g = noise(x * 45, y * 45, z * 45)
    if p == 1: return muco(x, y, z, F, G, (.58, .26, .23), (.78, .46, .40), .6)
    if p == 2:
        if c:
            f = tong2(x, y); a = math.atan2(y + .62, x + 1.05); r = math.hypot(x + 1.05, y + .62); n = noise(a * 30 + 1.5 * noise(r * 4, a * 3, 1.), r * 2.2, 3.) * ss(-.03, -.12, f); q = mixc((.46, .17, .15), (.66, .33, .28), .25 * F + .75 * n)
            q = mixc(q, (.80, .66, .48), .55 * ss(.66, .82, noise(a * 22 + 4, r * 3, 8.)) * ss(-.05, -.15, f)); return mixc(q, (.76, .46, .41), ss(-.045, -.015, f))
        q = mixc((.66, .36, .33), (.84, .58, .53), .45 * F + .55 * ss(.5, .1, worley(x * 34, y * 34, z * 34)[0])); return q
    if p == 3:
        e, h = strip(x, y, z, PA, 0.)
        if c and e < -.022: q = mixc((.50, .19, .16), (.66, .34, .28), noise(x * 20 + y * 40, y * 30, 1.)); return mixc(q, (.74, .56, .44), .4 * ss(.55, .75, G))
        return muco(x, y, z, F, G, (.66, .34, .30), (.82, .54, .48), .5)
    if p == 4:
        e, h = strip(x, y, z, EP, 0.)
        if c and e < -.010: return mixc((.74, .72, .58), (.84, .82, .69), G)
        return muco(x, y, z, F, G, (.70, .46, .38), (.84, .64, .54), .4)
    o = fld(0, x, y); s = -z / MM
    if c:
        k = cls(x, y); skn = ss(-.066, -.052, o)
        if k == 17: f = fld(17, x, y); return mixc((.80, .71, .52), (.92, .91, .87), ss(-.030, -.014, f) * (ss(.05, .11, y) if y > .08 else 1.)) if y > -.2 else mixc((.78, .68, .50), (.88, .80, .64), ss(-.03, -.01, f))
        if k == 18: return (.56, .18, .16)
        if k == 16: return mixc((.62, .30, .28), (.78, .46, .42), G)
        if k == 19 or (k < 2 and x < -1.98 and y < .45 and y > -.12 and o > -.11): return mixc((.58, .28, .26), (.74, .44, .40), G)
        if k == 2:
            n = fib(x, y, 34.); q = mixc((.37, .12, .10), (.60, .28, .23), .2 * F + .8 * n); q = mixc(q, (.78, .64, .48), .6 * ss(.74, .86, fib(x + 3, y, 15.)))
        elif k == 3:
            f = fld(3, x, y); a, b = worley(x * 15, y * 15, 1.); q = mixc((.58, .26, .20), (.83, .69, .50), ss(.12, .42, a) * .75 + .25 * G); q = mixc(q, (.90, .84, .71), ss(-.055, -.025, f) + .0 * g); q = mixc(q, (.90, .84, .72), .55 * (1. if y > 1.9 and x > -1.45 and False else 0.))
        elif k == 7:
            f = fld(7, x, y); q = mixc((.70, .69, .63), (.84, .83, .77), .5 + .5 * math.sin(f * 420 + 2 * G)); q = mixc(q, (.80, .74, .62), ss(-.05, -.075, f))
        elif k == 6: q = mixc((.72, .66, .56), (.86, .81, .71), noise(x * 40, y * 4, 1.))
        elif k == 13: f = fld(13, x, y); q = mixc((.68, .69, .65), (.83, .83, .78), G); q = mixc(q, (.54, .58, .56), .5 * ss(.28, .14, worley(x * 50, y * 50, 4.)[0])); q = mixc(q, (.84, .80, .72), ss(-.02, -.004, f))
        elif k == 14: q = mixc((.60, .27, .23), (.76, .44, .38), noise(x * 30, y * 5, 1.))
        elif k == 15 or k in (8, 9, 10, 11, 12): q = mixc((.62, .30, .27), (.78, .48, .42), G)
        elif k == 5: q = mixc((.84, .76, .62), (.90, .84, .72), noise(x * 40, y * 3, 2.))
        else:
            a, b = worley(x * 11, y * 11, 1.); q = mixc((.79, .64, .42), (.89, .78, .58), .45 * F + .55 * ss(.0, .5, a)); q = mixc(q, (.68, .44, .28), .55 * ss(.08, .0, b - a))
        m = min(min(fld(9, x, y), fld(11, x, y)), fld(12, x, y)); q = mixc(q, mixc((.66, .32, .29), (.80, .48, .43), G), ss(.050, .030, m + .015 * (G - .5)) * (0. if k in (13, 17, 18) else 1.))  # кілегейлі қабық
        return mixc(q, mixc((.66, .43, .35), (.82, .60, .48), .5 * G + .5 * g), skn)
    if tooth(x, y, z) < .010 and y < .5 and y > -.35 and x < -.5: return mixc((.84, .78, .65), (.93, .91, .86), F)
    if min(fld(17, x, y), fld(18, x, y)) < .03 and s < 4: return (.90, .88, .82)
    if o > -.02: return mixc((.70, .48, .38), (.83, .63, .51), .5 * F + .5 * G)
    if fld(4, x, y) < .02: return muco(x, y, z, F, G, (.62, .46, .40), (.78, .64, .55), .7)
    if fld(5, x, y) < .02: return mixc((.84, .74, .58), (.92, .85, .71), noise(x * 40, y * 4, 1.)) if s < 4.8 and fld(5, x, y) < -.07 else mixc((.58, .40, .34), (.74, .58, .48), G)
    if fld(8, x, y) < .02: return muco(x, y, z, F, G, (.62, .34, .30), (.78, .52, .45), .4)
    l = fld(12, x, y)
    if l < .02:
        Y0 = (1403.4 - 1455) / 40; q = muco(x, y, z, F, G, (.62, .30, .26), (.80, .50, .43), .45)
        if y < -1.75: q = mixc(q, (.80, .70, .62), .45 * ss(.2, .8, .5 + .5 * math.cos((y * 40 - .2) * 6.2832 / 5.6)))
        return mixc(q, (.90, .84, .72), ss(1.5, 1.0, abs(y - Y0 - .03 * (x + .05)) / MM))
    if fld(15, x, y) < .02: return muco(x, y, z, F, G, (.58, .26, .23), (.72, .40, .35), .4)
    if fld(10, x, y) < .01: return (.34, .11, .10)
    t = ell(x - .065, y + .045, z + 11.5 * MM, .115, .21, .17)
    if t < .03 and y > -.4 and y < .3 and x > -.1: return mixc(muco(x, y, z, F, G, (.62, .30, .26), (.78, .48, .41), .5), (.40, .13, .12), .6 * ss(.60, .72, fbm(x * 16, y * 16, z * 16, 2)))
    return muco(x, y, z, F, G, (.58, .25, .22), (.76, .43, .37), .6)
shade = mk_shade(sdf, col, hgt, iscut, True)

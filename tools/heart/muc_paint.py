import numpy as np, math
from numba import njit
from kit import *
from muc_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .5 else 0.
@njit(**J)
def fib(x, y): return noise(x * 5 + 2 * noise(x * 3, y * 4, 1.), y * 46 + 9 * noise(x * 3.4, y * 3, 3.), 2.)  # дәнекер ұлпа талшықтары
@njit(**J)
def hgt(x, y, z, p, c):
    i, k, u, e, h = cell(x, y, z); rr = math.hypot(y - cy(x), z + .010)
    if rr < .100 and c < .5: return .0016 * noise(x * 30, y * 60, z * 60)
    if y > YT - .03 and c < .5: return .0016 * noise(x * 240, y * 50, z * 240) - .003 * ss(.010, .002, e)
    if h > 0:
        if gob(i, k) > .5 and h > .42: a, b = worley(x * 64, y * 64, 1.); return .0024 * ss(.02, .22, b - a)
        n = nuc(i, k, h, u); return .0012 * noise(x * 120, y * 90, 1.) + .0010 * noise(x * 260, y * 220, 1.) * (1. if n > 1 else 2.2)
    return .0060 * fib(x, y) + .0010 * noise(x * 200, y * 200, 1.)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    i, k, u, e, h = cell(x, y, z); F = fbm(x * 9, y * 9, z * 9, 3); S = noise(x * 130, y * 110, z * 110); S2 = noise(x * 300, y * 260, 1.); rr = math.hypot(y - cy(x), z + .010); g = gob(i, k)
    if rr < .100 and y < YB - .05:  # қылтамыр: ішкі беті мен эндотелий
        q = mixc((.50, .15, .14), (.72, .32, .28), .5 * F + .5 * S)
        if c > .5: q = mixc((.80, .54, .48), (.92, .72, .64), S); f = x * 7.5; f = abs(f - math.floor(f) - .5); q = mixc(q, (.40, .24, .38), .85 * ss(.20, .14, f) * ss(.002, .006, min(rr - .080, .101 - rr)))
        else: a, b = worley(x * 9, math.atan2(y - cy(x), z) * 1.6, 1.); q = mixc(q, (.38, .12, .12), .55 * ss(.10, .02, b - a)); q = mixc(q, (.42, .18, .26), .5 * ss(.24, .14, a))
        return q
    if h > -.0 :
        if g > .5 and h > .36:  # шырыш түйіршіктері
            a, b = worley(x * 64, y * 64, 1.); q = mixc((.70, .66, .55), (.90, .87, .74), ss(.04, .30, b - a) * .8 + .2 * S); q = mixc((.72, .52, .48), q, ss(.36, .46, h)); return mixc(q, (.60, .46, .42), .8 * ss(.012, .003, e))
        q = mixc((.66, .40, .38), (.86, .62, .56), .30 * F + .45 * S + .25 * S2); q = mixc(q, (.80, .58, .54), .35 * ss(.5, 1., h))
        b, j = bas(x, h)
        if b < 1.35 and g < .5 or b < 1.05: q = mixc(q, (.60, .36, .38), .8 * ss(1.35, 1.1, b)); q = mixc(q, mixc((.28, .18, .34), (.44, .30, .48), S), ss(.86, .74, b))
        n = nuc(i, k, h, u); w = mixc((.34, .24, .37), (.56, .45, .56), .25 * S + .75 * S2); w = mixc(w, (.24, .14, .30), .8 * ss(1.02, .9, n) * ss(.78, .92, n)); w = mixc(w, (.26, .15, .32), ss(.24, .16, math.hypot(u * .8 - .15 * math.sin(i * 7.), (h - .28 - .3 * ((i * .618 + k * .37) % 1.)) / .10) if g < .5 else 1.)); q = mixc(q, w, ss(1.04, .96, n))
        if b >= 1.05: q = mixc(q, (.50, .28, .30), .85 * ss(.0075, .002, e))
        if g < .5: q = mixc(q, (.48, .26, .28), .75 * ss(YT - .034, YT - .026, y) * ss(YT - .006, YT - .016, y))
        if c < .5: q = mixc(q, (.90, .72, .66), .4)
        return mixc(q, (.92, .80, .72), ss(.012, .0, h))
    d = YB - y; f = fib(x, y); q = mixc((.62, .34, .32), (.90, .68, .62), .75 * f + .25 * S); q = mixc(q, (.46, .22, .22), .6 * ss(.42, .22, f)); q = mixc(q, (.94, .82, .74), ss(.022, .010, d))
    a, b = worley(x * 9 + 2 * noise(x * 2, y * 2, 5.), y * 16, 4.); q = mixc(q, (.34, .22, .40), .9 * ss(.17, .11, a) * ss(.03, .05, d)); return mixc(q, (.50, .24, .24), .25 * ss(.3, .5, d))
shade = mk_shade(sdf, col, hgt, iscut, True)

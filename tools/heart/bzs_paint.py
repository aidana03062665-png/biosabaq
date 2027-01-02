import numpy as np, math
from numba import njit
from kit import *
from bzs_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if p >= 4 and plane(x, y, z) > -.006 else 0.
@njit(**J)
def inner(x, y, z, p):
    q = min(p, 4); e = .012; a = fld(x + e, y, z, q) - fld(x - e, y, z, q); b = fld(x, y + e, z, q) - fld(x, y - e, z, q); c = fld(x, y, z + e, q) - fld(x, y, z - e, q); l = math.sqrt(a * a + b * b + c * c) + 1e-9; r = .20; return fld(x - a / l * r, y - b / l * r, z - c / l * r, q)
@njit(**J)
def deep(x, y, z, p): return ss(-.06, -.17, inner(x, y, z, p))
@njit(**J)
def body(x, y, z, p):  # омыртқа денесінің үсті мен асты: диск жанасатын бет
    q = min(p, 4); e = .012; b = fld(x, y + e, z, q) - fld(x, y - e, z, q); return ss(1.3, 1.8, abs(b) / e) if p in (2, 3) and z > .0 else 0.
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 6: a, b = worley(x * 30, y * 30, z * 30); return .012 * (1 - a)
    if p >= 4 and (c > .5 or fld(x, y, z, 4) < -.02):
        if fld(x, y, z, 4) + cort(x, y, z, p) > 0.: return .0016 * noise(x * 120, y * 14, z * 60) + .0012 * noise(x * 60, y * 160, z * 60)
        return .003 * noise(x * 60, y * 60, z * 60)
    k = deep(x, y, z, p); a, b = worley(x * 19, y * 19, z * 19); g = ss(.42, .60, fbm(x * 3, y * 3, z * 3, 2)); e, f = worley(x * 4.3 + 3, y * 4.3, z * 4.3); m, n = worley(x * 46, y * 46, z * 46)
    return .0070 * noise(x * 26, y * (4 if p >= 4 else 11), z * 26) + .0055 * fbm(x * 18, y * 18, z * 18, 3) - .0095 * ss(.22, .05, a) * (.25 + .75 * k) * g - .018 * ss(.065, .03, e) - .004 * ss(.3, .1, m) * body(x, y, z, p)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 2, y * 2, z * 2, 3); G = fbm(x * 14, y * 14, z * 14, 2)
    if p == 6: a, b = worley(x * 30, y * 30, z * 30); return mixc(mixc((.74, .55, .26), (.90, .76, .46), .3 + .6 * (1 - a)), (.62, .26, .16), .5 * ss(.62, .8, fbm(x * 9, y * 3, z * 9, 2)))
    if p >= 4:
        d = fld(x, y, z, 4); pl = plane(x, y, z)
        if c > .5 or d < -.02:
            if d + cort(x, y, z, p) > 0.: return mixc(mixc((.78, .67, .50), (.93, .87, .74), .3 + .5 * noise(x * 90, y * 9, z * 90)), (.70, .42, .30), .5 * ss(-.012, -.002, d))
            q = mixc((.80, .66, .47), (.94, .86, .70), .3 + .6 * G); u = ss(-.02, -.10, pl); return mixc(q, (.56, .25, .17) if p == 4 else (.66, .48, .27), u * .8)
    k = deep(x, y, z, p); q = mixc((.72, .59, .42), (.93, .87, .75), .22 + .45 * F + .24 * G + .12 * noise(x * 26, y * 6, z * 26)); q = mixc(q, (.74, .55, .40), .30 * k); a, b = worley(x * 19, y * 19, z * 19); q = mixc(q, (.50, .32, .21), .6 * ss(.22, .05, a) * (.2 + .8 * k) * ss(.42, .60, fbm(x * 3, y * 3, z * 3, 2)))
    e, f = worley(x * 4.3 + 3, y * 4.3, z * 4.3); q = mixc(q, (.30, .17, .11), .9 * ss(.07, .035, e)); q = mixc(q, (.80, .70, .55), .4 * body(x, y, z, p)); return mixc(q, (.60, .42, .27), .38 * ss(.54, .74, fbm(x * 1.3 + 7, y * 1.3, z * 1.3, 3)))
shade = mk_shade(sdf, col, hgt, iscut, True)

import numpy as np, math
from numba import njit
from kit import *
from dvs_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 1: return .0007 * noise(x * 190, y * 190, z * 190) + .0003 * noise(x * 420, y * 420, z * 420)
    return .0016 * noise(x * 70, y * 70, z * 70) + .0008 * noise(x * 150, y * 150, z * 150) + .0014 * noise(x * 22, y * 22, z * 22)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; S = noise(x * 110, y * 110, z * 110); S2 = noise(x * 240, y * 240, z * 240); F = fbm(X * 3, Y * 3, Z * 3, 3)
    if p == 1:
        q = mixc((.58, .56, .54), (.98, .97, .95), .65 * loops(X, Y, Z) + .2 * S + .15 * S2); return mixc(q, (.56, .54, .52), .35 * ss(.56, .66, noise(1., Y * 11, 4.)))
    if p == 2:
        n = nucl(X, Y, Z)
        if n < .01:
            if math.sqrt((X - .1) ** 2 + (Y - .1) ** 2 + (Z + .02) ** 2) < .32: return mixc((.34, .20, .38), (.50, .34, .52), S)
            if n > -.075: return mixc((.62, .52, .68), (.84, .76, .87), S)
            a, b = worley(X * 6, Y * 6, Z * 6); return mixc(mixc((.62, .53, .66), (.78, .70, .80), S), (.40, .28, .46), .8 * ss(.42, .22, a))
    t = dep(X, Y, Z); m, u, v, L = mito(X, Y, Z); s, k = ves(X, Y, Z)
    if m < .008 and t > .03:
        if m > -.018: return mixc((.62, .36, .24), (.80, .54, .38), S)
        w = math.sin(u * 62 + 1.2 * math.sin(v * 30)); return mixc((.40, .22, .16), (.84, .60, .42), ss(.0, .6, w) * (.7 + .3 * S))
    if s < .006 and t > .03:
        if VS[k, 3] < .5: return mixc((.46, .36, .46), (.66, .54, .64), .5 * S + .5 * F)
        if s > -.012: return mixc((.66, .66, .52), (.86, .86, .72), S)
        return mixc((.44, .50, .46), (.60, .66, .60), S)
    if ert(X, Y, Z) < .008 and t > .06: return mixc((.46, .54, .60), (.70, .77, .80), .6 * S + .4 * S2)
    if t < .060 and (Z > -.05 or t < .025): return mixc((.66, .60, .48), (.90, .85, .72), .5 * F + .35 * S + .15 * S2)
    q = mixc((.66, .57, .45), (.84, .76, .62), .5 * F + .3 * S + .2 * S2); a, b = worley(X * 15, Y * 15, Z * 15); q = mixc(q, mixc((.58, .46, .36), (.78, .66, .48), h3(int(a * 99), 2, 1)), .7 * ss(.36, .24, a)); a, b = worley(X * 31 + 3, Y * 31, Z * 31); return mixc(q, (.44, .34, .32), .6 * ss(.28, .18, a))
def split(c, n, p):
    q = p.copy(); c = c.astype(float) * 2
    for i, (x, y, z) in enumerate(c):
        if p[i]: q[i] = 10 * p[i]; continue
        t = dep(x, y, z); q[i] = 2 if mito(x, y, z)[0] < .01 and t > .03 else 3 if ves(x, y, z)[0] < .008 and t > .03 else 4 if ert(x, y, z) < .01 and t > .06 else 0 if t < .060 and (z > -.05 or t < .025) else 1
    return q
shade = mk_shade(sdf, col, hgt, iscut, True, (.9, .9, .9))

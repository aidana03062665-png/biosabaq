import numpy as np, math
from numba import njit
from kit import *
from bone_shape import *
from bone_shape import SK
import skull_paint as SP
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def sut(a, b, c):  # бас сүйек жіктері: екі сүйектің шекарасы
    m = 9.; u, v, w = SK.warp(a, b, c)
    for q in range(12): m = min(m, abs(SK.tri(SK.FM[q], a + u, b + v, c + w)))
    return m
@njit(**J)
def deep(x, y, z, p): return ss(-.050, -.085, fbm(x * 5, y * 5, z * 5, 2) * .02 + inner(x, y, z, p))
@njit(**J)
def inner(x, y, z, p):  # беттің астындағы қалыңдық: жілік басы мен денесін айырады
    e = .01; a = sdf(x + e, y, z, p) - sdf(x - e, y, z, p); b = sdf(x, y + e, z, p) - sdf(x, y - e, z, p); c = sdf(x, y, z + e, p) - sdf(x, y, z - e, p); l = math.sqrt(a * a + b * b + c * c) + 1e-9; r = .11; return sdf(x - a / l * r, y - b / l * r, z - c / l * r, p)
@njit(**J)
def along(x, y, z, p):  # талшық бағыты: сүйек бойымен
    if p == 4: a = math.atan2(z + .1, x); return noise(a * 6, y * 34 + a * 9, math.sqrt(x * x + z * z) * 40)
    if p in (8, 9, 12, 13): return noise(x * 46, y * 5, z * 46)
    return noise(x * 30, y * 12, z * 30)
@njit(**J)
def hgt(x, y, z, p, c):
    if p < 2:
        a, b, d = sk(x, y, z)
        if p == 1: return SP.hgt(a, b, d, 12, 0.)
        t = SK.teeth(a, b, d, 0) if b < -.43 else 9.
        if t < .003: return .0007 * noise(a * 60, b * 200, d * 60)
        return SP.hgt(a, b, d, 0, 0.) * 1.1 - .004 * ss(.0035, .0006, sut(a, b, d))
    if p in (3, 5): return .004 * noise(x * 14, y * (70 if p == 3 else 14), z * 14) + .002 * noise(x * 60, y * 60, z * 60)
    k = deep(x, y, z, p); a, b = worley(x * 34, y * 34, z * 34); pit = ss(.20, .05, a) * (.25 + .75 * k) * ss(.42, .60, fbm(x * 5, y * 5, z * 5, 2)); e, f = worley(x * 9 + 3, y * 9, z * 9); hole = ss(.07, .03, e)
    return .0042 * along(x, y, z, p) + .0030 * fbm(x * 30, y * 30, z * 30, 3) - .0062 * pit - .012 * hole + .006 * (1 - k) * 0.
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    if p < 2:
        a, b, d = sk(x, y, z); q = SP.col(a, b, d, nx, ny, nz, 12 if p == 1 else 0, 0.); t = SK.teeth(a, b, d, 0) if b < -.43 and p == 0 else 9.
        if p == 1: return q
        F = fbm(a * 7, b * 7, d * 7, 3); G = fbm(a * 34, b * 34, d * 34, 2)
        if t < .003: k = ss(.03, .0, b + .60); return mixc(mixc((.80, .68, .48), (.90, .87, .79), k), (.66, .50, .32), .25 * G)
        q = mixc((.70, .57, .40), (.93, .87, .75), .25 + .45 * F + .30 * G); q = mixc(q, (.62, .44, .28), .40 * ss(.52, .75, fbm(a * 3.5, b * 3.5, d * 3.5 + 4, 3))); q = mixc(q, (.66, .46, .33), .5 * ss(.016, .003, t)); return mixc(q, (.42, .26, .16), .55 * ss(.0042, .0008, sut(a, b, d)))
    F = fbm(x * 3.2, y * 3.2, z * 3.2, 3); G = fbm(x * 22, y * 22, z * 22, 2)
    if p == 3: return mixc((.60, .64, .62), (.80, .80, .74), .3 + .4 * F + .3 * noise(x * 14, y * 70, z * 14))
    if p == 5: return mixc((.62, .68, .66), (.83, .85, .79), .2 + .5 * F + .3 * G)
    k = deep(x, y, z, p); q = mixc((.72, .59, .42), (.93, .87, .75), .22 + .42 * F + .22 * G + .16 * along(x, y, z, p)); q = mixc(q, (.74, .55, .40), .32 * k); a, b = worley(x * 34, y * 34, z * 34); q = mixc(q, (.52, .34, .22), .55 * ss(.20, .05, a) * (.2 + .8 * k) * ss(.42, .60, fbm(x * 5, y * 5, z * 5, 2)))
    e, f = worley(x * 9 + 3, y * 9, z * 9); q = mixc(q, (.34, .20, .13), .85 * ss(.075, .035, e)); return mixc(q, (.60, .42, .27), .38 * ss(.54, .74, fbm(x * 2.1 + 7, y * 2.1, z * 2.1, 3)))
shade = mk_shade(sdf, col, hgt, iscut, False)

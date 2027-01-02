import numpy as np, math
from numba import njit
from kit import *
from enm_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if p == 2 and gz > .3 and z > -.12 else 0.
@njit(**J)
def hgt(x, y, z, p, c):
    N = noise(x * 190, y * 190, z * 190); X = x * K; Y = y * K; Z = z * K
    if p == 0: e, _i, _x, _y, _z = fol(X, Y, Z); return .0009 * N + (.0016 * noise(X * 60, Y * 60, Z * 60) if e < EP else .0008 * noise(X * 12, Y * 12, Z * 12))
    if p == 1: return .0010 * N + .0020 * noise(X * 48, Y * 48, Z * 48)
    if p in (4, 5): return .0022 * noise(x * 8, y * 8, z * 150)
    if p == 3: return .0004 * N
    return .0014 * noise(x * 70, y * 70, z * 70) + .0006 * N
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; Z = z * K; S = noise(x * 130, y * 130, z * 130); S2 = noise(x * 290, y * 290, z * 290); F = fbm(X * 3, Y * 3, Z * 3, 3); g = .5 * S + .5 * S2
    if p == 0:
        e, i, ax, ay, az = fol(X, Y, Z); r = h3(i & 4095, (i >> 12) & 4095, 3); dx = X * FF + .4 - ax; dy = Y * FF + .15 - ay; dz = (Z1 - Z) * FF - az; l = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6
        if e > EP:  # коллоид
            q = mixc((.66, .40, .32), (.84, .60, .48), .5 * r + .35 * F + .15 * S); q = mixc(q, (.90, .66, .46), .5 * ss(EP + .03, EP, e) * (.5 + .5 * S)); u, v = worley(X * 9, Y * 9, Z * 9); return mixc(q, (.93, .74, .58), .35 * ss(.16, .08, u) * ss(EP + .08, EP + .03, e))
        if e > ST:  # эпителий жасушалары
            u, v = worley(dx / l * 4.6 + ax * 7, dy / l * 4.6 + ay * 7, dz / l * 4.6 + az * 7); q = mixc((.68, .42, .44), (.90, .68, .64), .6 * g + .3 * r); q = mixc(q, (.46, .24, .30), .8 * ss(.07, .01, v - u)); m = (ST + EP) * .5 - .006; w = mixc((.30, .18, .36), (.52, .40, .56), S2); return mixc(q, w, ss(1.05, .85, math.hypot(u / .27, (e - m) / .024)))
        q = mixc((.60, .36, .36), (.84, .64, .58), noise(X * 12 + Y * 6, Y * 30, Z * 12)); k = capn(X, Y, Z); q = mixc(q, mixc((.42, .08, .08), (.58, .17, .15), S), ss(.075, .055, k)); u, v = worley(X * 10, Y * 10, Z * 10); return mixc(q, (.30, .18, .34), .85 * ss(.18, .12, u) * ss(.08, .10, k))
    if p == 1:
        k = icap(X, Y, Z)
        if k < .006: q = mixc((.58, .13, .12), (.80, .34, .28), .5 * F + .5 * g); return mixc((.38, .05, .06), q, ss(Z1 - .035, Z1 - .004, Z))
        q = isl(X, Y, Z)
        if q < 0:
            a, b, i, ax, ay, az = icl(X, Y, Z); r = h3(i & 4095, (i >> 12) & 4095, 5); al = q > -.13 and r > .35; A, B = ((.72, .34, .33), (.88, .54, .47)) if al else ((.62, .58, .66), (.83, .80, .82)); w = mixc(A, B, .7 * g + .3 * F); w = mixc(w, (.40, .28, .42), .8 * ss(.10, .02, b - a)); n = mixc((.28, .18, .38), (.50, .40, .58), S2); return mixc(w, n, ss(.30, .25, a))
        if q < .035: return mixc((.70, .50, .48), (.90, .76, .70), noise(X * 20, Y * 20, 2.))
        a, b, i, ax, ay, az = aci(X, Y, Z); dx = X * 4.6 - ax; dy = Y * 4.6 - ay; dz = (Z1 - Z) * 4.6 - az; l = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6; u, v = worley(dx / l * 1.7 + ax * 7, dy / l * 1.7 + ay * 7, dz / l * 1.7 + az * 7); e = b - a
        w = mixc((.48, .34, .46), (.68, .50, .57), g); zy = mixc((.72, .44, .38), (.90, .70, .60), noise(X * 46, Y * 46, Z * 46)); w = mixc(w, zy, ss(.42, .26, a)); w = mixc(w, (.95, .82, .74), ss(.10, .05, a)); w = mixc(w, (.36, .20, .34), .7 * ss(.06, .01, v - u) * ss(.1, .16, a)); w = mixc(w, mixc((.26, .16, .36), (.46, .36, .56), S2), ss(1.1, .8, math.hypot(u / .24, (a - .42) / .085))); return mixc(w, (.84, .66, .62), ss(.07, .02, e))
    if p == 2:
        r = math.sqrt(x * x + y * y + z * z); l = lid(x, y, z); o = orb(x, y, z); on = tu(x, y, z, ON, .005)
        if l < .010:
            q = mixc((.74, .50, .40), (.88, .68, .56), .4 * F + .6 * g); ins = -l
            if c > 0: q = mixc(mixc((.78, .50, .44), (.92, .72, .64), g), mixc((.60, .24, .20), (.76, .40, .33), noise(x * 20 + y * 20, y * 120, 1.)), ss(.022, .032, ins) * ss(.046, .040, ins) if ins < .046 else 0.); q = mixc(q, (.90, .80, .58), ss(.25, .18, worley(x * 22, y * 22, 1.)[0]) * ss(.05, .065, ins))
            return mixc(q, (.84, .48, .44), ss(.368, .356, r))
        if on < .006: return mixc((.84, .76, .62), (.95, .90, .80), noise(x * 8, y * 90, z * 40)) if on < -.014 or c == 0 else (.78, .58, .48)
        if o < -.002 and x > -.06: u, v = worley(x * 11, y * 11, z * 11); q = mixc((.84, .66, .34), (.95, .84, .58), .4 * F + .6 * g); q = mixc(q, (.70, .44, .24), .6 * ss(.14, .0, v - u)); return mixc(q, (.60, .16, .14), .6 * veins(x, y, z, 7., 2.))
        q = mixc((.84, .76, .62), (.96, .91, .80), .4 * F + .6 * g)
        if c > 0: a, b = worley(x * 17, y * 17, z * 17); q = mixc(q, mixc((.54, .20, .14), (.72, .38, .26), g), ss(.36, .26, a) * ss(.020, .030, min(o, .15 + .1 * ss(.2, 1., x) - o)))
        return q
    if p == 3:
        h = math.hypot(y, z); q = mixc((.84, .82, .78), (.94, .92, .88), .5 * F + .5 * g); v = veins(x, y * 1., z, 6., 1.); q = mixc(q, (.70, .20, .18), .55 * v * ss(-.34, .05, x + .0) * ss(.15, .2, h))
        if x < -.20:
            a = math.atan2(z, y); w = mixc((.30, .20, .12), (.56, .42, .26), noise(math.cos(a) * 18, math.sin(a) * 18, h * 14)); w = mixc(w, (.18, .12, .08), ss(.140, .152, h)); w = mixc(w, (.72, .54, .30), .5 * ss(.085, .068, h)); w = mixc(w, (.02, .02, .03), ss(.062, .056, h)); q = mixc(w, q, ss(.150, .164, h))
        return q
    f = noise(x * 8, y * 8, z * 150); q = mixc((.46, .13, .11), (.74, .35, .28), .7 * f + .3 * S2); q = mixc(q, (.90, .82, .72), ss(.16, .02, x) * .9); return q
shade = mk_shade(sdf, col, hgt, iscut, True)

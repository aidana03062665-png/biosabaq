import numpy as np, math
from numba import njit
from kit import *
from skin_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if (p == 1 and gz > .5 and z > .74) or (p == 5 and gz > .3) else 0.
@njit(**J)
def cells(x, y, e, t):  # эпидермис жасушалары: жоғары қарай жалпақтайды
    k = cl((y - e) / (t - e), 0., 1.); s = 36. + 0 * k; fy = s * (1. + 1.1 * k); return worley(x * s * (1 - .35 * k), y * fy, 2.)
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 0:
        if z > .7 and y < 1.12:
            e = epi(x)
            if y > cor(x): return .006 * noise(x * 14, y * 150, 1.)
            if y > e: a, b = cells(x, y, e, cor(x)); return .0016 * ss(0., .25, b - a)
            if y < der(x): return .002 * fbm(x * 20, y * 20, z * 20, 2)
            return .0035 * noise(x * 16 + 3 * noise(x * 3, y * 3, 1.), y * 80 + 9 * noise(x * 3, y * 3, 5.), 2.)
        return .003 * fbm(x * 22, y * 22, z * 22, 3)
    if p == 7: return .004 * (((y * 46 + .6 * noise(x * 70, y * 10, z * 70)) % 1.))
    if p == 3: return .006 * noise((x * .7 + y * -.7) * 90, (x + y) * 7, z * 90)
    if p == 2: return .004 * worley(x * 34, y * 34, z * 34)[0]
    if p == 4: return .003 * worley(x * 50, y * 50, z * 50)[0]
    return .002 * fbm(x * 40, y * 40, z * 40, 2)
@njit(**J)
def side(u, y):  # алдыңғы және бүйір кесінді бояуы
    e = epi(u); t = cor(u); d = der(u); G = noise(u * 9, y * 9, 2.); F = fbm(u * 3, y * 3, 6., 3)
    if y > t: q = mixc((.66, .50, .36), (.92, .82, .67), .30 + .7 * noise(u * 7, y * 130, 3.)); return mixc(q, (.52, .36, .26), .55 * ss(.72, .85, noise(u * 9, y * 110, 9.)))
    if y > e:
        a, b = cells(u, y, e, t); k = cl((y - e) / (t - e), 0., 1.); q = mixc((.66, .36, .36), (.85, .62, .52), k); q = mixc(q, (.58, .32, .31), .5 * ss(.16, .0, b - a)); q = mixc(q, (.46, .26, .34), .75 * ss(.30, .20, a) * (1 - .55 * k)); q = mixc(q, (.34, .15, .24), .75 * ss(.030, .010, y - e)); return mixc(q, (.38, .22, .13), .7 * ss(.035, .012, y - e) * ss(.80, .88, noise(u * 21, 3., 1.)))
    if y < d + .02:
        a, b = lobe(u, y); q = mixc((.84, .68, .44), (.94, .85, .65), ss(.75, .1, a) * .8 + .2 * G); q = mixc(q, (.72, .46, .36), .75 * ss(.09, .01, b)); return mixc(q, (.74, .47, .40), ss(d - .03, d + .02, y))
    n = noise(u * 16 + 3 * noise(u * 3, y * 3, 1.), y * 80 + 9 * noise(u * 3, y * 3, 5.), 2.); w = .5 + .5 * math.sin((y + .10 * fbm(u * 2.2, y * 2.2, 2., 2) + .03 * math.sin(u * 5)) * 46 + 6 * fbm(u * 3., y * 5., 7., 2))
    q = mixc((.66, .36, .33), (.86, .63, .56), .25 * F + .40 * n + .35 * w); q = mixc(q, (.88, .66, .59), .5 * ss(e - .22, e - .03, y)); return mixc(q, (.50, .14, .14), .7 * ss(.10, .06, worley(u * 7.5, y * 7.5, 8.)[0]))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 3, y * 3, z * 3, 3); G = fbm(x * 11, y * 11, z * 11, 2)
    if p == 0:
        if (folb(x, y, z) < .03 or ell(x - .95, y + .84, z - ZF, .245, .235, .17) < .012 or ell(x + .05, y + .98, z - ZF, .135, .185, .10) < .012 or (y < 1 and y > .3 and abs(x - HX - .2) < .3 and sebb(x, y, z) < .026)) and z < .745 and z > .45 and y < 1.1: return mixc((.52, .25, .22), (.68, .40, .35), G)
        if ny > .55 and y > 1.05:
            q = mixc((.76, .56, .45), (.88, .70, .58), .5 * F + .5 * G); g = rel(x, z); q = mixc(q, (.62, .40, .32), .6 * ss(-.005, -.03, g)); return mixc(q, (.55, .33, .27), .5 * ss(.01, .03, pits(x, z)))
        if abs(nx) > .7 and z < .74: return side(z * (1. if x > 0 else -1.) + (5. if x > 0 else -5.), y)
        return side(x, y)
    if p == 1:
        r = abs(x - HX); R = prof(y); u = y - TOP
        if c:
            a, b = worley(x * 60, y * 60, 1.); q = mixc((.62, .30, .29), (.80, .52, .47), .4 * G + .6 * ss(0., .3, b - a)); q = mixc(q, (.40, .18, .27), .6 * ss(.28, .15, a)); q = mixc(q, (.84, .66, .58), ss(R - .020, R - .010, r)); q = mixc(q, (.88, .78, .66), ss(.056, .048, r) * ss(-1.32, -1.2, u))
            m = ss(.0, -.015, ell(x - HX, u + 1.38, 0., .090, .105, .09)); q = mixc(q, mixc((.24, .13, .10), (.42, .24, .19), .5 * G + .5 * ss(0., .3, b - a)), m); q = mixc(q, (.72, .26, .24), ss(.006, -.006, ell(x - HX, u + 1.475, 0., .034, .085, .04))); return q
        return mixc((.64, .32, .29), (.80, .52, .46), G)
    if p == 2: a, b = worley(x * 34, y * 34, z * 34); q = mixc((.80, .62, .42), (.93, .82, .64), .5 * F + .5 * ss(.6, .1, a)); return mixc(q, (.62, .38, .28), .35 * ss(.1, .0, b - a))
    if p == 3: return mixc((.48, .17, .15), (.70, .36, .31), noise((x * .7 + y * -.7) * 90, (x + y) * 7, z * 90))
    if p == 4: a, b = worley(x * 50, y * 50, z * 50); q = mixc((.68, .46, .44), (.86, .68, .63), .4 * F + .6 * ss(.6, .1, a)); return mixc(q, (.46, .28, .36), .5 * ss(.28, .12, a))
    if p == 5: e = ell(x + .05, y + .98, z - .765, .118, .168, .10); q = mixc((.66, .46, .40), (.90, .79, .70), .5 + .5 * math.sin(e * 420)); return mixc(q, (.86, .74, .44), ss(-.080, -.088, e)) if c else mixc((.78, .62, .54), (.88, .76, .68), G)
    if p == 6: return mixc((.70, .50, .38), (.90, .78, .62), .5 + .5 * math.sin(y * 260 + 2 * math.sin(x * 60)))
    return mixc((.16, .10, .07), (.33, .21, .14), .5 * F + .5 * noise(x * 60, y * 8, z * 60))
shade = mk_shade(sdf, col, hgt, iscut, True)

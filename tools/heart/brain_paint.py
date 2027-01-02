import numpy as np, math
from numba import njit, prange
from kit import *
from brain_shape import *
from paint import mixc, veins
@njit(**J)
def zone(x, y, z, p):
    if p == 4 or p == 5: return p
    if p in (2, 3):
        o = 30 if p == 2 else 40; c = tri(x, y, z, 5); b = tri(x, y, z, 6)
        if c < b - .01 and c < .05: return o
        return o + 1 if y > -.32 - .29 * x else o + 4 if y < -1.0 else o + 3 if y < -.655 else o + 2
    if p == 1:
        if pit(x, y, z) < .012 and y < -.15: return 28
        if tri(x, y, z, 3) < .010: return 25
        if z > -.06 and mid(x, y, z) < .006: return 29 if y > -.07 or x < -.15 else 27
        if tri(x, y, z, 4) < .010 and abs(x) < .36 and z > -.28: return 27 if (y < -.10 or x < -.20) and y < .0 else 26
    return (10 if p == 0 else 20) + max(0, lob(x, y, z) - 1)
@njit(**J)
def iscut(x, y, z, nx, p):  # мұнда 4-аргумент – gz
    if p == 5: return 1. if x < XC + .006 else 0.
    if p in (2, 3): return 1. if abs(z) < .0085 and abs(nx) > .7 else 0.
    if p == 1: return 1. if z > -.0085 and nx > .7 and zone(x, y, z, 1) > 24 else 0.
    return 0.
@njit(**J)
def rib(x, y, z):  # кесіндіде: қыртыс қалыңдығы, жүлге сызығы
    d = -cer(x, y, z); dep = tri(x, y, z, 2); g = tri(x, y, z, 1) if dep < .18 else 9.; n = noise(x * 5.2, y * 5.2, z * 5.2); s = abs(n - .5) / 5.2 if dep < .12 else 9.; return min(d, g, s), min(g, s), dep
@njit(**J)
def arb(x, y, z):  # мишық кесіндісі: қыртысына дейінгі қашықтық
    a = 9.; b = 9.; k = -1
    for i in range(len(TREE)):
        d = cap(x, y, 0., TREE, i)[0]
        if d < a:
            if int(TREE[i, 8]) != k: b = a
            a = d; k = int(TREE[i, 8])
        elif d < b and int(TREE[i, 8]) != k: b = d
    return a, b - a
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 4: return .001 * fbm(x * 40, y * 40, z * 40, 2)
    if c: return .0007 * noise(x * 60, y * 60, z * 60) + .0009 * noise(x * 150, y * 150, z * 150)
    if p in (2, 3) and zone(x, y, z, p) % 10 == 0: f, g = folia(x, y, z); u = math.atan2(y - CBY - .16 * abs(z), x - CBX) * 44; return -.003 * ss(.5, 1., abs(2 * (u - math.floor(u)) - 1)) + .0012 * veins(x, y, z, 6., 2.)
    if p in (2, 3): return .0018 * fbm(x * 30, y * 12, z * 30, 2)
    return .0032 * veins(x, y, z, 3.4, 2.) + .0016 * veins(x, y, z, 8., 5.) + .0013 * fbm(x * 26, y * 26, z * 26, 2) + .0005 * noise(x * 120, y * 120, z * 120)
@njit(**J)
def stemc(y, z, F, g):  # баған кесіндісі: қара зат, қызыл ядро, көпірдің көлденең және бойлық талшықтары, сопақша ми
    w = abs(z); q = mixc((.72, .58, .48), (.84, .74, .62), .4 * F + .6 * noise(z * 55, y * 7, 2.)); wb = .012 * (noise(z * 16, y * 16, 3.) - .5)
    q = mixc(q, (.68, .38, .31), .8 * ss(.032, .020, math.hypot(w - .052, (y + .205) * .9) + wb))
    bx = .105; by = .062; h = cl(((w - .045) * bx + (y + .268) * by) / (bx * bx + by * by), 0., 1.); d = math.hypot(w - .045 - bx * h, y + .268 - by * h) + wb; q = mixc(q, mixc((.26, .18, .17), (.46, .34, .30), noise(z * 90, y * 90, 1.)), .88 * ss(.022, .010, d))
    pn = ss(-.31, -.36, y) * ss(-.66, -.60, y)
    if pn > 0.:
        k = mixc((.58, .42, .36), (.84, .74, .62), ss(.35, .62, noise(z * 7, y * 62 + 9 * z * z, 4.))); lg = ss(.10, .06, abs(w - .085) + wb * 1.5); a, b = worley(z * 24, y * 15, 2.); k = mixc(k, (.87, .78, .66), lg * ss(.46, .30, a)); q = mixc(q, k, pn)
    ol = math.hypot((w - .085) / .8, (y + .74) * .6); q = mixc(q, (.56, .40, .34), .75 * ss(.012, .004, abs(ol - .038 - .006 * math.sin(math.atan2(y + .74, w - .085) * 11))) * ss(-.64, -.68, y))
    return mixc(q, (.56, .36, .30), .55 * ss(.006, .001, w + wb * .3))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 5, y * 5, z * 5, 3); g = noise(x * 90, y * 90, z * 90)
    if p == 4: return mixc((.42, .16, .13), (.55, .29, .23), F)
    wm = mixc((.80, .71, .60), (.88, .81, .70), F * .7 + .3 * g); gm = mixc((.56, .42, .37), (.66, .52, .46), F * .7 + .3 * g)
    if p in (2, 3):
        k = zone(x, y, z, p) % 10
        if c:
            if k == 0:
                d, s = arb(x, y, z); q = mixc(wm, gm, ss(-.001, .004, d)); q = mixc(q, (.50, .33, .29), .6 * ss(.010, .022, d)); return mixc(q, (.33, .17, .15), .75 * ss(.0040, .001, s) * ss(.006, .012, d))
            w = noise(x * 50 + y * 14, 1., 2.)
            if k == 4: u = x - .265 - (-.98 - y) * .125; q = mixc(wm, gm, ss(.026, .014, abs(u))); return mixc(q, (.33, .17, .15), ss(.006, .003, abs(u)))
            q = (0., 0., 0.); q = mixc((.72, .58, .49), (.82, .71, .60), .5 * F + .5 * w)
            if k == 2: q = mixc(q, mixc((.60, .43, .37), (.74, .60, .51), noise(x * 12, y * 60, 3.)), .8 * ss(.10, .0, x - .3 * (-.3 - y)))
            q = mixc(q, (.30, .14, .13), ss(.011, .006, abs(x - .085 - .10 * max(0., -.2 - y))) if y > -.34 and y < -.16 else 0.); return mixc(q, (.58, .40, .35), .5 * ss(-.03, .0, tri(x, y, z, 6)))
        if k == 0:
            f, h = folia(x, y, z); q = mixc((.58, .45, .38), (.70, .58, .50), F); q = mixc(q, (.36, .18, .16), .75 * ss(.55, 1., f)); q = mixc(q, (.30, .13, .12), .6 * ss(.85, 1., h)); return mixc(q, (.52, .16, .14), .45 * veins(x, y, z, 6., 2.))
        q = mixc((.74, .60, .50), (.84, .73, .62), F); q = mixc(q, (.62, .46, .39), .4 * ss(.4, .7, noise(x * 30, y * 5, z * 30))); return mixc(q, (.54, .20, .17), .55 * veins(x, y, z, 5., 3.))
    if c and p == 1:
        k = zone(x, y, z, 1)
        if k == 25: q = mixc(wm, (.72, .62, .52), .35 * ss(.4, .7, noise(x * 70, y * 9, 2.))); return mixc(q, (.60, .42, .36), .6 * ss(-.010, .0, tri(x, y, z, 3)))
        if k == 28: return mixc((.58, .33, .26), (.70, .47, .37), F * .6 + .4 * g)
        return wm if k == 29 else mixc((.62, .45, .39), (.74, .58, .49), F * .7 + .3 * g)
    if c:
        st = ss(-.125, -.215, y + .05 * (F - .5)) * ss(.004, -.010, tri(x, y, z, 6)) if y < -.10 else 0.
        if st > .995: return stemc(y, z, F, g)
        d, s, dep = rib(x, y, z); q = mixc(gm, wm, ss(.0165, .0215, d + .004 * (F - .5))); q = mixc(q, wm, ss(.0, -.015, capsl(x, y, z))); n = tri(x, y, z, 4); q = mixc(q, mixc((.55, .38, .34), (.66, .49, .42), F * .6 + .4 * g), ss(.006, -.006, n)); pu = abs(z) - .30; u = ell(x - .0, y - .02 + .15 * pu, pu, .3, .135, .060); q = mixc(q, (.58, .40, .35), ss(.008, -.008, u) * ss(-.0, .01, n)) if y < .25 else q
        q = mixc(q, (.40, .20, .18), .85 * ss(.0045, .0015, s) * ss(.19, .15, dep)); q = mixc(q, (.56, .22, .19), .5 * ss(.80, .86, noise(x * 60, y * 60, z * 60))); return mixc(q, stemc(y, z, F, g), st) if st > 0. else q
    k = zone(x, y, z, p)
    if k > 24:
        if k in (25, 29): return mixc(wm, (.56, .22, .19), .35 * veins(x, y, z, 7., 3.))
        return mixc(mixc((.62, .46, .40), (.74, .59, .50), F), (.52, .18, .15), .5 * veins(x, y, z, 6., 3.))
    d = tri(x, y, z, 0); q = mixc((.66, .54, .47), (.77, .66, .58), F * .75 + .25 * g); s = ss(.004, -.022, cer(x, y, z) - 0. * d); gr = tri(x, y, z, 1); q = mixc(q, (.42, .25, .22), .66 * ss(.032, .006, gr)); q = mixc(q, (.54, .37, .32), .45 * ss(-.006, -.030, d))
    q = mixc(q, (.46, .13, .12), .62 * veins(x, y, z, 3.4, 2.)); q = mixc(q, (.55, .20, .18), .42 * veins(x, y, z, 8., 5.)); q = mixc(q, (.62, .30, .26), .35 * veins(x, y, z, 18., 7.)); return mixc(q, (.84, .74, .68), .22 * ss(.55, .8, fbm(x * 9, y * 9, z * 9 + 4, 2)))
shade = mk_shade(sdf, col, hgt, iscut, True)
@njit(parallel=True)
def _z(c, P):
    o = np.zeros(len(c), np.int64)
    for i in prange(len(c)): o[i] = zone(c[i, 0], c[i, 1], c[i, 2], P[i])
    return o
def split(c, n, PT): return _z(c.astype(np.float64), np.asarray(PT, np.int64))

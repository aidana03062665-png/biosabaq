import numpy as np, math
from numba import njit
from kit import *
from end_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if (p == 6 and z > -.03 and gz > .3) or (p in (10, 11) and z > -.09 and gz > .3) else 0.
@njit(**J)
def hgt(x, y, z, p, c):
    N = noise(x * 90, y * 90, z * 90)
    if p == 1: return .0012 * N + .0016 * noise(x * 30, y * 30, z * 30)
    if p == 5: return .0016 * noise(x * 150, y * 9, z * 150)
    if p == 6 and c > 0:
        q = -adr(x, y, z); return .0022 * noise(x * 70, y * 70, 1.) * ss(.05, .08, q) + .0010 * N
    if p == 9:
        d, u = duo(x, y, z); return .0030 * noise(x * 60, y * 60, z * 60) if d < -.06 else .0014 * noise(u * 30, d * 60, 1.)
    if p in (8, 13): a, b = worley(x * 46, y * 46, z * 46); return .0030 * ss(.0, .5, b - a)
    if p in (0, 4): a, b = worley(x * 42, y * 42, z * 42); return .0020 * ss(.0, .45, b - a) + .0007 * N
    return .0016 * noise(x * 50, y * 50, z * 50) + .0008 * N
@njit(**J)
def cells(x, y, z, f, S): a, b = worley(x * f, y * f, z * f); return ss(.26, .18, a), ss(.10, .02, b - a)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    S = noise(x * 70, y * 70, z * 70); S2 = noise(x * 180, y * 180, z * 180); F = fbm(x * 4, y * 4, z * 4, 3); g = .5 * S + .5 * S2
    if p == 0 or p == 4:
        w = .9 * noise(x * 4, y * 4, z * 4); a, b = worley(x * 15 + w, y * 15 - w, z * 15)
        q = mixc((.44, .18, .15), (.68, .36, .29), .5 * F + .35 * S + .25 * S2); q = mixc(q, (.36, .10, .10), .55 * ss(.16, .0, b - a)); q = mixc(q, (.84, .50, .38), .35 * ss(.5, .2, a) * F)
        v = veins(x, y, z, 5., 1.); q = mixc(q, (.46, .07, .08), .75 * v)
        if p == 4: q = mixc(q, (.66, .40, .24), .45 * ss(.55, .75, fbm(x * 3 + 7, y * 3, z * 3, 2)))
        return q
    if p == 1:
        r = trac(x, y, z); q = mixc((.72, .66, .58), (.90, .87, .80), .5 * F + .5 * g); m = memb(x, y, z); k = min(min(shield(x, y, z), cric(x, y, z)), min(horn(x, y, z), hyo(x, y, z)))
        if hyo(x, y, z) < .012: return mixc((.78, .69, .52), (.93, .87, .73), g)
        if y < .19 and k > .01:
            u = ring(y); cc = .5 + .5 * math.cos((u - .5) * 6.2832); w = mixc((.66, .38, .34), (.80, .53, .47), g); w = mixc(w, (.50, .14, .13), .5 * veins(x, y, z, 9., 2.)); return mixc(w, mixc((.74, .72, .67), (.91, .90, .85), g), ss(.25, .55, cc) * ss(-.16, -.08, z))
        if k > .012: w = mixc((.70, .46, .40), (.86, .66, .57), .6 * noise(x * 60, y * 5, 1.) + .4 * S); return mixc(w, (.50, .14, .13), .5 * veins(x, y, z, 7., 3.))
        return mixc(q, (.76, .56, .50), .35 * ss(.55, .8, F))
    if p == 2: q = mixc((.46, .11, .10), (.64, .25, .20), .5 * F + .5 * g); return mixc(q, (.88, .62, .50), .30 * ss(.6, .8, noise(x * 20, y * 6, z * 20)))
    if p == 3: return mixc((.19, .22, .33), (.34, .38, .48), .5 * F + .5 * g)
    if p == 5:
        f = noise(x * 48 - y * 9, y * 2.2, z * 48); q = mixc((.38, .14, .12), (.62, .32, .27), .7 * f + .3 * S2); q = mixc(q, (.84, .68, .58), .55 * ss(.70, .85, noise(x * 30 - y * 6, y * 1.5, z * 30))); return mixc(q, (.88, .80, .70), .8 * ss(-.80, -1.18, y) * (.5 + .5 * f))
    if p == 6:
        if c == 0:
            q = mixc((.72, .52, .22), (.90, .74, .40), .5 * F + .5 * g); q = mixc(q, (.56, .30, .18), .6 * veins(x, y, z, 6., 2.)); return mixc(q, (.58, .38, .16), .5 * ss(.35, .1, F))
        q = -adr(x, y, z); t = q + .006 * (noise(x * 24, y * 24, 2.) - .5); e = .0015  # сырттан ішке: қабықша, шумақты, шоғырлы, торлы аймақ, милы зат
        ax = (adr(x + e, y, z) - adr(x - e, y, z)); ay = (adr(x, y + e, z) - adr(x, y - e, z)); l = math.hypot(ax, ay) + 1e-9; s = (x * ay - y * ax) / l; st = noise(s * 62 + x * 30, t * 7, 1.)
        w = mixc((.72, .56, .28), (.90, .78, .50), .65 * st + .35 * S2); w = mixc(w, mixc((.74, .46, .26), (.90, .66, .40), ss(.15, .5, worley(x * 60, y * 60, 2.)[0])), ss(.030, .022, t)); w = mixc(w, (.90, .80, .68), ss(.009, .004, t))
        w = mixc(w, mixc((.46, .23, .13), (.66, .38, .22), g), ss(.058, .066, t)); m = mixc((.47, .24, .24), (.70, .45, .43), .4 * F + .6 * S); a, b = worley(x * 26, y * 26, 3.); m = mixc(m, (.36, .05, .07), ss(.20, .14, a) * .9); w = mixc(w, m, ss(.078, .086, t))
        return mixc(w, (.28, .10, .18), .9 * ss(.022, .014, math.sqrt((y - .335 + .5 * x * x) ** 2) + .02 * ss(.35, .5, abs(x))) * ss(.10, .12, t))
    if p == 7:
        q = mixc((.40, .13, .11), (.60, .25, .20), .5 * F + .5 * g); q = mixc(q, (.30, .06, .08), .6 * veins(x, y, z, 5., 2.)); return mixc(q, mixc((.66, .46, .34), (.80, .62, .48), g), .45 * ss(.52, .72, fbm(x * 3, y * 3 + 4, z * 3, 3)))
    if p == 8:
        if min(tubs(x, y, z, DUC, .006), 9.) < .006: return mixc((.84, .76, .58), (.95, .90, .76), g)
        if y > -.12 and tubs(x, y, z, CBD, .004) < .006: return mixc((.40, .46, .24), (.58, .62, .36), g)
        w = .9 * noise(x * 4, y * 4, z * 4); a, b = worley(x * 8.5 + w, y * 8.5 - w, z * 8.5); q = mixc((.72, .47, .34), (.92, .72, .55), .4 * F + .6 * g); q = mixc(q, (.55, .28, .22), .75 * ss(.14, .0, b - a)); return mixc(q, (.60, .16, .14), .55 * veins(x, y, z, 7., 2.))
    if p == 9:
        d, u = duo(x, y, z)
        if d < -.058: q = mixc((.70, .36, .31), (.88, .58, .49), .5 * F + .5 * noise(x * 60, y * 60, z * 60)); return mixc(q, (.56, .14, .14), .45 * veins(x, y, z, 8., 2.))
        if d < -.012: return mixc((.58, .24, .21), (.78, .46, .38), noise(u * 26, d * 70, 1.))
        q = mixc((.72, .44, .38), (.88, .65, .55), .4 * F + .6 * g); return mixc(q, (.56, .12, .12), .7 * veins(x, y, z, 6., 1.))
    if p == 10:
        if c == 0: q = mixc((.74, .50, .45), (.90, .71, .64), .5 * F + .5 * g); return mixc(q, (.55, .12, .12), .7 * veins(x, y, z, 7., 2.))
        oc = ell(x + .46, y - .44, z, .16, .085, .5); a = ant(x, y) * 1.; b = post(x, y); u, v = worley(x * 30, y * 30, 1.)
        h = mixc((.74, .58, .50), (.90, .78, .69), .4 * F + .6 * S); n1, n2 = worley(x * 5.2 + .3, y * 5.2, 2.); h = mixc(h, (.66, .42, .40), .55 * ss(.40, .25, n1) * ss(.44, .50, y)); cl_, wl = cells(x, y, 1., 62., S); h = mixc(h, (.36, .24, .36), .55 * cl_ * ss(.42, .50, y))
        h = mixc(h, mixc((.84, .80, .72), (.96, .93, .87), noise(x * 8, y * 70, 1.)), ss(.006, -.006, oc))
        pb = mixc((.72, .56, .53), (.89, .77, .71), noise(x * 50 + y * 9, y * 9, 1.)); pb = mixc(pb, (.42, .28, .42), .5 * ss(.2, .12, u))  # артқы бөлік: талшықты
        an = mixc((.64, .29, .27), (.83, .49, .42), .3 * F + .7 * g); i = h3(int(math.floor(x * 30)), int(math.floor(y * 30)), 4); an = mixc(an, (.52, .30, .46) if i > .7 else (.86, .60, .52), .5 * ss(.42, .2, u)); an = mixc(an, (.34, .17, .28), .8 * ss(.2, .13, u)); an = mixc(an, (.52, .06, .07), .8 * ss(.05, .0, abs(noise(x * 11, y * 11, 6.) - .5)))
        k = ss(.05, -.02, y - .02) ; q = mixc(h, pb, ss(.40, .28, y)); q = mixc(q, an, ss(.012, -.004, a - b) * ss(.03, .0, a)); q = mixc(q, mixc((.60, .40, .46), (.76, .58, .60), S), .85 * ss(.022, .010, abs(a - b)) * ss(.02, .0, min(a, b) ) * ss(.0, -.03, y)); d = pitd(x, y, 0.); return mixc(q, (.88, .74, .66), ss(-.012, -.004, d))
    if p == 11:
        d = y - sell(x, y)
        if c == 0: return mixc((.78, .66, .60), (.93, .85, .78), .5 * F + .5 * g) if y > -.5 or nz < .3 else mixc((.72, .44, .40), (.86, .62, .56), F)
        q = mixc((.84, .76, .62), (.96, .91, .80), .4 * F + .6 * g)
        if -d > .05: a, b = worley(x * 13, y * 13, z * 13); q = mixc(q, mixc((.50, .16, .12), (.68, .32, .22), g), ss(.42, .32, a))
        k = ell(x + .55, y + .70, z, .34, .22, .34); q = mixc(q, mixc((.74, .46, .42), (.86, .62, .56), S), ss(.035, .02, k)); return mixc(q, (.84, .62, .56), ss(.020, .010, -d))
    w = .9 * noise(x * 4, y * 4, z * 4); a, b = worley(x * 7 + w, y * 7 - w, z * 7); q = mixc((.70, .44, .38), (.89, .69, .60), .4 * F + .6 * g); q = mixc(q, (.55, .28, .26), .75 * ss(.15, .0, b - a)); q = mixc(q, mixc((.84, .70, .44), (.94, .84, .62), S), .7 * ss(.56, .66, F)); return mixc(q, (.55, .13, .14), .55 * veins(x, y, z, 6., 2.))
shade = mk_shade(sdf, col, hgt, iscut, True)

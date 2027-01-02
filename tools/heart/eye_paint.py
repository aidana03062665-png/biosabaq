import numpy as np, math
from numba import njit, prange
from kit import *
from eye_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if p in (0, 2) and abs(z) < .008 and abs(gz) > .7 else 0.
@njit(**J)
def zone(x, y, z):  # 1 сырты, 2 торы, 3 кірпікше дене
    r = math.sqrt(x * x + y * y + z * z)
    if r > .95: return 1
    return 2 if x > -.40 else 3
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 5: w = y if z < -.55 and abs(y) < .42 else z; r = math.sqrt(x * x + y * y + z * z); return .0045 * noise(x * 2.2, w * 55, r * 10) + .002 * noise(x * 5, w * 120, r * 22)
    if p == 4: return 0.
    if c: return .0010 * noise(x * 70, y * 70, 1.) + .0008 * noise(x * 160, y * 160, 2.)
    if p in (1, 3): a = math.atan2(z, y); r = math.sqrt(y * y + z * z); return .0022 * noise(a * 70 + 2 * noise(r * 12, a * 4, 1.), r * 7, 2.) + .0016 * noise(a * 150, r * 16, 5.)
    k = zone(x, y, z)
    if k == 1: return .0016 * fbm(x * 18, y * 18, z * 18, 3) + .0005 * veins(x, y, z, 4.2, 3.) * ss(.3, -.7, x)
    if k == 3: return .0016 * noise(x * 60, y * 60, z * 60)
    return .0006 * noise(x * 60, y * 60, z * 60)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 5, y * 5, z * 5, 3); g = noise(x * 90, y * 90, z * 90); r = math.sqrt(x * x + y * y + z * z); rho = math.sqrt(y * y + z * z); a = math.atan2(z, y)
    if p == 5: w = y if z < -.55 and abs(y) < .42 else z; q = mixc((.40, .17, .14), (.60, .34, .28), .6 * noise(x * 2.2, w * 55, r * 10) + .4 * F); q = mixc(q, (.74, .60, .50), .5 * ss(.72, .86, noise(x * 1.5, w * 24, r * 6))); return mixc(q, (.80, .74, .66), ss(-.18, -.40, x))
    if p == 4: return (.84, .80, .72)
    if p in (1, 3):
        t = (rho - .165) / .335
        if nx > .3: return mixc((.20, .12, .09), (.28, .17, .12), F)
        f = noise(a * 26 + 2 * noise(rho * 9, a * 3, 1.), rho * 5, 3.) * .5 + .5 * noise(a * 75, rho * 9, 7.); q = mixc((.25, .15, .08), (.56, .39, .22), ss(.2, .8, f)); q = mixc(q, mixc((.36, .20, .09), (.62, .40, .20), f), .7 * ss(.34, .20, t)); q = mixc(q, (.14, .08, .05), .8 * ss(.60, .78, noise(a * 7 + 3, rho * 11, 9.)) * ss(.25, .40, t) * ss(.95, .6, t)); q = mixc(q, (.10, .06, .05), ss(.05, -.01, t)); return mixc(q, (.14, .09, .07), .75 * ss(.82, 1.0, t))
    n = nerve(x, y, z); dq = math.sqrt((x / r - .9638) ** 2 + (y / r + .2667) ** 2 + (z / r) ** 2)
    if c:
        if n < .01 and r > .90:
            w = noise(x * 6 - y * 4, (y + .2 * x) * 70, 2.); q = mixc((.74, .63, .44), (.88, .80, .62), w); s = y + .245 + (x - .90) * .25 if x < 1.25 else y + .332 + (x - 1.25) * .11; q = mixc(q, (.62, .18, .14), ss(.014, .008, abs(s - .013))); q = mixc(q, (.28, .30, .44), ss(.015, .009, abs(s + .018))); q = mixc(q, (.84, .78, .70), ss(-.030, -.020, n)); return mixc(q, (.55, .30, .24), .7 * ss(.006, .001, abs(n + .028)))
        if x < -.36 and r < .925 - .0 * F:
            q = mixc((.52, .28, .22), (.70, .46, .37), noise(x * 20 + rho * 20, (x - rho) * 60, 1.)); ri = smin(cilb(x, rho), 9., .01); q = mixc(q, (.16, .09, .07), ss(-.018, -.006, max(ri, -9.)) * ss(.925, .90, r)); return q
        sc = mixc((.78, .73, .66), (.90, .87, .81), .5 * F + .5 * noise(a * 3, r * 120, x * 4)); ch = mixc((.26, .08, .06), (.46, .16, .12), noise(x * 50, y * 50, 3.)); re = mixc((.74, .52, .40), (.86, .68, .54), noise(math.atan2(y, x) * 120, r * 9, 4.)); q = mixc(sc, ch, ss(.946, .938, r + .004 * (g - .5))); q = mixc(q, re, ss(.920, .914, r)) if x > -.40 else q; return mixc(q, (.62, .42, .34), .5 * ss(.900, .895, r)) if x > -.4 else q
    k = zone(x, y, z)
    if k == 1:
        if n < .02 and r > 1.01: q = mixc((.74, .68, .60), (.86, .81, .73), F); return mixc(q, (.58, .30, .26), .4 * veins(x, y, z, 7., 1.))
        q = mixc((.80, .77, .72), (.90, .88, .84), F); v = ss(.5, -.8, x); q = mixc(q, (.62, .22, .19), .30 * v * max(0., veins(x, y, z, 4.2, 3.) - .35)); q = mixc(q, (.70, .36, .31), .38 * v * max(0., veins(x, y, z, 11., 6.) - .2)); return mixc(q, (.56, .50, .47), .55 * ss(.56, .49, rho) * ss(-.5, -.8, x))
    if k == 3:
        q = mixc((.14, .09, .08), (.30, .19, .15), ss(.3, .8, F)); return mixc(q, (.48, .36, .30), .5 * ss(.60, .48, rho) * ss(.3, .7, noise(a * 70, x * 8, 1.)))
    d, kv = vessel(x, y, z); ch = noise(x * 16 + 2 * F, y * 16, z * 16); q = mixc((.58, .30, .20), (.72, .46, .33), .55 * F + .45 * ch); q = mixc(q, (.46, .22, .15), .35 * ss(.5, .7, fbm(x * 9, y * 9, z * 9 + 3, 2))); m = math.sqrt((x / r - .995) ** 2 + (y / r - .0998) ** 2 + (z / r) ** 2); q = mixc(q, (.40, .15, .08), .75 * ss(.16, .02, m)); q = mixc(q, (.34, .22, .17), ss(-.34, -.40, x))
    q = mixc(q, (.88, .74, .54), ss(.088, .076, dq)); q = mixc(q, (.94, .88, .74), .8 * ss(.045, .02, dq))
    if d < .012: q = mixc(q, (.50, .12, .09) if kv == 0 else (.30, .07, .08), ss(.004, -.001, d)); q = mixc(q, (.42, .15, .09), .35 * ss(.012, .003, d))
    return q
shade = mk_shade(sdf, col, hgt, iscut, True)

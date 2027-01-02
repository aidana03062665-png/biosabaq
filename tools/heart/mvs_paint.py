import numpy as np, math
from numba import njit
from kit import *
from mvs_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c):
    N = noise(x * 140, y * 140, z * 140); p = 0 if p > 5 else p
    if p == 0: return .0018 * N + .0010 * noise(x * 60, y * 60, z * 60)
    if p < 3:
        a = math.atan2(z, y); r = math.hypot(y, z)
        if x > cov(a, p): u, v = worley(x * 24, a * 16 * FR[p], r * 12); return .0010 * ss(.10, .02, v - u) + .0006 * N
        return .0012 * N + .0012 * noise(x * 40, y * 40, z * 40)
    r, a = pol(x, y, z, p); k = p - 3
    if p < 5 and r > ME[k] - .01 and x < XE[k, 0] + .05: return .0045 * noise(x * 7, a * 34 * AV[k] + 3 * math.sin(x * 6), 2.) + .0015 * N
    if p < 5 and r > EL[k] + .01: return .0032 * noise(x * 62, a * 5, 1.) + .0008 * N
    return .0010 * N
@njit(**J)
def endo(x, a, S, S2, R):  # эндотелий: ұзынша жасушалар
    u, v = worley(x * 5.2, a * R * 15, 4.); q = mixc((.74, .46, .41), (.90, .67, .59), .5 * S + .5 * S2); q = mixc(q, (.54, .26, .25), .75 * ss(.07, .01, v - u)); return mixc(q, (.46, .32, .46), .85 * ss(.17, .12, u))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    S = noise(x * 80, y * 80, z * 80); S2 = noise(x * 200, y * 200, z * 200); F = fbm(x * 4, y * 4, z * 4, 3); g = .5 * S + .5 * S2
    if p == 0 or p > 5:
        r = math.hypot(x, y); bi, bj, bx, by, be = big(x, y); i, j, cx, cy, e = fib_(x, y, z); R = .97 + .02 * math.sin(math.atan2(y, x) * 5.); bi, bj, _a, _b, _c = big(cx, cy); top = ftop(i, j, bi, bj)
        if r > R - .047 or be < .0375: q = mixc((.70, .52, .44), (.90, .78, .68), .6 * noise(x * 12 + y * 10, z * 4 + y * 30, x * 30) + .4 * g); q = mixc(q, (.55, .13, .12), .6 * veins(x, y, z, 7., 2.)); return q
        sl = h3(i, j, 77) < (.5 if p == 0 else .80 if p == 6 else .25); A, B = ((.38, .10, .09), (.60, .24, .19)) if sl else ((.66, .42, .36), (.86, .64, .55))
        if nz > .55:
            u, v = worley(x * 58, y * 58, 1.); q = mixc(A, B, .35 * F + .65 * ss(.5, .1, u)); q = mixc(q, A, .6 * ss(.10, .0, v - u))
        else: q = mixc(A, B, .35 * F + .65 * (.5 + .5 * math.cos(z * 150))); q = mixc(q, B, .25 * noise(x * 40, y * 40, z * 3))
        nu, nv = worley(x * 9.5, y * 9.5, z * 3.2); q = mixc(q, mixc((.28, .17, .34), (.44, .32, .48), S2), ss(.26, .20, nu) * ss(.034, .022, e)); q = mixc(q, (.90, .76, .66), .75 * ss(.013, .009, e)); return q
    if p < 3:
        r = math.hypot(y, z); a = math.atan2(z, y); R = FR[p]; cv = cov(a, p)
        if capd(x, y, z, p) < .006: return mixc((.48, .10, .09), (.70, .26, .21), .5 * F + .5 * g)
        A, B = ((.50, .19, .16), (.76, .42, .35)) if p == 1 else ((.66, .42, .37), (.87, .66, .57)); bd = x / .17; bd = bd - math.floor(bd)
        if x < cv + .006 and r > R - .04:
            q = mixc(mixc(A, B, .25), mixc(B, (.95, .80, .70), .35), .5 * F + .3 * g + .2 * math.cos(x * 6.28318 / .17)); q = mixc(q, (.86, .74, .62), .45 * noise(x * 9, a * 30, 2.)); nb = 9.
            for k in range(4):
                t = a - (1.0 + k * 1.7); t = t - 6.28318 * math.floor(t / 6.28318 + .5); nb = min(nb, math.hypot((x + 1.0 - .17 * k) / .10, t * R / .045))
            return mixc(q, mixc((.36, .24, .42), (.54, .42, .58), S2), ss(1.05, .85, nb))
        i, j, cy, cz, e = hexa(y, z, FS[p], 17 + p, .30); m = mito(x, y, z, i, j, cy, cz, p)
        if m < .004 and (p == 1 or h3(i, j, 9) > .55): return mixc((.50, .30, .17), (.72, .50, .31), .5 * S + .5 * S2)
        if nx > .6: u, v = worley(y * 46, z * 46, 1.); q = mixc(A, B, ss(.45, .1, u)); return mixc(q, (.90, .76, .66), .6 * ss(.014, .008, e))
        q = mixc(B, A, ss(.20, .27, bd) * ss(.80, .73, bd)); q = mixc(q, mixc(A, B, .55), ss(.06, .03, abs(bd - .5))); q = mixc(q, (.30, .10, .10) if p == 1 else (.48, .28, .25), .85 * ss(.035, .012, min(bd, 1 - bd))); q = mixc(q, mixc(q, B, .5), S * .5)
        u, v = worley(x * 24, a * 16 * R, r * 12); q = mixc(q, (.84, .78, .62), .24 * ss(.09, .02, v - u))  # саркоплазмалық тор
        if p == 2: gu, gv = worley(x * 26, y * 26, z * 26); q = mixc(q, (.93, .90, .80), .95 * ss(.17, .12, gu) * ss(.45, .6, noise(x * 5, y * 5, z * 5)))  # гликоген түйірлері
        else: gu, gv = worley(x * 30, y * 30, z * 30); q = mixc(q, (.58, .07, .06), .7 * ss(.15, .09, gu))  # миоглобин
        return q
    k = p - 3; r, a = pol(x, y, z, p); w = wav(a, p)
    if p == 5:
        if peri(x, a, r) < .004: q = mixc((.62, .54, .44), (.82, .74, .62), .5 * F + .5 * g); return mixc(q, (.42, .32, .46), .9 * ss(1., .8, math.hypot((x + .30) / .10, (a - 1.05) * .47 / .055)))
        if r > .423 and x < .32 and endn(x, a, r, .41) > 1.05: return mixc((.70, .62, .50), (.88, .82, .70), .6 * noise(x * 20, a * 30, 1.) + .4 * g)
        q = endo(x * .55, a, S, S2, .22) if 0 else mixc((.74, .46, .41), (.90, .67, .59), .5 * F + .5 * g); u, v = worley(x * 2.2 + .3, a * 1.3, 4.); q = mixc(q, (.50, .24, .24), .75 * ss(.05, .01, v - u)); return mixc(q, mixc((.40, .28, .46), (.58, .46, .60), S), ss(1.06, .84, endn(x, a, r, .41)))
    if r < LU[k] + w + .006 or (r < IN[k] + w + .004): return endo(x, a, S, S2, LU[k]) if nx < .7 else mixc((.78, .50, .44), (.92, .70, .62), g)
    if r < EL[k] + w + .003: u = noise(a * 24, x * 5, 2.); q = mixc((.76, .64, .36), (.93, .85, .60), .5 * u + .5 * g) if k == 0 else mixc((.74, .56, .46), (.90, .76, .66), .5 * u + .5 * g); return mixc(q, (.56, .40, .24), .7 * ss(.14, .07, worley(x * 15, a * 9 * EL[k] * 2, 3.)[0]))
    if r < ME[k] + .006 and not (r > ME[k] - .004 and x < XE[k, 0] - .05):
        f = noise(x * 60 + 5 * noise(a * 3, x * 4, r * 20), a * 5, r * 60); q = mixc((.45, .16, .14), (.73, .38, .31), .65 * f + .35 * S2); q = mixc(q, (.90, .78, .52), .7 * ss(.74, .84, noise(a * 9 + x * 3, r * 90, x * 8)) * ss(-.2, .5, abs(nx)))
        u, v = worley(x * 17, a * 3.2 * ME[k] * 2, r * 30); return mixc(q, (.34, .17, .30), .85 * ss(.15, .09, u))
    f = noise(x * 7, a * 34 * AV[k] + 3 * math.sin(x * 6), r * 30); q = mixc((.64, .47, .37), (.91, .80, .68), .7 * f + .3 * g); q = mixc(q, (.56, .14, .13), .8 * veins(x * .8, y, z, 5., 3.)); u, v = worley(x * 9, a * 7, r * 20); return mixc(q, (.40, .28, .38), .7 * ss(.13, .08, u))
def split(c, n, p):
    o = p.copy()
    for i in np.nonzero((p == 3) | (p == 4))[0]:
        k = p[i] - 3; r, a = pol(*c[i], p[i]); w = wav(a, p[i]); x = c[i][0]
        o[i] = (13 if k == 0 else 23) + (3 if r < IN[k] + w + .004 else 2 if r < EL[k] + w + .004 else 1 if r < ME[k] + .006 and not (r > ME[k] - .004 and x < XE[k, 0] - .05) else 0)
    return o
shade = mk_shade(sdf, col, hgt, iscut, True)
@njit(**J)
def coy(x, y, z, nx, ny, nz, p):
    S = noise(x * 90, y * 90, z * 90); S2 = noise(x * 210, y * 210, z * 210); F = fbm(x * 4, y * 4, z * 4, 3); g = .5 * S + .5 * S2
    if p == 8:
        r = math.hypot(y, z); a = math.atan2(z, y); R = rch(x, a); e, nu, i = tcell(x, y, z)
        if r < R + .066:
            n = nend(x, r, y); q = mixc((.72, .43, .38), (.90, .66, .57), .5 * F + .5 * g); u = (x + .1) / .74 + .5 * math.floor(a / 1.05); ed = min(abs(u - math.floor(u + .5)) * .74, abs(a / 1.05 - math.floor(a / 1.05 + .5)) * .30 * (1. if nz < .9 else 9.)); q = mixc(q, (.48, .22, .22), .8 * ss(.014, .004, ed) * (1. if r < R + .01 else .0))
            b, c = worley(x * 2.7, a * 2.4, 7.); q = mixc(q, mixc((.42, .28, .42), (.58, .44, .56), S), .8 * ss(.17, .12, b) * (1. if r < R + .006 and nz < .9 else 0.)); return mixc(q, mixc((.34, .21, .40), (.54, .41, .58), S2), ss(1.04, .86, n))
        if z < -.06 and nz < .5: q = mixc((.62, .38, .34), (.82, .58, .50), .5 * F + .5 * g); return q
        m = mit(x, y, z); rr_ = h3(i, 3, 9); q = mixc((.74, .52, .46), (.92, .76, .67), .4 * F + .4 * g + .2 * rr_); k = worley(x * 26, y * 26, 2.)[0]; q = mixc(q, (.66, .42, .42), .4 * ss(.25, .12, k))
        if nu > 1.15: q = mixc(q, mixc((.50, .27, .20), (.72, .44, .31), .5 + .5 * math.sin(x * 150 + 5 * S)), ss(.30, .24, m) * ss(.03, .05, e))
        w = mixc((.36, .24, .42), (.58, .45, .60), .3 * S + .7 * S2); w = mixc(w, (.26, .15, .33), .8 * ss(.86, .95, nu)); w = mixc(w, (.26, .14, .32), ss(.30, .22, math.hypot(nu * 1., .1))); q = mixc(q, w, ss(1.02, .96, nu)); return mixc(q, (.54, .30, .30), .8 * ss(.026, .016, e))
    if p == 9:
        Y = y * 2.5; rf = .248 * (1 + .14 * (math.exp(-((Y + .75) / .22) ** 2) + math.exp(-((Y - 1.05) / .22) ** 2))); r = math.hypot(x, z); t = r - rf; a = math.atan2(x, -z)
        if t < .008: u, v = worley(y * 13, a * .25 * 26, 4.); q = mixc((.66, .42, .40), (.84, .62, .56), .5 * F + .5 * g); q = mixc(q, (.48, .24, .26), .65 * ss(.07, .01, v - u)); return mixc(q, (.44, .32, .46), .7 * ss(.16, .11, u))
        if t < .016: return mixc((.78, .66, .42), (.92, .84, .62), g)
        if t < .036: f = noise(y * 90, x * 30, 1.); return mixc((.48, .18, .17), (.74, .41, .35), .6 * f + .4 * S2)
        q = mixc((.62, .47, .39), (.88, .77, .67), .6 * noise(y * 10, a * 30, r * 60) + .4 * g); return mixc(q, (.54, .15, .15), .7 * veins(x, y, z, 7., 2.))
    a = math.atan2(z, x); f = noise(a * 9 + .6 * math.sin(y * 2), y * 2.2, 2.); f2 = noise(a * 34, y * 3., 5.); q = mixc((.40, .13, .11), (.68, .33, .27), .45 * f + .35 * f2 + .2 * S2); q = mixc(q, (.80, .58, .48), .45 * ss(.72, .86, noise(a * 15, y * 2., 9.))); return mixc(q, mixc((.80, .74, .64), (.94, .91, .84), f2), ss(.60, .90, abs(y) + .10 * (f2 - .5)))
@njit(**J)
def hgy(x, y, z, p):
    if p == 10: return .0026 * noise(math.atan2(z, x) * 30, y * 3, 2.) + .0006 * noise(x * 150, y * 150, z * 150)
    return .0012 * noise(x * 120, y * 120, z * 120)
_c0 = col; _h0 = hgt
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c): return _c0(x, y, z, nx, ny, nz, p, c) if p < 8 else coy(x, y, z, nx, ny, nz, p)
@njit(**J)
def hgt(x, y, z, p, c): return _h0(x, y, z, p, c) if p < 8 else hgy(x, y, z, p)
shade = mk_shade(sdf, col, hgt, iscut, True)

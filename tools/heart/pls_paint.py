import numpy as np, math
from numba import njit
from kit import *
from pls_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .6 else 0.
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * K; Y = y * K; Z = z * K; N = noise(x * 190, y * 190, z * 190); M = noise(x * 90, y * 90, z * 90)
    if p == 0: return .0016 * M + .0008 * N
    if p == 1: return .0008 * M + .0004 * N + (.0012 * noise(X * 20, Y * 20, Z * 90) if guard(X, Y, Z)[0] < .006 else 0.)
    if p == 2: return .0006 * M + .0004 * N
    if p == 3: return .0024 * noise(X * 60, Y * 4, Z * 60) + .0006 * N
    return .0016 * noise(X * 60, Y * 5, Z * 60) + .0006 * N
@njit(**J)
def nuk(q, n, S2): w = mixc(mixc((.36, .25, .42), (.60, .48, .62), S2), (.26, .15, .34), .7 * ss(.80, .96, n)); return mixc(q, w, ss(1.06, .95, n))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; Z = z * K; F = fbm(X * 4, Y * 4, Z * 4, 3); S = noise(x * 130, y * 130, z * 130); S2 = noise(x * 290, y * 290, z * 290); M = noise(x * 90, y * 90, z * 90)
    if p == 0:
        e, i, j, k, u, v, w = vor(X, Y, Z, .268, .240, .268, .22, 0.); r = h3(i, j, 77 + k); q = mixc((.62, .64, .44), (.86, .85, .66), .25 * F + .35 * M + .25 * S + .25 * r); t, a = mit(i, j, k, u, v, w)
        if t == 0: n = mnuc(i, j, k, u, v, w); q = nuk(q, n, S2); q = mixc(q, (.24, .12, .30), ss(.030, .022, math.sqrt((u - .02) ** 2 + (v - .015) ** 2 + w * w * .2)))
        else:
            if t in (2, 3): q = mixc(q, (.93, .90, .76), .45 * ss(.55, .8, noise((u / (.02 + max(0., .11 - abs(v)))) * 2.2, 1., float(i))) * ss(.11, .09, abs(v)) * ss(.095, .07, abs(u) + abs(v) * .5))
            q = mixc(q, (.34, .16, .42), .95 * ss(.25, .6, a))
            if t == 4: q = mixc(q, (.94, .92, .78), .9 * ss(.012, .006, abs(v)))
        q = mixc(q, mixc((.80, .82, .62), (.96, .95, .80), S), ss(.018, .011, e)); return mixc(q, (.52, .56, .36), .7 * ss(.005, .001, e))
    if p == 1:
        m = 9.
        for q_ in range(len(HA)): m = min(m, cap(X, Y, Z, HA, q_)[0])
        if m < .008 and Y > .80: return mixc((.72, .78, .58), (.90, .93, .78), .5 * S + .5 * ss(.8, 1.3, Y))
        gd, n, gu, gw = guard(X, Y, Z)
        if gd < .006:
            q = mixc((.42, .58, .30), (.62, .75, .44), .5 * F + .5 * S); a = chlo(X, Y, Z, 20.); q = mixc(q, (.22, .40, .16), .8 * ss(.42, .30, a)); q = mixc(q, (.84, .88, .66), .8 * ss(.030, .012, abs(gu)) * ss(.68, .74, Y)); 
            if c > .5 and Z > .74: q = mixc(q, (.88, .90, .70), ss(-.020, -.010, gd))
            return q
        if Y > .50:
            e, i, j, k, u, v, w = pave(X, Z); r = h3(i, j, 31 + k)
            if ny > .5: q = mixc((.58, .68, .42), (.76, .83, .58), .35 * F + .35 * S + .4 * r); q = mixc(q, (.33, .44, .21), .9 * ss(.026, .008, e)); return q
            q = mixc((.72, .79, .62), (.88, .92, .78), .5 * F + .5 * S); q = mixc(q, mixc((.50, .62, .36), (.66, .76, .48), S), ss(.040, .028, min(e, Y - .52, .775 - Y))); q = mixc(q, (.90, .93, .74), ss(.020, .012, min(e, Y - .52))); q = nuk(q, math.hypot(u - .07, Y - .60) / .042 if k == 0 else 9., S2); q = mixc(q, (.95, .94, .80), ss(.765, .785, Y)); return q
        g = pal(X, Y, Z); m = min(g[0], .50 - Y); a = chlo(X, Y, Z, 15.); q = mixc((.52, .66, .36), (.70, .80, .50), .5 * F + .5 * S); G = mixc((.20, .38, .14), (.38, .56, .24), .6 * S + .4 * F); G = mixc(G, (.16, .30, .11), .5 * ss(.5, .7, noise(X * 70, Y * 70, Z * 70))); q = mixc(q, G, ss(.44, .37, a) * ss(.014, .022, m)); return mixc(q, (.80, .86, .60), ss(.016, .010, m))
    if p == 2:
        e, i, j, k, u, v, w = vor(X, Y, Z, .44, .41, .44, .42, 1.); r = h3(i, j, 55 + k); a = chlo(X, Y, Z, 9.); q = mixc((.56, .69, .42), (.74, .83, .56), .4 * F + .4 * S + .2 * r); q = mixc(q, mixc((.70, .80, .74), (.84, .90, .84), .6 * F + .4 * S), ss(.105, .15, e)); G = mixc((.20, .40, .14), (.40, .60, .26), .6 * S + .4 * F); G = mixc(G, (.15, .31, .11), .55 * ss(.5, .7, noise(X * 60, Y * 60, Z * 60))); q = mixc(q, G, ss(.42, .36, a) * ss(.034, .046, e) * ss(.14, .11, e))
        t = r * 6.283; n = math.sqrt((u - .115 * math.cos(t)) ** 2 + (v - .115 * math.sin(t)) ** 2 + w * w) / .058; q = nuk(q, n, S2); q = mixc(q, (.24, .12, .30), ss(.35, .25, n)); q = mixc(q, mixc((.80, .86, .62), (.95, .96, .80), S), ss(.034, .026, e)); return mixc(q, (.50, .60, .34), .7 * ss(.007, .002, e))
    if p == 3:
        e, i, j, k, u, v, w = fib2(X + .012 * math.sin(Y * 5 + Z * 3), Z + .010 * math.sin(Y * 4)); r = h3(i, k, 9); L = noise(X * 60, Y * 4, Z * 60); q = mixc((.70, .54, .32), (.92, .80, .56), .35 * L + .25 * S + .3 * r + .2 * F)
        if ny > .5: q = mixc(q, (.62, .46, .26), .45 * (.5 + .5 * math.cos(e / .017 * 6.283)))
        pt = ss(.016, .010, math.hypot((Y * 9 + 3 * r + i) % 1. - .5, 0.) * .11) * ss(.50, .7, noise(X * 20, Y * 9, Z * 20)); q = mixc(q, (.44, .29, .15), .6 * pt); q = mixc(q, (.44, .28, .14), .85 * ss(.010, .003, e)); return mixc(q, (.36, .23, .13), .75 * ss(.072, .082, e))
    if p == 4:
        m, n, a = ves(X, Y, Z); L = noise(X * 60, Y * 5, Z * 60); t = thick(Y, a, n)
        if m < .012:
            q = mixc((.66, .46, .28), (.84, .66, .44), .4 * L + .3 * S + .3 * F)
            if n < 2: h = ss(.034, .024, math.hypot(m + .012, t)); q = mixc(q, mixc((.86, .70, .44), (.98, .87, .64), .5 * S + .5 * L), h); q = mixc(q, (.46, .29, .16), .6 * ss(.050, .034, t) * (1 - h))
            else: q = mixc(mixc((.82, .66, .42), (.95, .83, .60), .5 * S + .5 * L), (.38, .23, .13), ss(-.002, -.014, t)); 
            return q
        e, i, j, k, u, v, w = vor(X + .01 * math.sin(Y * 6), Y, Z, .145, .62, .14, .16, 0.); mm = min(e, m - .018); q = mixc((.58, .40, .24), (.78, .59, .38), .4 * L + .3 * S + .3 * h3(i, j, k)); pv = Y * 13; pu = math.hypot((pv - math.floor(pv) - .5) / 13, u) ; q = mixc(q, (.92, .78, .54), .8 * ss(.026, .020, pu) * ss(.010, .014, pu) * (1. if k == 0 and nz > .5 else 0.)); q = mixc(q, mixc((.80, .62, .38), (.94, .80, .56), S), ss(.026, .018, mm)); return mixc(q, (.48, .31, .17), .7 * ss(.006, .002, min(e, abs(m - .018))))
    m, i = sie(X, Z); cc, n = comp(X, Y, Z); pl = min(abs(Y - PLY[0]), abs(Y - PLY[1])) - .024
    if m < .008:
        q = mixc((.76, .62, .50), (.92, .82, .68), .4 * F + .3 * S + .3 * noise(X * 40, Y * 5, Z * 40))
        if pl < .006: q = mixc((.70, .48, .32), (.90, .70, .50), .5 * S + .5 * F); q = mixc(q, (.97, .90, .72), .8 * ss(.016, .006, abs(pore(X, Z, i))) * (1. if m < -.03 else 0.))
        return q
    if cc < .006: yy = min(abs(Y - .01), abs(Y - .62), abs(Y - 1.24)); b = min(-cc, yy); q = mixc((.62, .44, .46), (.82, .64, .60), .5 * M + .5 * S); q = nuk(q, cnuc(X, Y, Z, n), S2); u, v = worley(X * 18, Y * 18, Z * 18); q = mixc(q, (.56, .30, .26), .6 * ss(.26, .18, u) * ss(1.1, 1.3, cnuc(X, Y, Z, n))); return mixc(q, mixc((.86, .78, .58), (.97, .92, .76), S), ss(.022, .014, b))
    e, i2, j, k, u, v, w = vor(X, Y, Z, .20, .33, .20, .18, 0.); b = min(e, m - .016, cc - .012); q = mixc((.64, .68, .48), (.82, .84, .62), .4 * F + .4 * S + .3 * h3(i2, j, k)); u, v = worley(X * 15, Y * 15, Z * 15); q = mixc(q, (.94, .93, .82), .85 * ss(.30, .22, u) * ss(.026, .034, b)); q = mixc(q, mixc((.84, .82, .60), (.96, .94, .78), S), ss(.024, .015, b)); return mixc(q, (.56, .54, .34), .7 * ss(.006, .002, b))
shade = mk_shade(sdf, col, hgt, iscut, True)

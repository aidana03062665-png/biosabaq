import numpy as np, math
from numba import njit
from kit import *
from con_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .6 else 0.
@njit(**J)
def lacb(r, a, i):  # остеоцит қуысы: пластинкалар арасында
    g = .072; k = math.floor(r / g); n = max(5., math.floor(r * 26)); u = a / 6.28318 * n + .37 * k + i * .3; q = math.floor(u); return math.hypot((u - q - .5 - .25 * (h3(int(q), int(k), i) - .5)) * 6.28318 / n * r / .040, (r - (k + .5) * g) / .0125), k
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * K; Y = y * K; Z = z * K; N = noise(x * 190, y * 190, z * 190)
    if p == 0 or p == 5: return .0030 * noise(X * 3, Y * 75, Z * 75) + .0012 * noise(X * 40, Y * 75, Z * 75) + .0005 * N
    if p == 4: return .0006 * N
    if p == 7:
        v, t = ves(X, Y, Z)
        if v < .004: return .0008 * N
        if c < .5: return .0020 * noise(X * 40, Y * 40, Z * 3) + .0006 * N
        r, a, i = ost(X, Y)
        if i < 0: return .0016 * noise(X * 20 + Y * 50, Y * 30 - X * 14, 1.) + .0006 * N
        m, k = lacb(r, a, i); return .0020 * (.5 + .5 * math.cos(r / .036 * 6.28318)) - .0045 * ss(1.2, .7, m) * ss(.085, .10, r) + .0006 * N
    if p == 6:
        if Y > 1.06: return .0036 * noise(X * 5, Y * 60, Z * 5) + .0006 * N
        m = lac(X, Y, Z)[0]; return (.0012 if m < .9 else .0006) * noise(x * 90, y * 90, z * 90) + .0005 * N
    if p == 8:
        if segs(X, Y, Z, FC, .02) < .006: return .0008 * N
        a, b = worley(X * 7, Y * 7, Z * 7); return .0016 * ss(.07, .0, b - a) * (0. if Z > FA[fat(X, Y, Z)[2], 2] + .008 and c > .5 and FA[fat(X, Y, Z)[2], 4] > .5 else 1.) + .0004 * N
    return .0014 * noise(x * 90, y * 90, z * 90) + .0007 * N
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; Z = z * K; S = noise(x * 130, y * 130, z * 130); S2 = noise(x * 290, y * 290, z * 290); F = fbm(X * 4, Y * 4, Z * 4, 3); L = noise(X * 3, Y * 75, Z * 75)
    if p == 0: q = mixc((.74, .55, .48), (.93, .82, .74), .55 * L + .25 * F + .2 * S); return mixc(q, (.64, .44, .39), .35 * ss(.5, .8, noise(X * 52, 2., 1.)))
    if p == 1:
        n = nfib(X, Y, Z); q = mixc((.62, .36, .42), (.84, .60, .60), .4 * F + .4 * S + .2 * S2); return mixc(q, mixc(mixc((.32, .22, .38), (.56, .45, .58), S2), (.24, .14, .31), .7 * ss(.80, .98, n)), ss(1.12, .98, n))
    if p == 2: a = math.sqrt((X - MP[0]) ** 2 + (Y - MP[1]) ** 2 + (Z - MP[2]) ** 2); q = mixc((.74, .66, .60), (.95, .88, .80), 1.0 * ss(.20, .25, a) * .6 + .4 * S); return mixc(q, (.44, .36, .36), .5 * ss(.62, .72, noise(X * 16, Y * 16, Z * 16)))
    if p == 3:
        a, b = cax(X, Y, Z); r = math.hypot(a, b); th = math.atan2(a, b); u, v = worley(X * 4, th * 1.5, 1.)
        if r > CR - .013: q = mixc((.64, .26, .24), (.82, .46, .40), .5 * F + .5 * S); q = mixc(q, (.44, .17, .19), .45 * ss(.10, .02, v - u)); return mixc(q, mixc((.34, .20, .36), (.50, .36, .50), S2), ss(.22, .15, u))
        q = mixc((.52, .15, .14), (.72, .30, .26), .5 * F + .5 * S); return mixc(q, (.36, .10, .11), .5 * ss(.12, .02, v - u))
    if p == 4: return mixc((.52, .43, .20), (.78, .68, .40), .5 * S + .5 * F)
    if p == 5:
        r, q_, k = bun(X, Y, Z); q = mixc((.82, .69, .61), (1., .95, .89), .55 * L + .25 * F + .2 * S); q = mixc(q, (.62, .43, .39), .45 * ss(.075, .097, r)); q = mixc(q, (.70, .50, .44), .30 * ss(.55, .85, math.sin(X * 42 + 4 * noise(X, Y * 8, Z * 8))))
        if abs(nx) > .7: u, v = worley(Y * 34, Z * 34, 1.); q = mixc((.90, .78, .70), (.66, .45, .40), ss(.16, .02, v - u)); q = mixc(q, (.55, .34, .32), .8 * ss(.085, .097, r))
        n = ten(X, Y, Z); return mixc(q, mixc((.33, .22, .39), (.54, .42, .57), S2), ss(1.35, 1.05, n))
    if p == 6:
        if Y > 1.02 + .02 * math.sin(X * 5): f = noise(X * 4, Y * 46, Z * 4); q = mixc((.70, .44, .42), (.92, .74, .68), .7 * f + .3 * S); u, v = worley(X * 5, Y * 20, Z * 5); return mixc(q, (.36, .24, .42), .9 * ss(.20, .13, u))
        m, h, u, v = lac(X, Y, Z); q = mixc((.55, .63, .66), (.76, .81, .81), .5 * F + .25 * S + .25 * S2); q = mixc(q, (.44, .45, .58), .75 * ss(.20, .06, h)); q = mixc(q, (.80, .83, .84), .5 * ss(1.45, 1.2, m)); q = mixc(q, (.24, .22, .32), .8 * ss(1.14, 1.0, m))
        w = mixc((.72, .50, .54), (.90, .74, .72), S); w = mixc(w, mixc((.30, .20, .37), (.52, .40, .55), S2), ss(.036, .028, math.hypot(u - .008, v))); return mixc(q, w, ss(.88, .78, m))
    if p == 7:
        v, t = ves(X, Y, Z)
        if v < .004: return mixc((.62, .17, .15), (.80, .34, .28), S) if t == 0 else mixc((.27, .29, .44), (.44, .46, .60), S)
        q = mixc((.76, .65, .50), (.95, .88, .75), .45 * F + .3 * S + .25 * S2)
        if hole(X, Y) < .012 and c < .5: return mixc((.60, .38, .30), (.78, .56, .44), S)
        if c < .5:
            f = noise(X * 30, Y * 30, Z * 2.4); q = mixc(q, (.62, .49, .36), .45 * f); u, w = worley(X * 9, Y * 9, Z * 4.5); return mixc(q, (.33, .24, .18), .75 * ss(.14, .09, u))
        r, a, i = ost(X, Y)
        if i < 0: k = X * 9 + Y * 16 + 2 * noise(X * 3, Y * 3, 1.); g = k - math.floor(k); q = mixc(q, (.66, .53, .39), .35 * ss(.3, .5, g) * ss(.9, .7, g)); u, w = worley(X * 9, Y * 14, 2.); return mixc(q, (.30, .21, .16), .9 * ss(.15, .10, u))
        m, k = lacb(r, a, i); g = .5 + .5 * math.cos(r / .036 * 6.28318); q = mixc((.84, .74, .58), (.97, .91, .79), .6 * g + .25 * S + .15 * F); ray = noise(math.cos(a) * 34 * r / .2 + i, math.sin(a) * 34 * r / .2, 3.); n = math.floor(r / .012); rr = noise(a * 26., r * 5, float(i)); q = mixc(q, (.58, .44, .32), .50 * ss(.60, .74, rr)); q = mixc(q, (.28, .19, .15), .95 * ss(1.15, .85, m) * ss(.085, .10, r)); R0 = OS[i, 2] * (1 + .04 * math.sin(3 * a + i)); q = mixc(q, (.52, .38, .28), .8 * ss(.018, .006, R0 - r)); return mixc(q, (.62, .40, .32), .7 * ss(.075, .062, r))
    a = segs(X, Y, Z, FC, .02)
    if a < .006: q = mixc((.58, .17, .15), (.78, .35, .29), .5 * F + .5 * S); u, v = worley(X * 7, Y * 7, Z * 7); return mixc(q, (.38, .18, .30), .7 * ss(.22, .15, u))
    a, b, k = fat(X, Y, Z); n = fnu(X, Y, Z, k); u, v = worley(X * 7, Y * 7, Z * 7); h = h3(k, 3, 4)
    if c > .5 and FA[k, 4] > .5 and Z > FA[k, 2] + .008:
        q = mixc((.90, .74, .34), (.97, .86, .52), .7 * F + .3 * h); q = mixc(q, (.86, .62, .52), ss(-.030, -.018, a)); q = mixc(q, (.60, .36, .34), .7 * ss(-.010, -.002, a))
    else: q = mixc((.80, .62, .32), (.94, .82, .52), .5 * F + .3 * h + .2 * S); q = mixc(q, (.93, .84, .72), .55 * ss(.06, .0, v - u)); q = mixc(q, (.66, .42, .30), .6 * ss(.05, .0, b - a))
    return mixc(q, mixc((.33, .22, .39), (.54, .42, .57), S2), ss(1.08, .95, n))
shade = mk_shade(sdf, col, hgt, iscut, True)

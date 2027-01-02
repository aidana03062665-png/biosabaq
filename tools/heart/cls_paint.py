import numpy as np, math
from numba import njit
from kit import *
from cls_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def ribo(X, Y, Z, s): a, b = worley(X * s, Y * s, Z * s); return ss(.44, .26, a)
@njit(**J)
def fil(X, Z): return max(ss(.10, .03, net(X, Z, 4.2)), .7 * ss(.10, .03, net(X + 3, Z, 9.)))
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; N = noise(x * 150, y * 150, z * 150); M = noise(x * 70, y * 70, z * 70)
    if p == 0: return .0016 * M + .0008 * N + (.0022 * fil(X, Z) if Y > -.3 else 0.) + (.0030 * ribo(X, Y, Z, 17.) if Y > -.3 and deA(X, Y, Z) > .14 else .003 * noise(x * 30, y * 30, z * 30))
    if p == 5:
        t = deP(X, Y, Z)
        if t < .2: f = X * .6 + Y * .8 + Z * .5; g = X * .7 - Y * .6 + Z * .6; return .0030 * noise(f * 34, g * 3, 1.) + .0030 * noise(g * 34, f * 3, 5.) + .0008 * N
        return .0016 * M + .0008 * N + (.0022 * fil(X, Z) if Y > -.3 else 0.) + (.0030 * ribo(X, Y, Z, 17.) if Y > -.3 and deV(X, Y, Z) < -.07 else 0.)
    if p == 1: return .0022 * M + .0012 * N
    if p in (2, 6):
        if p == 2 and erA(X, Y, Z)[1]: return .0012 * M + .0005 * N
        return .0052 * ribo(X, Y, Z, 15.) + .0006 * M
    if p == 3: return .0012 * M + .0006 * N
    return .0012 * M + .0010 * N
@njit(**J)
def cyto(X, Y, Z, S, S2, F, a, b):
    q = mixc(a, b, .5 * F + .3 * S + .2 * S2); q = mixc(q, mixc(b, (1., .96, .88), .35), .55 * fil(X, Z)); q = mixc(q, mixc((.38, .25, .36), (.52, .37, .46), S2), .75 * ribo(X, Y, Z, 17.) * ss(.35, .6, noise(X * 3, 2., Z * 3))); return q
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; S = noise(x * 110, y * 110, z * 110); S2 = noise(x * 240, y * 240, z * 240); F = fbm(X * 2, Y * 2, Z * 2, 3); up = ny > .6
    if p == 0:
        t = deA(X, Y, Z)
        if up and Y > -.05 and t < .14:
            b = abs(t - .06) / .03; return mixc((.52, .30, .25), (.95, .82, .71), ss(.45, .9, b) * (.85 + .15 * S))
        if t < .10: return mixc((.62, .43, .36), (.86, .68, .57), .55 * F + .3 * S + .15 * S2)
        return cyto(X, Y, Z, S, S2, F, (.66, .50, .41), (.86, .72, .60))
    if p == 1:
        u = (X - NC[0]) / NR; v = (Y - NC[1]) / NR; w = (Z - NC[2]) / NR; r = math.sqrt(u * u + v * v + w * w); t = 1 - r
        if math.sqrt((u - .10) ** 2 + ((v - .02) * 1.1) ** 2 + (w + .06) ** 2) < .285 and t > .1 and v > -.1: return mixc(mixc((.30, .17, .30), (.48, .31, .44), .5 * S + .5 * fbm(u * 14, v * 14, w * 14, 2)), (.60, .44, .54), .4 * S2)
        if t < .1:
            if up and v > .02: return mixc((.84, .76, .86), (.93, .87, .93), S) if t < .036 or t > .058 else (.34, .25, .42)
            q = mixc((.48, .41, .54), (.68, .60, .71), .5 * F + .35 * S + .15 * S2); return q
        h = chrom(u, v, w); q = mixc((.66, .59, .68), (.79, .73, .80), .5 * S + .5 * F); return mixc(q, mixc((.30, .20, .40), (.44, .32, .53), S2), .92 * ss(.15, .7, h))
    if p in (2, 6):
        if p == 2 and erA(X, Y, Z)[1]: return mixc((.58, .64, .62), (.80, .84, .80), .5 * F + .3 * S + .2 * S2)
        q = mixc((.56, .67, .74), (.78, .87, .91), .45 * F + .35 * S + .2 * S2)
        if p == 2: d, k, cc = rer(X - NC[0], Y, Z - NC[2], 1.0, 2.0, 5.6, 5, .17, -.02)
        else: d, k, cc = rer(X - PC[0], Y, Z - PC[2], .70, -.75, 2.3, 3, .14, -.03)
        if cc < .018 and up: return (.34, .43, .49)
        q = mixc(q, (.80, .87, .88), .6 * (1. if up else 0.)); return mixc(q, mixc((.42, .28, .38), (.58, .42, .48), S2), .85 * ribo(X, Y, Z, 15.))
    if p == 3:
        a, b = gloc(X, Z); d, k, cc = gol(a / .95, (Y + .02) / .95, b / .95)
        if k == 6: return mixc((.70, .54, .34), (.90, .76, .54), .5 * F + .5 * S)
        q = mixc(mixc((.60, .42, .22), (.78, .60, .36), .5 * F + .5 * S), mixc((.78, .62, .40), (.92, .79, .58), S), k / 5.); return mixc(q, (.95, .85, .66), .45 * (1. if up else 0.))
    if p == 4:
        d, k = lys(X, Y, Z); r = math.sqrt((X - LY[k, 0]) ** 2 + (Y + .045) ** 2 + (Z - LY[k, 1]) ** 2)
        if LY[k, 3] > .5: return mixc((.48, .58, .58), (.72, .80, .78), .5 * S + .5 * F) if r > LY[k, 2] - .028 else mixc((.50, .55, .50), (.86, .88, .80), ss(-.05, .0, Y) * .7 + .3 * S)
        if r > LY[k, 2] - .028: return mixc((.56, .54, .32), (.78, .75, .50), .5 * S + .5 * F)
        a, b = worley(X * 16, Y * 16, Z * 16); return mixc(mixc((.62, .58, .38), (.76, .72, .50), S), mixc((.30, .24, .14), (.50, .38, .24), h3(int(a * 40), 1, 1)), ss(.42, .25, a))
    t = deP(X, Y, Z); v = deV(X, Y, Z)
    if v > -.075 and (v > -.02 or Y > -.03): return mixc((.44, .58, .60), (.66, .78, .77), .5 * F + .35 * S + .15 * S2) if v > -.012 or not up else mixc((.80, .87, .84), (.92, .95, .91), S)
    if t < .212:
        g = pdes(X, Y, Z)
        if g < .034 and Y > -.03: return mixc((.66, .50, .36), (.84, .68, .50), S)
        f = X * .6 + Y * .8 + Z * .5; q = mixc((.52, .58, .34), (.74, .77, .50), .5 * F + .5 * noise(f * 40, Z * 4, 1.))
        if up and Y > 0: q = mixc((.72, .75, .52), (.88, .88, .68), .5 * S + .5 * noise(t * 70, math.atan2(Z, X) * 6, 1.)); q = mixc(q, (.56, .60, .36), .7 * ss(.055, .03, t))
        return q
    if t < .27: return mixc((.78, .62, .44), (.92, .78, .60), S)
    return cyto(X, Y, Z, S, S2, F, (.62, .62, .42), (.80, .79, .58))
def split(c, n, p):
    q = p.copy(); c = c.astype(float) * 2
    for i, (x, y, z) in enumerate(c):
        k = p[i]
        if k == 0: q[i] = 0 if deA(x, y, z) < .135 else 1
        elif k == 1:
            u, v, w = (np.array([x, y, z]) - NC) / NR; t = 1 - math.sqrt(u * u + v * v + w * w); q[i] = 15 if t < .1 else 4 if math.sqrt((u - .1) ** 2 + ((v - .02) * 1.1) ** 2 + (w + .06) ** 2) < .285 and v > -.1 else 3
        elif k == 2: q[i] = 6 if erA(x, y, z)[1] else 5
        elif k == 3: q[i] = 7
        elif k == 4: q[i] = 9 if LY[lys(x, y, z)[1], 3] > .5 else 8
        elif k == 6: q[i] = 5
        else:
            t = deP(x, y, z); v = deV(x, y, z); q[i] = 13 if v > -.065 else 10 if t < .212 else 11 if t < .27 else 12
    return q
shade = mk_shade(sdf, col, hgt, iscut, True, (.8, .8, .78))

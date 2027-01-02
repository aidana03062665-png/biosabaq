import numpy as np, math
from numba import njit
from kit import *
from neu_shape import *
from paint import mixc
@njit(**J)
def bowl(X, Y, Z): return math.hypot(X / 1.06, Y) < .50 and Z < .30 and soma(X, Y, Z) < -.002
@njit(**J)
def iscut(x, y, z, gz, p):
    if p == 3: return 1. if z > .004 else 0.
    if p == 4: return 1. if z > .02 and abs(x) > .34 else 0.
    X = x * K; Y = y * K; Z = z * K
    if p == 0: return 1. if bowl(X, Y, Z) else 0.
    return 1. if p == 2 and gz > .8 and mye(X)[1] == 3 and abs(axc(X, Y, Z)[1]) < .012 else 0.
@njit(**J)
def lam(y, z): return .5 + .5 * math.cos((math.hypot(y, z) - .262) / .0190 * 6.2832)
@njit(**J)
def mt(x, y): return noise(x * 2.2, y * 46, 1.) * .6 + .4 * (.5 + .5 * math.cos(y / .020 * 3.1416 + 2.5 * noise(x * 2, y * 5, 3.)))
@njit(**J)
def hgt(x, y, z, p, c):
    N = noise(x * 150, y * 150, z * 150); M = noise(x * 70, y * 70, z * 70)
    if p == 3: return .0055 * lam(y, z) + .0006 * N if c > .5 else .0022 * M + .0010 * noise(x * 12, math.atan2(y, z) * 26, 1.)
    if p == 4: return .0050 * mt(x, y) + .0008 * N if c > .5 else .0024 * M + .0010 * N
    X = x * K; Y = y * K; Z = z * K
    if p == 0 and c > .5: return .0022 * noise(X * 60, Y * 60, Z * 60) + .0016 * noise(X * 26, Y * 26, Z * 26)
    if p == 2: return .0013 * (.5 + .5 * math.cos(abs(axc(X, Y, Z)[0]) / .0125 * 6.283)) if c > .5 else .0011 * M + .0004 * N + .0013 * noise(X * 50, Y * 7, Z * 7)
    return .0017 * M + .0007 * N + .0012 * noise(X * 9, Y * 9, Z * 9)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    S = noise(x * 110, y * 110, z * 110); S2 = noise(x * 240, y * 240, z * 240)
    if p == 3:
        F = fbm(x * 4, y * 4, z * 4, 3); r = math.hypot(y, z)
        if c > .5:
            e = nend(x); Rm = .262 + .245 * e ** .55
            if r < Rm + .002: return mixc(mixc((.55, .44, .30), (.72, .60, .44), S), (.97, .93, .82), lam(y, z) ** .7)
            q = mixc((.62, .66, .58), (.80, .82, .72), .5 * F + .5 * S); n = math.hypot((abs(x) - .72) / 2.6, y - .505); return mixc(q, mixc((.36, .26, .44), (.56, .46, .62), S2), ss(.050, .040, n))
        return mixc(mixc((.66, .66, .54), (.86, .85, .72), .5 * F + .3 * S + .2 * noise(x * 10, math.atan2(y, z) * 20, 1.)), (.60, .50, .38), .5 * ss(.34, .18, abs(x)))
    if p == 4:
        F = fbm(x * 4, y * 4, z * 4, 3)
        if c > .5:
            q = mixc((.80, .58, .44), (.95, .80, .66), mt(x, y)); u, v = worley(x * 4.2, y * 13, 1.); q = mixc(q, (.62, .30, .24), .85 * ss(.24, .17, u)); return mixc(q, (.66, .42, .34), .7 * ss(.205, .222, abs(y)))
        q = mixc((.74, .52, .42), (.92, .74, .62), .45 * F + .35 * S + .2 * S2); u, v = worley(x * 24, y * 24, z * 24); return mixc(q, (.36, .46, .58), .75 * ss(.28, .18, u) * ss(.20, .10, abs(x)))  # натрий арналары
    X = x * K; Y = y * K; Z = z * K; F = fbm(X * 4, Y * 4, Z * 4, 3)
    if p == 2:
        q = mixc((.84, .78, .64), (.97, .93, .83), .4 * F + .4 * S + .2 * S2); u, i = mye(X)
        if c > .5: q = mixc((.64, .53, .38), (.98, .94, .84), .5 + .5 * math.cos(abs(axc(X, Y, Z)[0]) / .0125 * 6.283))
        else: a, b = axc(X, Y, Z); k = .115 * math.cos(i * 1.9 - .3); n = ell(X - (MY[i, 0] + MY[i, 1]) / 2 - .03, a - k, b - .11, .070, .034, .06); q = mixc(q, mixc((.50, .40, .58), (.68, .58, .72), S2), .85 * ss(.006, -.004, n) * ss(.05, .09, b))
        return mixc(q, (.70, .58, .46), .5 * ss(.86, 1., abs(u)))
    q = mixc((.68, .47, .40), (.92, .75, .65), .45 * F + .33 * S + .22 * S2)
    if p == 1: return mixc(q, mixc((.50, .55, .46), (.74, .77, .62), .6 * S + .4 * F), ss(.010, -.004, balls(X, Y, Z, BT)))
    if p == 0 and (c > .5 or (math.hypot(X, Y) < .3 and nuc(X, Y, Z) < .215 and Z > .05)):
        n = nuc(X, Y, Z); o, k = org(X, Y); g = golgi(X, Y); q = mixc((.83, .66, .58), (.95, .83, .74), .5 * S + .5 * noise(X * 26, Y * 26, Z * 26)); q = mixc(q, (.76, .56, .48), .4 * ss(.5, .7, noise(X * 60, Y * 60, Z * 60)))
        kd = OR[k, 5]; t = ss(.004, -.004, o)
        if kd == 1: q = mixc(q, mixc((.44, .34, .54), (.66, .55, .70), noise(X * 70, Y * 70, 2.)), .92 * t)
        elif kd == 2: cs = math.cos(OR[k, 2]); sn = math.sin(OR[k, 2]); u = (X - OR[k, 0]) * cs + (Y - OR[k, 1]) * sn; q = mixc(q, mixc((.56, .26, .18), (.84, .52, .36), .5 + .5 * math.cos(u * 640)), .92 * t)
        else: q = mixc(q, mixc((.60, .56, .34), (.78, .72, .48), S), .9 * t)
        q = mixc(q, mixc((.66, .46, .22), (.86, .68, .40), S), .95 * ss(.003, -.002, g)); q = mixc(q, (.70, .44, .38), .7 * ss(-.030, -.010, soma(X, Y, Z)))
        if n < .215: q = mixc((.62, .54, .68), (.82, .75, .84), .5 * S + .5 * S2); q = mixc(q, (.42, .31, .54), .75 * ss(.54, .68, noise(X * 30, Y * 30, Z * 30))); q = mixc(q, (.34, .22, .44), .9 * ss(.182, .200, n)); u, v = worley(X * 30, Y * 30, Z * 30); q = mixc(q, (.80, .70, .80), .7 * ss(.25, .15, u) * ss(.190, .2, n)); d = math.sqrt((X - .03) ** 2 + (Y - .05) ** 2 + (Z - .145) ** 2); q = mixc(q, mixc((.28, .15, .32), (.44, .26, .44), S), ss(.066, .057, d))
    return q
def split(c, n, p):
    X = c * K; q = p.copy(); q[(p == 0) & (np.hypot(X[:, 0] / 1.06, X[:, 1]) > .60)] = 6; q[(p == 0) & (np.sqrt((X[:, 0] + .03) ** 2 + (X[:, 1] - .02) ** 2 + (X[:, 2] - .10) ** 2) < .209) & (X[:, 2] > .10)] = 5; return q
shade = mk_shade(sdf, col, hgt, iscut, True)

import numpy as np, math
from numba import njit
from kit import *
from bls_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c): return .0012 * noise(x * 110, y * 110, z * 110) + .0006 * noise(x * 280, y * 280, z * 280)
@njit(**J)
def veins(x, y, z, s, w): n = noise(x * s + 7, y * s, z * s) + .35 * noise(x * s * 2.3, y * s * 2.3, z * s * 2.3); return ss(w, w * .35, abs(n - .675))
@njit(**J)
def zone(x, y, z):  # 0 сырты, 1 шырышты қабық, 2 кесінді
    r = math.hypot(x, z); e, u = pdist(r, y); th = TH * (1 - .55 * ss(.8, 1., u)); a = ang(x, z); c = ((A1 - A0) * .5 - abs(a - math.pi / 2)) * max(r, .03)
    if c < .022 and -.02 < e < th + .03: return 2
    return 0 if e < th * .5 else 1
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; Z = z * K; F = fbm(X * 3, Y * 3, Z * 3, 3); S = noise(x * 110, y * 110, z * 110); S2 = noise(x * 280, y * 280, z * 280); g = .5 * S + .5 * S2
    if p == 0:
        r = math.hypot(X, Z); a = ang(X, Z); e, u = pdist(r, Y); th = TH * (1 - .55 * ss(.8, 1., u)); q = zone(X, Y, Z)
        if q == 2:
            t = e / th; f = noise(r * 30 + Y * 8, a * 40, Y * 40); w = worley(X * 17, Y * 17, Z * 17); m = mixc((.48, .19, .17), (.72, .40, .33), .5 * f + .4 * S2); m = mixc(m, (.84, .66, .56), .8 * ss(.06, .02, w[1] - w[0])); m = mixc((.84, .72, .56), m, ss(.02, .09, t)); m = mixc(m, mixc((.84, .64, .55), (.94, .80, .71), F), ss(.66, .74, t)); return mixc(m, mixc((.72, .36, .33), (.86, .52, .46), S), ss(.90, .95, t))
        if q == 0:
            b = mbun(a, u); m = mixc((.50, .22, .19), (.77, .47, .39), .45 * F + .35 * b + .2 * noise(a * 60, u * 20, 1.)); m = mixc(m, (.86, .72, .58), .45 * ss(.42, .1, b) + .25 * ss(.3, .05, u)); m = mixc(m, (.47, .10, .12), .75 * veins(X, Y, Z, 3.2, .035)); return mixc(m, (.34, .24, .36), .5 * veins(X + 5, Y, Z, 2.1, .03))
        R = rug(a, u, Y); m = mixc((.66, .34, .31), (.91, .67, .59), .35 * F + .45 * R + .2 * g); m = mixc(m, (.60, .17, .17), .45 * veins(X, Y, Z, 5., .03)); return mixc(m, mixc((.80, .55, .47), (.93, .73, .64), F), .6 * tri(X, Y, Z))
    if p == 1:
        r = math.hypot(X, Z); q = mixc((.68, .38, .34), (.90, .65, .58), .5 * F + .5 * g); return mixc(q, (.58, .30, .26), .6) if r > .072 else q
    if p < 4:
        r = math.hypot(X, Z); a = math.atan2(X, Z); yc = YN if p == 2 else YN - .62
        cu = (abs(a) - .85) * max(r, .02)
        if cu < .016: w = worley(r * 34, Y * 34, 1.); q = mixc((.56, .22, .19), (.77, .44, .37), .5 * h3(int(r * 34), int(Y * 34), 1) + .5 * S); q = mixc(q, (.86, .68, .58), .85 * ss(.10, .03, w[1] - w[0])); return q
        b = abs(math.sin((Y - yc) * (60. if p == 2 else 50.) + .9 * math.sin(a * 3) + 1.2 * noise(a * 3, Y * 9, 1.)))
        if p == 2: q = mixc((.58, .32, .28), (.82, .57, .48), .4 * F + .4 * b + .2 * S)
        else: q = mixc((.40, .11, .10), (.68, .29, .24), .35 * F + .45 * b + .2 * S); q = mixc(q, (.78, .48, .40), .22 * (.5 + .5 * math.sin(a * 190)))
        return mixc(q, (.84, .70, .58), .6 * ss(.25, .05, b))
    q = mixc((.70, .48, .40), (.90, .72, .60), .5 * F + .3 * g + .2 * noise(X * 20, Y * 3, Z * 20)); return mixc(q, (.56, .15, .15), .7 * veins(X, Y * .6, Z, 7., .035))
def split(c, n, p):
    o = p.copy()
    for i in np.nonzero(p == 0)[0]: o[i] = 10 + zone(*(c[i] * K))
    return o
shade = mk_shade(sdf, col, hgt, iscut, True)

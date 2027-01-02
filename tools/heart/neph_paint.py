import numpy as np, math
from numba import njit
from kit import *
from neph_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .75 and ((1 < p < 8) or p == 9) else 0.
@njit(**J)
def loc(x, y, z, p):
    k = p
    if p == 7: a = trk(x, y, z, OFF[7], OFF[8]); b = trk(x, y, z, OFF[8], OFF[9]); k = 7 if a[0] - a[2] < b[0] - b[2] else 8
    d, s, R, zc = trk(x, y, z, OFF[k], OFF[k + 1]); return d / R, s, R, zc, k
@njit(**J)
def cells(x, y, z, p):  # қуыс жағынан: көпбұрышты жасушалар
    rr, s, R, zc, k = loc(x, y, z, p); c = CEL[k]; a = math.acos(cl((z - zc) / (rr * R + 1e-9), -1., 1.)) * R / c; return worley(s / c, a * 1.1, k * 3.)
@njit(**J)
def tile(x, y):  # ұлпадағы басқа түтікшелер: қыртыста көлденең, милы затта бойлық кесілген
    w = .010 * (noise(x * 14, y * 14, 1.) - .5); k = ss(-.17, -.11, y + .03 * noise(x * 7, 1., 1.)); a, b = worley((x + w) * 13., (y - w) * 13. * .9, 2.); u = (x + .05 * (noise(x * 3, y * 1.6, 5.) - .5)) * 17.; f = abs(u - math.floor(u) - .5) * 2; return k, a, b, f, math.floor(u)
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 0: a, b = worley(x * 34, y * 34, z * 34); return .0010 * noise(x * 190, y * 190, z * 190) + .0012 * noise((a - b) * 30, a * 40, 1.)
    if p == 1: a, b = worley(x * 26, y * 26, z * 26); return .0016 * ss(.28, .0, a) + .0006 * fbm(x * 60, y * 60, z * 60, 2)
    if p == 8:
        k, a, b, f, j = tile(x, y); e = b - a; cort = .010 * ss(.02, .20, e) - .012 * ss(.30, .16, a) + .0018 * noise(x * 90, y * 90, 1.); med = .009 * ss(1., .7, f) - .010 * ss(.34, .18, f) + .0016 * noise(x * 60, y * 40, 1.); return (cort * k + med * (1 - k)) * .55
    rr, s, R, zc, k = loc(x, y, z, p); q = s / CEL[k]; e = abs(q - math.floor(q) - .5) * 2
    if c: return .0005 * noise(x * 220, y * 220, z * 30) - .0010 * ss(.93, 1., e) * (1. if k < 7 else .3)
    if rr < .88: a, b = worley(0., 0., 0.) if False else cells(x, y, z, p); return .0030 * ss(.0, .25, b - a) + .0016 * ss(.25, .0, a) + (.0016 * noise(x * 240, y * 240, z * 240) if k == 2 else 0.)
    return .0006 * fbm(x * 70, y * 70, z * 70, 2) + (.0035 * math.sin(s * 210) if k in (7, 8) else 0.)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 12, y * 12, z * 12, 3); G = fbm(x * 60, y * 60, z * 60, 2)
    if p == 0:
        a, b = worley(x * 34, y * 34, z * 34); m = 9.
        for i in range(len(GK)): m = min(m, cap(x, y, z, GK, i)[0])
        q = mixc((.50, .10, .09), (.74, .26, .21), .5 * F + .5 * G); pd = mixc((.70, .50, .40), (.90, .74, .60), G); q = mixc(q, pd, .85 * ss(.001, .0045, m) + .22 * noise((a - b) * 30, a * 40, 1.)); return mixc(q, (.42, .26, .34), .55 * ss(.0075, .0095, m))
    if p == 1:
        a, b = worley(x * 26, y * 26, z * 26); q = mixc((.66, .48, .38), (.88, .74, .60), .5 * F + .5 * G); q = mixc(q, (.44, .30, .40), .7 * ss(.20, .12, a)); return mixc(q, (.60, .40, .32), .4 * ss(.06, .0, b - a))
    if p == 8:
        k, a, b, f, j = tile(x, y); e = b - a; n = noise(x * 46, y * 46, 3.)
        A = mixc((.46, .24, .18), (.64, .40, .30), .4 * F + .6 * n); A = mixc(A, (.20, .09, .08), ss(.26, .14, a)); A = mixc(A, (.40, .09, .08), .75 * ss(.10, .03, e)); A = mixc(A, (.30, .18, .24), .6 * ss(.30, .15, worley(x * 62, y * 62, 2.)[0]) * ss(.28, .36, a))
        M = mixc((.44, .22, .18), (.64, .41, .32), .5 * noise(x * 8, y * 2, j * 3.) + .5 * n); M = mixc(M, (.20, .09, .08), ss(.30, .14, f)); M = mixc(M, (.40, .10, .09), .7 * ss(.86, .97, f)); M = mixc(M, (.30, .18, .24), .5 * ss(.30, .15, worley(x * 62, y * 40, 2.)[0]) * ss(.34, .5, f)); T = mixc(M, A, k); return mixc((T[0] * .80, T[1] * .78, T[2] * .78), (.37, .21, .17), .42)
    rr, s, R, zc, k = loc(x, y, z, p); q = s / CEL[k]; i = math.floor(q); f = q - i - .5; e = abs(f) * 2; I = INN[k]; t = cl((rr - I) / (1. - I), 0., 1.)
    if k >= 7:  # тамыр қабырғасы
        ar = k < 9; lo = mixc((.50, .16, .13), (.72, .34, .27), .5 * F + .5 * noise(s * 150, rr * 30, 1.)) if ar else mixc((.48, .24, .26), (.66, .42, .42), .5 * F + .5 * G)
        if rr < I + .04 and not c: return mixc((.52, .14, .13), (.72, .30, .26), G) if ar else mixc((.40, .16, .22), (.58, .30, .34), G)
        if c: lo = mixc(lo, (.90, .74, .62), ss(.22, .06, t)); lo = mixc(lo, (.38, .20, .28), .7 * ss(.30, .18, math.hypot((s * 46 - math.floor(s * 46) - .5) * .8, (t - .60) * 1.6))); lo = mixc(lo, (.84, .70, .58), .6 * ss(.82, .96, t))
        return lo
    B = (.84, .60, .47) if k == 2 else (.84, .74, .62) if k == 3 else (.80, .62, .52) if k == 4 else (.86, .72, .56) if k == 5 else (.80, .77, .70); D = (B[0] * .76, B[1] * .68, B[2] * .66); w = mixc(D, B, .35 * F + .65 * G)
    if c:
        if k == 4 or k == 5 or k == 2: w = mixc(w, D, .55 * ss(.35, .75, noise(s * 420, t * 2.5, 1.)) * ss(.45, .7, t))  # базальды жолақтар
        w = mixc(w, (D[0] * .72, D[1] * .66, D[2] * .7), .75 * ss(.90, .99, e)); nr = .5 * (1. - I) * R / CEL[k]; u = math.hypot(f / .20, (t - .52) * (1. - I) * R / CEL[k] / .20); w = mixc(w, (.36, .22, .36), .92 * ss(1.10, .85, u)); w = mixc(w, (.56, .38, .50), .6 * ss(.5, .2, math.hypot(f / .20 + .2, (t - .56) * (1. - I) * R / CEL[k] / .20)))
        if k == 2: w = mixc(w, mixc((.72, .42, .38), (.92, .74, .64), noise(s * 700, 1., 1.)), ss(.20, .12, t))  # щёткалы жиек
        return mixc(w, (.66, .42, .34), .7 * ss(.94, .99, t))
    if rr < I + (1 - I) * .55:
        a, b = cells(x, y, z, p); w = mixc(w, D, .25); w = mixc(w, (D[0] * .62, D[1] * .56, D[2] * .6), .7 * ss(.14, .02, b - a)); w = mixc(w, (.40, .25, .38), .55 * ss(.24, .15, a) * (.5 if k == 2 else 1.)); return mixc(w, (.92, .74, .64), .30 * noise(x * 240, y * 240, z * 240)) if k == 2 else w
    return mixc(w, (.62, .38, .30), .35)
shade = mk_shade(sdf, col, hgt, iscut, True)

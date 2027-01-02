import numpy as np, math
from numba import njit
from kit import *
from tis_shape import *
from paint import mixc
from epi import fib
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * K; Y = y * K; Z = z * K; b = bm(X, Z, p); N = noise(x * 190, y * 190, z * 190)
    if capx(X, Y, Z) < .10 and Y < b: return .001 * N
    if Y < b: return .0050 * fib(X * 1.6 + Z * 1.6, Y * 1.5) + .0008 * N
    if p == 4:
        t = lay(X, Y, Z)[2]; return .0008 * N + .0045 * ss(.16, .06, t) * noise(X * 7, Y * 60, Z * 7)
    H = HT[p]; i, j, ax, az, e = cell(X, Z, Y / H, p)
    if gob(i, j, p) > .5 and Y > .42: u, v = worley(X * 30, Y * 30, Z * 30); return .0026 * ss(.02, .25, v - u)
    if p in (1, 2) and Y > H - .07: return .0022 * noise(X * 110, Y * 14, Z * 110)
    return .0012 * noise(x * 110, y * 90, z * 110) + .0008 * N
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; Z = z * K; b = bm(X, Z, p); S = noise(x * 130, y * 130, z * 130); S2 = noise(x * 290, y * 290, z * 290); F = fbm(X * 4, Y * 4, Z * 4, 3); cp = capx(X, Y, Z)
    if Y < b:
        if cp < .098:
            q = mixc((.52, .15, .14), (.74, .32, .28), .5 * F + .5 * S)
            if nz > .5: q = mixc((.80, .54, .48), (.92, .72, .64), S)
            else: f = X * 3.1; f = f - math.floor(f) - .5; q = mixc(q, (.40, .17, .26), .7 * ss(1.1, .8, math.hypot(f / .16, (Y + .2) / .05)))
            return q
        d = b - Y; U = X * 1.6 + Z * 1.6; f = fib(U, Y * 1.5); q = mixc((.64, .37, .34), (.91, .71, .64), .75 * f + .25 * S); q = mixc(q, (.48, .24, .24), .55 * ss(.42, .22, f)); q = mixc(q, mixc((.55, .33, .48), (.72, .50, .60), S), ss(.045, .030, d))
        u, v = worley(U * 2.4 + noise(U, Y, 5.), Y * 8, 4.); return mixc(q, (.34, .22, .40), .9 * ss(.17, .11, u) * ss(.05, .07, d))
    if p == 4:
        u, v, t = lay(X, Y, Z); e = v - u; q = mixc((.70, .42, .40), (.89, .68, .61), .5 * S + .3 * S2 + .2 * F); q = mixc(q, (.58, .34, .40), .55 * ss(.72, .98, t)); q = mixc(q, mixc((.86, .66, .52), (.96, .84, .70), S), ss(.17, .09, t)); q = mixc(q, (.52, .30, .38), .7 * ss(.27, .19, t) * ss(.12, .17, t) * ss(.45, .6, S2)); q = mixc(q, (.46, .25, .27), (.8 if t > .15 else .45) * ss(.10, .02, e)); r = .21 + .06 * t
        return mixc(q, mixc((.30, .20, .36), (.52, .41, .55), S2 * .7 + S * .3), .95 * ss(.17, .27, t) * ss(r + .03, r - .03, u))
    H = HT[p]; h = Y / H; i, j, ax, az, e = cell(X, Z, h, p); g = gob(i, j, p); n = nuc(i, j, ax, az, X, Y, Z, p); r = h3(i, j, 77)
    A = ((.72, .46, .43), (.70, .43, .44), (.68, .41, .39), (.62, .41, .46), (0., 0., 0.))[p]; B = ((.90, .70, .64), (.89, .67, .64), (.88, .64, .57), (.84, .64, .66), (0., 0., 0.))[p]; q = mixc(A, B, .25 * F + .40 * S + .25 * S2 + .2 * r)
    if g > .5 and Y > .36:
        u, v = worley(X * 30, Y * 30, Z * 30); w = mixc((.68, .63, .50), (.91, .88, .74), ss(.03, .30, v - u) * .8 + .2 * S); q = mixc(q, w, ss(.36, .44, Y) * ss(.010, .022, e))
    if p == 3: k = bas(X, Y, Z); q = mixc(q, (.56, .35, .42), .7 * ss(1.4, 1.1, k)); q = mixc(q, mixc((.30, .20, .36), (.48, .36, .52), S2), ss(.92, .80, k)); n = n if k > 1.3 else 9.
    w = mixc((.33, .23, .38), (.57, .46, .58), .3 * S + .7 * S2); w = mixc(w, (.24, .14, .31), .8 * ss(.74, .94, n)); w = mixc(w, (.25, .14, .32), ss(.30, .20, math.hypot(X - ax - .02, Y - (.085 if p == 0 else .19 if p == 1 else .29 if p == 2 else .36 - .30 * (.5 - h3(i, j, 31)))) / .09)); q = mixc(q, w, ss(1.05, .95, n))
    q = mixc(q, (.47, .25, .29), .85 * ss(.016, .004, e))
    if p == 2 and g < .5 or p == 1: q = mixc(q, mixc((.56, .32, .33), (.90, .70, .64), noise(X * 110, 1., Z * 110)), .8 * ss(H - .085, H - .070, Y)); q = mixc(q, (.48, .26, .28), .7 * ss(H - .10, H - .09, Y) * ss(H - .070, H - .08, Y))
    if p == 3: q = mixc(q, (.46, .26, .32), .7 * ss(H - .075, H - .065, Y) * ss(H - .035, H - .05, Y))
    return q
shade = mk_shade(sdf, col, hgt, iscut, True)

import numpy as np, math
from numba import njit
from kit import *
from mus_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def band(X, s):  # саркомер: 1 қара (А) жолақ, Z сызығы
    u = X * s; f = u - math.floor(u); return ss(.24, .32, f) * ss(.90, .82, f), ss(.035, .018, abs(f - .07)), ss(.05, .02, abs(f - .57))
@njit(**J)
def strip(X, Y, Z, p): s = 11. if p == 0 else 8.5; return band(X + .020 * (noise(X * 2, Y * 9, Z * 9) - .5) + .006 * noise(X * 3, Y * 40, Z * 40), s)
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * K; Y = y * K; Z = z * K; N = noise(x * 150, y * 150, z * 150); L = noise(x * 6, y * 130, z * 130)
    if p == 1: return .0024 * L + .0006 * N
    a, b, h = strip(X, Y, Z, p); return .0022 * a + .0016 * b + .0016 * L + .0005 * N
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; Z = z * K; F = fbm(x * 5, y * 9, z * 9, 3); S = noise(x * 130, y * 130, z * 130); L = noise(x * 6, y * 130, z * 130)
    if p == 1:
        m, k, t = smc(X, Y, Z); q = mixc((.66, .38, .34), (.86, .60, .53), .3 * F + .3 * S + .4 * L); q = mixc(q, (.58, .30, .28), .5 * ss(.75, 1., abs(t))); n = smn(X, Y, Z, k)
        if Z > SM[k, 2] + .02: A = mixc((.32, .22, .36), (.54, .43, .56), S); q = mixc(q, mixc(A, (.24, .15, .29), .7 * ss(.9, 1.0, n)), ss(1.08, .96, n))
        return q
    cp = capl(X, Y, Z) if p == 0 else ccap(X, Y, Z); d = (fbr(X, Y, Z)[0] if p == 0 else cad(X, Y, Z)[0])
    if cp < .012 and cp < d: q = mixc((.56, .16, .14), (.76, .34, .28), .5 * F + .5 * S); i = X * 2.2; return mixc(q, (.38, .22, .36), .8 * ss(1.1, .85, math.hypot((i - math.floor(i) - .5) / .16, nz / .5)))
    a, b, h = strip(X, Y, Z, p); lo = (.47, .20, .18) if p == 0 else (.50, .22, .19); hi = (.84, .58, .51) if p == 0 else (.82, .54, .47); q = mixc(hi, lo, .85 * a); q = mixc(q, (.34, .15, .15), .75 * b); q = mixc(q, hi, .30 * h); q = mixc(q, (q[0] * .80, q[1] * .76, q[2] * .76), .6 * L + .4 * S)
    if p == 0:
        m, k = fbr(X, Y, Z); g = math.atan2(Y - FB[k, 1], Z - FB[k, 0]); op = FB[k, 2] + .06 * math.sin(g * 3 + k) + .05 * (noise(g * 2, k * 3., 1.) - .5)
        if X < op - .01 or k > 2: q = mixc(q, (.80, .58, .52), .22); n = nucl(X, k, g); q = mixc(q, mixc((.30, .21, .36), (.54, .43, .57), S), ss(1.08, .96, n) * ss(-.03, -.005, m + .02)) if -1.2 < g < 1.9 else q
        if k < 3: q = mixc(q, (.92, .78, .70), .8 * ss(.035, .012, abs(X - op)) * ss(-.03, -.01, m))
        if nx > .7 and X > 1.9: q = mixc((.58, .26, .23), (.74, .42, .36), S)
        return q
    n = canu(X, Y)
    if Z > .02: q = mixc(q, mixc((.30, .21, .36), (.54, .43, .57), S), ss(1.08, .96, n)); q = mixc(q, (.86, .66, .56), .35 * ss(1.5, 1.1, n) * ss(1.0, 1.1, n))
    return mixc(q, (.27, .15, .24), .92 * ss(.016, .008, disc(X, Y)))
shade = mk_shade(sdf, col, hgt, iscut, True)

import numpy as np, math
from numba import njit
from kit import *
from nws_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .6 and p == 0 else 0.
@njit(**J)
def tile(x, y):
    X = x * K; Y = y * K; w = .03 * (noise(X * 5, Y * 5, 1.) - .5); k = ss(YB - .06, YB + .05, Y + .06 * (noise(X * 3, 1., 1.) - .5)); a, b = worley((X + w) * 15., (Y - w) * 13., 2.); u = X / wid(Y) * 1.05 * 22. + .8 * noise(X * 2, Y * 1.2, 5.); f = abs(u - math.floor(u) - .5) * 2; return k, a, b, f, math.floor(u)
@njit(**J)
def hgt(x, y, z, p, c):
    N = noise(x * 150, y * 150, z * 150)
    if p == 0:
        if c < .5: return .0016 * noise(x * 60, y * 60, z * 60)
        k, a, b, f, j = tile(x, y); e = b - a; cort = .0045 * ss(.02, .22, e) - .0045 * ss(.28, .14, a); med = .0040 * ss(1., .7, f) - .0040 * ss(.32, .16, f); return (cort * k + med * (1 - k)) * .7 + .0012 * N
    if p == 1: return .0012 * N
    if p == 2: a, b = worley(x * 40, y * 40, z * 40); return .0016 * ss(.28, .0, a)
    if p < 7: a, b = worley(x * 72, y * 72, z * 72); return .0016 * ss(.0, .22, b - a) + .0010 * ss(.28, .0, a)
    return .0012 * noise(x * 60, y * 60, z * 60)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F_ = fbm(x * 14, y * 14, z * 14, 3); S = noise(x * 120, y * 120, z * 120)
    if p == 0:
        k, a, b, f, j = tile(x, y); e = b - a; A = mixc((.46, .25, .19), (.64, .41, .31), .4 * F_ + .6 * S); A = mixc(A, (.24, .11, .10), ss(.24, .12, a)); A = mixc(A, (.40, .12, .10), .75 * ss(.10, .03, e)); M = mixc((.44, .22, .18), (.62, .40, .31), .5 * noise(x * 14, y * 4, j * 3.) + .5 * S); M = mixc(M, (.24, .11, .10), ss(.30, .14, f)); M = mixc(M, (.40, .12, .10), .7 * ss(.86, .97, f)); Y = y * K
        M = mixc(M, (.70, .50, .40), .5 * ss(-1.0, -1.65, Y)); T = mixc(mixc(M, A, k), (.38, .22, .18), .30); T = mixc(T, (.86, .72, .60), ss(1.555, 1.585, Y + .012 * noise(x * 12, 1., 1.)))
        return T if c > .5 else mixc(T, (.44, .24, .20), .5)
    if p == 1: q = mixc((.54, .13, .11), (.76, .29, .23), .5 * F_ + .5 * S); a, b = worley(x * 70, y * 70, z * 70); return mixc(q, (.88, .68, .56), .75 * ss(.26, .12, a))
    if p == 2: a, b = worley(x * 40, y * 40, z * 40); return mixc(mixc((.70, .52, .40), (.90, .76, .62), .5 * F_ + .5 * S), (.44, .30, .40), .7 * ss(.20, .12, a))
    if p < 7:
        B = (.86, .62, .44) if p == 3 else (.74, .71, .50) if p == 4 else (.88, .78, .62) if p == 5 else (.72, .70, .66); q = mixc((B[0] * .74, B[1] * .68, B[2] * .66), B, .35 * F_ + .65 * S); a, b = worley(x * 72, y * 72, z * 72); q = mixc(q, (B[0] * .55, B[1] * .48, B[2] * .50), .45 * ss(.14, .03, b - a)); return mixc(q, (.38, .24, .36), .75 * ss(.24, .15, a))
    return mixc((.52, .15, .12), (.72, .29, .23), .5 * F_ + .5 * S) if p == 7 else mixc((.24, .28, .42), (.40, .46, .62), .5 * F_ + .5 * S)
shade = mk_shade(sdf, col, hgt, iscut, True)

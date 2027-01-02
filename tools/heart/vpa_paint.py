import numpy as np, math
from numba import njit
from kit import *
from vpa_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .5 else 0.
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * K; Y = y * K; N = noise(x * 150, y * 150, z * 150)
    if c < .5: return .0012 * N
    return .0011 * N + .0010 * noise(x * 290, y * 290, 1.)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; F = fbm(x * 8, y * 8, z * 8, 3); S = noise(x * 130, y * 130, z * 130); S2 = noise(x * 280, y * 280, z * 60)
    if c < .5: return mixc((.66, .38, .36), (.86, .62, .56), .5 * F + .5 * S)
    t = dep(X, Y); m, u, v = bud(X, Y)
    if m < 1.06:
        w = math.sqrt(max(.02, 1 - u * u)) + .05; f = v / w * 3.2; j = math.floor(f); e = abs(f - j - .5) * 2; A = (.80, .62, .42) if int(j) % 2 == 0 else (.84, .74, .62); q = mixc((A[0] * .82, A[1] * .78, A[2] * .76), A, S); q = mixc(q, (.50, .34, .28), .8 * ss(.72, .95, e)); q = mixc(q, mixc((.32, .23, .36), (.50, .40, .52), S2), .95 * ss(1.1, .85, math.hypot((f - j - .5) / .30, (u + .25 - .14 * math.sin(j * 4.)) / .17))); return mixc(q, (.56, .34, .32), ss(.97, 1.05, m))
    if t < 1.: q = ecol(SX(X, Y), t, 5., S, S2); return mixc(q, (.93, .80, .72), .7 * ss(.95, .99, t))
    q = conn(X, Y, S); k = ss(-1.50, -1.75, Y + .05 * math.sin(X * 3))  # төменде – тіл бұлшықеті
    f = Y * 17 + 1.2 * noise(X * 1.5, Y * 2, 7.) + X * .8; e = abs(f - math.floor(f) - .5) * 2; M = mixc((.48, .20, .18), (.68, .36, .31), .3 * F + .3 * S + .4 * noise(X * 30, Y * 8, 2.)); M = mixc(M, (.84, .64, .56), ss(.82, .97, e)); q = mixc(q, M, k); g, i, r = gl(X, Y)
    if g < .105:
        a = math.atan2(Y - AC[i, 1], X - AC[i, 0]) / math.pi * 4.5; s = abs(a - math.floor(a) - .5) * 2; A = mixc((.60, .42, .46), (.80, .62, .60), S); A = mixc(A, (.40, .25, .32), .8 * ss(.86, .98, s)); A = mixc(A, (.30, .21, .35), .95 * ss(1., .8, math.hypot(s / .5, (g - .074) / .017))); A = mixc(A, (.90, .78, .70), ss(.030, .020, g)); q = mixc(q, A, ss(.102, .094, g))
    elif r < .045: q = mixc(q, (.82, .62, .56), ss(.045, .036, r)); q = mixc(q, (.46, .26, .26), ss(.024, .014, r))
    n = nerv(X, Y); return mixc(q, mixc((.74, .62, .38), (.90, .81, .58), noise(X * 50, Y * 5, 1.)), ss(.006, -.006, n) * (1 - .5 * ss(.02, .0, g - .09)))
shade = mk_shade(sdf, col, hgt, iscut, True)

import numpy as np, math
from numba import njit
from kit import *
from olf_shape import *
from paint import mixc
TY = np.array([[.70, .50, .36], [.48, .55, .59], [.57, .50, .60], [.52, .56, .44]])  # рецептор түрлері
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .5 else 0.
@njit(**J)
def fib(x, y): return noise(x * 5 + 2 * noise(x * 3, y * 4, 1.), y * 46 + 9 * noise(x * 3.4, y * 3, 3.), 2.)
@njit(**J)
def hgt(x, y, z, p, c):
    N = noise(x * 140, y * 120, z * 140)
    if p == 0:
        if y < S1: return .0012 * N + .0016 * noise(x * 280, y * 240, 1.)
        g, k, dd = gld(x, y); return .0055 * fib(x, y) * ss(.030, .036, g) + .0010 * N
    if p == 1: return .0016 * N + .0030 * noise(x * 14, y * 70, 1.)
    if p == 2: a, b = worley(x * 44, y * 44, 1.); return .0024 * ss(.26, .10, a) + .0016 * N + (.004 * fib(x, y) if y < 1.14 / K else 0.)
    if p == 5: return .0030 * noise(x * 90, y * 90, z * 90) + .0020 * N
    return .0010 * noise(x * 200, y * 90, z * 200)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 9, y * 9, z * 9, 3); S = noise(x * 130, y * 110, z * 130); S2 = noise(x * 300, y * 260, 1.)
    if p == 3 or p == 4:
        m, k = nd(x, y, z, NA if p == 3 else NB); t = 0 if p == 3 else NB_I[k] % 4; i = (0 if x < -.4 else 4) if p == 3 else NB_I[k]; B = (TY[t, 0], TY[t, 1], TY[t, 2]); D = (B[0] * .68, B[1] * .66, B[2] * .70); q = mixc(D, (min(1., B[0] * 1.22), min(1., B[1] * 1.22), min(1., B[2] * 1.22)), .4 * F + .6 * S); cx = (-2.55 + i * .73) / K; u = math.hypot((x - cx) / .032, (y + .535 / K) / .040)
        if nz > .3: q = mixc(q, mixc((.30, .22, .34), (.52, .42, .54), S2), .9 * ss(1.06, .92, u)); q = mixc(q, (.24, .15, .28), .8 * ss(.34, .22, u))
        return q
    if p == 5: q = mixc((.60, .44, .36), (.88, .74, .62), .4 * F + .6 * noise(x * 90, y * 90, z * 90)); a, b = worley(x * 24, y * 24, z * 24); return mixc(q, (.46, .30, .28), .6 * ss(.14, .02, b - a))
    if p == 1:
        q = mixc((.72, .60, .44), (.93, .86, .70), .4 * F + .6 * noise(x * 14, y * 70, 1.)); a, b = worley(x * 11, y * 15, z * 11); q = mixc(q, (.62, .30, .24), .8 * ss(.44, .34, a)); a, b = worley(x * 26, y * 40, 7.); return mixc(q, (.36, .24, .20), .8 * ss(.16, .10, a))
    if p == 2:
        g = 9.
        for i in range(4): g = min(g, math.hypot(x - HX[i], y - GY))
        q = mixc((.66, .52, .46), (.90, .78, .70), .4 * F + .6 * S); f = fib(x, y); q = mixc(q, mixc((.60, .44, .38), (.92, .82, .70), f), ss(1.20 / K, 1.12 / K, y)); a, b = worley(x * 44, y * 44, 1.); gr = ss(1.98 / K, 2.02 / K, y); q = mixc(q, mixc((.34, .25, .38), (.52, .42, .54), S), ss(.24, .16, a) * (.9 * gr + .75 * ss(.120, .112, g) * ss(.096, .100, g)) + .0); a, b = worley(x * 19, y * 19, 4.); q = mixc(q, (.38, .28, .42), .8 * ss(.13, .08, a) * (1 - gr)); m = mit(x, y); q = mixc(q, mixc((.66, .42, .36), (.86, .62, .52), S), ss(.003, -.002, m)); dd = 9.
        for i in range(len(MC)): dd = min(dd, math.hypot(x - MC[i, 0], y - MC[i, 1]))
        q = mixc(q, (.34, .22, .36), .9 * ss(.016, .013, dd)); return mixc(q, (.72, .50, .46), ss(-.016, -.006, bulb(x, y)) * .7)
    j, u, e, h = sup(x, y)
    if h < 1.:
        q = mixc((.70, .46, .42), (.88, .68, .60), .3 * F + .45 * S + .25 * S2); q = mixc(q, (.78, .66, .46), .30 * ss(.5, .1, h)); m, t = nucs(x, y); A = (.34, .25, .37) if t == 1 else (.42, .31, .40) if t == 2 else (.28, .20, .33); q = mixc(q, mixc(A, (A[0] * 1.5, A[1] * 1.5, A[2] * 1.4), S2), ss(1.05, .95, m)); q = mixc(q, (.52, .30, .31), .85 * ss(.0070, .002, e) * ss(.95, 1.05, m)); g, k, dd = gld(x, y); q = mixc(q, (.92, .82, .70), .8 * ss(.011, .008, dd)); q = mixc(q, (.52, .32, .32), .8 * ss(.004, .002, dd)); return mixc(q, (.94, .80, .72), ss(.985, 1., h))
    f = fib(x, y); q = mixc((.64, .38, .35), (.90, .70, .63), .75 * f + .25 * S); a, b = worley(x * 9 + 2 * noise(x * 2, y * 2, 5.), y * 16, 4.); q = mixc(q, (.34, .23, .38), .9 * ss(.17, .11, a)); g, k, dd = gld(x, y)
    if g < .034:
        i = k // 3; w = k % 3; a = math.atan2(y - AC[i, 1] - (.016 if w == 1 else -.006), x - AC[i, 0] - (w - 1) * .062) / math.pi * 5; s = abs(a - math.floor(a) - .5) * 2; A = mixc((.76, .66, .56), (.93, .85, .74), S); A = mixc(A, (.56, .38, .36), .8 * ss(.88, .98, s)); A = mixc(A, (.34, .24, .37), .9 * ss(1., .8, math.hypot(s / .5, (g - .0255) / .005))); A = mixc(A, (.50, .32, .32), ss(.011, .008, g)); q = mixc(q, A, ss(.033, .031, g))
    elif dd < .010 and y < AC[0, 1]: q = mixc(q, (.90, .80, .68), .7 * ss(.010, .008, dd))
    return q
shade = mk_shade(sdf, col, hgt, iscut, True)

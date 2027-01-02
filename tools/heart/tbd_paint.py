import numpy as np, math
from numba import njit
from kit import *
from tbd_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .5 else 0.
@njit(**J)
def hgt(x, y, z, p, c):
    N = noise(x * 130, y * 130, z * 130)
    if p == 3: return .0022 * noise(x * 120, y * 14, z * 120) + .0006 * N
    if p: return .0012 * N + .0016 * noise(x * 150, y * 24, z * 90)
    return .0012 * N + .0010 * noise(x * 280, y * 280, 1.)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; F = fbm(x * 8, y * 8, z * 8, 3); S = noise(x * 130, y * 110, z * 130); S2 = noise(x * 280, y * 280, z * 60)
    if p == 3: return mixc((.70, .57, .34), (.91, .82, .60), .4 * F + .6 * noise(x * 120, y * 14, z * 120))
    if p:
        j, u, w = cel(X, Y); g = .6 * S + .4 * noise(x * 150, y * 24, 2.); q = mixc((.66, .44, .28), (.88, .68, .46), g) if p == 1 else mixc((.64, .52, .44), (.86, .76, .66), g); q = mixc(q, (.50, .32, .26), .6 * ss(.36, .5, abs(u))); n = math.hypot(u / .30, (Y + .15 + .28 * math.sin(j * 2.1)) / .20); A = mixc((.32, .22, .36), (.54, .43, .56), S2); A = mixc(A, (.22, .13, .28), .8 * ss(.30, .20, math.hypot(u / .30 - .15, (Y + .12 + .28 * math.sin(j * 2.1)) / .20))); q = mixc(q, A, ss(1.05, .93, n)) if Y < 1.1 else q; return mixc(q, (.90, .78, .60), .6 * ss(1.18, 1.3, Y))
    t = (top(X) - Y) / (top(X) - base(X)); a = abs(X) - W(Y) if Y0 - .1 < Y < Y1 else 9.
    if c < .5 and t < .9: return mixc((.66, .40, .37), (.86, .64, .58), .5 * F + .5 * S)
    if t < 1.: q = ecol(X * 2.5 + .6 * math.exp(-max(a, 0.) * 2) * Y, t, 8., S, S2); return mixc(q, (.94, .82, .74), .8 * ss(.975, .99, t))
    return conn(X * .8, Y * .8, S)
shade = mk_shade(sdf, col, hgt, iscut, True)

import numpy as np, math
from numba import njit
from kit import *
from iss_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; N = .0010 * noise(x * 90, y * 90, z * 90) + .0006 * noise(x * 200, y * 200, z * 200)
    if p == 0:
        t = top(X, Z) - Y
        return N + .0035 * epi.fib(X * 1.6, Y * 1.6 + Z) if t > base(X, Z) else N + (.002 * noise(x * 20, t * 90, z * 20) if t < .06 else 0.)
    return N
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; S = noise(x * 110, y * 110, z * 110); S2 = noise(x * 240, y * 240, z * 240); F = fbm(X * 3, Y * 3, Z * 3, 3)
    if p == 0:
        t = top(X, Z) - Y; h = base(X, Z)
        if t < .05 and ny > .25 or t < .01: return mixc((.66, .50, .42), (.86, .71, .60), .5 * F + .3 * S + .2 * noise(X * 2, 1., Z * 12))
        if t < h: return epi.ecol(X * 7.5, t / h, 7., S, S2)
        q = epi.conn(X * .8, Y * .8 + Z, S); return mixc(q, (.58, .30, .28), .55 * math.exp(-((X - .2) / .30) ** 2) * ss(1.1, .5, t))
    r = math.sqrt(Y * Y + Z * Z); a = math.atan2(Y, -Z)
    if r < .515:
        A, B = endo(X, a); q = mixc((.66, .40, .36), (.86, .62, .55), .5 * F + .3 * S + .2 * S2); q = mixc(q, (.46, .25, .24), .6 * ss(.09, .02, B - A)); return mixc(q, (.48, .30, .40), .6 * ss(.22, .10, A))
    if r < .528: return mixc((.84, .72, .58), (.94, .84, .72), S)
    if r < .583: return mixc((.52, .25, .22), (.76, .46, .40), .6 * (.5 + .5 * math.sin(X * 46 + 3 * noise(X * 2, a, 2.))) + .4 * S)
    return mixc((.66, .50, .42), (.88, .76, .66), .6 * epi.fib(X, a) + .4 * S)
shade = mk_shade(sdf, col, hgt, iscut, True, (.8, 1.05, 1.05))

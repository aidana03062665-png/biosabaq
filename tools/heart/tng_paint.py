import numpy as np, math
from numba import njit
from kit import *
from tng_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c): return .0014 * noise(x * 210, y * 210, z * 90) + .0012 * noise(x * 90, y * 90, z * 90)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; F = fbm(x * 7, y * 7, z * 7, 3); S = noise(x * 110, y * 110, z * 110); f = zone(X, Y); a, ra, b, rb = near(X, Y); u, v = fili(X, Y); q = mixc((.74, .46, .42), (.86, .60, .55), .6 * F + .4 * S); w = mixc((.90, .76, .69), (.97, .88, .82), S); q = mixc(q, w, .85 * ss(.60, .15, u) * f * (.6 + .6 * F)); q = mixc(q, mixc((.74, .44, .41), (.85, .60, .55), F), 1 - f)
    q = mixc(q, mixc((.74, .34, .31), (.86, .50, .45), S), .9 * ss(1.1, .9, a / ra)); t = b / rb; q = mixc(q, mixc((.70, .40, .37), (.84, .60, .54), S), ss(1.0, .92, t)); q = mixc(q, (.36, .15, .15), .8 * ss(.97, 1.08, t) * ss(1.40, 1.26, t)); q = mixc(q, (.52, .24, .25), .5 * ss(.6, .0, nz)); k = 1. + .50 * f; return (q[0] * k, q[1] * k * (1 + .16 * f), q[2] * k * (1 + .14 * f))
shade = mk_shade(sdf, col, hgt, iscut, True)

import numpy as np, math
from numba import njit
from kit import *
from disc_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def fib(x, y, z):  # қабат сайын талшық бағыты ауысады (±30°)
    r, a = rad(x, z); f, k = lam(r); s = 1. if k % 2 == 0 else -1.; u = a * .5; return noise((u * .5 + s * y * .87) * 120, k * 3., (u * .87 - s * y * .5) * 12), f, k, r
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 1: return .004 * fbm(x * 12, y * 12, z * 12, 3)
    n, f, k, r = fib(x, y, z); return .0030 * n + .0016 * fbm(x * 30, y * 30, z * 30, 2)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 7, y * 7, z * 7, 3); G = fbm(x * 30, y * 30, z * 30, 2)
    if p == 1: return mixc((.66, .58, .42), (.90, .86, .72), .5 * F + .5 * noise(x * 16, y * 16, z * 16))
    n, f, k, r = fib(x, y, z); q = mixc((.68, .62, .52), (.92, .89, .81), .3 * F + .7 * n); q = mixc(q, (.62, .66, .66), .35 if k % 2 == 0 else .0); q = mixc(q, (.48, .36, .28), .55 * ss(.20, .02, min(f, 1 - f)) * ss(.40, .46, r)); return mixc(q, (.80, .70, .52), .6 * ss(.55, .42, r))
shade = mk_shade(sdf, col, hgt, iscut, False)

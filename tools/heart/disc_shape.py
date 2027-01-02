# Омыртқааралық диск: жоғарғы беті қиылған, алдынан сына алынған (joint3.js)
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; COST = 6.; NM = {0: 'ring', 1: 'nuc'}; BOX = {0: ((-.66, -.22, -.52), (.66, .24, .52), .0072, 60000), 1: ((-.36, -.20, -.36), (.36, .26, .30), .0060, 16000)}
def drop(c, n, p): return (p == 0) & (n[:, 1] < -.9)
@njit(**J)
def rad(x, z):  # 1 – шеті, 0 – ортасы (бүйрек пішіні, арты ойыс)
    a = math.atan2(z, x); R = .58 * (1. - .16 * abs(math.sin(a)) ** 1.5) * (1. - .20 * math.exp(-((a + math.pi / 2) / .55) ** 2)); R *= .95 if z < 0 else 1.; return math.hypot(x, z) / R, a
@njit(**J)
def nuc(x, y, z): return ell(x, y - .0, z + .035, .255, .165, .190) + .012 * (fbm(x * 9, y * 9, z * 9, 3) - .5)
@njit(**J)
def lam(r): u = (r - .40) * 20.; return u - math.floor(u), math.floor(u)
@njit(**J)
def wedge(x, z): return max(-x * .80 - z * .60 + .03, x * .80 - z * .60 + .03) if z > -.3 else 9.  # теріс – сына ішінде
@njit(**J)
def sdf(x, y, z, p):
    r, a = rad(x, z); top = .105 + .030 * ss(.3, .9, r) + .006 * (fbm(x * 8, z * 8, 1., 2) - .5); n = nuc(x, y, z)
    if p == 1: return smax(n, y - .175 - .012 * noise(x * 8, z * 8, 2.), .03) * .9
    b = (r - 1. - .035 * (1 - (y / .14) ** 2)) * .42; f, k = lam(r); st = .007 * ss(.25, .0, min(f, 1 - f)) if r > .40 else 0.
    d = smax(b, abs(y) - top + st, .02); d = smax(d, -n + .004, .012); w = wedge(x, z - .10); f2, k2 = lam(r); return smax(d, -w - .004 * (k2 % 2), .008)

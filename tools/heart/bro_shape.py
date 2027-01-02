# Бронх кесіндісі (ось z бойымен): шырышты қабық, тегіс бұлшықет, бездер, шеміршек, айналасында альвеолалар
import numpy as np, math
from numba import njit, prange
from kit import *
DIV = 2.2; NM = {0: 'bronchus'}; BOX = {0: ((-1.3, -1.3, -1.0), (1.3, 1.3, .08), .0085, 60000)}
@njit(**J)
def pol(x, y): return math.sqrt(x * x + y * y), math.atan2(y, x)
@njit(**J)
def inn(a, z):  # қуыстың шеті: бойлық қатпарлар
    return .47 + .030 * math.sin(a * 9 + 1.2 * math.sin(z * 2)) + .016 * math.sin(a * 5 + 1.) + .008 * math.sin(a * 17 + z * 3)
@njit(**J)
def outr(a, z): return 1.10 + .03 * math.sin(a * 3 + z * 2) + .03 * math.sin(a * 5 - 1)
@njit(**J)
def lob(x, y, z): a, b = worley(x * 7.5, y * 7.5, z * 7.5); return b - a
@njit(**J)
def sdf(x, y, z, p):
    r, a = pol(x, y); d = r - outr(a, z); d += -.045 * ss(.0, .5, lob(x, y, z)) + .02
    zc = .010 * (noise(x * 7, y * 7, 1.) - .5)
    if r > .98: w, v = worley(x * 9, y * 9, 2.); zc -= .05 * ss(.40, .2, w)  # айналасындағы альвеола ұяшықтары
    k, h = cart(r, a); zc += .010 * ss(.02, -.01, k)
    d = smax(d, z - zc, .010); d = smax(d, -(r - inn(a, z)), .018); return max(d, -z - .92)
@njit(**J)
def cart(r, a):  # шеміршек тақталары
    d = 9.; h = 0.
    for i in range(4):
        c = -2.6 + i * 1.57 + .12 * math.sin(i * 5.); w = .52 + .10 * math.sin(i * 3. + 1); q = (a - c + 9.42478) % 6.28318 - 3.14159; e = abs(q) - w; m = .865 + .012 * math.sin(a * 4); t = .062 * math.sqrt(max(.02, 1 - (q / w) ** 2)) + .012
        f = max(abs(r - m) - t, e * .86)
        if f < d: d = f
    return d, h

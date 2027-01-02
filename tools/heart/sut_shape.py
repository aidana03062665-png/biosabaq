# Бас сүйек жігі үлкейтілген: екі сүйек пластинасы мен арасындағы дәнекер ұлпа (joint3.js)
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; COST = 6.; NM = {0: 'left', 1: 'right', 2: 'fib'}
BOX = {0: ((-.48, -.58, -.34), (.30, .58, .04), .0062, 30000), 1: ((-.30, -.58, -.34), (.48, .58, .04), .0062, 30000), 2: ((-.32, -.58, -.34), (.32, .58, .04), .0062, 24000)}
def drop(c, n, p): return n[:, 2] < -.8
def tw(y, z): return 0.
@njit(**J)
def sut(x, y, z):  # жік сызығына дейінгі (x бойымен) арақашықтық: тісшелер бір-біріне ілінеді
    k = .55 + .45 * ss(-.30, -.05, z); u = x + .040 * k * (noise(y * 9, x * 7, z * 2 + 3) - .5) * 2; v = y + .050 * k * (noise(x * 13, y * 6, z * 2 + 8) - .5) * 2
    a = .095 * math.sin(v * 21 + 2.2 * math.sin(v * 5)) + .045 * math.sin(v * 47 + u * 9) + .018 * math.sin(v * 101 + u * 20); return (u - a * k) * .62
@njit(**J)
def dip(x, y, z): a, b = worley(x * 17, y * 17, z * 17); c, e = worley(x * 33, y * 33, z * 33 + 4); return min((.17 - (b - a)) / 16, (.22 - (e - c)) / 30)  # диплоэ
@njit(**J)
def slab(x, y, z):
    zt = .010 * (fbm(x * 5, y * 5, 1., 3) - .5) * 2 - .05 * (x * x + y * y); return smax(smax(max(abs(x) - .44, abs(y) - .54), z - zt, .012), -.30 - z, .01), zt - z
@njit(**J)
def sdf(x, y, z, p):
    d, h = slab(x, y, z); s = sut(x, y, z); g = .010 + .008 * noise(y * 14, z * 9, 5.)
    if p == 2: return smax(smax(d + .012, abs(s) - g - .002, .004), z + .012 + .010 * noise(x * 40, y * 40, 1.), .004)
    d = smax(d, (s if p == 0 else -s) + g, .014)
    if h > .060 and h < .245 and d > -.05: d = smax(d, -max(dip(x, y, z), max(.066 - h, h - .238)), .005)
    a, b = worley(x * 15, y * 15, 3.)
    if h < .05: d = smax(d, -(math.hypot(a / 15., 0.) - .010 * ss(.5, .7, noise(x * 5, y * 5, 2.))), .006)
    return d

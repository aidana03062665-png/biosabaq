# Қабыну сахнасы (immune3.js): g/is – 0 тері қимасы (эпидермис, дерма, жара), 1 ашық тамыр (эндотелий, қабырғасы). DIV .5
import numpy as np, math
from numba import njit
from kit import *
import epi
DIV = .5; COST = 4.; MINC = 120
NM = {0: 'skb', 1: 'ves'}
BOX = {0: ((-1.61, -.99, -.66), (1.61, .58, .01), .0115, 60000), 1: ((-1.61, -.34, -.34), (1.61, .34, .04), .0085, 52000)}
@njit(**J)
def top(x, z): return 1.03 + .05 * math.sin(x * 3) + .07 * (noise(x * 4, z * 4, 1.) - .5) - .62 * math.exp(-((x - .2 - .05 * math.sin(z * 9)) / .15) ** 2) - .05 * ss(.42, .5, abs(noise(x * 2.2, z * 2.2, 9.) - .5) * -1 + .5)
@njit(**J)
def base(x, z): return .44 + .13 * math.sin(x * 9 + 2 * noise(x * 2, z * 2, 3.)) * math.sin(z * 7 + 1.2) + .05 * (noise(x * 5, z * 5, 6.) - .5)  # эпидермис қалыңдығы
@njit(**J)
def skin(x, y, z):
    t = (top(x, z) - y); h = base(x, z); fl = .020 * ss(.55, .9, noise(x * 9, t * 60, z * 9)) * ss(.10, .0, t); f = epi.fib(x * .9, y * .9 + z) if t > h else 0.
    a, b = epi.strat(x * 7.5, t / h, 7.) if 0. < t < h else (.5, .5); c = -z - .014 + .012 * ss(.0, .14, b - a) * (1. if t < h else 0.) + .020 * (f - .5); return max(-(t * .8 + fl), -c, abs(x) - 3.2, -1.93 - y, -z - 1.3)
@njit(**J)
def endo(x, a): u = x * 1.15 + .30 * math.sin(a * 5); A, B = worley(u, a * 3.1 + .2 * math.sin(x * 2), 2.); return A, B
@njit(**J)
def tube(x, y, z):
    r = math.sqrt(y * y + z * z); a = math.atan2(y, -z); A, B = endo(x, a); i = .50 - .020 * ss(.0, .18, B - A) - .034 * ss(.30, .08, A) + .012 * noise(x * 3, a * 3, 4.); o = .605 + .02 * noise(x * 3, a * 3, 8.) + .008 * epi.fib(x, a); f = .010 * math.sin(x * 46 + 3 * noise(x * 2, a, 2.)) * ss(.53, .55, r) * ss(.585, .57, r); return max(i - r, r - o, z - .03 - f, abs(x) - 3.2)
@njit(**J)
def sdf(x, y, z, p): X = x * 2; Y = y * 2; Z = z * 2; return max(-.03, (skin(X, Y, Z) if p == 0 else tube(X, Y, Z)) * .42)

# Ауа мен қан шекарасы: екі альвеола арасындағы қалқа, ішінде қылтамыр (алды ашық)
import numpy as np, math
from numba import njit, prange
from kit import *
DIV = 2.2; NM = {0: 'wall', 1: 'macro'}; BOX = {0: ((-1.55, -.85, -.85), (1.55, .75, .06), .0068, 46000), 1: ((-.9, .2, -.5), (.1, .95, .35), .0062, 9000)}
N1 = np.array([[-1.02, .17], [.18, .14]]); N2 = (.86, .22)  # I және II тип жасушаларының ядролары
@njit(**J)
def top(x, z):  # жоғарғы беті: жұқа жалпақ жасушалар, ядросы тұсы томпақ
    y = .125 + .035 * math.sin(x * 2.1 + .5) + .02 * math.sin(z * 5 + x * 3); y += .075 * math.exp(-((x + 1.02) / .17) ** 2 - ((z + .12) / .22) ** 2) + .07 * math.exp(-((x - .18) / .16) ** 2 - ((z + .10) / .22) ** 2); return y
@njit(**J)
def bot(x, z): return -.60 + .035 * math.sin(x * 1.9 + 2.) + .02 * math.sin(z * 4 - x * 2) - .06 * math.exp(-((x + .45) / .18) ** 2 - ((z + .1) / .2) ** 2)
@njit(**J)
def lum(x, y, z):  # қылтамыр қуысы
    yc = -.245 + .03 * math.sin(x * 2. + .4); r = .245 + .016 * math.sin(x * 4.1); d = math.sqrt((y - yc) ** 2 + ((z + .02) * .80) ** 2) - r; d += .045 * math.exp(-((x - .55) / .17) ** 2 - ((y - yc + r) / .12) ** 2); return d  # эндотелий ядросы
@njit(**J)
def t2(x, y, z): return ell(x - .86, y - .20, z + .12, .24, .20, .30)
@njit(**J)
def sdf(x, y, z, p):
    if p == 1:
        d = ell(x + .42, y - .47, z + .02, .24, .165, .22); f = 0.
        for k in range(7): a = k * .9 + .3; d = smin(d, ell(x + .42 - .24 * math.cos(a), y - .42 - .10 * math.sin(a * 1.7), z + .02 - .2 * math.sin(a), .09, .035, .06), .07)
        return d + .012 * (fbm(x * 14, y * 14, z * 14, 2) - .5) * 2
    u = (y - top(x, z)) * .9; b = (bot(x, z) - y) * .9; d = smin(u, t2(x, y, z), .05)
    if y > .25: d += -.010 * ss(.45, .8, noise(x * 46, y * 46, z * 46)) * ss(.05, .0, abs(t2(x, y, z)))  # II тип түкшелері
    d = smax(d, b, .03); d = smax(d, -lum(x, y, z), .012); d = smax(d, z - .012 * (noise(x * 6, y * 6, 1.) - .5), .008); return max(d, max(abs(x) - 1.45, -z - .78))

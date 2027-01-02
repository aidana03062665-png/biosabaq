# Мұрынның кілегейлі қабығы (head3.js → nose|muc): алдыңғы беті – кесінді. Сахнадан 2,5 есе кіші; кірпікшелер мен ағын JS-те
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; COST = 6.; NM = {0: 'mucosa'}; C = .118; YT = .176; YB = -.408; BX = 1.40; BOT = -.90
BOX = {0: ((-BX - .02, BOT - .02, -.46), (BX + .02, YT + .09, .05), .0066, 64000)}
def drop(c, n, p): return (n[:, 2] < -.6) | (c[:, 2] < -.44) | (n[:, 1] < -.8)
@njit(**J)
def gob(i, k): return 1. if (i + 2 * k) % 5 == 2 else 0.  # бокал тәрізді жасуша ма
@njit(**J)
def G(h): return .24 * math.exp(-((h - .70) / .22) ** 2) - .30 * ss(.52, .12, h)
@njit(**J)
def bnd(j, k, h): return (j + (gob(j - 1, k) - gob(j, k)) * G(h) + .07 * math.sin(h * 5. + j * 1.7 + k) + .05 * math.sin(h * 11. + j * 2.9)) * C
@njit(**J)
def cell(x, y, z):  # жасуша нөмірі, қатары, ортасынан ауытқуы −1..1, шетіне дейін, биіктігі
    k = int(math.floor((-z + .0) / .13)); k = max(k, 0); xs = x + (k % 2) * .05; h = (y - YB) / (YT - YB); j = int(math.floor(xs / C)); best = 0; a = 0.; b = 0.
    for q in range(j - 1, j + 2):
        a = bnd(q, k, h); b = bnd(q + 1, k, h)
        if xs >= a and xs < b: best = q; break
    return best, k, (xs - .5 * (a + b)) / (.5 * (b - a) + 1e-6), min(xs - a, b - xs), h
@njit(**J)
def cy(x): return -.612 + .036 * math.sin(x * 4.4 + 1.2)
@njit(**J)
def nuc(i, k, h, u):  # ядро: өрнек < 1 ішінде
    n = .28 + .30 * ((i * .618 + k * .37) % 1.); r = .105
    if gob(i, k) > .5: return math.hypot(u / .62, (h - .17) / .072)
    return math.hypot((u - .10 * math.sin(i * 3.)) / .56, (h - n) / r)
@njit(**J)
def bas(x, h):  # негіздегі жас жасушалар
    q = x / C; j = math.floor(q + .5); return math.hypot((q - j - .06 * math.sin(j * 5.)) / .24, (h - .085 - .015 * math.sin(j * 7.)) / .060), j
@njit(**J)
def sdf(x, y, z, p):
    i, k, u, e, h = cell(x, y, z); zz = (-z / .13 - k) * 2 - 1; g = gob(i, k)
    top = YT + .020 * (1 - u * u) * (1 - .7 * zz * zz) - .010 + g * (.028 * (1 - u * u) - .050 * ss(.42, .16, math.hypot(u, zz * .8 if k else u * .0 + .1)))
    d = (y - top) * .7; zf = -.004 + .003 * noise(x * 8, y * 8, 1.)
    if h > -.02:  # эпителий беті: жасушалар дөңестеу, ядролары шығып тұр
        r = ss(-.02, .03, h); zf += r * (.011 * ss(.0, .020, e) - .006 + .010 * ss(1.05, .55, nuc(i, k, h, u)))
        b, j = bas(x, h); zf += r * .010 * ss(1.1, .6, b)
        if g: zf += .012 * ss(.38, .6, h) * (1 - u * u)
    else: zf += .012 * (fbm(x * 9, y * 16, 2., 2) - .5)
    d = smax(d, z - zf, .008); c = math.hypot(y - cy(x), z + .010); rr = .080 + .004 * math.sin(x * 21.)
    d = smin(d, max(c - rr - .018, z - .012), .010); d = smax(d, rr - c, .005)
    return max(d, abs(x) - BX, BOT - y, -z - .445)

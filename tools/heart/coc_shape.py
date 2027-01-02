# Ұлудың ортасынан кесіндісі: 2,5 орам, үш өзек (кіреберіс, ортаңғы, дабыл сатысы), спираль түйін, есту жүйкесі. Осі тік, кесінді жазықтығы z = 0
import numpy as np, math
from numba import njit, prange
from kit import *
DIV = 1.9; TM = 15.7
NM = {0: 'bone', 1: 'vest', 2: 'media', 3: 'tymp', 4: 'nerve', 5: 'corti'}
BOX = {0: ((-1.16, -1.34, -.72), (1.16, 1.06, .012), .0066, 90000)}; COST = 3.
@njit(**J)
def turn(t):  # орам: радиусы, биіктігі, өзек өлшемі
    k = t / TM; return .66 * (1 - k) ** .85 + .155, -.50 + .98 * k ** .95, .205 - .075 * k
@njit(**J)
def loc(x, y, z):  # ең жақын орамның кесіндісіндегі орны
    r = math.hypot(x, z); a = math.atan2(-z, x); b = 99.; o = (9., 9., .2, 0.)
    for k in range(-1, 4):
        t = a + 6.2831853 * k; t0 = cl(t, .0, TM); R, Y, s = turn(t0); u = (r - R) / s; v = (y - Y) / s; e = abs(t - t0) * R / s; d = math.sqrt(u * u + v * v + e * e)
        if d < b: b = d; o = (u, v, s, t)
    return o
@njit(**J)
def duct(u, v, s): return ((abs(u / 1.0) ** 2.7 + abs(v / .93) ** 2.7) ** (1 / 2.7) - 1.) * s * .85
@njit(**J)
def seg(u, v, ax, ay, bx, by, r0, r1):
    dx = bx - ax; dy = by - ay; h = cl(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy), 0., 1.); return math.hypot(u - ax - dx * h, v - ay - dy * h) - (r0 * (1 - h) + r1 * h)
@njit(**J)
def lam(u, v): return seg(u, v, -1.15, -.10, -.06, -.07, .15, .060)
@njit(**J)
def bm(u, v): return seg(u, v, -.06, -.07, 1.0, -.07, .040, .040)
@njit(**J)
def rei(u, v): return seg(u, v, -.34, .02, .80, .74, .036, .036)
@njit(**J)
def lig(u, v): return seg(u, v, 1.02, -.20, 1.02, .55, .10, .16)
@njit(**J)
def org(u, v):  # Корти мүшесі мен жабын жарғақ
    a = seg(u, v, .06, .02, .46, .02, .085, .065); return min(smin(a, seg(u, v, .18, .05, .26, .10, .07, .05), .05), seg(u, v, -.20, .08, .36, .235, .050, .028))
@njit(**J)
def nervd(x, y, z):
    r = math.hypot(x, z); q = .150 - .085 * ss(-.9, .55, y) + .10 * ss(-.75, -1.25, y); return max(r - q - .010 * noise(math.atan2(z, x) * 5, y * 2, 1.), y - .60) * .8
@njit(**J)
def gang(u, v): return math.hypot((u + 1.42) / 1.15, (v + .10)) - .27
@njit(**J)
def outer(x, y, z):
    r = math.hypot(x, z); w = .05 * (fbm(x * 3, y * 3, z * 3, 3) - .5); q = 1.04 - .18 * ss(-.5, .2, y) - .42 * ss(.0, .75, y); d = smax((r - q) * .9, abs(y + .07) - .78, .24); return d + w
@njit(**J)
def part(x, y, z):  # өзек ішіндегі аралықтар
    u, v, s, t = loc(x, y, z); return min(min(min(lam(u, v), bm(u, v)), min(rei(u, v), lig(u, v))), org(u, v)) * s, u, v, s, t
@njit(**J)
def solid(x, y, z):
    p, u, v, s, t = part(x, y, z); c = duct(u, v, s)
    if t < 0 or t > TM: e = (0. - t if t < 0 else t - TM) * .25; c = max(c, e - .02)
    d = smax(outer(x, y, z), -c, .012); d = smin(d, max(p, c - .02), .006); w = worley(x * 13, y * 13, z * 13)[0] / 13.  # кеуекті сүйек
    q = min(min(c, -outer(x, y, z)) - .055, 9.); 
    if q > -.01 and x * x + z * z > .30: d = smax(d, -max(w - .020 - .02 * ss(.4, .7, fbm(x * 4, y * 4, 3., 2)), -q), .008)
    return smin(d, max(nervd(x, y, z), -y - 1.22 + .02 * noise(x * 20, z * 20, 1.)), .015)
@njit(**J)
def sdf(x, y, z, p): return smax(solid(x, y, z), z, .005)

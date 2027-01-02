# Тілдің үстіңгі беті (head3.js → mouth|taste, 1-қадам). Сахнадан 2,4 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 2.4; DIV = 1.; COST = 6.; NM = {0: 'tongue'}; BOX = {0: ((-.62, -.84, -.10), (.62, .84, .36), .0042, 100000)}
def drop(c, n, p): return (c[:, 2] < -.05) | (n[:, 2] < -.5)
g = np.random.default_rng(4); FU = []
while len(FU) < 95:
    x = g.uniform(-1.3, 1.3); y = g.uniform(-1.85, .95)
    if (abs(x) > .75 or y < -1.05 or g.random() < .22) and all((x - a) ** 2 + (y - b) ** 2 > .017 for a, b, _ in FU): FU.append((x, y, g.uniform(.030, .046)))
FU = np.array(FU); CV = np.array([[k * .25, 1.34 - abs(k) ** 1.15 * .135, .085 - .004 * abs(k)] for k in range(-4, 5)])
@njit(**J)
def R(y): u = (y + 1.95) / 3.85; return 1.38 * min(1., math.sin(min(1., max(0., u) * 1.55 + .004) * math.pi / 2)) ** .55 * (1 - .10 * ss(.5, .85, u) - .10 * ss(.85, 1., u))
@njit(**J)
def base(x, y): e = min(1., abs(x) / (R(y) + 1e-4)); return .74 * math.sqrt(max(0., 1 - e ** 3)) * math.sqrt(min(1., max(0., (y + 1.95) * 1.5))) - .075 * math.exp(-x * x * 90) * ss(-1.75, -.9, y) * ss(1.2, .9, y) - .50 * ss(1.35, 1.95, y)
@njit(**J)
def near(x, y):
    a = 9.; b = 9.; ra = .05; rb = .08
    for i in range(len(FU)):
        d = math.hypot(x - FU[i, 0], y - FU[i, 1])
        if d < a: a = d; ra = FU[i, 2]
    for i in range(len(CV)):
        d = math.hypot(x - CV[i, 0], y - CV[i, 1])
        if d < b: b = d; rb = CV[i, 2]
    return a, ra, b, rb
@njit(**J)
def zone(x, y): return ss(.0, .10, 1.24 - abs(x) ** 1.1 * .50 - y)  # V тәрізді жүлгенің алды
@njit(**J)
def fili(x, y): w = .03 * (noise(x * 5, y * 5, 3.) - .5); return worley((x + w) * 23., (y + w + .25 * abs(x)) * 20., 1.)
@njit(**J)
def H(x, y):
    h = base(x, y); f = zone(x, y); a, ra, b, rb = near(x, y); p, q = fili(x, y); s = ss(1., .88, abs(x) / (R(y) + 1e-4)); h += f * .062 * ss(.74, .0, p) * s * ss(1.0, 1.5, a / ra) * ss(1.35, 1.6, b / rb)
    if f < 1: u, v = worley(x * 5.5, y * 5.5, 2.); h += (1 - f) * .085 * ss(.62, .1, u) * ss(1.35, 1.7, b / rb) - (1 - f) * .03 * ss(.12, .05, u)
    h += .046 * math.sqrt(max(0., 1 - (a / ra / 1.05) ** 2)) if a < ra * 1.05 else 0.
    t = b / rb
    if t < 1.6: h += .03 * ss(1., .80, t) - .115 * ss(.98, 1.08, t) * ss(1.38, 1.24, t) + .035 * math.exp(-((t - 1.50) / .12) ** 2)
    e = abs(x) / (R(y) + 1e-4)
    if .2 < y < 1.0: h -= .05 * ss(.84, .92, e) * ss(.3, .9, abs(math.sin(y * 32)))  # жапырақ тәрізді бүртіктер
    return h - .05 * math.exp(-((x / .05) ** 2 + ((y - 1.43) / .05) ** 2))
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K
    if abs(X) > R(Y) + .06: return (abs(X) - R(Y)) / K
    d = (Z - H(X, Y)) * .55; return max(d, (abs(X) - R(Y)) * .8, -Z - .2, Y - 1.95, -Y - 1.95) / K

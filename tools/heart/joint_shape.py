# Буынның кесіндісі (joint3.js): координаттар – sect() өлшемінің жартысы
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; COST = 6.; NM = {0: 'upper', 1: 'lower', 2: 'upper', 3: 'lower', 4: 'cap', 5: 'cap', 6: 'ligR', 7: 'ligL', 8: 'ligT'}
UB = spline([(0, .10), (.35, .13), (.7, .27), (.95, .55), (.99, .85), (.82, 1.2), (.6, 1.6), (.5, 2.2), (.48, 2.9)], 120) / 2
LB = spline([(0, -.33), (.35, -.31), (.7, -.24), (.98, -.13), (1.07, -.35), (1.0, -.72), (.8, -1.1), (.6, -1.5), (.5, -2.2), (.48, -2.9)], 120) / 2
CI = spline([(.95, 1.05), (1.24, .76), (1.40, .24), (1.39, -.24), (1.24, -.68), (1.0, -.92)], 60) / 2
LG = spline([(.80, 1.55), (1.10, 1.08), (1.52, .42), (1.55, -.25), (1.30, -.88), (.86, -1.42)], 60) / 2
GR = np.arange(0, 1.0, .005); GY = np.arange(-1.35, 1.35, .005)
def grid(P, closed):
    R, Y = np.meshgrid(GR, GY, indexing='ij'); A = P[:-1]; B = P[1:]; d = np.full(R.shape, 9.); t_ = np.zeros(R.shape)
    for i, (a, b) in enumerate(zip(A, B)):
        e = b - a; t = np.clip(((R - a[0]) * e[0] + (Y - a[1]) * e[1]) / (e @ e + 1e-12), 0, 1); q = np.hypot(R - a[0] - e[0] * t, Y - a[1] - e[1] * t); m = q < d; d = np.where(m, q, d); t_ = np.where(m, (i + t) / len(A), t_)
    if closed:
        from PIL import Image, ImageDraw
        s = 8; im = Image.new('L', (len(GR) * s, len(GY) * s)); pts = [(p[0] / .005 * s, (p[1] + 1.35) / .005 * s) for p in P]; yy = (P[-1][1] + 1.35) / .005 * s; ImageDraw.Draw(im).polygon([(-9, pts[0][1])] + pts + [(-9, yy)], fill=255); I = np.asarray(im)[::s, ::s].T > 127; d = np.where(I, -d, d)
    return d.astype(np.float32), t_.astype(np.float32)
GU = grid(UB, 1)[0]; GL = grid(LB, 1)[0]; GC, TC = grid(CI, 1); GG, TG = grid(LG, 0)
BOX = {0: ((-.66, -.04, -.50), (.66, 1.19, .02), .0078, 46000), 1: ((-.68, -1.19, -.52), (.68, .06, .02), .0078, 46000), 4: ((-.84, -.62, -.70), (.84, .68, .02), .0085, 30000), 6: ((.30, -.84, -.30), (.90, .90, .12), .0070, 15000), 7: ((-.90, -.84, -.30), (-.30, .90, .12), .0070, 15000), 8: ((.30, -.84, -.30), (.95, .90, .16), .0070, 15000)}
BOX[2] = BOX[0]; BOX[3] = BOX[1]; BOX[5] = BOX[4]
def drop(c, n, p): return ((p < 4) & (abs(c[:, 1]) > 1.14) & (abs(n[:, 1]) > .7)) | ((p < 6) & (n[:, 2] < -.75) & (c[:, 2] < -.25))
@njit(**J)
def g2(G, r, y):
    u = cl(r / .005, 0., 198.99); v = cl((y + 1.35) / .005, 0., 538.99); i = int(u); j = int(v); u -= i; v -= j; return (G[i, j] * (1 - v) + G[i, j + 1] * v) * (1 - u) + (G[i + 1, j] * (1 - v) + G[i + 1, j + 1] * v) * u
@njit(**J)
def rad(x, y, z): a = x + .022 * math.sin(y * 3.1 + .6); a *= 1. - .035 * math.tanh(a * 6) * ss(1., .4, abs(y)); return math.hypot(a, z * 1.22)
@njit(**J)
def bone(x, y, z, lo, bad):  # сүйектің өзі (шеміршексіз)
    r = rad(x, y, z); d = g2(GL if lo else GU, r, y); k = ss(.20, .45, abs(y)); d -= .020 * k * (fbm(x * 4, y * 4, z * 4 + 9 * lo, 3) - .42) + .004 * k * (fbm(x * 15, y * 9, z * 15, 2) - .5)
    d = smin(d, ell(abs(x) - .43, (y - .60 if lo == 0 else -y - .58), z + .02, .085, .15, .13), .09)
    if bad:  # остеофиттер
        yy = .27 if lo == 0 else -.13; d = smin(d, ell(abs(x) - (.50 if lo == 0 else .555), y - yy, z + .03, .050 + .02 * noise(z * 9, 1., 2.), .035, .24), .03) + .012 * (noise(x * 17, y * 17, z * 17) - .35) * ss(.45, .3, abs(y)) * ss(-.05, .05, y if lo == 0 else -y)
    return d
@njit(**J)
def cart(x, y, z, lo, bad):  # шеміршек қалыңдығы
    r = rad(x, y, z); t = .078 * ss(.40, .22, y) if lo == 0 else .074 * ss(-.24, -.11, y) * ss(.56, .50, r)
    if bad: t *= cl(1.25 * fbm(x * 6 + 3, z * 6, 2. + lo, 3) - .18, .0, .8) * (.35 + .65 * ss(.10, .30, abs(x)))
    return t
@njit(**J)
def shell(y): return .016 + .075 * ss(.42, 1.0, abs(y))
@njit(**J)
def gline(x, y, lo): yy = .47 + .05 * math.cos(x * 7) + .008 * (noise(x * 22, 1., lo) - .5); return abs(abs(y) - yy)  # өсу сызығының ізі
@njit(**J)
def trab(x, y, z, lo):  # кеуекті зат: теріс – қуыс
    w = .05 * (fbm(x * 6, y * 6, z * 6, 2) - .5); k = 1. - .25 * ss(.45, .8, abs(y)); s = (x + w) * (1 - .25 * ss(.3, .7, abs(y)))
    a, b = worley(s * 13. * k, (y - w) * 9. * k, (z + .6) * 12. * k + 20 * lo); c, e = worley(x * 24., y * 17., z * 24. + 7)
    wd = .16 - .10 * ss(.50, .95, abs(y)) + .12 * ss(.02, .0, gline(x, y, lo)); return min((wd - (b - a)) / 12., (wd + .10 - (e - c)) / 20. + .010 * ss(.5, .8, abs(y)))
@njit(**J)
def ubone(x, y, z, lo, bad):
    b = bone(x, y, z, lo, bad); d = b - cart(x, y, z, lo, bad); d = smax(d, abs(y) - 1.175, .006); d = smax(d, z, .004)
    if z > -.10 and b < 0.:
        q = -b - shell(y)
        if q > -.02:
            m = ss(.72, .95, abs(y)); d = smax(d, -max(max(trab(x, y, z, lo) - .05 * m, -q), -z - (.055 - .037 * ss(.78, .95, abs(y)))), .005)
    return d
@njit(**J)
def side(r, y): return r - (.70 - .9 * max(0., abs(y) - .14) ** 1.6)
@njit(**J)
def capsule(x, y, z, bad):  # қапшық: сырты талшықты, іші синовий қабаты; май жастықшалары
    r = math.hypot(x, z * 1.10); sd = g2(GC, r, y); d = abs(sd); t = g2(TC, r, y)
    th = .036 + .014 * ss(.2, .0, min(t, 1 - t)); q = d - th
    f = .045 + .05 * bad; vil = (.030 + .05 * bad) * (fbm(x * (16 - 4 * bad), y * (16 - 4 * bad), z * 16, 2) - .35)
    p = smin(ell(r - .605, y - .385, 0., .090 + f * .6, .115 + f, .5), ell(r - .615, y + .330, 0., .080 + f * .6, .095 + f, .5), .03) - vil
    if bad: p = smin(p, max(sd, -sd - .095 - vil), .04)
    q = smin(q, max(p, d - .30), .03); q = smax(q, -(min(bone(x, y, z, 0, 0), bone(x, y, z, 1, 0)) - .004), .01); q = smax(q, -(min(bone(x, y, z, 0, 0) - .085 * ss(.42, .3, y), bone(x, y, z, 1, 0) - .08 * ss(-.28, -.2, y)) - .006), .01)
    return smax(q, z, .004)
@njit(**J)
def lig(x, y, z, s, torn):
    r = x * s; u = g2(TG, r, y); d = g2(GG, r, y); w = .135 + .07 * abs(u - .5) + .012 * noise(y * 9, s, 1.); zc = z + .07; a = abs(d) - .036 - .012 * abs(2 * u - 1.); fib = .010 * (noise(zc * 46, u * 5, s + r * 20) - .5) + .006 * (noise(zc * 110, u * 9, r * 60) - .5)
    q = smax(a, abs(zc) - w, .035) - fib; q = smax(q, z - .045 - .01 * noise(y * 7, 3., s), .02); q = smax(q, -bone(x, y, z, 0 if y > 0 else 1, 0) - .012, .01)
    if u <= .004 or u >= .996: q = max(q, d - .03)
    if torn:
        h = noise(zc * 38, r * 55, 1.) * .22 + noise(zc * 95, r * 95, 2.) * .10; g = .27 - h; q = smax(q, g * .55 - abs(u - .47) * .55, .006)
    return q
@njit(**J)
def sdf(x, y, z, p):
    if p < 4: return ubone(x, y, z, p & 1, 1 if p > 1 else 0)
    if p < 6: return capsule(x, y, z, p - 4)
    if p == 6: return lig(x, y, z, 1., 0)
    if p == 7: return lig(x, y, z, -1., 0)
    return lig(x, y, z, 1., 1)

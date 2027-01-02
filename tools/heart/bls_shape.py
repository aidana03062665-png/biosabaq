# Қуық (kreal.js → bladder, g/bw): 0 қабырға (f=.5 толу күйінде, JS оны созып-жиырады), 1 несеп шығару өзегі, 2 ішкі қысқыш, 3 сыртқы қысқыш, 4–5 несепағарлар. Сахнадан 2 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 2.; DIV = 1.; COST = 6.; A0 = -math.pi * .24; A1 = math.pi * 1.24; TH = .16
NM = {0: 'wall', 1: 'tube', 2: 's1', 3: 's2', 4: 'urR', 5: 'urL', 10: 'wall', 11: 'muc', 12: 'rim'}
BOX = {0: ((-.48, -.20, -.50), (.48, .78, .38), .0058, 70000), 1: ((-.09, -.72, -.09), (.09, -.10, .05), .0042, 12000), 2: ((-.16, -.20, -.16), (.16, -.05, .13), .0045, 10000), 3: ((-.18, -.52, -.18), (.18, -.35, .15), .0045, 12000), 4: ((.02, -.06, -.47), (.60, 1.40, -.05), .0066, 12000), 5: ((-.60, -.06, -.47), (-.02, 1.40, -.05), .0066, 12000)}
F0 = .5; R_ = .52 + .62 * F0; H_ = .5 + .66 * F0
def prof(u):
    a = u * math.pi * .93; r = math.sin(a) * R_; y = math.cos(a) * H_ + H_ * .98 - .25; k = min(1, max(0, (u - .8) / .2)); k = k * k * (3 - 2 * k); return r * (1 - k) + .085 * k, y
PR = np.array([prof(i / 120) for i in range(121)]); YN = PR[-1, 1]
@njit(**J)
def pdist(r, y):  # сыртқы сұлбаға дейін (ішінде +), u
    m = 9.; n = 0; s = 1.; h = 0.
    for i in range(120):
        ax = PR[i, 0]; ay = PR[i, 1]; bx = PR[i + 1, 0] - ax; by = PR[i + 1, 1] - ay; t = cl(((r - ax) * bx + (y - ay) * by) / (bx * bx + by * by), 0., 1.); dx = r - ax - bx * t; dy = y - ay - by * t; d = dx * dx + dy * dy
        if d < m: m = d; n = i; h = t; s = 1. if dx * by - dy * bx > 0 else -1.
    return math.sqrt(m) * s, (n + h) / 120
@njit(**J)
def ang(x, z): a = math.atan2(-z, x); return a if a > -math.pi / 2 else a + 2 * math.pi
@njit(**J)
def tri(x, y, z): return ss(.62, .25, math.hypot(x * 1.0, (y + .02) * .8)) * ss(.0, -.15, z)  # үшбұрышты аймақ
OR = np.array([[.30, .07, -.42], [-.30, .07, -.42]])
@njit(**J)
def rug(a, u, y):  # шырышты қатпарлар
    w = a * 9 + 3.2 * noise(a * 2.2, u * 7, 1.) + 1.5 * math.sin(u * 15); v = abs(math.sin(w)); q = abs(math.sin(u * 30 + 3.5 * noise(a * 3, u * 6, 4.))); return .6 * v ** .7 + .4 * q ** .7
@njit(**J)
def mbun(a, u):  # детрузор шоғырлары
    w1 = a * 13 + u * 9 + 3 * noise(a * 2., u * 5, 7.); w2 = a * 11 - u * 14 + 3 * noise(a * 2., u * 5, 2.); m = ss(.35, .65, noise(a * 2.5, u * 5, 9.)); return abs(math.sin(w1)) ** .6 * (1 - m) + abs(math.sin(w2)) ** .6 * m
@njit(**J)
def wall(x, y, z):
    r = math.hypot(x, z); a = ang(x, z); e, u = pdist(r, y); k = ss(.99, .86, u); th = TH * (1 - .55 * ss(.8, 1., u)); tr = tri(x, y, z)
    o = -e - .016 * mbun(a, u) * k + .008; i = e - th - .050 * (rug(a, u, y) - .25) * k * (1 - .9 * tr) - .014 * tr * math.sin(x * 9) ** 2
    for q in range(2): d_ = math.sqrt((x - OR[q, 0]) ** 2 + ((y - OR[q, 1]) * 1.4) ** 2 + (z - OR[q, 2]) ** 2); i = smin(i, 9., .01) - .030 * ss(.11, .06, d_) + .09 * ss(.045, .02, d_)
    d = smax(o, i, .014); am = a - math.pi / 2; c = (abs(am) - (A1 - A0) * .5) * max(r, .03); t = e / th; rl = .008 * ss(.0, .03, min(e, th - e)) - .006 * abs(math.sin(40 * t + 6 * noise(u * 30, t * 3, 1.))) * ss(.1, .2, t) * ss(.72, .6, t); return max(smax(d, c + rl, .010), YN - y)
@njit(**J)
def tube(x, y, z):
    r = math.hypot(x, z); a = math.atan2(x, z); yy = (YN - y) / 1.15; R = .088 - .012 * yy; fo = .010 * abs(math.sin(a * 6 + 1.5 * noise(y * 5, 1., 1.))); d = max(r - R - .004 * math.sin(y * 60 + a), .050 - .006 * yy - fo - r + .012 * yy); cu = (.95 - abs(a)) * max(r, .02); return max(smax(d, cu, .008), y - YN - .05, YN - 1.15 - y)
@njit(**J)
def ring(x, y, z, yc, R0, h, w, n):
    r = math.hypot(x, z); a = math.atan2(x, z); q = (y - yc) / h; rr_ = R0 + w * math.sqrt(max(0., 1 - q * q)); b = .010 * abs(math.sin((y - yc) * n + .9 * math.sin(a * 3) + 1.2 * noise(a * 3, y * 9, 1.))) ** .7; d = max(r - rr_ - b, R0 - r, abs(y - yc) - h); cu = (.85 - abs(a)) * max(r, .02); rl = .007 * ss(.0, .02, min(r - R0, rr_ - r)) - .009 * ss(.45, .2, worley(r * 34, y * 34, 1.)[0]); return max(smax(d, cu + rl, .012)) if False else smax(d, cu + rl, .012)
UE = chain([[1.0, 2.75, -.75, .062], [1.05, 1.7, -.80, .066], [.80, .7, -.76, .066], [.50, .16, -.56, .060], [.32, .05, -.43, .050]], 26)
@njit(**J)
def uret(x, y, z):
    m = 9.
    for i in range(len(UE)): m = min(m, cap(x, y, z, UE, i)[0])
    return m - .010 * (noise(x * 16, y * 4, z * 16) - .5) - .005 * math.sin(y * 7)
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K
    if p == 0: return wall(X, Y, Z) / K * .72
    if p == 1: return tube(X, Y, Z) / K * .85
    if p == 2: return ring(X, Y, Z, YN, .105, .11, .10, 60.) / K * .8
    if p == 3: return ring(X, Y, Z, YN - .62, .095, .14, .14, 50.) / K * .8
    return uret(X if p == 4 else -X, Y, Z) / K * .9

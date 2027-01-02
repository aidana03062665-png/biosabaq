# Жапырақ кесіндісі (leaf3.js, g/lv): 0 кесінді (түсіне қарай эпидерма, бағаналы, борпылдақ, шоқ, ксилема, флоэма болып бөлінеді), 1 тұтқыш жасуша, 2–3 кесілген тұтқыш жасушалар. Сахнадан 3 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 3.; DIV = 1.; COST = 6.; X1 = 3.; Z1 = 1.15
NM = {0: 'leaf', 1: 'gc', 2: 'ghR', 3: 'ghL', 10: 'cut', 11: 'epU', 12: 'pal', 13: 'spo', 14: 'bun', 15: 'xyl', 16: 'phl', 17: 'epL'}
BOX = {0: ((-1.06, -.42, -.40), (1.06, .47, .42), .0066, 112000), 1: ((-.02, -.05, -.14), (.10, .05, .14), .0032, 5000), 2: ((-.02, -.05, -.14), (.10, .05, .01), .0032, 3500), 3: ((-.10, -.05, -.14), (.02, .05, .01), .0032, 3500)}
STM = np.array([[-1.95, 1.13], [-.95, -.5], [1.2, .35], [2.35, -.45]])
XP = np.array([[0, -.10, .098], [-.18, -.15, .085], [.18, -.14, .088], [-.09, -.285, .074], [.095, -.285, .078], [-.27, -.29, .058], [.265, -.29, .060]])
PP = np.array([[-.235 + (i % 6) * .094 + (.047 if i > 5 else 0), -.585 if i > 5 else -.485, .043] for i in range(11)])
def drop(c, n, p): return (n[:, 2] < -.6) & (p == 0)
@njit(**J)
def vor(x, y, z, px, py, pz, jt, st):
    U = x / px; V = y / py; W = (Z1 - z) / pz; i0 = int(math.floor(U)); j0 = int(math.floor(V)); k0 = max(0, int(math.floor(W + .5))); a = 99.; bi = 0; bj = 0; bk = 0; ax = 0.; ay = 0.; az = 0.
    for q in range(2):
        e = 9.; I = i0 if q == 0 else bi; JJ = j0 if q == 0 else bj; KK = k0 if q == 0 else bk
        for k in range(max(0, KK - 1), KK + 2):
            for j in range(JJ - 1, JJ + 2):
                for i in range(I - 1, I + 2):
                    cx = (i + .5 + st * (.5 * (j & 1) + .5 * (k & 1)) + jt * (h3(i, j, k) - .5)) * px; cy = (j + .5 + jt * .6 * (h3(i + 17, j, k) - .5)) * py; cz = Z1 - (k + (jt * (h3(i, j + 23, k) - .5) if k else 0.)) * pz; d = (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2
                    if q == 0:
                        if d < a: a = d; bi = i; bj = j; bk = k; ax = cx; ay = cy; az = cz
                    elif not (i == bi and j == bj and k == bk): e = min(e, .5 * (d - a) / math.sqrt((cx - ax) ** 2 + (cy - ay) ** 2 + (cz - az) ** 2))
    return e, bi, bj, bk, x - ax, y - ay, z - az
@njit(**J)
def top(x, z): return 1.30 + .05 * (noise(x * 1.9, 3., z * 2.3) - .5)
@njit(**J)
def epu(x, z): return vor(x + .05 * math.sin(z * 9 + 2 * math.sin(x * 3)), .25, z + .05 * math.sin(x * 10), .46, .5, .40, .5, 1.)
@njit(**J)
def epl(x, z): return vor(x + .07 * math.sin(z * 11 + 2 * math.sin(x * 3)) + 9., .25, z + .07 * math.sin(x * 12), .44, .5, .40, .5, 1.)
@njit(**J)
def palc(x, y, z): return vor(x + .018 * math.sin(y * 7 + z * 3) + 5., .25, z + .018 * math.sin(y * 6 + x * 2), .262, .5, .262, .30, 1.)
@njit(**J)
def palb(x, i, k):  # бағаналы жасушаның түбі
    b = .08 + .16 * (h3(i, k, 41) - .5); s = .70 * .70 - x * x; return max(b, -.36 + math.sqrt(max(0., s)) + .04)
@njit(**J)
def spc(x, y, z): w = .05 * math.sin(y * 7 + x * 4); return vor(x + w + 7., y - w + 4., z, .47, .40, .47, .62, .5)
@njit(**J)
def bund(x, y): return math.hypot(x, (y + .36) * (1.02 if y > -.36 else 1.30))
@njit(**J)
def sheath(x, y, z): a = math.atan2(y + .36, x) / 6.28318 * 14; i = math.floor(a); r = bund(x, y); z_ = (Z1 - z) / .62 + .5 * h3(int(i), 3, 1); j = math.floor(z_); return min(min(a - i, 1 - a + i) * 6.28318 / 14 * r, .11 - abs(r - .55), min(z_ - j, 1 - z_ + j) * .62), int(i), int(j), a - i - .5, r - .55
@njit(**J)
def xv(x, y):
    m = 9.; n = 0
    for i in range(7):
        d = math.hypot(x - XP[i, 0], y - XP[i, 1]) - XP[i, 2]
        if d < m: m = d; n = i
    return m, n
@njit(**J)
def pv(x, y):
    m = 9.; n = 0
    for i in range(11):
        d = math.hypot(x - PP[i, 0], y - PP[i, 1]) - PP[i, 2]
        if d < m: m = d; n = i
    return m, n
@njit(**J)
def chl(x, y, z, s): return worley(x * s + 3, y * s, z * s)[0]
@njit(**J)
def nucp(x, y, z, p, i, k):  # бағаналы жасуша ядросы
    return 9.
@njit(**J)
def sto(x, z):
    m = 9.
    for i in range(4): m = min(m, math.hypot((x - STM[i, 0]) / .215, (z - STM[i, 1]) / .345))
    return m
@njit(**J)
def airc(x, y, z):  # лептесік үстіндегі ауа қуысы
    m = 9.
    for i in range(4): m = min(m, math.sqrt((x - STM[i, 0]) ** 2 + ((y + .80) * .9) ** 2 + (z - STM[i, 1]) ** 2) - .37)
    return m
FR = .018
@njit(**J)
def layer(x, y, z):
    T_ = top(x, z)
    if y > .985: return 0
    if bund(x, y) < .665: return 3
    if y < -.845: return 4
    i = palc(x, y, z)
    return 1 if y > palb(x, i[1], i[3]) - .03 else 2
@njit(**J)
def leaf(x, y, z):
    f = z - Z1; T_ = top(x, z); rb = bund(x, y)
    # үстіңгі эпидерма
    e, i, j, k, u, v, w = epu(x, z); d1 = max(y - T_ - .018 * ss(.0, .10, e) + .01, .985 - y); q = min(e, y - .985, T_ - .05 - y); d1 = max(d1, f + FR * ss(.030, .055, q))
    d = d1
    if y < 1.05:
        e, i, j, k, u, v, w = palc(x, y, z); b = palb(x, i, k); gp = .004 + .020 * ss(.55, .0, y) + .016 * h3(i, k, 5); body = smax(-(e - gp), smax(b - y, y - .985, .03), .075); c = chl(x, y, z, 12.); m = min(e - gp, y - b, .985 - y); rl = FR * ss(.016, .034, m) - .022 * ss(.42, .30, c) * ss(.022, .035, m) * ss(.135, .11, m); d = min(d, smax(body, f + rl, .008))
    if y < .35 and y > -.98:
        e, i, j, k, u, v, w = spc(x, y, z); r = math.sqrt(u * u + v * v * 1.15 + w * w); N = noise(x * 2.3 + 4, y * 2.6, z * 2.3); gp = .005 + .17 * ss(.42, .66, N); body = smax(-(e - gp), r - .29, .12); body = smax(body, .675 - rb, .05); body = smax(body, -airc(x, y, z), .05); ip = palc(x, y, z); body = smax(body, y - palb(x, ip[1], ip[3]) - .01, .04); c = chl(x, y, z, 11.); m = -body; rl = FR * ss(.016, .034, m) - .022 * ss(.42, .30, c) * ss(.022, .035, m) * ss(.14, .115, m); body = max(body, -.86 - y); d = min(d, smax(body - .012 * ss(.40, .30, c), f + rl, .008))
    if rb < .72:
        sd, i, j, a, r = sheath(x, y, z); body = smax(-(sd - .004), rb - .662, .03); d = min(d, smax(body, f + FR * ss(.016, .034, sd), .008))
        m, n = xv(x, y); pm, pn = pv(x, y); core = max(rb - .45, f); len_ = .05 * n
        g = vor(x, y, z, .088, .088, .5, .5, .5); gm = min(g[0], m - .012, pm - .008, .45 - rb); core = max(core, f + .014 * ss(.008, .018, gm))
        zz = (Z1 - z) / .052 + XP[n, 0] * 3; zz = abs(zz - math.floor(zz) - .5) * .052; lum = m + .010 + .012 * ss(.018, .008, zz); core = max(core, -max(lum, -(z - .35)))
        pl = pm + .010; core = max(core, -max(pl, -(z - 1.02)))
        d = min(d, core)
    if y < -.7:
        e, i, j, k, u, v, w = epl(x, z); Lb = -1.115 + .03 * (noise(x * 2.1, 9., z * 2.4) - .5); q = min(e, y - Lb - .035, -.845 - y); so = (sto(x, z) - 1) * .22; body = max(-y + Lb - .020 * ss(.0, .10, e) + .01, y + .845, -so); d = min(d, max(body, f + FR * ss(.030, .055, q)))
    return max(d, abs(x) - X1, -z - Z1)
@njit(**J)
def gcell(x, y, z):  # тұтқыш жасуша: ортасы саңылауда, координатасы сахнада
    t = cl(z, -.262, .262); c = .135 * math.sqrt(max(0., 1 - (t / .29) ** 2)); d = math.sqrt((x - c) ** 2 * 1.05 + y * y + (z - t) ** 2); r = .088 + .012 * math.cos(z * 7); g = d - r; g = smin(g, math.sqrt((x - c + .070) ** 2 + (abs(y) - .045) ** 2 + (z - t) ** 2) - .020, .03); return g
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K
    if p == 0: return leaf(X, Y, Z) / K * .8
    if p == 3: X = -X
    g = gcell(X, Y, Z); c = chl(X * 1.3, Y * 1.3, Z * 1.3, 11.)
    if p > 1: g = max(g, Z + .018 * ss(-.014, -.028, g) - .016 * ss(.42, .3, c) * ss(-.022, -.034, g))
    return max(g, -X + .004) / K * .85

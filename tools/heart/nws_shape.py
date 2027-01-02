# Бүйрек қабатындағы нефрондар (exc3.js → nephs): сына тәрізді кесінді. Сахнадан 2 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 2.; DIV = 1.; COST = 6.; YB = .45; NM = {0: 'wedge', 1: 'glom', 2: 'caps', 3: 'pct', 4: 'dct', 5: 'loop', 6: 'duct', 7: 'art', 8: 'vein'}
def wd(y): return 1.05 if y > YB - .15 else 1.05 * max(0., min(1., (y + 1.72) / (YB + 1.57))) ** .55 + .02
def F(x, y, z=0.): return (x * wd(y) / 1.05 / K, y / K, (z + .01) / K)
def ch(P, r, n): r = r if callable(r) else (lambda u, v=r: v); m = len(P); return chain([(*p, r(i / (m - 1)) / K) for i, p in enumerate(P)], n)
NE = [(-.86, 1.18, .02, -.62), (-.30, 1.32, .18, -.62), (-.02, .74, -1.15, .10), (.42, 1.22, .10, .10), (.92, 1.02, .05, .72), (.50, .68, -1.0, .72), (-.42, .72, -.95, -.62)]
GL = np.array([F(x, y, .03) for x, y, _, _ in NE]); g_ = np.random.default_rng(3); P3, P4, P5, P7, KN = [], [], [], [], []
for i, (x, yg, dep, cd) in enumerate(NE):
    s = -1 if x < cd else 1; deep = dep < -.5
    A = [F(x + .03 * s, yg - .075, .02), F(x + .08 * s, yg - .115, .02)]; n = 9; H = .17 if deep else .30
    for q in range(1, n): t = q / n; A.append(F(x + (.125 + .060 * math.sin(q * 2.35 + i)) * s, yg - .10 - H * t, .018 + .030 * math.cos(q * 1.9 + i)))
    e = (x + .15 * s, yg - .13 - H); A.append(F(e[0], e[1], .01)); P3.append(ch(A, .034, 96))
    B = [A[-1], F(x + .15 * s, max(dep + .25, yg - .60), .005), F(x + .145 * s, dep + .09, .0), F(x + .105 * s, dep, .0), F(x + .062 * s, dep + .09, .0), F(x + .035 * s, max(dep + .28, yg - .5), .005), F(x - .02 * s, yg - .24, .02)]; P5.append(ch(B, lambda u: .0195 if u < .6 else .025, 90))
    D = [B[-1]]; w = abs(cd - x)
    for q in range(1, 6): t = q / 6; D.append(F(x - (.05 + (w - .05) * t * .75) * s, yg - .20 + .17 * t + .055 * math.sin(q * 2.6 + i), .022 + .022 * math.cos(q * 2.1)))
    D += [F(cd + .05 * s, yg + .01, .02), F(cd, yg - .07, .01)]; P4.append(ch(D, .029, 80))
    P7.append(ch([F(x - .10 * s, YB + .03, .03), F(x - .115 * s, yg - .2, .035), F(x - .10 * s, yg + .05, .045), F(x - .05 * s, yg + .115, .045), F(x - .01 * s, yg + .075, .03)], lambda u: .019 - .004 * u, 40)); P7.append(ch([F(x + .01 * s, yg + .075, .03), F(x + .06 * s, yg + .125, .04), F(x + .135 * s, yg + .09, .035), F(x + .16 * s, yg - .0, .03)], .0125, 24))
    for L in range(8):
        u = -1 + 2 * (L + .5) / 8; a = L * 2.4; d = np.array([math.sqrt(1 - u * u) * math.cos(a), u, math.sqrt(1 - u * u) * math.sin(a)]); e1 = np.cross(d, [.3, 1, .2]); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1); Q = []
        for q in range(9): th = 2 * math.pi * 1.3 * q / 8 + L; v = d * .040 * math.sin(math.pi * q / 8) ** .5 + (e1 * math.cos(th) + e2 * math.sin(th)) * .022; v *= min(1., .060 / (np.linalg.norm(v) + 1e-9)); Q.append((GL[i][0] + v[0] / K, GL[i][1] + v[1] / K + .004 * (q in (0, 8)), GL[i][2] + v[2] / K))
        KN.append(ch(Q, .0115, 22))
P6 = [ch([F(x, 1.52, .0), F(x, .55, .0), F(x * .8, -.3, .0), F(x * .45, -1.0, .0), F(x * .12, -1.68, .0)], lambda u: .042 + .016 * u, 80) for x in (-.62, .10, .72)]
P7.insert(0, ch([F(-1.06, YB + .03, .03), F(-.4, YB + .085, .04), F(.4, YB + .085, .04), F(1.06, YB + .03, .03)], .040, 60)); P8 = [ch([F(-1.06, YB - .075, .03), F(-.4, YB - .02, .04), F(.4, YB - .02, .04), F(1.06, YB - .075, .03)], .048, 60)]
GR = [None, KN, None, P3, P4, P5, P6, P7, P8]; OFF = np.zeros(10, np.int64); AL = []
for i, s in enumerate(GR):
    OFF[i] = sum(len(a) for a in AL)
    if s: AL += s
OFF[9] = sum(len(a) for a in AL); ALL = np.vstack(AL); LN = np.cumsum(np.linalg.norm(ALL[:, 4:7] - ALL[:, :3], axis=1))
def bx(k, m=.008): s = ALL[OFF[k]:OFF[k + 1]]; r = s[:, 3].max() + m; return tuple(np.minimum(s[:, :3].min(0), s[:, 4:7].min(0)) - r), tuple(np.maximum(s[:, :3].max(0), s[:, 4:7].max(0)) + r)
BOX = {0: ((-.55, -.90, -.26), (.55, .86, .04), .0052, 44000), 1: (*bx(1), .0026, 34000), 2: ((-.50, .30, -.05), (.53, .72, .07), .0032, 12000), 3: (*bx(3), .0036, 30000), 4: (*bx(4), .0034, 26000), 5: (*bx(5), .0030, 24000), 6: (*bx(6), .0042, 12000), 7: (*bx(7), .0036, 18000), 8: (*bx(8), .0044, 4000)}
KEEP = {}
def drop(c, n, p): return ((p == 0) & ((n[:, 2] < -.6) | (c[:, 2] < -.245))) | ((p > 2) & (n[:, 2] < -.35))
@njit(**J)
def near(x, y, z, a, b):
    m = 9.; k = a
    for i in range(a, b):
        r = .06
        if y < min(ALL[i, 1], ALL[i, 5]) - r or y > max(ALL[i, 1], ALL[i, 5]) + r or x < min(ALL[i, 0], ALL[i, 4]) - r or x > max(ALL[i, 0], ALL[i, 4]) + r: continue
        d = cap(x, y, z, ALL, i)[0]
        if d < m: m = d; k = i
    return (m if m < 9. else .05), k
@njit(**J)
def wid(y):
    if y > YB - .15: return 1.05
    return 1.05 * cl((y + 1.72) / (YB + 1.57), 0., 1.) ** .55 + .02
@njit(**J)
def gd(x, y, z):
    m = 9.; k = 0
    for i in range(len(GL)):
        d = math.sqrt((x - GL[i, 0]) ** 2 + (y - GL[i, 1]) ** 2 + (z - GL[i, 2]) ** 2)
        if d < m: m = d; k = i
    return m, k
@njit(**J)
def Z_(z): return z * 2.
@njit(**J)
def sdf(x, y, z, p):
    if p == 1: m = near(x, y, z, OFF[1], OFF[2])[0]; return m - .0010 * (noise(x * 160, y * 160, z * 160) - .5)
    if p == 2:
        g, k = gd(x, y, z); d = abs(g - .047) - .0028; dy = y - GL[k, 1]; d = smax(d, z - GL[k, 2] - .010, .003); return max(d, .020 - math.hypot(x - GL[k, 0], z - GL[k, 2])) if dy > .02 else d
    if p >= 3:
        m, k = near(x, y, z, OFF[p], OFF[p + 1]); q = LN[k] * (1 / .016); e = abs(q - math.floor(q) - .5) * 2; return m - (.0006 * (1 - e * e) if p < 7 else .0) - .0012 * (noise(x * 90, y * 90, z * 90) - .5)
    X = x * K; Y = y * K; w = wid(Y); d = max((abs(X) - w - .02 * (noise(Y * 3, 1., 1.) - .5)) * .8, Y - 1.64, -1.74 - Y); zk = .55 + .45 * min(1., w / 1.05); zf = .012 * (fbm(X * 4, Y * 4, 1., 2) - .5); d = smax(d, Z_(z) - zf, .03); d = smax(d, -Z_(z) - .50 * zk, .05)
    m = 9.
    if z > -.07:
        m = min(near(x, y, z, OFF[3], OFF[9])[0], gd(x, y, z)[0] - .051)
    return smax(d / K, .002 - m, .008)

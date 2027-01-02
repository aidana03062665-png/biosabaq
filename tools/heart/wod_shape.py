# Ағаш сабағы (real3.js → stem): g/wd 0 – түбір кесіндісі (қабық, тін, камбий, сүрек, өзек; алды сыналап кесілген), g/wc 1 – қабықтан сүрекке дейінгі жасушалар
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; COST = 5.; MINC = 150; NM = {0: 'wood', 1: 'phl', 2: 'camb', 3: 'bark', 4: 'pith', 5: 'lent', 10: 'cork', 11: 'bast', 12: 'cambc', 13: 'xyl'}
g_ = np.random.default_rng(5); R = g_.uniform; H = .44
BOX = {0: ((-1.10, -.50, -1.10), (1.10, .50, 1.10), .0105, 90000), 1: ((-1.24, -.40, -.44), (1.24, .40, .44), .0068, 90000)}
LE = np.array([[a + R(-.12, .12), R(-.32, .28), R(.055, .085), R(.018, .026)] for a in np.arange(.2, 6.2, .42) if not 1.0 < a < 3.1])
RG = np.cumsum([.115, .09, .075, .10, .07, .06, .085, .055, .05]); RG = np.r_[.06, .06 + RG / RG[-1] * .68]
@njit(**J)
def pol(x, z): return math.hypot(x, z), math.atan2(z, x)
@njit(**J)
def shp(a): return 1 + .030 * math.sin(a * 3 + 1) + .022 * math.sin(a * 5 + 2) + .012 * math.sin(a * 9)
@njit(**J)
def rad(x, z):  # пішініне келтірілген радиус 0..1
    r, a = pol(x, z); return r / (1 + (shp(a) - 1) * ss(.1, .9, r)), a
@njit(**J)
def ring(r, x, z):  # (сақина нөмірі, ішіндегі орны 0..1)
    q = r + .012 * (fbm(x * 3, z * 3, 1., 2) - .5)
    for i in range(len(RG) - 1):
        if q < RG[i + 1]: return i, cl((q - RG[i]) / (RG[i + 1] - RG[i]), 0., 1.)
    return len(RG) - 2, 1.
@njit(**J)
def bark(a, y):  # қабық жарықтары: 0 – түбі
    u = math.cos(a); v = math.sin(a); w = .25 * (fbm(u * 3, y * 3, v * 3, 2) - .5); p, q = worley(a * 3.4 + w * 3, y * 1.15 + .4 * noise(a * 2, 1., 1.), 3.); f = ss(.02, .22, q - p); p2, q2 = worley(a * 9 + w * 5, y * 3.4, 7.); return f * (.72 + .28 * ss(.02, .2, q2 - p2))
@njit(**J)
def wa(a, c, w): d = math.atan2(math.sin(a - c), math.cos(a - c)); return abs(d) - w
@njit(**J)
def outr(x, y, z):  # сыртқы беттің радиусы: сол жағында қабықтары сатылап сыпырылған
    r, a = rad(x, z); o = .895 + .105 * bark(a, y) + .010 * (fbm(x * 9, y * 9, z * 9, 3) - .5); k = y - .03 * math.sin(a * 9) - .025 * noise(a * 14, 2., 1.)
    s1 = smax(wa(a, 2.42, .44) * .9, -(k + .30), .02); s2 = smax(wa(a, 2.46, .32) * .9, -(k + .12), .02); s3 = smax(wa(a, 2.50, .20) * .9, -(k - .06), .02)
    o = o * ss(-.008, .008, s1) + .860 * ss(.008, -.008, s1); o = min(o, .860 + .2 * ss(-.006, .006, s2) - .088 * ss(.006, -.006, s2)); return min(o, .775 + .3 * ss(-.006, .006, s3) - .030 * ss(.006, -.006, s3))
@njit(**J)
def sdf(x, y, z, p):
    if p == 0:
        r, a = rad(x, z); o_ = outr(x, y, z); d = (r - o_) * .7
        if p == 0:
            for i in range(len(LE)):
                t = wa(a, LE[i, 0], 0.)
                if t < .2 and abs(y - LE[i, 1]) < .1 and r > .9: d = smin(d, ell((a - LE[i, 0]) if abs(a - LE[i, 0]) < 3 else (a - LE[i, 0] + 6.28318), y - LE[i, 1], r - o_ + .006, LE[i, 2], LE[i, 3], .030), .01)
        top = y - H + .006 * (noise(x * 3, z * 3, 1.) - .5);
        wedge = max(-(-x * math.sin(1.10) + z * math.cos(1.10)) * 1., -(x * math.sin(2.02) - z * math.cos(2.02)) * 1.)
        cr = max(abs(-x * math.sin(-.7) + z * math.cos(-.7) + .008 * math.sin(r * 30)) - .007 * ss(.72, .2, r), -(x * math.cos(-.7) + z * math.sin(-.7)), r - .70, .16 - y)
        return max(d, top, -y - H, -wedge, -cr)
    return cblock(x, y, z)
VS = []; 
def tryv(lo, hi, ra, rb, n, kind):
    c = 0
    for _ in range(4000):
        u, v, r = R(lo, hi), R(-.42, .42), R(ra, rb)
        if abs(v - .10) < r + .045 or abs(v + .30) < r + .03: continue
        if all(math.hypot(u - q[0], v - q[1]) > r + q[2] + .012 for q in VS): VS.append([u, v, r, kind]); c += 1
        if c >= n: break
tryv(.84, 1.15, .060, .088, 8, 1); tryv(.20, .60, .034, .055, 10, 1); tryv(-.36, -.06, .034, .046, 9, 2)
for q in list(VS):
    if q[3] == 2: a = R(0, 6.28); VS.append([q[0] + math.cos(a) * (q[2] + .017), q[1] + math.sin(a) * (q[2] + .017), .016, 3])
VS = np.array(VS)
@njit(**J)
def cell(u, v, y):  # (қабырға ортасынан іште, түрі, нөмірі, y-қабырға аралығы, қабырға қалыңдығы) түрі: 0 тоз 1 түтік 2 сүзгілі 3 серік 4 тін паренхимасы 5 тін талшығы 6 камбий 7 сүрек талшығы 8 сәуле
    w = .006 * (noise(u * 9, v * 9, 3.) - .5); u += w; v += .008 * (noise(u * 7, v * 7, 8.) - .5); m = 9.; k = -1
    for i in range(len(VS)):
        d = math.hypot(u - VS[i, 0], v - VS[i, 1]) - VS[i, 2]
        if d < m: m = d; k = i
    if m < 0: kd = int(VS[k, 3]); return -m, kd, 900 + k, (.42 if kd == 1 else .30 if kd == 2 else .15), (.012 if kd == 1 else .007)
    ray = min(abs(v - .10) - .030, abs(v + .30) - .018)
    if ray < 0 and u > -.62: j = math.floor(u / .13 + .3); t = (u / .13 + .3 - j) * .13; return min(-ray, min(t, .13 - t), m), 8, int(j) + (500 if v > 0 else 600), .055, .006
    if u < -.66: du = .052; kd = 0; wl = .0065; yh = .075
    elif u < -.02:
        du = .068; kd = 4; wl = .0055; yh = .16
        if noise(u * 5.5, v * 4.5, 20.) > .60: kd = 5; wl = .020; yh = 9.; du = .050
    elif u < .13: du = .025; kd = 6; wl = .0038; yh = .22
    else:
        lt = ss(.58, .70, u) * ss(.765, .755, u); du = .052 if u < .58 or u > .76 else .033; kd = 7; wl = .0125; yh = 9.
    u0 = -.66 if kd == 0 else -.02 if kd in (4, 5) else .13 if kd == 6 else .76 if u > .58 and u < .76 else .13; dv = .074 if kd != 5 else .052; f = v / dv + 40; jv = math.floor(f); tv = (f - jv) * dv; off = .5 * h3(int(jv), kd, 3) if kd in (0, 4, 5) else .12 * h3(int(jv), kd, 3); g = (u - u0) / du + off + 60; ju = math.floor(g); tu = (g - ju) * du
    b = min(tu, du - tu); c = min(tv, dv - tv); rr = .30 * du; e = min(b, c)
    if b < rr and c < rr: e = rr - math.hypot(rr - b, rr - c)
    return min(e, m + .002, (ray + .003) if u > -.62 else 9.), kd, int(ju) * 97 + int(jv), yh, wl
@njit(**J)
def ywall(y, n, yh): t = (y + .37 * h3(n, 5, 1) + 20) / yh; t = (t - math.floor(t)) * yh; return min(t, yh - t)
@njit(**J)
def cblock(x, y, z):
    b = max(abs(x) - 1.18, abs(y) - .34, abs(z) - .35); 
    if b > .03: return b
    e, k, n, yh, wl = cell(x, z, y); yw = ywall(y, n, yh) if yh < 2 else 9.; lum = e - wl
    if k == 1: lum = min(lum, yw + .02) ; lum = lum - .0035 * ss(.3, .7, math.sin(y * 150))
    elif k == 2: lum = min(lum, yw - .006)
    else: lum = min(lum, yw - wl * .8)
    fill = -9.
    if k in (3, 4, 6, 8): fill = .026 - min(.34 - y, .35 - z, 1.)  # тірі жасуша: цитоплазма бетке жақын
    hole = min(lum, -fill) if fill > -5 else lum; return max(b, hole * .8)

# Өткізгіш шоқ (bot3.js → xylem): g/xv 0 – ксилема (спиральді және тесікшелі түтік, трахеидалар), 1 – камбий мен флоэма (сүзгілі түтіктер, серік жасушалар). Үсті бойлық қима, төменгі сатысында көлденең қима
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; COST = 5.; MINC = 150; NM = {0: 'vsp', 1: 'vpit', 2: 'trach', 3: 'xpar', 4: 'camb', 5: 'sv1', 6: 'sv2', 7: 'plate', 8: 'comp', 9: 'ppar'}
SP = .03; TOP = 1.15; LED = -.72; DZ = .40
BOX = {0: ((-1.42, -1.19, -.44), (.07, 1.19, .44), .0074, 72000), 1: ((-.01, -1.19, -.44), (1.42, 1.19, .44), .0074, 72000)}
# x, z, r, түрі: 1 спираль 2 тесікшелі 3 сүзгілі 4 серік 8 сақиналы
VS = np.array([[-.975, 0, .205, 1], [-.41, 0, .185, 2], [-1.28, -.02, .078, 8], [-.70, -.0, .050, 8], [.36, 0, .150, 3], [.99, 0, .150, 3], [.557, 0, .036, 4], [.795, 0, .036, 4],
 [-.62, .27, .11, 2], [-.24, -.27, .10, 2], [-1.20, .27, .10, 1], [-.86, -.30, .07, 1], [-.33, .30, .09, 2], [.62, .24, .11, 3], [.68, -.26, .11, 3], [1.16, .27, .09, 3], [.30, .28, .09, 3], [.755, .30, .030, 4], [.505, .33, .028, 4], [1.05, .22, .028, 4], [.41, .22, .028, 4], [.81, -.20, .030, 4]], float)
NU = np.array([[6, .62], [6, -.24], [7, .12], [7, .92], [7, -.55]], float)  # серік жасушаның ядросы
@njit(**J)
def cell(u, v, y):  # (қабырғадан іште, түрі 1..8, нөмірі, көлденең қабырға аралығы, қабырға қалыңдығы, еңістігі)
    w = .008 * (noise(u * 7, v * 7, 3.) - .5); u += w; v += .008 * (noise(u * 7, v * 7, 8.) - .5); m = 9.; k = -1
    for i in range(len(VS)):
        d = math.hypot(u - VS[i, 0], v - VS[i, 1]) - VS[i, 2]
        if VS[i, 3] == 3.: q = abs(abs(y) - .383); d -= .010 * ss(.10, .0, q)
        if d < m: m = d; k = i
    if m < 0: kd = int(VS[k, 3]); return -m, kd, 900 + k, 9., (.014 if kd in (1, 2, 8) else .011), 0.
    if u < -.185: du = .078; kd = 9 if noise(u * 3.1, v * 3, 30.) > .5 else 5; wl = .008 if kd == 9 else .019; yh = .34 if kd == 9 else 9.; u0 = -1.4; sl = 0.; dv = .082
    elif u < SP: du = .1075; kd = 7; wl = .016; yh = 1.25; u0 = -.185; sl = 3.2; dv = .11
    elif u < .175: du = .029; kd = 6; wl = .0045; yh = .36; u0 = SP; sl = .8; dv = .085
    elif u < 1.20: du = .085; kd = 9; wl = .0075; yh = .40; u0 = .175; sl = 0.; dv = .09
    else: du = .062; kd = 5; wl = .020; yh = 9.; u0 = 1.2; sl = 0.; dv = .066
    f = v / dv + 40.5; jv = math.floor(f); tv = (f - jv) * dv; off = 0. if kd in (6, 7) else .5 * h3(int(jv), kd, 3); g = (u - u0) / du + off + 60; ju = math.floor(g); tu = (g - ju) * du
    b = min(tu, du - tu); c = min(tv, dv - tv); rr = .32 * min(du, dv); e = min(b, c)
    if b < rr and c < rr: e = rr - math.hypot(rr - b, rr - c)
    if kd != 7 and kd != 6: e = min(e, u + .0 - SP if u > SP and u < .2 else 9.)
    return min(e, m), kd, int(ju) * 97 + int(jv), yh, wl, sl * (1 if int(ju) % 2 == 0 else -1) * (tu - du / 2)
@njit(**J)
def ywall(y, n, yh): t = (y + yh * h3(n, 5, 1) + 20) / yh; t = (t - math.floor(t)) * yh; return min(t, yh - t)
@njit(**J)
def body(x, y, z): return max(abs(x) - 1.38, abs(y) - TOP, abs(z) - DZ, min(z, y - LED))
@njit(**J)
def pits(y, a, r, s):  # тесікшелер торы: ортасынан қашықтық
    n = max(4., round(6.28318 * r / s)); u = a / 6.28318 * n; j = math.floor(y / (s * .8)); u += .5 * (j % 2); fu = (u - math.floor(u) - .5) * s; fv = (y / (s * .8) - j - .5) * s * .8; return math.hypot(fu * .8, fv * 1.25)
@njit(**J)
def plate(x, y, z, i):  # сүзгілі пластинка: (бетінен қашықтық, тесік)
    u = x - VS[i, 0]; v = z - VS[i, 1]; b = 9.; h = -9.
    for y0 in (-.383, .383):
        q = abs(y - y0 + v * .42 - .03) * .92 - .012
        if q < b: b = q
    s = .043; jv = math.floor(v / (s * .87)); fu = u / s + .5 * (jv % 2); fu = (fu - math.floor(fu) - .5) * s; fv = (v / (s * .87) - jv - .5) * s * .87; return b, .0145 - math.hypot(fu, fv)
@njit(**J)
def sdf(x, y, z, p):
    b = body(x, y, z); b = max(b, x - SP) if p == 0 else max(b, SP - x)
    if b > .03: return b
    dep = -body(x, y, z); e, k, n, yh, wl, sl = cell(x, z, y); lum = e - wl
    if k in (1, 2, 8):
        i = n - 900; a = math.atan2(z - VS[i, 1], x - VS[i, 0]); r = VS[i, 2]
        if k == 1: t = y * 11.5 - a / 6.28318; t = abs(t - math.floor(t) - .5) * 2; lum -= (.022 if r > .15 else .012) * ss(.62, .82, t) * 1.
        elif k == 8: t = y * 15.; t = abs(t - math.floor(t) - .5) * 2; lum -= .012 * ss(.55, .8, t)
        else:
            lum += .010 * ss(.0125, .0085, pits(y, a, r, .050)) - .004 * ss(.012, .016, pits(y, a, r, .050)) * ss(.023, .018, pits(y, a, r, .050)); q = abs(y - .22); q = min(q, abs(y + .48), abs(y - .92)); lum -= .030 * ss(.022, .010, q)
    elif k == 3: q, h = plate(x, y, z, n - 900); lum = min(lum, max(q, h))
    elif yh < 2: lum = min(lum, ywall(y + sl, n, yh) - wl * .9)
    if k == 7: lum -= .005 * ss(.011, .007, abs(math.hypot((e - .05) * 1., (y * 17 - math.floor(y * 17) - .5) / 17) - .004))
    f = lum
    if k in (4, 6, 9):
        t = .011
        if k == 4 and n < 908:
            for i in range(len(NU)):
                if int(NU[i, 0]) == n - 900: t -= .014 * ss(.075, .0, math.hypot((x - VS[n - 900, 0]) * 2.6, y - NU[i, 1]))
        if k == 9: c = ywall(y, n, yh); g, l = worley(x * 24, y * 24, z * 24); t -= .006 * ss(.30, .15, g)
        f = min(lum, t - dep)
    if k in (4, 5, 6, 7, 8, 9) or (k in (1, 2, 3) and VS[n - 900, 2] < .12): f = min(f, (.07 if VS[max(0, n - 900) if n < 950 and n >= 900 else 0, 3] in (4.,) or k > 4 and k != 8 else .13) - dep)  # көрінбейтін қуыстар бітеу
    return max(b, max(f * .8, -.014))  # тор аттап кетпеуі үшін

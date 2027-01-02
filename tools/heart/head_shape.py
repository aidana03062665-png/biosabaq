# Бастың ортаңғы кесіндісі (сол жартысы), 1 бірлік = 40 мм, x = (110 − z)/40, y = (биіктігі − 1455)/40 – head3.js-тегі M(z, y)-пен бірдей. Кесінді жазықтығы z = 0
# Сұлбалары head_ex.js, head_fld.py (BodyParts3D кесіндісінен өлшенген)
import numpy as np, math
from numba import njit, prange
from kit import *
DIV = 1.; MM = .025
NM = {0: 'head', 1: 'conch', 2: 'tongue', 3: 'palate', 4: 'epig'}
FL = np.fromfile('/tmp/h/head_f.bin', np.float32).reshape(20, 810, 630); FX, FY = (110 - 220) / 40, (1650 - 1455) / 40; FH = 2 / 5 / 40
def q(P): return [((110 - p[0]) / 40, (p[1] - 1455) / 40) for p in P]
def line(P, r, n=16): P = q(P); return chain([(a[0], a[1], 0., r * MM) for a in P], n)
CH = [line([(183, 1490), (170, 1492.5), (152, 1492), (135, 1489)], 5.3), line([(174, 1507.5), (160, 1506), (146, 1503), (132, 1499.5)], 4.6), line([(153, 1516.5), (146, 1515.4), (139, 1513), (133, 1510)], 3.3)]
PA = chain([(*q([p])[0], 0., r * MM) for p, r in (((133, 1478.4), 3.2), ((123, 1476.5), 3.3), ((114.5, 1469), 2.9), ((110.4, 1461.5), 2.5), ((109.6, 1456.5), 2.2))], 18)
EP = chain([(*q([p])[0], 0., r * MM) for p, r in (((116, 1421), 1.9), ((115.3, 1428), 1.7), ((113.6, 1435), 1.35), ((110.6, 1442), 1.1))], 16)
TC = np.array(spline(np.array(q([(168, 1452), (167.5, 1460), (160, 1467.5), (148, 1470.5), (134, 1469), (122, 1461), (116.5, 1448), (115.5, 1435), (120, 1428), (135, 1430.5), (150, 1434.5), (160.5, 1441), (168, 1452)])), 60))
def teeth():
    o = []
    for k in range(7):
        a = .18 + k * .235; z = 178.5 - 47 * (1 - math.cos(a)) * .92; s = 27 * math.sin(a) ** .9; w = (3.6, 3.3, 3.9, 3.5, 3.5, 5.0, 5.0)[k]
        for up in (1, 0): zz = z - (0 if up else 3.2); o.append(((110 - zz) / 40, ((1463.0 if up else 1454.) - 1455) / 40, -s * MM, w * MM, (5.6 if k < 3 else 4.6) * MM, (2.6 if k < 3 else 4.6) * MM, a))
    return np.array(o)
TT = teeth()
BOX = {0: ((-2.5, -3.06, -1.78), (3.48, 4.70, .014), .0215, 105000), 1: ((-1.95, .72, -.40), (-.45, 1.68, .01), .0105, 9000), 2: ((-1.55, -.78, -.62), (-.05, .50, .01), .0115, 12000), 3: ((-.70, -.05, -.42), (.10, .74, .01), .0090, 6000), 4: ((-.28, -.92, -.36), (.08, -.24, .01), .0070, 5000)}; COST = 5.
@njit(**J)
def fld(k, x, y):
    u = (x - FX) / FH; v = (FY - y) / FH; u = cl(u, 0., 628.999); v = cl(v, 0., 808.999); i = int(v); j = int(u); v -= i; u -= j
    return (FL[k, i, j] * (1 - u) + FL[k, i, j + 1] * u) * (1 - v) + (FL[k, i + 1, j] * (1 - u) + FL[k, i + 1, j + 1] * u) * v
@njit(**J)
def rnd(f, s, R): return math.hypot(max(0., R + f), s) - R  # көлденең қимасы дөңгелек
@njit(**J)
def conch(x, y, z):
    s = -z / MM; d = 9.
    for k in range(3):
        S = CH0 if k == 0 else CH1 if k == 1 else CH2; e = 9.; h = 0.; b = 0.
        for i in range(len(S)):
            t, u = cap(x, y, 0., S, i)
            if t < e: e = t; h = (i + u) / len(S); b = S[i, 1] * (1 - u) + S[i, 5] * u
        r = S[0, 3] / MM; e = (e + S[0, 3]) / MM; c = .25 + .75 * math.sqrt(max(0., 1 - abs(2 * h - 1) ** 5)); l = (math.hypot(e / (r * c), (s - 7.2) / 5.4) - 1) * r * .8; up = (y - b) / MM; pl = max(abs(up - .6 * r * 0 - .9) - .9, max(7. - s, s - 16.)); pl = max(pl, e - r * c + .9)
        g = (fbm(x * 9, y * 9, z * 9, 3) - .5) * 1.5; d = min(d, smin(l + g, pl + .3, 1.6))
    return d * MM
CH0, CH1, CH2 = CH
@njit(**J)
def carve(x, y, z):  # барлық қуыстар
    s = -z; d = 9.; n = fld(9, x, y); o = fld(11, x, y); l = fld(12, x, y); mm = MM
    if s < 34 * mm:
        d = min(d, smax(n, s - (13.5 - 6.5 * ss(-1.55, -2.0, x)) * mm, 4 * mm)); p = 24. if x < -.55 else 24. - 10. * ss(-.55, -.25, x); p -= 4 * ss(-.2, -.9, y); d = min(d, smax(o, s - p * mm, 7 * mm)); no = max(min(n, o) - .6 * mm, .0); k = ss(.2, -.1, x)
        d = min(d, max(smin(n, o, .8 * mm), s - 9 * mm)) if x > -.42 else d
        d = min(d, rnd(l, s, 8.5 * mm)); d = smin(d, max(fld(10, x, y) + .3 * mm, max(s - 19 * mm, 11. * mm - s)), 1.8 * mm); d = min(d, max(fld(15, x, y), (s - 5.5 * mm)))
        q = fld(8, x, y); d = min(d, smax(q, s - 11 * mm, 3 * mm)); d = min(d, rnd(fld(5, x, y), s, 7 * mm))
    return min(d, rnd(fld(4, x, y), s, 58 * mm))
@njit(**J)
def tooth(x, y, z):
    d = 9.
    for i in range(len(TT)):
        a = TT[i, 6]; c = math.cos(a); e = math.sin(a); px = x - TT[i, 0]; pz = -(z - TT[i, 2]); t = pz * c - 0 * px + px * e * 0 + 0.; ux = px * e + pz * c; uy = px * c - pz * e; d = min(d, smax(ell(ux, y - TT[i, 1], uy, TT[i, 3] * .98, TT[i, 4] * 1.5, TT[i, 5]), abs(y - TT[i, 1]) - TT[i, 4], .8 * MM))
    return d
@njit(**J)
def folds(x, y, z):  # дауыс байламдары мен жалған байламдар: бүйір қабырғадан шығып тұрған сөрелер
    Y0 = (1403.4 - 1455) / 40; Y1 = (1410.6 - 1455) / 40; t = .03 * (x + .05); a = math.hypot((y - Y0 - t) / 1.0, max(0., .3 * MM + z + 1.3 * MM)) - 1.15 * MM; b = math.hypot((y - Y1 - t) / 1.15, max(0., z + 2.6 * MM)) - 1.5 * MM; return max(min(a, b), fld(12, x, y) - .2 * MM)
@njit(**J)
def head(x, y, z):
    s = -z; o = fld(0, x, y); c = carve(x, y, z); th = max(3.2 * MM, 0.); sh = min(s - 7 * MM, c - th); d = smax(smax(o, sh, 2. * MM), -c, 1.1 * MM)
    if s < 20 * MM and y < 1.4:
        if y < -.9 and y > -1.5 and x > -.35 and x < .3: d = smin(d, folds(x, y, z), .8 * MM)
        if y < .6 and y > -.5 and x < -.5 and x > -1.85: d = min(d, max(tooth(x, y, z), 1.2 * MM - s))
        if x > -.1 and x < .3 and y > -.35 and y < .25: d = smin(d, ell(x - .065, y + .045, z + 11.5 * MM, .115, .21, .17) + .010 * fbm(x * 30, y * 30, z * 30, 2), .05)  # бадамша без
        if y < -1.75 and x < .35: l = fld(12, x, y); d += .35 * MM * math.cos((y * 40 - .2) * 6.2832 / 5.6) * ss(0., -.05, l) * ss(.5, 1.5, s / MM)
    t = min(fld(17, x, y), fld(18, x, y)); d = min(d, smax(t, s - 3.4 * MM, 1.2 * MM)) if t < .1 else d
    r = fld(2, x, y) if y > -3 else 9.; cd = fld(5, x, y); w = .0
    if cd < .05:  # жұлын
        d = smin(d, max(math.hypot(min(0., cd + 6.8 * MM) * 0 + max(0., cd + 6.9 * MM), 0.) - 4.3 * MM * math.sqrt(max(0., 1 - min(1., s / (4.6 * MM)) ** 2)), 0. * s - 9), .002) if s < 4.6 * MM else d
    return d
@njit(**J)
def tong2(x, y):
    d = 1e9; s = 1.; n = len(TC) - 1; j = n - 1
    for i in range(n):
        ex = TC[j, 0] - TC[i, 0]; ey = TC[j, 1] - TC[i, 1]; wx = x - TC[i, 0]; wy = y - TC[i, 1]; t = cl((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12), 0., 1.); bx = wx - ex * t; by = wy - ey * t; d = min(d, bx * bx + by * by); a = y >= TC[i, 1]; b = y < TC[j, 1]; c = ex * wy > ey * wx
        if (a and b and c) or (not a and not b and not c): s = -s
        j = i
    return s * math.sqrt(d)
@njit(**J)
def tongue(x, y, z):
    f = tong2(x, y); s = -z; w = min(max(0., -f), 16 * MM); D = (22 - 6 * ss(-.9, -1.5, x)) / 16 * math.sqrt(w * (32 * MM - w)); d = max(f, (s - D) * .6); return d + .0035 * (worley(x * 16, y * 16, z * 16)[0] - .5) * ss(.1, .3, y + .3)
@njit(**J)
def strip(x, y, z, S, wd):
    e = 9.; h = 0.; r = 0.
    for i in range(len(S)):
        t, u = cap(x, y, 0., S, i)
        if t < e: e = t; h = (i + u) / len(S)
    return e, h
@njit(**J)
def sdf(x, y, z, p):
    if p == 0: return smax(head(x, y, z), z, .008)
    if p == 1: return smax(conch(x, y, z), z + .2 * MM, .004)
    if p == 2: return smax(tongue(x, y, z), z, .010)
    if p == 3: e, h = strip(x, y, z, PA, 0.); w = (15 - 12.4 * ss(.55, .80, h)) * MM; return smax(smax(e, -z - w, 1.6 * MM) + .003 * (fbm(x * 14, y * 14, z * 14, 2) - .5), z, .006)
    e, h = strip(x, y, z, EP, 0.); w = (4.5 + 6.5 * math.sin(3.1416 * min(1., h * .62 + .12))) * MM * math.sqrt(max(0., 1 - max(0., h - .72) ** 2 / .09)); return smax(smax(e, -z - w, 1. * MM), z, .005)

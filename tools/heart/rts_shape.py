# Тамыр (bot3.js, g/rt, g/rh): 0 тамыр ұшының бойлық қимасы, 1 оймақша, 2 жанама тамыр; 3 тамыр түгінен ксилемаға дейінгі жасушалар, 4 топырақ бөлшектері
import numpy as np, math
from numba import njit
from kit import *
from lvs_shape import chl
K = 2.5; KH = 3.6; DIV = 1.; COST = 6.
NM = {0: 'tip', 1: 'cap', 2: 'lat', 3: 'cells', 4: 'soil', 10: 'outer', 11: 'face', 12: 'xyl', 20: 'hair', 21: 'vac', 22: 'cor', 23: 'endo', 24: 'vess'}
BOX = {0: ((-.40, -.97, -.40), (.40, 1.10, .03), .0056, 80000), 1: ((-.46, -1.16, -.46), (.46, -.50, .06), .0056, 40000), 2: ((.06, .38, -.16), (1.0, .96, .12), .0062, 14000), 3: ((-.99, -.62, -.12), (1.11, .62, .24), .0062, 72000), 4: ((-1.14, -.68, -.16), (-.28, .68, .24), .0070, 20000)}
RT = 2.72; RB = -2.35; R0 = .92
def drop(c, n, p): return (n[:, 2] < -.75) & (p == 3)
@njit(**J)
def rr(y): u = (y - RB) / 1.1; return 0. if u < 0 else R0 * (math.sqrt(1 - (1 - u) ** 2) * .93 + .07 * u if u < 1 else 1.)
@njit(**J)
def hh(y): return .088 + .34 * ss(-1.35, .15, y)
_y = np.arange(-3., 3.01, .01); SY = np.concatenate([[0.], np.cumsum(.01 / np.array([hh(float(v)) for v in _y]))])
@njit(**J)
def sy(y): q = cl((y + 3.) / .01, 0., 599.); i = int(q); return SY[i] + (SY[i + 1] - SY[i]) * (q - i)
CW = .0925
@njit(**J)
def file_(x, y):  # жасуша бағаны: шетіне дейін, нөмірі, ұзына бойы
    s = .40 + .60 * rr(y) / R0; X = x / max(s, .2) + .006 * math.sin(y * 9); c = X / CW + 20; i = math.floor(c); h = hh(y) * (1. if abs(X) < .62 else .85); S = sy(y) / (1. if abs(X) < .62 else .85) + h3(int(i), 3, 5) * 3; j = math.floor(S); return min(min(c - i, 1 - c + i) * CW * s, min(S - j, 1 - S + j) * h), int(i), int(j), (c - i - .5) * CW * s, (S - j - .5) * h, h
XV = np.array([[-.125, .060], [.010, .078], [.145, .060]])
@njit(**J)
def xl(x, y, z):  # ксилема түтігі (ашық науа)
    m = 9.; n = 0
    for i in range(3):
        d = math.hypot(x - XV[i, 0], z) - XV[i, 1] * ss(-.25, .25, y - .22 * abs(i - 1))
        if d < m: m = d; n = i
    return m, n
@njit(**J)
def spir(y, x, n):
    if n == 1: q = y / .085
    else: q = y / .062 + x * 4
    return abs(q - math.floor(q) - .5) * (.085 if n == 1 else .062)
@njit(**J)
def tip(x, y, z):
    r = math.hypot(x, z); R = rr(y); a = math.atan2(z, x) * 5.1; ai = math.floor(a); S = sy(y) / .85 + h3(int(ai), 8, 1) * 3; j = math.floor(S); eo = min(min(a - ai, 1 - a + ai) * .18, min(S - j, 1 - S + j) * hh(y)); body = (r - R - .012 * ss(.0, .05, eo) + .006) * .8; body = max(body, y - RT, RB - y)
    e, i, j, u, v, h = file_(x, y); e = min(e, R - abs(x) - .004); nr = .028 + .006 * ss(-1.1, -1.5, y); n = math.sqrt((u - (.018 if h > .2 else 0.)) ** 2 + v * v * (.6 if h > .2 else 1.) + 0.) / nr; rl = .020 * ss(.006, .018, e) - .014 * ss(1.05, .7, n)
    m, k = xl(x, y, z); body = smax(body, z + rl * ss(.0, .02, m), .006); lum = m + .012 * ss(.020, .010, spir(y, x, k)); return max(body, -lum)
@njit(**J)
def capv(x, y, z):
    U = vor_(x, y, z); return U
@njit(**J)
def vor_(x, y, z):
    px = .135; py = .135; pz = .135; X = x / px + 30; Y = (y + .25 * x * x) / py + 30; Z = -z / pz; i0 = int(X); j0 = int(Y); k0 = max(0, int(math.floor(Z + .5))); a = 99.; b = 99.; I = 0; ax = 0.; ay = 0.; az = 0.
    for k in range(max(0, k0 - 1), k0 + 2):
        for j in range(j0 - 1, j0 + 2):
            for i in range(i0 - 1, i0 + 2):
                cx = i + .5 + .45 * (h3(i, j, k) - .5); cy = j + .5 + .45 * (h3(i + 9, j, k) - .5); cz = k + (.4 * (h3(i, j + 5, k) - .5) if k else 0.); d = (X - cx) ** 2 + (Y - cy) ** 2 + (Z - cz) ** 2
                if d < a: b = a; a = d; I = i * 131 + j * 17 + k * 7; ax = X - cx; ay = Y - cy; az = Z - cz
                elif d < b: b = d
    return (math.sqrt(b) - math.sqrt(a)) * .5 * px, I, ax * px, ay * py, az * pz
LC = np.array([[(-1) ** i * (.18 + .9 * h3(i, 1, 1)), -2.62 + .95 * h3(i, 2, 1) ** 1.3, -.05 - .45 * h3(i, 3, 1), .060 + .022 * h3(i, 4, 1)] for i in range(26)])
@njit(**J)
def capo(x, y, z):
    return (math.sqrt((x / .99) ** 2 + ((y + 1.72) / 1.03) ** 2 + (z / .99) ** 2) - 1.) * .9
@njit(**J)
def caps(x, y, z):
    e, I, u, v, w = vor_(x, y, z); o = capo(x, y, z) - .030 * ss(.0, .05, e) + .02 + .03 * (noise(x * 4, y * 4, z * 4) - .5); ri = (math.hypot(x, z) - rr(y) - .012) if y > RB else math.sqrt(x * x + z * z + (y - RB) ** 2) - .012; ri = min(ri, 9.); d = smax(o, -ri * .8, .02); d = max(d, y + 1.45 + .12 * (noise(math.atan2(z, x) * 4, 1., 1.)))
    st = chl(x, y, z, 26.); s = ss(.36, .26, st) * ss(.020, .030, e); d = max(d, z + .022 * ss(.006, .018, e) - .018 * s)
    for i in range(len(LC)):
        g = math.sqrt((x - LC[i, 0]) ** 2 + ((y - LC[i, 1]) * .8) ** 2 + (z - LC[i, 2]) ** 2) - LC[i, 3]
        if capo(LC[i, 0], LC[i, 1], LC[i, 2]) > .01 and capo(LC[i, 0], LC[i, 1], LC[i, 2]) < .2: d = min(d, g)
    return d
LR = chain([[.24, 1.98, -.04, .10], [.55, 2.10, -.02, .17], [1.0, 2.10, .0, .185], [1.5, 1.88, .02, .185], [1.95, 1.48, .02, .18], [2.20, 1.16, .0, .13]], 30)
@njit(**J)
def latp(x, y, z):
    m = 9.; t = 0.
    for i in range(len(LR)):
        d, h = cap(x, y, z, LR, i)
        if d < m: m = d; t = (i + h)
    return m, t
@njit(**J)
def late(x, y, z, t): q = t * .55; i = int(t) if t < len(LR) else len(LR) - 1; cy = LR[i, 1] + (LR[i, 5] - LR[i, 1]) * (t - i); a = math.atan2(z - LR[i, 2], (y - cy) * 1.2) * 2.55; ai = math.floor(a); S = t * (.55 + .6 * ss(22, 29, t)) + h3(int(ai), 4, 4); j = math.floor(S); return min(min(a - ai, 1 - a + ai) * .07, min(S - j, 1 - S + j) * .13)
@njit(**J)
def latc(x, y, t):  # жанама тамырдың кесілген бөлігіндегі жасушалар
    i = int(t) if t < len(LR) else len(LR) - 1; h = t - i; ax = LR[i, 4] - LR[i, 0]; ay = LR[i, 5] - LR[i, 1]; l = math.hypot(ax, ay); q = ((x - LR[i, 0]) * -ay + (y - LR[i, 1]) * ax) / l; c = q / .060 + 20.5; a = math.floor(c); S = t * .62 + h3(int(a), 4, 4); j = math.floor(S); return min(min(c - a, 1 - c + a) * .060, min(S - j, 1 - S + j) * .13), q, (c - a - .5) * .060, (S - j - .5) * .13
@njit(**J)
def lat(x, y, z):
    m, t = latp(x, y, z); d = m - .010 * ss(0., .03, late(x, y, z, t)) + .008
    if x < 1.04: e, q, u, v = latc(x, y, t); return max(d, z - .012 + .014 * ss(.004, .014, min(e, -m)))
    return d
# --- тамыр түгі: топырақтан ксилемаға
HC = chain([[-.75, .07, 0, .22], [-1.1, .065, 0, .215], [-1.7, .06, 0, .205], [-2.4, .12, 0, .20], [-3.0, .09, 0, .19], [-3.25, .05, 0, .17]], 22)
CB = np.array([[-.98, .08, -.64, .66, 0], [-.98, .08, .80, 2.1, 1], [-.98, .08, -2.1, -.78, 1], [.20, 1.12, -2.1, -.76, 2], [.20, 1.12, -.64, .60, 2], [.20, 1.12, .72, 2.1, 2], [1.24, 2.1, -2.04, -.80, 2], [1.24, 2.1, -.66, .58, 2], [1.24, 2.1, .70, 2.06, 2], [2.22, 2.82, -2.1, -1.06, 3], [2.22, 2.82, -.94, -.01, 3], [2.22, 2.82, .11, 1.04, 3], [2.22, 2.82, 1.16, 2.1, 3]])
@njit(**J)
def cbox(x, y):  # жасуша ішіне қарай қашықтық (+ ішінде), нөмірі
    wb = .035 * (noise(x * 2.3, y * 2.3, 3.) - .5); m = -9.; n = 0
    for i in range(len(CB)):
        cx = (CB[i, 0] + CB[i, 1]) * .5; cy = (CB[i, 2] + CB[i, 3]) * .5; hx = (CB[i, 1] - CB[i, 0]) * .5 - .16; hy = (CB[i, 3] - CB[i, 2]) * .5 - .16; ax = abs(x - cx) - hx; ay = abs(y - cy) - hy; d = math.hypot(max(ax, 0.), max(ay, 0.)) + min(max(ax, ay), 0.) - .16
        if i == 0: d = smin(d, hcap(x, y)[0], .14)
        d = -d + wb
        if d > m: m = d; n = i
    return m, n
@njit(**J)
def hcap(x, y):
    m = 9.; t = 0.
    for i in range(len(HC)):
        d, h = cap(x, y, 0., HC, i)
        if d < m: m = d; t = i + h
    return m, t
WT = .062
NC = np.array([[-.30, -.36], [-.30, 1.12], [-.34, -1.74], [.52, -1.70], [.94, .22], [.46, 1.06], [1.56, -1.66], [1.90, .18], [1.56, 1.66], [2.50, -1.80], [2.48, -.68], [2.50, .36], [2.54, 1.44]])
@njit(**J)
def cyt(n): return .135 if n < 9 else .10
XC = (3.46, .05, .47)
@njit(**J)
def cells(x, y, z):
    if x > 2.92:
        r = math.hypot(x - XC[0], z - XC[1]); a = math.atan2(x - XC[0], z - XC[1]); m = abs(r - XC[2]) - .045; q = y / .30 + .10 * a; sp = abs(q - math.floor(q) - .5) * .30; d = smin(m, math.hypot(r - XC[2] + .055, sp) - .050, .03); op = .52 - abs(a + .12); return max(d, op * .42, abs(y) - 2.12) if True else d
    e, n = cbox(x, y); m = abs(e) ; top = .62
    w = e - WT; c_ = cyt(n); fl = .62 - .16 * ss(.0, .03, w) - .30 * ss(c_, c_ + .05, w)  # қабырға → цитоплазма → вакуоль
    N = math.sqrt(((x - NC[n, 0]) / .15) ** 2 + ((y - NC[n, 1]) / .15) ** 2); fl = max(fl, .46 - .16 * ss(.0, .03, w) + .17 * math.sqrt(max(0., 1 - N * N))) if N < 1 else fl
    o = chl(x, y, 1., 9.); fl += .040 * ss(.34, .20, o) * ss(.02, .04, w) * ss(c_ + .01, c_ - .015, w) * (1. if N > 1.1 else 0.)
    d = (z - fl) * .55; out = -e - .062; d = max(d, out, -.36 - z)  # ортаңғы пластинка
    for k in range(3):  # Каспари белдеуі
        yy = -1. + 1.05 * k; d = max(d, 0. * yy)
    return d
SP = np.array([[-2.75, 1.05, .60], [-1.70, 1.10, .46], [-3.50, .78, .36], [-2.15, 1.95, .46], [-3.15, 1.90, .42], [-1.42, 1.93, .28], [-2.62, -.98, .62], [-1.58, -.86, .40], [-3.55, -.66, .36], [-1.55, -1.78, .40], [-2.45, -2.02, .36], [-3.35, -1.72, .46]])
@njit(**J)
def soilp(x, y, z):
    m = 9.; n = 0
    for i in range(len(SP)):
        s = SP[i, 2]; a = h3(i, 1, 2) * 3; u = x - SP[i, 0]; v = y - SP[i, 1]; c = math.cos(a); t = math.sin(a); U = u * c + v * t; V = -u * t + v * c; w = z - .15; f = .5 * noise(U * 2.6 / s * .5 + i, V * 2.6 / s * .5, w * 2.6 / s * .5) + .28; d = ell(U, V, w, s * (.78 + .3 * f), s * (.66 + .3 * f), s * .72)
        for q in range(5): A = h3(i, q, 7) * 6.28; B = (h3(i, q, 8) - .35) * 1.6; d = smax(d, (U * math.cos(A) + V * math.sin(A)) * math.cos(B) + w * math.sin(B) - s * (.60 + .16 * h3(i, q, 9)), .05)
        if d < m: m = d; n = i
    return m, n
@njit(**J)
def soil(x, y, z): m, n = soilp(x, y, z); q = fbm(x * 7, y * 7, z * 7, 3); return max((m - .10 * (q - .5) - .020 * ss(.32, .18, chl(x, y, z, 7.))) * .75, -.48 - z)
@njit(**J)
def sdf(x, y, z, p):
    k = K if p < 3 else KH; X = x * k; Y = y * k; Z = z * k
    if p == 0: return tip(X, Y, Z) / K
    if p == 1: return caps(X, Y, Z) / K * .8
    if p == 2: return lat(X, Y, Z) / K
    if p == 3: return cells(X, Y, Z) / KH
    return soil(X, Y, Z) / KH

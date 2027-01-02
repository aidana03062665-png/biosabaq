# Өсімдік ұлпалары (tissue.js → ptissue): pa (012) түзуші, жабын, негізгі; pb (345) тірек, ксилема, флоэма. Пішіні мен түсі көлемдік. Сахнадан 2 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 2.; DIV = 1.; COST = 6.; NM = {0: 'mer', 1: 'epid', 2: 'par', 3: 'scl', 4: 'xyl', 5: 'phl'}; X1 = 1.2; Z0 = -.5; Z1 = .8; TP = np.array([1.2, .80, 1.2, 1.2, 1.25, 1.25])
BOX = {p: ((-.62, -.02, -.27), (.62, [.63, .68, .63, .68, .66, .66][p], .43), .0060, [40000, 52000, 46000, 52000, 46000, 46000][p]) for p in range(6)}
def drop(c, n, p): return (n[:, 2] < -.6) | (n[:, 1] < -.75)
@njit(**J)
def vor(x, y, z, px, py, pz, jt, st):  # торлы жасуша: шетіне дейін, нөмірі, ортасынан ығысуы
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
def mit(i, j, k, u, v, w):  # меристема: бөліну кезеңі (0 – интерфаза) және хромосома (1 – бар)
    if k > 0: return 0, 0.
    t = h3(i * 3 + 1, j * 5 + 2, 7); f = ss(.07, .05, abs(w))
    if t > .33: return 0, 0.
    if t < .08: return 1, f * ss(.090, .080, math.hypot(u, v)) * ss(.50, .62, noise(u * 46 + i, v * 46, j * 3.))
    if t < .16: return 2, f * ss(.086, .078, abs(u)) * ss(.026, .018, abs(v) - .012 * noise(u * 90, 1., float(i)))
    if t < .24: b = abs(v) - .048 + 2.4 * u * u; return 3, f * ss(.072, .064, abs(u)) * ss(.022, .014, abs(b) - .010 * noise(u * 90, 2., float(i)))
    return 4, f * ss(1.05, .9, math.hypot(u / .060, (abs(v) - .062) / .028))
@njit(**J)
def mnuc(i, j, k, u, v, w): return math.sqrt(u * u + v * v + w * w) / .088
# --- эпидерма
ST = np.array([[-.50, .16, .0], [.62, .80, .0], [.30, -.16, .0]]); HA = [[-.95, .78, -.30, .050, -.86, 1.30, -.28, .014], [.02, .78, .42, .046, .12, 1.22, .46, .014], [1.0, .78, .10, .046, 1.06, 1.28, .08, .014]]; HA = np.array([[*h[:3], h[3], (h[0] + h[4]) / 2 - .01, (h[1] + h[5]) / 2, (h[2] + h[6]) / 2, h[3] * .55] for h in HA] + [[(h[0] + h[4]) / 2 - .01, (h[1] + h[5]) / 2, (h[2] + h[6]) / 2, h[3] * .55, *h[4:]] for h in HA])
@njit(**J)
def stm(x, z):  # лептесікке дейін: нөмірі, ұзына бойы (z), көлденеңі (x)
    m = 9.; n = 0
    for i in range(len(ST)):
        d = math.hypot((x - ST[i, 0]) / 1., (z - ST[i, 1]) / 1.35)
        if d < m: m = d; n = i
    return m, n
@njit(**J)
def pave(x, z):  # «пазл» тәрізді жасуша
    a = x + .040 * math.sin(z * 21 + 2 * math.sin(x * 4)) + .012 * math.sin(z * 43); b = z + .040 * math.sin(x * 21 + 1 + 2 * math.sin(z * 4)) + .012 * math.sin(x * 40)
    return vor(a, .15, b, .38, .3, .34, .55, 0.)
@njit(**J)
def guard(x, y, z):  # тұтқыш жасушалар: тор бетіне дейін, саңылау
    m, n = stm(x, z); u = x - ST[n, 0]; w = z - ST[n, 1]; a = .068 + .012 * math.cos(w * 9); t = cl(w, -.13, .13); c = .060 * (1 - (t / .155) ** 2) ** .5 + .012; d = math.sqrt((abs(u) - c) ** 2 * 1.25 + (y - .745) ** 2 + (w - t) ** 2) - .062; return d, n, u, w
@njit(**J)
def pal(x, y, z): return vor(x + .01 * math.sin(y * 9), .25, z + .01 * math.sin(y * 7 + 1), .190, .5, .185, .30, 1.)
@njit(**J)
def chlo(x, y, z, s): a, b = worley(x * s, y * s, z * s); return a
# --- тірек ұлпасы
@njit(**J)
def fib2(x, z): return vor(x, .25, z, .215, .5, .200, .34, 1.)
@njit(**J)
def ftop(i, k): return .84 + .34 * h3(i, k, 61)
# --- ксилема: x, z, r, түрі (0 сақина, 1 оралма, 2 торлы)
VE = np.array([[-.76, .58, .33, 0.], [.03, .56, .39, 1.], [.80, .60, .31, 2.]])
@njit(**J)
def ves(x, y, z):  # түтік осіне дейінгі r−R, нөмірі, бұрышы
    m = 9.; n = 0
    for i in range(3):
        d = math.hypot(x - VE[i, 0], z - VE[i, 1]) - VE[i, 2]
        if d < m: m = d; n = i
    return m, n, math.atan2(x - VE[n, 0], z - VE[n, 1])
@njit(**J)
def thick(y, a, n):  # қалыңдау: сызығына дейінгі қашықтық
    if n == 0: v = (y - .07) / .165; return abs(v - math.floor(v + .5)) * .165
    if n == 1: v = (y + a * .165 / 6.28318) / .165; return abs(v - math.floor(v + .5)) * .165
    v = y / .125; u = a / .52 + .5 * (math.floor(v) % 2); p = abs(v - math.floor(v) - .5) * .125; q = abs(u - math.floor(u) - .5) * .52 * .31; return -.05 * max(0., 1 - math.hypot(p / .040, q / .055))
# --- флоэма
PT = np.array([-.78, -.01, .76]); PR = .235; PZ = .60; PLY = np.array([.60, 1.215])
@njit(**J)
def sie(x, z):
    i = 0 if x < -.39 else 1 if x < .375 else 2; return math.hypot(x - PT[i], z - PZ) - PR, i
@njit(**J)
def pore(x, z, i):  # електі тақташа тесігі
    u = x - PT[i]; w = z - PZ; s = .088; r = math.floor(w / (s * .866) + .5); o = .5 * s * (r % 2); q = math.floor((u - o) / s + .5); return math.hypot(u - o - q * s, w - r * s * .866) - .027
@njit(**J)
def comp(x, y, z):  # серік жасуша: 2D дейін
    m = 9.; n = 0
    for i in range(3):
        d = max(abs(x - PT[i] - .345) - .085, abs(z - .74) - .13)
        if d < m: m = d; n = i
    return m, n
@njit(**J)
def cnuc(x, y, z, n): j = 0. if y < .6 else 1.; return math.sqrt(((x - PT[n] - .345) / .052) ** 2 + ((y - .31 - .62 * j) / .095) ** 2 + ((z - Z1) / .06) ** 2)
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K; box = max(abs(X) - X1, Z0 - Z, Z - Z1, -Y)
    if p == 0:
        e, i, j, k, u, v, w = vor(X, Y, Z, .268, .240, .268, .22, 0.); t, c = mit(i, j, k, u, v, w); n = mnuc(i, j, k, u, v, w); f = .020 * ss(.012, .026, e) - (.016 * ss(1.06, .7, n) if t == 0 else .014 * c)
        if t == 4: f -= .014 * ss(.012, .005, abs(v)) * ss(.0, .02, e)
        return smax(max(box, Y - 1.09), -9., .01) / K + f / K
    if p == 1:
        e, i, j, k, u, v, w = pave(X, Z); gd, n, gu, gw = guard(X, Y, Z); top = .782 + .012 * ss(.0, .10, e) - .034 * ss(.030, .006, e) - .030 * ss(.34, .17, stm(X, Z)[0]); d = Y - top; f = 0.
        if Y > .50: f = .022 * ss(.014, .030, min(e, Y - .52, top - .012 - Y)) ; 
        else:
            g = pal(X, Y, Z); q = chlo(X, Y, Z, 15.); m = min(g[0], .50 - Y, Y + .2); f = .10 * ss(.010, .0, m) + .020 * ss(.016, .030, m) - .018 * ss(.42, .28, q) * ss(.014, .024, m)
        d = smax(d, box + f, .008); s, n = stm(X, Z); cav = math.sqrt(((X - ST[n, 0]) / .17) ** 2 + ((Y - .44) / .17) ** 2 + ((Z - ST[n, 1]) / .20) ** 2); d = smax(d, (1 - cav) * .16, .015); d = smax(d, .135 - math.hypot((X - ST[n, 0]), (Z - ST[n, 1]) / 1.45) if Y > .44 else -9., .012)
        d = min(d, max(gd, Z - Z1 + .020 * ss(.014, .028, -gd)))
        m = 9.
        for q in range(len(HA)): m = smin(m, cap(X, Y, Z, HA, q)[0], .02)
        return smin(d, m, .05) / K
    if p == 2:
        e, i, j, k, u, v, w = vor(X, Y, Z, .44, .41, .44, .42, 1.); R_ = math.sqrt(u * u + v * v + w * w); q = chlo(X, Y, Z, 9.); ins = ss(.030, .046, e); f = .11 * ss(.245, .285, R_) * ss(.016, .004, e) + .022 * ins + .085 * ss(.070, .18, e) - .028 * ss(.40, .26, q) * ss(.036, .05, e) * ss(.125, .095, e)
        return smax(box, Y - 1.2, .02) / K + f / K
    if p == 3:
        e, i, j, k, u, v, w = fib2(X + .012 * math.sin(Y * 5 + Z * 3), Z + .010 * math.sin(Y * 4)); top = ftop(i, k) - .10 * ss(.06, .0, e) * .5; d = max(box, Y - top); lum = e - .073 - .005 * math.sin(Y * 11 + i * 3); d = smax(d, lum * .8, .006); return (d + .006 * ss(.010, .002, e)) / K
    if p == 4:
        m, n, a = ves(X, Y, Z); d = max(box, Y - 1.25)
        if m > -.02:
            e, i, j, k, u, v, w = vor(X + .01 * math.sin(Y * 6), Y, Z, .145, .62, .14, .16, 0.); mm = min(e, m - .018); d = d + .050 * ss(.018, .032, mm) * ss(-.02, .0, m)
        d = smax(d, -(m + .0), .008); t = thick(Y, a, n)
        if m < .03: 
            if n < 2: d = min(d, max(math.hypot(m + .012, t) - .027, box, Y - 1.25))
            else: d = d + .024 * ss(.0, -.020, t)
        return d / K
    m, i = sie(X, Z); c, n = comp(X, Y, Z); d = max(box, Y - 1.25)
    if m > 0:
        if c < .0: yy = min(abs(Y - .01), abs(Y - .62), abs(Y - 1.24)); d = d + .035 * ss(.014, .028, min(-c, yy)) - .030 * ss(1.06, .7, cnuc(X, Y, Z, n))
        else:
            e, i2, j, k, u, v, w = vor(X, Y, Z, .20, .33, .20, .18, 0.); d = d + .050 * ss(.014, .030, min(e, m - .016, c - .012))
    d = smax(d, -m, .008); pl = min(abs(Y - PLY[0]), abs(Y - PLY[1])) - .024; d = min(d, smax(smax(max(m - .01, pl), box, .006), -pore(X, Z, i) if m < -.035 else -9., .008)); return d / K

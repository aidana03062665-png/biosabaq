# Нефрон (exc3.js → nephron): жолдары JS-тегідей, координаттар сахнадан 3 есе кіші. 0 шумақ, 1 капсула, 2–6 түтікшелер, 7 тамырлар, 8 ұлпа (бөлек nt.glb)
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; COST = 6.; K = 3.; NM = {0: 'glom', 1: 'caps', 2: 'tubP', 3: 'tubD', 4: 'tubA', 5: 'tubT', 6: 'duct', 7: 'vess', 8: 'tissue', 9: 'vena'}
GC = (0., 1.25 / 3, 0.); X, Y, Z = GC; g = lambda x, y, z=0.: (x, y + 1.25, z); p = lambda x, y, z=0.: (x, y, z)
def path(P, r0, r1=None, n=40): r1 = r0 if r1 is None else r1; m = len(P); return chain([(a[0] / K, a[1] / K, a[2] / K, (r0 + (r1 - r0) * i / (m - 1)) / K) for i, a in enumerate(P)], n)
PCT = path([g(.38, -.36), p(.68, .58, .05), p(1.02, .92), p(1.32, .66, .06), p(.98, .36, .10), p(1.22, .06), p(1.58, .28, .04), p(1.66, -.10)], .155, .150, 90)
DES = path([p(1.66, -.10), p(1.64, -.35), p(1.62, -.8), p(1.56, -2.1), p(1.38, -2.80)], .125, .085, 44); DES[:, 3] = np.interp(np.linspace(0, 1, 44), [0, .1, .25, 1], [.148, .12, .088, .085]) / K; DES[:, 7] = np.r_[DES[1:, 3], DES[-1, 3]]
ASC = path([p(1.38, -2.80), p(1.14, -2.72), p(1.00, -1.7), p(.92, -.40), p(.60, .08, .03)], .085, .12, 54); ASC[:, 3] = np.interp(np.linspace(0, 1, 54), [0, .15, .45, 1], [.085, .088, .12, .122]) / K; ASC[:, 7] = np.r_[ASC[1:, 3], ASC[-1, 3]]
DCT = path([p(.60, .08, .03), p(.18, .30, .08), p(-.34, .50, .05), p(-.72, .24, .08), p(-.42, -.08, .03), p(-.86, -.30, .06), p(-1.42, -.12, .02), p(-1.58, -.10)], .122, .125, 80)
CD = path([p(-1.62, 2.50), p(-1.60, 1), p(-1.58, -.1), p(-1.54, -1.5), p(-1.48, -3.10)], .165, .20, 40)
AFF = path([p(-1.80, 2.64), p(-.75, 2.12), p(-.18, 1.78), g(-.07, .27, .02)], .120, .110, 40); EFF = path([g(.08, .27, .02), p(.17, 1.78), p(.55, 2.05), p(1.12, 1.92, .05), p(1.62, 1.42, .12)], .078, .070, 40); VEN = path([p(-.58, 2.40, .05), p(-.32, 2.74, .03), p(.50, 2.94)], .095, .10, 30)
SG = [None, None, PCT, DES, ASC, DCT, CD, AFF, EFF, VEN]; OFF = np.zeros(11, np.int64); AL = []
for i, s in enumerate(SG):
    OFF[i] = sum(len(a) for a in AL)
    if s is not None: AL.append(s)
OFF[10] = sum(len(a) for a in AL); ALL = np.vstack(AL); LN = np.zeros(len(ALL))
for i in range(2, 10): q = ALL[OFF[i]:OFF[i + 1]]; LN[OFF[i]:OFF[i + 1]] = np.r_[0, np.cumsum(np.linalg.norm(q[:, 4:7] - q[:, :3], axis=1))[:-1]]
def knots():  # шумақ: полюстен шығып, оралып қайтатын капилляр ілмектері
    R = np.random.RandomState(5); out = []; pole = np.array([0, .088, .0])
    for L in range(11):
        u = -1 + 2 * (L + .5) / 11; a = L * 2.39996; d = np.array([math.sqrt(1 - u * u) * math.cos(a), u * .9 - .12, math.sqrt(1 - u * u) * math.sin(a)]); d /= np.linalg.norm(d); e = np.cross(d, [.3, 1, .2]); e /= np.linalg.norm(e); f = np.cross(d, e); P = [pole]
        for i in range(9): t = (i + .5) / 9; th = 2 * math.pi * 1.6 * t + L; r = .046 * math.sin(math.pi * t) ** .7; h = .100 * math.sin(math.pi * t) ** .6; q = d * h + (e * math.cos(th) + f * math.sin(th)) * r; l = np.linalg.norm(q); P.append(q * min(1, .126 / l))
        P.append(pole + np.array([.02, 0, 0])); out.append(chain([(*v, .0150 + .0025 * R.rand()) for v in P], 46))
    return np.vstack(out)
GK = knots(); GK[:, [0, 4]] += X; GK[:, [1, 5]] += Y; GK[:, [2, 6]] += Z
B0 = (-.70, -1.06, -.10); B1 = (.72, 1.0, .12)
def bx(s, m=.02): r = s[:, 3].max() + m; lo = np.minimum(s[:, :3].min(0), s[:, 4:7].min(0)) - r; hi = np.maximum(s[:, :3].max(0), s[:, 4:7].max(0)) + r; return tuple(lo), tuple(hi)
BOX = {0: ((X - .165, Y - .165, Z - .165), (X + .165, Y + .165, Z + .165), .0032, 46000), 1: ((X - .23, Y - .23, Z - .23), (X + .23, Y + .23, Z + .10), .0042, 14000), 2: (*bx(PCT), .0044, 26000), 3: (*bx(DES), .0036, 9000), 4: (*bx(ASC), .0038, 12000), 5: (*bx(DCT), .0044, 20000), 6: (*bx(CD), .0052, 16000), 7: (*bx(np.vstack([AFF, EFF])), .0042, 16000), 9: (*bx(VEN), .0042, 5000), 8: ((-.90, -1.12, -.30), (.90, 1.07, .06), .0088, 60000)}
def drop(c, n, p): return ((p == 8) & ((n[:, 2] < -.6) | (c[:, 2] < -.20))) | ((p > 1) & (p != 8) & (n[:, 2] < -.5) & (c[:, 2] < -.0))
@njit(**J)
def trk(x, y, z, a, b):  # ең жақын сегмент: арақашықтық, бойымен ұзындық, радиус, осьтің z-і
    m = 9.; s = 0.; R = .05; zc = 0.; mk = 9.
    for i in range(a, b):
        ax = ALL[i, 0]; ay = ALL[i, 1]; az = ALL[i, 2]; bx = ALL[i, 4] - ax; by = ALL[i, 5] - ay; bz = ALL[i, 6] - az; px = x - ax; py = y - ay; pz = z - az; l = bx * bx + by * by + bz * bz + 1e-12; h = cl((px * bx + py * by + pz * bz) / l, 0., 1.); d = math.sqrt((px - bx * h) ** 2 + (py - by * h) ** 2 + (pz - bz * h) ** 2); r = ALL[i, 3] * (1 - h) + ALL[i, 7] * h
        if d - r < mk: mk = d - r; m = d; s = LN[i] + h * math.sqrt(l); R = r; zc = az + bz * h
    return m, s, R, zc
INN = np.array([0, 0, .56, .76, .66, .68, .72, .70, .74, .82]); CEL = np.array([0, 0, .030, .046, .030, .030, .034, .03, .03, .05]); CUT = .28
@njit(**J)
def sph(x, y, z): return math.sqrt((x - X) ** 2 + (y - Y) ** 2 + (z - Z) ** 2)
@njit(**J)
def tub(x, y, z, k):  # алды ашық түтік
    a = OFF[k]; b = OFF[k + 1]; d, s, R, zc = trk(x, y, z, a, b)
    if d > R * 2.2: return d - R
    c = CEL[k]; f = s / c; e = abs(f - math.floor(f) - .5) * 2; bm = R * (1. + .05 * (1 - e ** 3)) + .0016 * (noise(x * 60, y * 60, z * 60) - .5)
    inn = R * INN[k] * (1. - .10 * (1. - e ** 2)) + .0022 * (noise(x * 90, y * 90, z * 90) - .5); q = smax(d - bm, inn - d, .003)
    i = a; l = math.sqrt((ALL[i, 4] - ALL[i, 0]) ** 2 + (ALL[i, 5] - ALL[i, 1]) ** 2 + (ALL[i, 6] - ALL[i, 2]) ** 2) + 1e-9; t0 = ((x - ALL[i, 0]) * (ALL[i, 4] - ALL[i, 0]) + (y - ALL[i, 1]) * (ALL[i, 5] - ALL[i, 1]) + (z - ALL[i, 2]) * (ALL[i, 6] - ALL[i, 2])) / l
    if t0 < 0. and s < .001: q = max(q, -t0)
    i = b - 1; l = math.sqrt((ALL[i, 4] - ALL[i, 0]) ** 2 + (ALL[i, 5] - ALL[i, 1]) ** 2 + (ALL[i, 6] - ALL[i, 2]) ** 2) + 1e-9; t1 = ((x - ALL[i, 4]) * (ALL[i, 4] - ALL[i, 0]) + (y - ALL[i, 5]) * (ALL[i, 5] - ALL[i, 1]) + (z - ALL[i, 6]) * (ALL[i, 6] - ALL[i, 2])) / l
    if t1 > 0. and s > LN[i] + l - .001: q = max(q, t1)
    q = smax(q, z - zc - R * CUT - .0015 * (noise(x * 30, y * 30, 1.) - .5), .0025); return q
@njit(**J)
def glo(x, y, z):
    m = 9.
    for i in range(len(GK)): m = smin(m, cap(x, y, z, GK, i)[0], .004)
    if m < .03:  # подоциттер: капиллярға жабысқан денелері
        a, b = worley(x * 34, y * 34, z * 34); m = smin(m, smax(a / 34 - .0092, m - .0125, .008), .006)
    return m
@njit(**J)
def caps(x, y, z):
    r = sph(x, y, z); q = abs(r - .196 - .003 * (noise(x * 40, y * 40, z * 40) - .5)) - .0055; top = math.hypot(x - X, z - Z); u = trk(x, y, z, OFF[2], OFF[3]); d = u[0]; q = smin(q, max(abs(d - u[2] * .80) - u[2] * .20, r - .235), .015) if r > .17 else q
    q = smax(q, -(d - u[2] * INN[2]), .006)
    if y > Y: q = smax(q, -(top - .062), .010)
    return smax(q, z - .022, .003)
@njit(**J)
def tis(x, y, z):  # айналадағы ұлпа: түтікшелер ұяда жатыр
    e = max(abs(x) - .84 + .03 * noise(y * 4, 1., 1.), abs(y + .02) - 1.05 + .03 * noise(x * 4, 2., 1.)); d = smax(e, z + .006 - .012 * (fbm(x * 6, y * 6, 1., 2) - .5), .03); d = smax(d, -.26 - z, .01)
    m = 9.
    if z > -.24 and abs(x) < .75:
        for k in range(2, 10):
            u = trk(x, y, z, OFF[k], OFF[k + 1]); m = min(m, u[0] - u[2])
        m = min(m, sph(x, y, z) - .200)
    return smax(d, -m + .004, .010)
@njit(**J)
def sdf(x, y, z, p):
    if p == 0: return glo(x, y, z)
    if p == 1: return caps(x, y, z)
    if p == 8: return tis(x, y, z)
    if p == 7: return min(tub(x, y, z, 7), tub(x, y, z, 8)) if sph(x, y, z) > .09 else 9.
    d = tub(x, y, z, p)
    if 2 <= p <= 6 and d < .03:  # жалғасқан жерінде қуысы тұтас
        for k in (p - 1, p + 1):
            if k < 2 or k > 6: continue
            u = trk(x, y, z, OFF[k], OFF[k + 1]); d = smax(d, u[2] * INN[k] * .98 - u[0], .003)
    if p == 2: d = smax(d, .222 - sph(x, y, z), .003)
    return d

# Дәнекер ұлпа түрлері (tissue.js → tissue|conn). tl (01234): борпылдақ – коллаген, фибробласт, макрофаг, қылтамыр, эластин; tc (5678): тығыз, шеміршек, сүйек, май. Сахнадан 2 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 2.; DIV = 1.; COST = 6.; NM = {0: 'coll', 1: 'fibr', 2: 'macr', 3: 'capi', 4: 'elas', 5: 'dense', 6: 'cart', 7: 'bone', 8: 'fat'}; X1 = 1.2; Z0 = -.5; Z1 = .8
B_ = ((-.62, -.02, -.27), (.62, .64, .44)); BOX = {0: (*B_, .0062, 60000), 1: (*B_, .0050, 16000), 2: ((-.10, .28, .10), (.28, .58, .48), .0042, 9000), 3: ((-.62, .0, .02), (.62, .36, .30), .0050, 12000), 4: (*B_, .0040, 16000), 5: (*B_, .0058, 42000), 6: (*B_, .0062, 30000), 7: ((-.62, -.02, -.27), (.62, .64, .48), .0056, 40000), 8: ((-.68, -.06, -.32), (.68, .70, .50), .0066, 44000)}
def drop(c, n, p): return (p >= 5) & ((n[:, 2] < -.55) | (n[:, 1] < -.75))
g_ = np.random.default_rng(5); R = g_.uniform; S0 = []; S4 = []
def seg(L, P, r0, r1=None, n=10):
    r1 = r0 if r1 is None else r1; Q = spline(P, n)
    for i in range(n): L.append([*Q[i], r0 + (r1 - r0) * i / n, *Q[i + 1], r0 + (r1 - r0) * (i + 1) / n])
for i in range(26):
    y, z, a = R(.06, 1.14), R(-.42, .62), R(-.6, .6)
    if z > .1 and y < .60: z = R(-.42, -.05)
    seg(S0, [(-1.35, y + a * .5, z), (-.6, y + R(-.14, .14), z + R(-.12, .12)), (0, y + R(-.14, .14), z + R(-.12, .12)), (.6, y + R(-.14, .14), z + R(-.12, .12)), (1.35, y - a * .5, z + R(-.2, .2))], R(.020, .046))
for i in range(20):
    a, b = np.array([R(-1.2, 1.2), R(0, 1.2), R(-.45, .74)]), np.array([R(-1.2, 1.2), R(0, 1.2), R(-.45, .74)]); m = (a + b) / 2 + R(-.1, .1, 3); seg(S4, [a, m, b], .0105, n=5)
    if i % 2: seg(S4, [m, m + R(-.45, .45, 3) * [1, 1, .4]], .0085, n=3)
S0 = np.array(S0); S4 = np.array(S4)
FP = np.array([[-.62, .74, .62, .30], [.66, .74, .52, -.35], [-.02, .07, .62, .10], [-.34, .24, .30, .55]]); MP = np.array([.20, .84, .58])
S1 = []
for i, (x, y, z, a) in enumerate(FP):
    c, s = math.cos(a), math.sin(a); q = lambda P: [(x + u * c - v * s, y + u * s + v * c, z + w) for u, v, w in P]
    for P, r0, r1 in (([(0, 0, 0), (.22, .03, .01), (.42, -.01, 0), (.60, .05, -.03)], .058, .007), ([(0, 0, 0), (-.20, .0, .01), (-.40, .05, 0), (-.58, .02, -.03)], .058, .007), ([(-.10, .02, 0), (-.20, .13, .02), (-.33, .19, .0)], .034, .006), ([(.16, .0, 0), (.27, -.10, .02), (.36, -.20, .0)], .030, .006), ([(.24, .02, .0), (.36, .12, 0), (.50, .17, -.02)], .022, .005)): seg(S1, q(P), r0, r1, 6)
S1 = np.array(S1); CP = np.array([[-1.35, .20, .26], [-.5, .34, .38], [.45, .26, .30], [1.35, .46, .36]]); CS = spline(CP, 26); CR = .145
@njit(**J)
def segs(x, y, z, S, k):
    m = 9.
    for i in range(len(S)):
        if min(abs(x - S[i, 0]), abs(x - S[i, 4])) > .45: continue
        m = smin(m, cap(x, y, z, S, i)[0], k)
    return m
@njit(**J)
def nfib(x, y, z):  # фибробласт ядросы
    m = 9.
    for i in range(len(FP)):
        c = math.cos(FP[i, 3]); s = math.sin(FP[i, 3]); a = x - FP[i, 0]; b = y - FP[i, 1]; u = a * c + b * s; v = -a * s + b * c; m = min(m, math.sqrt((u / .105) ** 2 + (v / .046) ** 2 + ((z - FP[i, 2] - .035) / .05) ** 2))
    return m
@njit(**J)
def cax(x, y, z):  # қылтамыр осіне дейін
    u = (x - CS[0, 0]) / (CS[-1, 0] - CS[0, 0]) * (len(CS) - 1); i = int(cl(u, 0, len(CS) - 2)); t = u - i; return y - CS[i, 1] * (1 - t) - CS[i + 1, 1] * t, z - CS[i, 2] * (1 - t) - CS[i + 1, 2] * t
@njit(**J)
def box(x, y, z): return max(abs(x) - X1, Z0 - z, -y, y - 1.2)
# --- тығыз: қатар жатқан шоғырлар
@njit(**J)
def bun(x, y, z):  # шоғыр осіне дейінгі қашықтық, нөмірі
    y = y - .030 * math.sin(x * 4.6 + z * 1.2) - .012 * math.sin(x * 9 + 2); z = z + .016 * math.sin(x * 3.4 + y * 2); s = .196; k = math.floor((Z1 - .085 - z) / (s * .866) + .5); k = max(k, 0.); o = .5 * s * (k % 2); q = math.floor((y - .08 - o) / s + .5); return math.hypot(y - .08 - o - q * s, Z1 - .085 - z - k * s * .866), q, k
@njit(**J)
def ten(x, y, z):  # сіңір жасушасы: шоғырлар арасындағы созылған ядро
    Y = y - .030 * math.sin(x * 4.6 + z * 1.2) - .012 * math.sin(x * 9 + 2); s = .196; q = math.floor((Y - .08) / s); v = Y - .08 - (q + .5) * s; u = x * 1.35 + q * .37; i = math.floor(u); return math.sqrt(((u - i - .5 - .15 * math.sin(i * 7 + q)) / .20) ** 2 + (v / .024) ** 2 + ((z - Z1 + .055) / .045) ** 2)
# --- шеміршек
@njit(**J)
def lac(x, y, z):  # жасуша қуысы: <1 ішінде; аймақтық реңкі; жергілікті координатасы
    f = ss(.62, .98, y); py = .30 * (1 - .45 * f); X = x / .36; Yq = y / .30 + .6 * f * (y - .62); Zq = (Z1 - z) / .36; i0 = int(math.floor(X)); j0 = int(math.floor(Yq)); k0 = int(math.floor(Zq + .5)); m = 9.; h = 9.; bu = 0.; bv = 0.
    for k in range(max(0, k0 - 1), max(0, k0) + 2):
        for j in range(j0 - 1, j0 + 2):
            for i in range(i0 - 1, i0 + 2):
                cx = i + .5 * (j & 1) + .22 * h3(i, j, k) + .2; cy = j + .3 + .36 * h3(i + 31, j, k); cz = k + (.4 * (h3(i, j + 17, k) - .5) if k else .05); a = h3(i, j, k + 50) * 3. * (1 - f); n = 1 if h3(i + 9, j, k) < .25 else 2; dx = (X - cx) * .36; dy = (Yq - cy) * .30; dz = (Zq - cz) * .36; c = math.cos(a); s = math.sin(a); u = dx * c + dy * s; v = -dx * s + dy * c; r = math.sqrt(u * u * .6 + v * v + dz * dz); h = min(h, r)
                for t in range(n):
                    U = u - (0. if n == 1 else (-.066 if t == 0 else .066)); w = math.sqrt((U / (.060 + .03 * f)) ** 2 + (v / (.078 - .045 * f)) ** 2 + (dz / .075) ** 2)
                    if w < m: m = w; bu = U; bv = v
    return m, h, bu, bv
# --- сүйек: остеондар осі z бойымен
OS = np.array([[-.80, .34, .37], [-.06, .26, .35], [.66, .36, .38], [-.44, .86, .33], [.29, .84, .36], [.99, .97, .28], [-1.12, .98, .26]])
@njit(**J)
def ost(x, y):  # r, бұрыш, нөмірі (−1 – остеон арасы)
    for i in range(len(OS)):
        r = math.hypot(x - OS[i, 0], y - OS[i, 1]); 
        if r < OS[i, 2] * (1 + .04 * math.sin(3 * math.atan2(y - OS[i, 1], x - OS[i, 0]) + i)) and not (i > 2 and math.hypot(x - OS[i - 3, 0], y - OS[i - 3, 1]) < OS[i - 3, 2] * .0): return r, math.atan2(y - OS[i, 1], x - OS[i, 0]), i
    return 0., 0., -1
@njit(**J)
def hole(x, y):
    m = 9.
    for i in range(len(OS)): m = min(m, math.hypot(x - OS[i, 0], y - OS[i, 1]) - .060)
    return m
@njit(**J)
def ves(x, y, z):  # Гаверс өзегіндегі артерия, вена, жүйке: аз ғана шығып тұр
    m = 9.; k = 0
    for i in range(len(OS)):
        for t in range(2):
            a = i * 1.7 + t * 3.14; d = math.hypot(x - OS[i, 0] - .024 * math.cos(a), y - OS[i, 1] - .024 * math.sin(a)) - (.021 if t == 0 else .026)
            if d < m: m = d; k = t
    return max(m, z - Z1 - .09 + .03 * k), k
# --- май
FA = []
for k in range(3):
    for j in range(3):
        for i in range(4): FA.append([-.90 + i * .59 + (.16 if j % 2 else -.10) + R(-.03, .03), .25 + j * .385 + R(-.02, .02) + (.05 if k % 2 else 0), .46 - k * .44 + R(-.03, .03), R(.29, .325), 1. if k == 0 and (i * 2 + j * 3) % 5 in (0, 3) else 0., R(0, 6.28)])
FA = np.array(FA); FC = []; seg(FC, [(-1.3, .02, .66), (-.55, .42, .74), (.10, .47, .70), (.55, .80, .72), (1.3, 1.08, .55)], .040, n=12); seg(FC, [(.10, .47, .70), (.42, .22, .74), (.95, .06, .62)], .030, n=7); FC = np.array(FC)
@njit(**J)
def fat(x, y, z):
    a = 9.; b = 9.; k = 0
    for i in range(len(FA)):
        d = math.sqrt((x - FA[i, 0]) ** 2 + (y - FA[i, 1]) ** 2 + (z - FA[i, 2]) ** 2) - FA[i, 3]
        if d < a: b = a; a = d; k = i
        elif d < b: b = d
    return a, b, k
@njit(**J)
def fnu(x, y, z, k):  # шетке ығысқан ядро
    t = FA[k, 5]; r = FA[k, 3] * .93; cut = FA[k, 4] > .5; zz = .03 if cut else .55 * r; q = math.sqrt(r * r - zz * zz); a = math.atan2(y - FA[k, 1], x - FA[k, 0]) - t; a -= 6.28318 * math.floor(a / 6.28318 + .5)
    if cut: d = math.hypot(x - FA[k, 0], y - FA[k, 1]); return math.hypot(a * d / .085, (d - q + .012) / .030)
    return math.sqrt((x - FA[k, 0] - q * math.cos(t)) ** 2 + (y - FA[k, 1] - q * math.sin(t)) ** 2 + (z - FA[k, 2] - zz) ** 2) / .078
@njit(**J)
def sdf(x, y, z, p):
    x = x * K; y = y * K; z = z * K
    if p == 0: return max(segs(x, y, z, S0, .012) - .004 * noise(x * 5, y * 45, z * 45), box(x, y, z)) / K
    if p == 1: return max(min(segs(x, y, z, S1, .035), (nfib(x, y, z) - 1) * .035) - .006 * noise(x * 14, y * 14, z * 14), abs(x) - X1) / K
    if p == 2:
        a = x - MP[0]; b = y - MP[1]; c = z - MP[2]; l = math.sqrt(a * a + b * b + c * c) + 1e-6; u = a / l; v = b / l; w = c / l; n = abs(noise(u * 3.4, v * 3.4, w * 3.4) - .5) * 2; f = abs(noise(u * 6 + 9, v * 6, w * 6) - .5) * 2
        return (l - .20 - .038 * ss(.42, .0, n) - .010 * ss(.4, .0, f) - .02 * noise(u * 2, v * 2, w * 2)) * .55 / K
    if p == 3:
        a, b = cax(x, y, z); r = math.hypot(a, b); th = math.atan2(a, b); wd = ss(.75, .62, abs(x - .15 - .05 * math.sin(th * 3)) / .8) * .0 + (1. if abs(x - .15 - .03 * math.sin(th * 4)) < .62 else 0.) * (1. if abs(th - .15) < 1.0 + .04 * math.sin(x * 9) else 0.)
        d = max(abs(r - CR + .012) - .012, abs(x) - X1); return (max(d, .010) if wd > .5 else d) / K
    if p == 4: return max(segs(x, y, z, S4, .006), box(x, y, z), z - .8) / K
    if p == 5:
        r, q, k = bun(x, y, z); d = max(r - .0955 - .006 * (noise(x * 3, y * 50, z * 50) - .5), -9.); d = min(d, Z0 * 0 + max(z - Z1 + .10, -9.)); d = min(d, max((ten(x, y, z) - 1) * .020, -9.)); d = max(d, abs(x) - X1 - .03 * (h3(int(q), int(k), 3) - .5), Z0 - z, -y - .01, y - 1.17 - .0); return d / K
    if p == 6:
        m, h, u, v = lac(x, y, z); d = max(abs(x) - X1, Z0 - z, z - Z1, -y, y - 1.18 - .012 * noise(x * 4, 1., z * 4)); return smax(d, max(d, -9.) + (.030 * ss(1.15, .92, m) - .034 * ss(.80, .45, m)) * ss(1.10, 1.04, y), .006) / K
    if p == 7:
        d = max(abs(x) - X1, Z0 - z, z - Z1, -y, y - 1.18 - .01 * noise(x * 6, z * 6, 1.)); d = smax(d, -hole(x, y), .012); v, t = ves(x, y, z); return min(d, max(v, Z0 - z)) / K
    a, b, k = fat(x, y, z); d = a + .030 * ss(.05, .0, b - a)
    if FA[k, 4] > .5: d = max(d, z - FA[k, 2] - .03 - .012 * ss(.0, -.02, a + .018))
    d = d - .018 * ss(1.1, .6, fnu(x, y, z, k)); return min(d, segs(x, y, z, FC, .02)) / K

# Жасушалар (cell3.js → animal, plant). g/cl: 0 жануар жасушасының денесі, 1 ядро, 2 ЭПТ, 3 Гольджи, 4 лизосомалар; g/cp: 5 өсімдік жасушасының денесі, 6 ЭПТ
# Координаталары cell3.js сахнасымен бірдей (DIV .5): мұндағы нүкте = сахна / 2
import numpy as np, math
from numba import njit
from kit import *
DIV = .5; COST = 4.; MINC = 120
NM = {0: 'mem', 1: 'cyt', 2: 'nuc', 3: 'chr', 4: 'nol', 5: 'er', 6: 'ser', 7: 'gol', 8: 'lys', 9: 'per', 10: 'wall', 11: 'pm', 12: 'pcyt', 13: 'ton', 14: 'per2', 15: 'nenv'}
BOX = {0: ((-1.36, -.80, -1.36), (1.36, .06, 1.36), .0112, 60000), 1: ((-.66, -.36, -.56), (.31, .18, .41), .0060, 60000), 2: ((-1.02, -.16, -.95), (.62, .16, .78), .0062, 90000), 3: ((.05, -.14, -.32), (.98, .18, .68), .0060, 36000), 4: ((-.80, -.14, -.86), (1.14, .10, 1.10), .0066, 14000),
 5: ((-1.48, -.84, -1.06), (1.48, .09, 1.06), .0112, 80000), 6: ((-1.46, -.16, -.98), (-.25, .13, .16), .0060, 50000)}
NC = np.array([-.35, .05, -.15]); NR = .82; PC = np.array([-1.75, .03, -.85]); PR = .56
LY = np.array([[1.35, 1.05, .15, 0], [-.15, 1.95, .13, 0], [1.1, -1.5, .14, 0], [-1.35, -1.35, .14, 0], [2.0, .65, .11, 1], [-1.15, 1.75, .11, 1], [1.95, 1.05, .07, 0], [.25, 1.12, .07, 0]])
rg = np.random.default_rng(11); _P = np.stack([rg.uniform(-.34, .42, 16), rg.uniform(-.05, .05, 16), rg.uniform(-.24, .34, 16)], 1) + np.array([-1.52, -.06, .98])
SE = []
for i in range(16):
    for j in np.argsort(np.linalg.norm(_P - _P[i], axis=1))[1:4]:
        m = (_P[i] + _P[j]) / 2 + rg.uniform(-.05, .05, 3); SE += [[*_P[i], .042, *m, .036], [*m, .036, *_P[j], .042]]
SE = np.array(SE)
_v = []
for i in range(30):
    e = i % 2; a = rg.random() - .5
    _v.append([a * 1.5 if e else (-1 if rg.random() < .5 else 1) * (.70 + rg.random() * .14), (rg.random() - .5) * .14, (.74 + rg.random() * .30 if rg.random() < .6 else -.16 - rg.random() * .12) if e else .22 + rg.random() * .5, .034 + rg.random() * .030])
GV = np.array(_v)
# ---- жануар жасушасы ----
@njit(**J)
def RA(t): return 2.45 * (1 + .05 * math.sin(t * 2 + .6) + .028 * math.sin(t * 3 + 2) + .018 * math.sin(t * 5))
@njit(**J)
def qa(x, y, z): r = math.hypot(x, z); return ((r / RA(math.atan2(z, x))) ** 2.17 + (max(-y, 0.) / 1.5) ** 2.17) ** (1 / 2.17)
@njit(**J)
def RP(t, a, b, n): return 1 / ((abs(math.cos(t)) / a) ** n + (abs(math.sin(t)) / b) ** n) ** (1 / n) * (1 + .012 * math.sin(t * 3 + 1))
@njit(**J)
def qp(x, y, z): r = math.hypot(x, z); return ((r / RP(math.atan2(z, x), 2.75, 1.95, 5.)) ** 4.76 + (max(-y, 0.) / 1.55) ** 4.76) ** (1 / 4.76)
@njit(**J)
def RV(t): return RP(t, 1.45, 1.12, 2.6) * (1 + .05 * math.sin(t * 2 + 1) + .03 * math.sin(t * 5))
@njit(**J)
def qv(x, y, z): x -= .42; z -= .12; r = math.hypot(x, z); return ((r / RV(math.atan2(z, x))) ** 2.5 + (max(-y, 0.) / 1.10) ** 2.5) ** (1 / 2.5)
@njit(**J)
def deA(x, y, z): q = qa(x, y, z); e = .006; a = qa(x + e, y, z) - q; b = qa(x, y - e, z) - q; c = qa(x, y, z + e) - q; return (1 - q) / (math.sqrt(a * a + b * b + c * c) / e + 1e-3)
@njit(**J)
def deP(x, y, z): q = qp(x, y, z); e = .006; a = qp(x + e, y, z) - q; b = qp(x, y - e, z) - q; c = qp(x, y, z + e) - q; return (1 - q) / (math.sqrt(a * a + b * b + c * c) / e + 1e-3)
@njit(**J)
def deV(x, y, z): q = qv(x, y, z); e = .006; a = qv(x + e, y, z) - q; b = qv(x, y - e, z) - q; c = qv(x, y, z + e) - q; return (1 - q) / (math.sqrt(a * a + b * b + c * c) / e + 1e-3)
@njit(**J)
def net(x, z, s):  # цитоқаңқа торы: 0 – талшықтың үстінде
    w = .25 * (noise(x * 2, 1., z * 2) - .5); a, b = worley((x + w) * s, .5, (z + w) * s); return b - a
@njit(**J)
def floor_(x, z): return -.20 + .13 * (fbm(x * 1.6, 1., z * 1.6, 3) - .5)
@njit(**J)
def bodyA(x, y, z):
    t = deA(x, y, z); rf = .05 * (fbm(x * 3, y * 3, z * 3, 3) - .5); u, v = worley(x * 7, y * 7, z * 7); t += rf + .030 * ss(.34, .12, u) * ss(-.10, -.3, y)  # сыртындағы қатпар мен бүрлер
    f = floor_(x, z); d = smin(y - f, smax(y - .015, t - .125, .03), .06); return max(-t, d)
# ---- ядро ----
@njit(**J)
def nuc(x, y, z):  # ядро ортасы 0-де, радиусы 1
    r = math.sqrt(x * x + y * y + z * z); w = .018 * (noise(x * 3, y * 3, z * 3) - .5); t = 1 + w - r
    # тесіктер: Фибоначчи торы
    if r > .9 and y < .06:
        b = 9.; 
        i0 = int((1 - y / r) / 2 * 260)
        for i in range(max(0, i0 - 24), min(260, i0 + 25)):
            yy = 1 - 2 * (i + .5) / 260; s = math.sqrt(max(0., 1 - yy * yy)); a = i * 2.39996; d = (x / r - math.cos(a) * s) ** 2 + (y / r - yy) ** 2 + (z / r - math.sin(a) * s) ** 2; b = min(b, d)
        b = math.sqrt(b); t += .020 * ss(.050, .036, b) - .045 * ss(.022, .014, b)
    top = .12; c = chrom(x, y, z); fl = y + .03 - .075 * c
    d = min(smax(y - top, t - .032, .01), max(y - top + .05, t - .060)); d = min(d, smax(smax(y - top, t - .092, .01), .056 - t, .006), fl); d = smin(d, math.sqrt((x - .10) ** 2 + ((y - .02) * 1.1) ** 2 + (z + .06) ** 2) - .27 - .03 * (fbm(x * 9, y * 9, z * 9, 2) - .5), .02)
    return max(-t, d)
@njit(**J)
def chrom(x, y, z):  # хроматин тығыздығы 0..1
    a = .35 * (noise(x * 3, 1., z * 3) - .5); b = .35 * (noise(x * 3, 7., z * 3) - .5); n = abs(noise((x + a) * 6.5, y * 2, (z + b) * 6.5) - .5) * 2; m = abs(noise((x + b) * 9 + 9, y * 2, (z + a) * 9) - .5) * 2; r = math.sqrt(x * x + z * z); ed = ss(.80, .93, r + .10 * (noise(x * 7, 3., z * 7) - .5)); nn = ss(.44, .32, math.hypot(x - .10, z + .06) + .08 * (noise(x * 8, 5., z * 8) - .5))
    return max(ss(.20, .06, n) * .9, ss(.14, .04, m) * .7, ed, nn)
# ---- түйіршікті ЭПТ ----
@njit(**J)
def rer(x, y, z, r0, a0, a1, n, h, yc):  # (қашықтық, қабат, ортасынан қашықтық)
    r = math.hypot(x, z); a = math.atan2(z, x)
    if a < a0 - .6: a += 6.28318
    m = 9.; kk = -1; cc = 9.
    for k in range(n):
        R = r0 + k * .135 + .035 * math.sin(a * 7 + k * 1.3) + .030 * (noise(a * 9, k * 3., y * 4) - .5); s = a0 + .12 * (k % 2) - .03 * k + .05 * math.sin(k * 5.); e = a1 - .1 * ((k + 1) % 2) + .04 * k; c = abs(r - R); en = max(s - a, a - e) * r; H = h * (.9 + .25 * noise(a * 3, k * 2., 1.)) ; w = .034 + .014 * ss(-.18, .0, en); d = smax(smax(c - w, en, .04), abs(y - yc) - H, .025)
        if k < n - 1:  # көрші қабаттармен жалғасуы
            f = a * 1.3 + k * 1.7; f = abs(f - math.floor(f) - .5); q = smax(smax(f * r / 1.3 - .035, abs(r - R - .0675) - .075, .02), abs(y - yc) - H * .7, .02); q = max(q, en + .1); d = smin(d, q, .02)
        if d < m: m = d; kk = k; cc = c
    return m, kk, cc
@njit(**J)
def erA(x, y, z):
    d, k, c = rer(x - NC[0], y, z - NC[2], 1.0, 2.0, 5.6, 5, .17, -.02); d = max(d, -max(c - .013, .10 - y))  # үстінен қуысы көрінеді
    s = 9.
    if x < -.9 and z > .4:
        for i in range(len(SE)): s = smin(s, cap(x, y, z, SE, i)[0], .03)
    return min(d, s), (1 if s < d else 0)
@njit(**J)
def erP(x, y, z):
    d, k, c = rer(x - PC[0], y, z - PC[2], .70, -.75, 2.3, 3, .14, -.03); d = max(d, -max(c - .013, .07 - y)); return max(d, deV(x, y, z) + .09)
# ---- Гольджи (жергілікті координата) ----
@njit(**J)
def gol(x, y, z):  # (қашықтық, қабат, ортасынан)
    m = 9.; kk = 0; cc = 9.
    for k in range(6):
        l = .62 - .05 * abs(k - 2.2); b = .16 + .02 * k; u = x / l; zc = b * u * u * 1.5 + k * .098 + .012 * math.sin(x * 9 + k); s = math.sqrt(1 + (3 * b * u / l) ** 2); c = abs(z - zc) / s; w = .026 + .030 * ss(.72, 1., abs(u)); fe = noise(x * 7, y * 7, k * 3.); H = .165 - .012 * k; d = smax(smax(c - w, abs(x) - l, .05), abs(y) - H * (1 - .25 * ss(.6, 1.1, abs(u))), .03); q = math.hypot(abs(x) - l * .60, y + .01) - .030 - .02 * fe; d = max(d, -q) if k % 2 else d  # терезелері
        if d < m: m = d; kk = k; cc = c
    for i in range(len(GV)):
        d = math.sqrt((x - GV[i, 0]) ** 2 + (y - GV[i, 1]) ** 2 + (z - GV[i, 2]) ** 2) - GV[i, 3]
        if d < m: m = d; kk = 6; cc = 9.
    return m, kk, cc
@njit(**J)
def gloc(x, z): x -= .98; z -= .35; c = math.cos(1.15); s = math.sin(1.15); return x * c + z * s, -x * s + z * c  # айналдыру ry=-1.15
@njit(**J)
def lys(x, y, z):  # (қашықтық, нөмірі)
    m = 9.; k = 0
    for i in range(len(LY)):
        X = x - LY[i, 0]; Y = y + .045; Z = z - LY[i, 1]; r = math.sqrt(X * X + Y * Y + Z * Z); R = LY[i, 2]
        if r > R + .1: m = min(m, r - R); continue
        d = r - R; op = Y - .045  # үсті кесілген
        if LY[i, 3] > .5: f = smin(Y - .0, max(abs(X * .8 + Z * .6) - .030, abs(-X * .6 + Z * .8) - .055, Y - .05), .01)
        else: a, b = worley(x * 16, y * 16, z * 16); f = Y + .005 - .040 * ss(.42, .2, a)
        d = max(d, min(max(op, R - .022 - r), f))
        if d < m: m = d; k = i
    return m, k
# ---- өсімдік ----
@njit(**J)
def pdes(x, y, z):  # плазмодесма арнасы: осінен қашықтық
    t = math.atan2(z / 1.95, x / 2.75); k = math.floor(t / 6.28318 * 22 + .5); a = k / 22 * 6.28318; R = 1 / ((abs(math.cos(a)) / 2.75) ** 5 + (abs(math.sin(a)) / 1.95) ** 5) ** .2; nx = math.copysign(1., math.cos(a)) if abs(math.cos(a)) * R / 2.75 > abs(math.sin(a)) * R / 1.95 else 0.; cx = math.cos(a) * R; cz = math.sin(a) * R
    return abs(z - cz) if nx != 0 else abs(x - cx)
@njit(**J)
def bodyP(x, y, z):
    t = deP(x, y, z) + .035 * (fbm(x * 2.5, y * 2.5, z * 2.5, 3) - .5); f = -.20 + .09 * (fbm(x * 1.8, 1., z * 1.8, 3) - .5); g = pdes(x, y, z) if t < .30 else 9.
    d = smax(y - .055, t - .200, .02); d = max(d, -max(g - .026, .0 - y)); d = min(d, smax(smax(y - .035, t - .262, .01), .222 - t, .008), max(y + .03, t - .23)); d = smin(d, y - f, .03)
    v = deV(x, y, z); d = min(d, max(y - .02, abs(v + .03) - .028)); d = max(d, v); return max(-t, d)
@njit(**J)
def sdf(x, y, z, p):
    X = x * 2; Y = y * 2; Z = z * 2
    if p == 0: d = bodyA(X, Y, Z) * .42
    elif p == 1: d = nuc((X - NC[0]) / NR, (Y - NC[1]) / NR, (Z - NC[2]) / NR) * NR * .42
    elif p == 2: d = erA(X, Y, Z)[0] * .45
    elif p == 3: a, b = gloc(X, Z); d = gol(a / .95, (Y + .02) / .95, b / .95)[0] * .95 * .45
    elif p == 4: d = lys(X, Y, Z)[0] * .45
    elif p == 5: d = bodyP(X, Y, Z) * .42
    else: d = erP(X, Y, Z) * .45
    return max(-.03, d)

# Жасушаның бөлінуі (gen5.js): g/dv 0 – көлденең кесілген бүтін жасуша (сахнада R = 2,1; бөлінуі шейдерде), g/ds 2 – ядросы бар шағын жасуша, g/cd 1 – бір хроматида (центромерасы 0-де, ұзындығы 1). DIV .5: нүкте = сахна / 2
import numpy as np, math
from numba import njit
from kit import *
DIV = .5; COST = 4.; MINC = 120
NM = {0: 'dmem', 1: 'dcyt', 2: 'dmit', 3: 'dves', 4: 'der', 10: 'chd', 20: 'dsm'}
BOX = {0: ((-1.10, -1.10, -1.10), (1.10, 1.10, .10), .0088, 120000), 2: ((-1.10, -1.10, -1.10), (1.10, 1.10, .10), .0140, 14000), 1: ((-.10, -.36, -.10), (.10, .22, .10), .0023, 9000)}
R0 = 2.1
rg = np.random.default_rng(31); MT = []; VS = []; ER = []
def free(x, y, r): return all(math.hypot(x - m[0], y - m[1]) > r + m[3] * .80 for m in MT) and all(math.hypot(x - m[0], y - m[1]) > r + m[2] + .02 for m in VS)
for q in range(4):  # әр ширекте: митохондриялар, көпіршіктер, эндоплазмалық тор (бөліну сызықтарынан алыс)
    sx = 1 if q in (0, 3) else -1; sy = 1 if q < 2 else -1; n = 0; k = 0
    while n < 4 and k < 4000:
        k += 1; a = math.radians(rg.uniform(27, 74)); r = rg.uniform(1.22, 1.78); x = sx * r * math.cos(a); y = sy * r * math.sin(a); l = rg.uniform(.15, .24)
        if abs(x) - l < .18 or not free(x, y, l * .9): continue
        MT.append([x, y, sx * sy * (math.radians(-90) + a) + rg.uniform(-.5, .5), l, rg.uniform(.075, .095)]); n += 1
    n = 0; k = 0
    while n < 9 and k < 4000:
        k += 1; a = math.radians(rg.uniform(9, 82)); r = rg.uniform(.75, 1.92); x = sx * r * math.cos(a); y = sy * r * math.sin(a); l = rg.uniform(.028, .075) * (1 if r > 1.15 else .7)
        if abs(x) - l < .15 or abs(y) < .16 or not free(x, y, l): continue
        VS.append([x, y, l, rg.integers(0, 3)]); n += 1
MT = np.array(MT); VS = np.array(VS, float)
for q in range(4):
    sx = 1 if q in (0, 3) else -1; sy = 1 if q < 2 else -1
    for j in range(3):
        a0 = math.radians(28 + 5 * j); a1 = math.radians(68 - 6 * j); r = 1.13 + .075 * j; P = [[sx * (r + .02 * math.sin(a * 17 + j)) * math.cos(a), sy * (r + .02 * math.sin(a * 17 + j)) * math.sin(a), -.06] for a in np.linspace(a0, a1, 22)]
        P = np.array(P); ER.append(np.hstack([P[:-1], np.full((21, 1), .017), P[1:], np.full((21, 1), .017)]))
ER = np.vstack(ER)
@njit(**J)
def mito(x, y, z):  # (сыртқы қабырғасы, ішкі бойлық, көлденең)
    m = 9.; U = 0.; Vv = 0.; L = 1.
    for i in range(len(MT)):
        X = x - MT[i, 0]; Y = y - MT[i, 1]
        if X * X + Y * Y > .12: continue
        c = math.cos(MT[i, 2]); s = math.sin(MT[i, 2]); u = X * c + Y * s; v = -X * s + Y * c; v += .9 * u * u * (1 if i % 2 else -1); h = max(abs(u) - MT[i, 3] + MT[i, 4], 0.); d = math.sqrt(h * h + v * v + (z + .03) ** 2) - MT[i, 4]
        if d < m: m = d; U = u; Vv = v; L = MT[i, 4]
    return m, U, Vv, L
@njit(**J)
def ves(x, y, z):
    m = 9.; k = 0
    for i in range(len(VS)):
        X = x - VS[i, 0]; Y = y - VS[i, 1]
        if abs(X) > .2 or abs(Y) > .2: continue
        d = math.sqrt(X * X + Y * Y + (z + .03) ** 2) - VS[i, 2]
        if d < m: m = d; k = i
    return m, k
@njit(**J)
def ert(x, y, z):
    r = math.hypot(x, y)
    if r < 1.0 or r > 1.42 or abs(z) > .25: return .1
    m = .1
    for i in range(len(ER)):
        if abs(x - ER[i, 0]) > .17 or abs(y - ER[i, 1]) > .17: continue
        m = min(m, cap(x, y, -.06, ER, i)[0])
    return m
@njit(**J)
def dep(x, y, z): r = math.sqrt(x * x + y * y + z * z); k = 1.9 / (r + 1e-4); return R0 - r + .05 * (noise(x * k * 1.4, y * k * 1.4, z * k * 1.4) - .5) + .020 * (abs(noise(x * 7, y * 7, z * 7) - .5) * 2 - .5)
@njit(**J)
def body(x, y, z):
    t = dep(x, y, z)
    if t < -.15: return -t
    A, B = worley(x * 15, y * 15, z * 15); A2, B2 = worley(x * 31 + 3, y * 31, z * 31); fl = z + .085 - .050 * (fbm(x * 2.4, y * 2.4, 1., 3) - .5) - .020 * ss(.38, .14, A) - .011 * ss(.38, .16, A2)
    d = smin(max(z - .0, t - .055), fl, .035)
    m, u, v, L = mito(x, y, z); d = min(d, max(m, z - .035))
    if m < .03: w = math.sin(u * 62 + 1.2 * math.sin(v * 30)); d = max(d, -max(m + .020, -(z + .045 - .05 * ss(.15, .55, w) * ss(-.012, -.026, m + .006 * 0))))
    s, k = ves(x, y, z); d = min(d, max(s, z - .025 * (1 if VS[k, 3] > .5 else 9.)))
    if VS[k, 3] > .5 and s < .02: d = max(d, -(s + .013))
    d = smin(d, max(ert(x, y, z), z + .005, -.2 - z), .008)
    return max(-t, d)
@njit(**J)
def prof(y): u = cl((y + .64), 0., 1.); return .128 * min(1., max(0., math.sin(3.14159 * (.02 + u * .96))) ** .22) * (1 - .44 * math.exp(-((y) / .05) ** 2))
@njit(**J)
def loops(x, y, z):  # хроматин ілмектері: бір-біріне тығыз тиіп жатқан, сәл қиғаш бұйра жіп
    a = math.atan2(z, x); w = .9 * (noise(x * 9, y * 9, z * 9) - .5); A, B = worley(x * 19 + w, y * 31 + 1.1 * math.sin(a + 1.) + w, z * 19 + w); return max(0., 1 - 1.9 * A * A)
@njit(**J)
def chro(x, y, z):
    r = math.sqrt(x * x + z * z); e = max(abs(y + .14) - .50, 0.); a = math.atan2(z, x); R = prof(y) * (1 + .07 * math.sin(y * 40 + a)); q = r - R
    return math.hypot(max(q, 0.), e) + min(0., q) - .022 * loops(x, y, z) + .012
@njit(**J)
def nucl(x, y, z): return math.sqrt(x * x + y * y + z * z) - 1.0
@njit(**J)
def small(x, y, z):  # алыстан көрінетін ұсақ жасуша: ядросы мен ядрошығы бірге
    n = nucl(x, y, z); d = body(x, y, z); d = max(d, -n); d = min(d, max(n, z - .03)); A, B = worley(x * 6, y * 6, z * 6); d = max(d, -max(n + .07, -(z + .04 - .06 * ss(.45, .15, A)))); return smin(d, math.sqrt((x - .1) ** 2 + (y - .1) ** 2 + (z + .02) ** 2) - .30, .02)
@njit(**J)
def sdf(x, y, z, p): X = x * 2; Y = y * 2; Z = z * 2; return max(-.03, small(X, Y, Z) * .42) if p == 2 else max(-.03, body(X, Y, Z) * .42) if p == 0 else max(-.012, chro(X, Y, Z) * .36)

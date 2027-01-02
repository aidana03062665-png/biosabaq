# Микроағзалар: g/mb 0 – бактерия (real3.js → bact), g/mp 1 – кірпікшелі кебісше, g/ma 2 – амеба (micro3.js). DIV .5: нүкте = сахна / 2
import numpy as np, math
from numba import njit
from kit import *
DIV = .5; COST = 4.; MINC = 120
NM = {0: 'caps', 1: 'wall', 2: 'memb', 3: 'bcyt', 4: 'dna', 5: 'plas', 10: 'pel', 11: 'ecto', 12: 'endo', 13: 'mac', 14: 'mic', 15: 'food', 16: 'cvac', 17: 'phar', 20: 'aect', 21: 'aend', 22: 'anuc', 23: 'afood', 24: 'acv'}
BOX = {0: ((-1.10, -.52, -.50), (1.10, .52, .50), .0068, 130000), 1: ((-1.20, -.46, -.36), (1.20, .46, .12), .0068, 120000), 2: ((-1.45, -.20, -1.45), (1.45, .20, 1.45), .0092, 110000)}
rg = np.random.default_rng(9)
# ---- бактерия ----
P = []
for i in range(900):  # ширатылған сақина ДНҚ: доғалары мен ілмектері
    a = i / 900 * 6.28318; b = a * 23; k = .62 + .25 * math.sin(a * 11 + .6) + .13 * math.sin(a * 5); P.append([math.cos(a) * 1.02 * k + .07 * math.cos(b), math.sin(a) * .40 * k + .07 * math.sin(b), .085 + .035 * math.sin(b + 1.2) + .035 * math.sin(a * 11)])
P = np.array(P); DN = np.hstack([P, np.full((900, 1), .0165), np.roll(P, -1, 0), np.full((900, 1), .0165)])
PLS = np.array([[1.32, .24, .05, .13], [-1.32, -.24, .05, .11], [1.40, -.30, .05, .09]])
@njit(**J)
def capd(x, y, z): return math.sqrt(max(abs(x) - 1.15, 0.) ** 2 + y * y + z * z)
@njit(**J)
def dna(x, y, z):
    if abs(x) > 1.25 or abs(y) > .62 or z < -.12 or z > .22: return .05
    m = 9.
    for i in range(len(DN)):
        if abs(x - DN[i, 0]) > .07 or abs(y - DN[i, 1]) > .07: continue
        d, h = cap(x, y, z, DN, i); m = min(m, d)
    return min(m, .05)
@njit(**J)
def plas(x, y, z):
    m = 9.
    for i in range(len(PLS)):
        X = x - PLS[i, 0]; Y = y - PLS[i, 1]; a = math.atan2(Y, X); r = math.hypot(X, Y); b = a * 9; m = min(m, math.hypot(r - PLS[i, 3] - .018 * math.cos(b), z - PLS[i, 2] - .018 * math.sin(b)) - .023)
    return m
@njit(**J)
def bac(x, y, z):
    r = capd(x, y, z); w = .012 * (noise(x * 4, y * 4, z * 4) - .5)
    o = .90 + .055 * (fbm(x * 4, y * 4, z * 4, 3) - .5) + .02 * noise(x * 11, y * 11, z * 11)
    d = max(r - o, .838 - r, min(z - .26, x + 1.50))  # сол жақ ұшы кесілмеген
    wl = max(r - .845 - w, .775 - r, min(z - .19, x + 1.47)); mb = max(abs(r - .735 - w) - .024, min(z - .12, x + 1.44))
    a, b = worley(x * 11.5, y * 11.5, z * 11.5); fl = .02 * noise(x * 3, y * 3, 2.) + .030 * ss(.46, .18, a) * ss(.5, .62, max(abs(x) / 1.3, abs(y) / .52)) ; cy = max(r - .712, min(z - fl, x + 1.44))
    gap = max(r - .78, .755 - r, min(z - .05, x + 1.44))
    return min(d, wl, mb, smin(cy, min(dna(x, y, z), plas(x, y, z)), .010), gap)
# ---- кірпікшелі кебісше ----
@njit(**J)
def RpU(x): t = cl((x + 2.3) / 4.6, 0., 1.); return .84 * max(0., math.sin(3.14159 * t ** .88)) ** .58 * (1 - .20 * (1 - t))
@njit(**J)
def RpL(x): return RpU(x) * (1 - .46 * math.exp(-((x + .55) / .55) ** 2) - .20 * math.exp(-((x + 1.2) / .6) ** 2))
@njit(**J)
def pq(x, y, z):
    R = (RpU(x) if y > 0 else RpL(x)) + .004; return math.sqrt((y / R) ** 2 + (z / (.68 * RpU(x) + .004)) ** 2)
@njit(**J)
def pdep(x, y, z):
    if abs(x) > 2.298: return -max(abs(x) - 2.298, .004)
    q = pq(x, y, z); e = .005; a = pq(x + e, y, z) - q; b = pq(x, y + e, z) - q; c = pq(x, y, z + e) - q; return (1 - q) / (math.sqrt(a * a + b * b + c * c) / e + 1e-3)
GUL = np.hstack([spline([[-.62, -.44, .05], [-.30, -.30, .03], [.0, -.16, .0], [.22, -.06, -.02], [.36, .02, -.04]], 16)[:-1], np.linspace(.125, .045, 16)[:, None], spline([[-.62, -.44, .05], [-.30, -.30, .03], [.0, -.16, .0], [.22, -.06, -.02], [.36, .02, -.04]], 16)[1:], np.linspace(.12, .04, 16)[:, None]])
FV = np.array([[.52, -.14, .105, 0], [.86, -.34, .135, 0], [1.25, -.16, .14, 1], [1.02, .36, .12, 1], [.42, .52, .125, 1], [-.28, .47, .115, 2], [-.95, .24, .12, 2], [-1.02, -.14, .09, 2], [.20, -.42, .11, 2]]); CV = np.array([[-1.42, .12], [1.62, .14]])
@njit(**J)
def gul(x, y, z):
    m = 9.
    for i in range(len(GUL)): m = min(m, cap(x, y, z, GUL, i)[0])
    return m
@njit(**J)
def mac(x, y, z): a = .35; X = (x - .10) * math.cos(a) - (y - .24) * math.sin(a); Y = (x - .10) * math.sin(a) + (y - .24) * math.cos(a); Y += .22 * X * X; return ell(X, Y, z + .01, .50, .215, .20) + .018 * (noise(x * 9, y * 9, z * 9) - .5)
@njit(**J)
def mic(x, y, z): return ell(x - .30, y - .015 - .0, z - .03, .085, .068, .07)
@njit(**J)
def cvac(x, y, z):  # (қашықтық, бөлік)
    m = 9.
    for i in range(2):
        X = x - CV[i, 0]; Y = y - CV[i, 1]; r = math.hypot(X, Y)
        if r > .62: m = min(m, r - .5); continue
        a = math.atan2(Y, X); n = math.floor(a / .7854 + .5); b = a - n * .7854; u = r * math.cos(b); v = r * math.sin(b); w = .034 * (1 - .75 * ss(.16, .44, u)) + .020 * math.exp(-((u - .20) / .05) ** 2); c = max(math.hypot(v, z * .8) - w, u - .44 + .05 * h3(int(n), i, 1)); m = min(m, c, math.sqrt(X * X + Y * Y + z * z * 1.2) - .125)
    return m
@njit(**J)
def fvac(x, y, z):  # (қашықтық, нөмірі)
    m = 9.; k = 0
    for i in range(len(FV)):
        d = math.sqrt((x - FV[i, 0]) ** 2 + (y - FV[i, 1]) ** 2 + (z + .02) ** 2) - FV[i, 2]
        if d < m: m = d; k = i
    return m, k
@njit(**J)
def rods(x, y, z, s):  # таяқша бактериялар
    a, b = worley(x * s, y * s * 1.0, z * s); return a / s
@njit(**J)
def para(x, y, z):
    t = pdep(x, y, z); t += .006 * (noise(x * 22, y * 22, z * 22) - .5); A, B = worley(x * 17, y * 17, z * 17); fl = -.05 + .030 * (fbm(x * 3, y * 3, 1., 3) - .5) + .018 * ss(.36, .14, A)
    d = min(max(z - .07, t - .038), smax(z - .035, t - .135, .02)); d = smin(d, z - fl, .03); g = gul(x, y, z); d = smin(d, max(g - .030, z - .05), .03)
    f, k = fvac(x, y, z); d = min(d, max(f - .0, z - .045)); c = cvac(x, y, z); d = min(d, max(c - .020, z - .03))
    inr = .085 if FV[k, 3] < 1.5 else .07; flo = z + .05 - .055 * ss(.030, .012, rods(x, y, z, 15.)) if FV[k, 3] < 1.5 else z + .03 - .03 * noise(x * 14, y * 14, 1.)
    d = max(d, -max(f + .020, -flo)); d = max(d, -c, -g) ; d = smin(d, mac(x, y, z), .012); d = smin(d, mic(x, y, z), .01)
    return max(-t, d)
# ---- амеба ----
PS = np.array([[1., .2, 1.45, .93], [.62, -.75, 1.0, .945], [-.25, 1., 1.05, .94], [-.95, .3, .75, .93], [-.65, -.75, .95, .945], [.60, .80, .55, .95]]); PS[:, :2] /= np.hypot(PS[:, 0], PS[:, 1])[:, None]
@njit(**J)
def RM(a):
    x = math.cos(a); z = math.sin(a); r = 1.20 * (1 + .09 * math.sin(a * 3 + .5) + .05 * math.sin(a * 5 + 2))
    for i in range(len(PS)): r += PS[i, 2] * ss(PS[i, 3] - .20, PS[i, 3] + .062, x * PS[i, 0] + z * PS[i, 1])
    return r
@njit(**J)
def aq(x, y, z): r = math.hypot(x, z); H = .19 + .28 * math.exp(-(r / 1.25) ** 4) + .03 * (noise(x * 2, 1., z * 2) - .5); return ((r / RM(math.atan2(z, x))) ** 2.6 + (abs(y) / H) ** 2.2) ** (1 / 2.4)
@njit(**J)
def adep(x, y, z): q = aq(x, y, z); e = .008; a = aq(x + e, y, z) - q; b = aq(x, y + e, z) - q; c = aq(x, y, z + e) - q; return (1 - q) / (math.sqrt(a * a + b * b + c * c) / e + 2e-2)
AF = np.array([[.62, .32, .21], [-.30, .78, .17], [-.48, -.58, .18], [.55, -.72, .13]]); AN = (.05, -.28); AC = (-.74, .32)
@njit(**J)
def amo(x, y, z):
    t = adep(x, y, z) + .050 * (fbm(x * 4, y * 4, z * 4, 3) - .5) + .020 * (abs(noise(x * 7, y * 7, z * 7) - .5) - .25); A, B = worley(x * 9, y * 9, z * 9); A2, B2 = worley(x * 19 + 3, y * 19, z * 19); fl = y + .09 - .05 * (fbm(x * 2.2, 1., z * 2.2, 3) - .5) - .035 * ss(.36, .12, A) - .016 * ss(.4, .15, A2)
    d = smin(smax(y - .085, t - .115, .03), fl, .05); n = math.sqrt((x - AN[0]) ** 2 + ((y - .05) * 1.25) ** 2 + (z - AN[1]) ** 2) - .30
    d = min(d, max(n, y - .15)); G, G2 = worley(x * 13, y * 13, z * 13); d = max(d, -max(n + .028, -(y - .06 - .04 * ss(.4, .15, G)))); d = smin(d, math.sqrt((x - AN[0] - .04) ** 2 + (y - .06) ** 2 + (z - AN[1] + .03) ** 2) - .115, .015)
    c = math.sqrt((x - AC[0]) ** 2 + (y - .03) ** 2 + (z - AC[1]) ** 2) - .25; d = min(d, max(c, y - .145)); d = max(d, -(c + .028))
    for i in range(len(AF)):
        f = math.sqrt((x - AF[i, 0]) ** 2 + (y - .02) ** 2 + (z - AF[i, 1]) ** 2) - AF[i, 2]; d = min(d, max(f, y - .13))
        if f < .05:
            d = max(d, -max(f + .022, -(y + .05)))
            for j in range(4): a = j * 1.571 + i; q = AF[i, 2] * .46; s = AF[i, 2] * .36; d = min(d, math.sqrt((x - AF[i, 0] - math.cos(a) * q) ** 2 + (y - .015) ** 2 + (z - AF[i, 1] - math.sin(a) * q) ** 2) - s * (1 + .12 * noise(x * 20, y * 20, z * 20)))
    return max(-t, d)
@njit(**J)
def sdf(x, y, z, p): X = x * 2; Y = y * 2; Z = z * 2; d = bac(X, Y, Z) if p == 0 else para(X, Y, Z) if p == 1 else amo(X, Y, Z); return max(-.03, d * .42)

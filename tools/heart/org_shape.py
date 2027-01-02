# Органоидтар (cell3.js): g/mi 0 – митохондрия (үсті кесілген), g/cx 1 – хлоропласт, g/oz 2,3,4 – жасушаға арналған ұсақ нұсқалары (митохондрия, хлоропласт) және центриоль
# Өлшемі cell3.js сахнасымен бірдей (DIV .5): мұндағы нүкте = сахна / 2
import numpy as np, math
from numba import njit
from kit import *
DIV = .5; COST = 4.; MINC = 200
NM = {0: 'mo', 1: 'mi', 2: 'cr', 3: 'ma', 4: 'env', 5: 'str', 6: 'gr', 7: 'lam', 8: 'sta', 9: 'mito', 10: 'chlo', 11: 'cen'}
MB = ((-1.20, -.52, -.56), (1.20, .05, .56)); HB = ((-1.22, -.45, -.70), (1.22, .30, .70))
BOX = {0: (*MB, .0062, 90000), 1: (*HB, .0066, 100000), 2: (*MB, .0100, 9000), 3: (*HB, .0110, 10000), 4: ((-.62, -1.0, -.62), (.62, 1.0, .62), .0110, 9000)}
N0 = 13; rg = np.random.default_rng(3); CR = np.zeros((N0, 5))  # x, z0, жағы, ұзындығы, нөмірі
for i in range(N0):
    x = -2.3 * .83 + i * 2.3 * 1.66 / (N0 - 1); z0 = 1.02 * max(.05, 1 - (abs(x) / 2.3) ** 2.5) ** .4 - .15; CR[i] = (x, z0, 1 if i % 2 else -1, z0 * (1.38 + .28 * rg.random()), i)
GP = np.array([[-1.55, .1], [-.95, -.55], [-.75, .5], [-.1, -.1], [.15, .75], [.55, -.7], [.95, .2], [1.6, -.15]]); GR = .29
LK = [[a, b] for a in range(8) for b in range(a + 1, 8) if np.hypot(*(GP[a] - GP[b])) < 1.02]
LA = np.array([[*GP[a], *GP[b], y + .05 * ((a + b) % 2), ((a * 7 + b) % 3 - 1) * .10] for a, b in LK for y in (-.19, .0)])
if __name__ == '__main__': print(CR.round(4).tolist(), LA.shape)
@njit(**J)
def q3(x, y, z, k):
    if k == 0: a = ((abs(x) / 2.3) ** 2.5 + (abs(z) / 1.02) ** 2.5) ** .4; return (a ** 2.2 + (max(-y, 0.) / .95) ** 2.2) ** (1 / 2.2)
    a = math.sqrt((x / 2.35) ** 2 + (z / 1.30) ** 2); return (a ** 2.35 + (max(-y, 0.) / .80) ** 2.35) ** (1 / 2.35)
@njit(**J)
def dep(x, y, z, k):  # сыртқы беттен ішке қарай қашықтық
    q = q3(x, y, z, k); e = .004; gx = q3(x + e, y, z, k) - q; gy = q3(x, y - e, z, k) - q; gz = q3(x, y, z + e, k) - q; return (1 - q) / (math.sqrt(gx * gx + gy * gy + gz * gz) / e + 1e-4)
@njit(**J)
def crista(x, z):  # (ортаңғы сызығынан қашықтық, нөмірі)
    m = 9.; k = -1
    for i in range(N0):
        if abs(x - CR[i, 0]) > .35: continue
        v = CR[i, 2] * z; u = cl((CR[i, 1] + .10 - v) / (CR[i, 3] + .10), 0., 1.); c = CR[i, 0] + .07 * math.sin(u * 5 + i * 1.3) + .035 * math.sin(u * 11 + i * 2.1); d = math.hypot(x - c, v - (CR[i, 1] + .10 - u * (CR[i, 3] + .10))); w = .082 + .022 * math.sin(u * 9 + i); d = d - w
        if d < m: m = d; k = i
    return m, k
@njit(**J)
def mito(x, y, z):
    t = dep(x, y, z, 0) + .010 * (noise(x * 3, y * 3, z * 3) - .5); fl = y + .30 - .06 * (fbm(x * 4, 1., z * 4, 2) - .5); c, i = crista(x, z); c += .012 * (noise(x * 7, y * 7, z * 7) - .5)
    d = min(max(y, t - .060), max(y + .09, t - .140)); d = min(d, smax(smax(y - .004, t - .205, .03), .128 - t, .01)); cr = smax(y + .02, c, .035); d = smin(d, cr, .03); d = min(d, fl)
    d = max(d, -max(c + .052, -(y + .12)))  # криста ішіндегі қуыс
    return max(-t, d)
@njit(**J)
def grana(x, y, z):  # (қашықтық, нөмірі, деңгейі)
    m = 9.; k = -1; lv = 0
    for i in range(len(GP)):
        r0 = math.hypot(x - GP[i, 0], z - GP[i, 1])
        if r0 > .5: m = min(m, max(r0 - .33, .05)); continue
        n = 6 + i % 3; j = int(cl(math.floor((y + .345) / .084 + .5), 0., n)); yc = -.345 + j * .084; r = math.hypot(x - GP[i, 0] - .035 * (h3(i, j, 1) - .5), z - GP[i, 1] - .035 * (h3(i, j, 2) - .5)); a = math.atan2(z - GP[i, 1], x - GP[i, 0]); R = GR * (1 + .05 * math.sin(a * 3 + i) + .06 * (h3(i, j, 3) - .5)); d = smax(r - R, abs(y - yc) - .033, .03)
        d = min(d, max(r - R * .72, y - (-.345 + n * .084), -y - .40))
        if d < m: m = d; k = i; lv = j
    return m, k, lv
@njit(**J)
def lame(x, y, z):
    m = 9.
    for i in range(len(LA)):
        ax, az, bx, bz, yy, s = LA[i]; ux = bx - ax; uz = bz - az; L = math.hypot(ux, uz); ux /= L; uz /= L; h = (x - ax) * ux + (z - az) * uz; u = cl(h / L, 0., 1.); w = -(x - ax) * uz + (z - az) * ux - s * math.sin(u * 3.1416); d = max(abs(y - yy - .02 * math.sin(u * 5 + i)) - .019, abs(w) - .125, -h, h - L); m = min(m, d)
    return m
SG = np.array([[-.42, -.14, .80, .22, .12, .12], [1.28, -.17, .50, .17, .10, .10]]); PG = np.array([[-1.15, -.22, -.02], [.45, -.22, .33], [-.45, -.22, -.78], [1.15, -.22, -.42], [-1.75, -.24, -.30], [.78, -.24, .78], [1.98, -.24, .14]])
@njit(**J)
def star(x, y, z):
    m = 9.
    for i in range(len(SG)): m = min(m, ell(x - SG[i, 0], y - SG[i, 1], z - SG[i, 2], SG[i, 3], SG[i, 4], SG[i, 5]))
    for i in range(len(PG)): m = min(m, math.sqrt((x - PG[i, 0]) ** 2 + (y - PG[i, 1]) ** 2 + (z - PG[i, 2]) ** 2) - .062)
    return m
@njit(**J)
def chlo(x, y, z):
    t = dep(x, y, z, 1) + .010 * (noise(x * 3, y * 3, z * 3) - .5); fl = y + .31 - .05 * (fbm(x * 4, 1., z * 4, 2) - .5)
    d = min(max(y, t - .060), max(y + .08, t - .115)); d = min(d, smax(smax(y - .004, t - .175, .02), .110 - t, .01)); d = min(d, fl); g, i, j = grana(x, y, z); d = min(d, g, lame(x, y, z)); d = smin(d, star(x, y, z), .02)
    return max(-t, d, y - .55)
@njit(**J)
def cent(x, y, z):  # 9 үштік түтікше, сахнада .2 есе кішірейеді
    r = math.hypot(x, z); a = math.atan2(z, x); n = math.floor(a / .69813 + .5); b = a - n * .69813; X = r * math.cos(b); Z = r * math.sin(b); m = 9.; h = 9.
    for j in range(3): d = math.hypot(X - .78 - .125 * j, Z + .16 - .16 * j); m = min(m, d - .118); h = min(h, d - .060)
    m = smin(m, max(abs(r - .74) - .035, abs(y) - 1.72), .05); m = max(m, abs(y) - 1.80); m = max(m, -max(h, 1.35 - abs(y)))
    return min(m, max(math.hypot(r - 0., 0.) - .16, abs(abs(y + .9)) - .05), max(abs(Z) - .025, r - .76, abs(abs(y + .9)) - .04))
@njit(**J)
def sdf(x, y, z, p):
    X = x * 2; Y = y * 2; Z = z * 2
    d = mito(X, Y, Z) if p in (0, 2) else chlo(X, Y, Z) if p in (1, 3) else cent(X, Y, Z); return max(-.03, d * .42)

# Эпителий ұлпасының бес түрі (tissue.js → tissue|epi, te): түсі мен пішіні көлемдік, сондықтан алдыңғы, үстіңгі, бүйір беттері бір-біріне сай. Сахнадан 2 есе кіші
import numpy as np, math
from numba import njit
from kit import *
K = 2.; DIV = 1.; COST = 6.; NM = {0: 'sq', 1: 'cub', 2: 'col', 3: 'cil', 4: 'str'}; X1 = 1.2; Z0 = -.5; Z1 = .8; BOT = -.36; HT = np.array([.09, .40, 1.0, .92, 1.12]); PX = np.array([.40, .33, .255, .25, .3]); PZ = np.array([.36, .30, .25, .24, .3])
BOX = {p: ((-.62, -.20, -.27), (.62, [.12, .25, .55, .52, .66][p], .43), .0062, [26000, 30000, 46000, 46000, 40000][p]) for p in range(5)}
def drop(c, n, p): return (n[:, 2] < -.55) | (n[:, 1] < -.7)
@njit(**J)
def gob(i, j, p): return 1. if p == 2 and (i * 3 + j * 5) % 7 == 2 else 0.
@njit(**J)
def wt(g, h, p):  # қима биіктігіне қарай жасушаның «салмағы» (бокал пішіні)
    return (.016 * math.exp(-((h - .72) / .2) ** 2) - .016 * ss(.5, .1, h)) if g > .5 else 0.
@njit(**J)
def ctr(i, j, p): return (i + .5 * (j & 1)) * PX[p] + .30 * PX[p] * (h3(i, j, 5 + p) - .5), Z1 - .02 - j * PZ[p] + (.3 * PZ[p] * (h3(i, j, 9 + p) - .5) if j > 0 else 0.)
@njit(**J)
def cell(x, z, h, p):  # нөмірі, ортасы, шетіне дейін
    j0 = int(math.floor((Z1 - .02 - z) / PZ[p] + .5)); a = 99.; bi = 0; bj = 0; ax = 0.; az = 0.; i0 = int(math.floor(x / PX[p])); x += .010 * math.sin(h * 7. + x * 9); z += .008 * math.sin(h * 9. + z * 11)
    for j in range(j0 - 1, j0 + 2):
        for i in range(i0 - 1, i0 + 3):
            cx, cz = ctr(i, j, p); d = (x - cx) ** 2 + (z - cz) ** 2 - wt(gob(i, j, p), h, p)
            if d < a: a = d; bi = i; bj = j; ax = cx; az = cz
    e = 9.
    for j in range(bj - 2, bj + 3):
        for i in range(bi - 2, bi + 3):
            if i == bi and j == bj: continue
            cx, cz = ctr(i, j, p); d = (x - cx) ** 2 + (z - cz) ** 2 - wt(gob(i, j, p), h, p); e = min(e, .5 * (d - a) / math.sqrt((cx - ax) ** 2 + (cz - az) ** 2))
    return bi, bj, ax, az, e
@njit(**J)
def bm(x, z, p): return .11 * math.sin(x * 5.2 + .6) * math.cos(z * 4. - .5) + .05 * math.sin(x * 11 + z * 6) if p == 4 else .010 * math.sin(x * 4 + z * 3)  # базальды мембрана деңгейі
@njit(**J)
def nuc(i, j, ax, az, x, y, z, p):  # ядро: < 1 ішінде
    r = h3(i, j, 31); H = HT[p]; az = az if j > 0 else Z1 + .0
    if p == 0: return math.sqrt(((x - ax) / .105) ** 2 + ((y - .085) / .048) ** 2 + ((z - az) / .09) ** 2)
    if p == 1: return math.sqrt((x - ax) ** 2 + (y - .19 - .03 * (r - .5)) ** 2 + (z - az) ** 2) / .092
    if p == 2:
        if gob(i, j, p) > .5: return math.sqrt(((x - ax) / .058) ** 2 + ((y - .17) / .075) ** 2 + ((z - az) / .058) ** 2)
        return math.sqrt(((x - ax) / .078) ** 2 + ((y - .27 - .09 * (r - .5)) / .125) ** 2 + ((z - az) / .078) ** 2)
    return math.sqrt(((x - ax) / .074) ** 2 + ((y - .36 - .30 * (r - .5)) / .115) ** 2 + ((z - az) / .074) ** 2)
@njit(**J)
def bas(x, y, z):  # кірпікшелі эпителийдің негіздегі жас жасушалары
    i = math.floor(x / .25 + .5); k = math.floor((z - Z1) / .25 + .5); return math.sqrt(((x - i * .25 - .03 * math.sin(i * 5.)) / .075) ** 2 + ((y - .09) / .062) ** 2 + ((z - Z1 - k * .25) / .075) ** 2)
@njit(**J)
def wor(x, y, z):  # worley, бірақ алдыңғы қатардың орталары кесінді бетінде жатыр
    i0 = int(math.floor(x)); j0 = int(math.floor(y)); k0 = int(math.floor(z + .5)); a = 9.; b = 9.
    for i in range(i0 - 1, i0 + 2):
        for j in range(j0 - 1, j0 + 2):
            for k in range(max(0, k0 - 1), max(k0, 0) + 2):
                dx = i + .15 + .7 * h3(i, j, k) - x; dy = j + .15 + .7 * h3(i + 71, j, k) - y; dz = k + (.6 * (h3(i, j + 37, k) - .5) if k else .05) - z; d = dx * dx + dy * dy + dz * dz
                if d < a: b = a; a = d
                elif d < b: b = d
    return math.sqrt(a), math.sqrt(b)
@njit(**J)
def lay(x, y, z):  # көп қабатты: a – ортасына, b − a – шетіне, t – тереңдігі 0 (беті)…1
    t = (HT[4] + .03 * math.sin(x * 3 + z * 4) - y) / (HT[4] + .03 * math.sin(x * 3 + z * 4) - bm(x, z, 4)); u = 9.5 * max(t, 0.) ** .60; w = 1. - .48 * ss(.45, .05, t); a, b = wor(x * 5.6 * w + 3.3, u, (Z1 - z) * 5.6 * w); return a, b, t
@njit(**J)
def capl(x, y, z): return math.hypot(x - .52 - .10 * math.sin(z * 2.), y + .205) if z > .2 else 9.  # қылтамыр: алдыңғы бетке шығып тұр
@njit(**J)
def capx(x, y, z): return math.hypot(y + .20 + .02 * math.sin(x * 5), z - Z1 - .02)
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K; b = bm(X, Z, p); H = HT[p]; box = max(abs(X) - X1, Z0 - Z, Z - Z1, BOT - Y); f = 0.
    if p == 4:
        a, c, t = lay(X, Y, Z); top = H + .03 * math.sin(X * 3 + Z * 4) + .035 * (noise(X * 3.2, Z * 3.2, 1.) - .5); w = .5 * ss(0., 1., .5 + .5 * math.sin(28 * t + 6 * noise(X * 2, Z * 2, 4.)))
        if t < 1: f = .016 * ss(.10, .0, c - a) - .012 * ss(.30, .18, a) * ss(.2, .35, t) + .05 * w * ss(.13, .02, t) * noise(X * 5, Y * 30, Z * 5)
        d = Y - top
    else:
        h = Y / H; i, j, ax, az, e = cell(X, Z, h, p); g = gob(i, j, p); n = nuc(i, j, ax, az, X, Y, Z, p); dome = ss(.0, .09, e)
        if p == 0: top = .050 + .075 * math.exp(-((X - ax) ** 2 / .018 + (Z - az if j > 0 else Z - Z1) ** 2 / .014)) - .020 * ss(.03, .0, e)
        else: top = H - .05 + .05 * dome + g * .03 * (1 - ss(.05, .0, e)) - g * .05 * ss(.055, .03, math.hypot(X - ax, Z - az))
        if Y > b: f = .014 * ss(.022, .0, e) * ss(b, b + .04, Y) - .014 * ss(1.06, .7, n)
        if p == 3 and Y > b: f -= .010 * ss(1.05, .6, bas(X, Y, Z))
        d = (Y - top) * .8
    if Y < b: f = .020 * (fbm(X * 6, Y * 12, Z * 6, 2) - .5); c = capx(X, Y, Z); f = -.0 + f * ss(.07, .10, c)
    d = smax(d, box + f, .012)
    if Y < b: d = smax(smin(d, max(capx(X, Y, Z) - .088, Z - Z1 - .010, abs(X) - X1), .01), .068 - capx(X, Y, Z), .008)
    return d / K

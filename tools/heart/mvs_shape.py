# Бұлшықет шоғыры мен талшықтары (mf: 0 шоғыр, 1 баяу, 2 жылдам талшық), тамыр қабырғалары (vx: 3 артерия, 4 вена, 5 капилляр). Осі: шоғыр – z (алды – кесінді), қалғаны – x
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; COST = 5.; NM = {0: 'fasc', 1: 'slow', 2: 'fast', 3: 'artery', 4: 'vein', 5: 'capil', 6: 'f80', 7: 'f25', 13: 'a_ad', 14: 'a_me', 15: 'a_el', 16: 'a_en', 23: 'v_ad', 24: 'v_me', 25: 'v_el', 26: 'v_en'}
BOX = {0: ((-1.06, -1.06, -1.1), (1.06, 1.06, .36), .0090, 60000), 1: ((-1.24, -.56, -.56), (1.26, .56, .56), .0078, 42000), 2: ((-1.24, -.66, -.66), (1.26, .66, .66), .0084, 38000),
  3: ((-1.14, -.68, -.68), (.86, .68, .68), .0076, 44000), 4: ((-1.14, -.76, -.76), (.86, .76, .76), .0082, 40000), 5: ((-1.14, -.56, -.56), (.86, .56, .56), .0074, 26000)}
BOX[6] = BOX[7] = (*BOX[0][:3], 30000)
@njit(**J)
def hexa(x, y, s, sd, jt):  # жақын ұяшық: нөмірі, ортасы, шетіне дейін
    j0 = int(math.floor(y / (s * .866) + .5)); a = 99.; bi = 0; bj = 0; ax = 0.; ay = 0.; i0 = int(math.floor(x / s))
    for j in range(j0 - 1, j0 + 2):
        for i in range(i0 - 1, i0 + 3):
            cx = (i + .5 * (j & 1)) * s + jt * s * (h3(i, j, sd) - .5); cy = j * s * .866 + jt * s * (h3(i, j, sd + 5) - .5); d = (x - cx) ** 2 + (y - cy) ** 2
            if d < a: a = d; bi = i; bj = j; ax = cx; ay = cy
    e = 9.
    for j in range(bj - 2, bj + 3):
        for i in range(bi - 2, bi + 3):
            if i == bi and j == bj: continue
            cx = (i + .5 * (j & 1)) * s + jt * s * (h3(i, j, sd) - .5); cy = j * s * .866 + jt * s * (h3(i, j, sd + 5) - .5); d = (x - cx) ** 2 + (y - cy) ** 2; e = min(e, .5 * (d - a) / math.sqrt((cx - ax) ** 2 + (cy - ay) ** 2))
    return bi, bj, ax, ay, e
@njit(**J)
def big(x, y): return hexa(x + .05 * math.sin(y * 4.), y + .05 * math.sin(x * 5.), .78, 3, .5)
@njit(**J)
def fib_(x, y, z): w = .012 * math.sin(z * 3. + x * 4); return hexa(x + w, y - w, .182, 11, .42)
@njit(**J)
def ftop(i, j, bi, bj):  # талшық ұшының деңгейі: кейбірі шығып тұр
    h = h3(i, j, 21); q = h3(bi, bj, 8); return -.05 - .10 * h + (.26 * ss(.25, 1., h) if q > .62 else 0.)
FS = np.array([0., .150, .205]); FR = np.array([0., .46, .575])
@njit(**J)
def xend(i, j, p): return .28 + .86 * h3(i, j, 31 + p)
@njit(**J)
def cov(a, p): return -.30 + .06 * math.sin(a * 3. + p) + .035 * math.sin(a * 7.)  # қабықшаның шеті
@njit(**J)
def mito(x, y, z, i, j, cy, cz, p):  # миофибрилла арасындағы митохондриялар
    s = FS[p]; d = 9.; L = .26 if p == 1 else .62
    for m in range(3 if p == 1 else 1):
        u = x / L + h3(i, j, 40 + m); k = math.floor(u); r = h3(int(k) * 7 + i, j, 50 + m); a = m * 2.09 + 1.2 * h3(i, j, 60 + m) + .5 * r; X = (k + .5 - h3(i, j, 40 + m)) * L
        d = min(d, ell(x - X, y - cy - .47 * s * math.cos(a), z - cz - .47 * s * math.sin(a), .085 + .03 * r, .034, .034))
    return d
CPS = [chain([[-1.3, .30, .40, .042], [-.6, .36, .36, .042], [.0, .30, .41, .042], [.5, .20, .47, .042], [1.3, .26, .44, .042]], 24), chain([[-1.3, -.22, .46, .040], [-.5, -.12, .50, .040], [.2, -.24, .45, .040], [1.3, -.16, .49, .040]], 20), chain([[-1.3, .22, .58, .042], [-.4, .14, .61, .042], [.4, .24, .57, .042], [1.3, .16, .60, .042]], 20)]
CP1 = np.vstack(CPS[:2]); CP2 = CPS[2]
@njit(**J)
def capd(x, y, z, p):
    S = CP1 if p == 1 else CP2; d = 9.
    for i in range(len(S)): d = min(d, cap(x, y, z, S, i)[0])
    return d
# тамырлар: қабат шекаралары (радиус) және әр қабаттың ұшы
LU = np.array([.300, .505, .375]); IN = np.array([.325, .525, .425]); EL = np.array([.342, .533, .44]); ME = np.array([.520, .585, .46]); AV = np.array([.625, .635, .47])
XE = np.array([[-.42, .02, .34, .74], [-.42, .04, .32, .74], [-.2, -.2, -.2, .74]])
@njit(**J)
def pol(x, y, z, p):  # радиусы (вена сопақ), бұрышы
    a = math.atan2(z, y); k = 1. if p != 4 else 1. + .07 * math.cos(2 * a) + .03 * math.sin(3 * a + x * 2.); return math.hypot(y, z) * k, a
@njit(**J)
def edge(a, x0, sd): return x0 + .035 * math.sin(a * 3 + sd) + .018 * math.sin(a * 8 + sd * 2)
@njit(**J)
def wav(a, p): return .0062 * math.sin(a * 27. + 1.3 * math.sin(a * 4.)) + .004 * math.sin(a * 11 + 1.) if p == 3 else .007 * math.sin(a * 19.) if p == 4 else 0.
NU = np.array([[-.75, .7, 0], [-.35, 2.3, 0], [-.05, .1, 0], [.25, 1.45, 0], [.50, 2.9, 0], [-.55, -1.1, 0], [.05, -2.2, 0], [.42, -.6, 0]])
@njit(**J)
def endn(x, a, r, R):  # капилляр эндотелийінің ядролары
    d = 9.
    for i in range(len(NU)):
        q = a - NU[i, 1]; q = q - 6.28318 * math.floor(q / 6.28318 + .5); d = min(d, math.sqrt(((x - NU[i, 0]) / .15) ** 2 + (q * R / .085) ** 2 + ((r - R) / .062) ** 2))
    return d
PER = [chain([[-.50, 1.5, .05], [-.30, 1.2, .07], [-.1, .9, .055], [.15, .55, .03], [.40, .3, .016]], 14), chain([[-.30, 1.2, .05], [-.26, .6, .032], [-.20, -.1, .024], [-.24, -.8, .014]], 12), chain([[-.28, 1.2, .05], [-.22, 1.9, .032], [-.10, 2.6, .022], [-.12, 3.3, .012]], 12), chain([[-.45, 1.5, .04], [-.70, 1.8, .026], [-.95, 1.7, .014]], 8)] if 0 else []
@njit(**J)
def peri(x, a, r):  # перицит: денесі мен өсінділері
    R = .470; d = ell(x + .30, (a - 1.05) * R, r - R, .17, .10, .065)
    for s in range(4):
        x0 = -.52 + s * .15; w = .028 - .004 * s; q = a - 1.05 + .25 * math.sin(s * 2.); q = q - 6.28318 * math.floor(q / 6.28318 + .5); f = ss(2.3 - .3 * s, 1.2, abs(q)); d = smin(d, math.hypot(x - x0 - .05 * math.sin(a * 2 + s), (r - R) * 1.1) - w * f + .03 * (1 - f), .03)
    return d
@njit(**J)
def sdf(x, y, z, p):
    if p > 5: p = 0
    if p == 0:
        r = math.hypot(x, y); R = .97 + .02 * math.sin(math.atan2(y, x) * 5.); bi, bj, bx, by, be = big(x, y); i, j, cx, cy, e = fib_(x, y, z); bi, bj, _a, _b, _c = big(cx, cy)
        w_ = .012 * math.sin(z * 3. + x * 4); per = be - .042; top = ftop(i, j, bi, bj) - .012 * ss(.03, .0, e); d = max(-(min(e - .007, per)), r - R + .045, math.hypot(x + w_ - cx, y - w_ - cy) - .099) * .8  # талшықтар
        d = max(d, min(z - top, e + .008)); g = max(-.0 + (-min(.030 - be, 9.) if be < 9 else 9.), r - R + .02); pz = -.06 + .04 * noise(x * 6, y * 6, 2.); pm = max(be - .036, r - R + .01, z - pz)  # шоғыр арасындағы дәнекер ұлпа
        en = max(e - .010, r - R + .04, min(z - top + .10, .03)); ep = max(r - R, R - .060 - r, z + .30 + .05 * math.sin(math.atan2(y, x) * 4.))
        return max(min(smax(d, r - R + .03, .01), pm, en, ep), -z - 1.05) * .9
    if p < 3:
        r = math.hypot(y, z); a = math.atan2(z, y); R = FR[p]; c = cov(a, p); i, j, cy, cz, e = hexa(y, z, FS[p], 17 + p, .30); xe = xend(i, j, p); band = .0035 * math.cos(x * 6.28318 / .17); inr = math.hypot(cy, cz) + FS[p] * .46
        d = max(-(e - .009 + band * .5), math.hypot(y - cy, z - cz) - FS[p] * .545 - band * .5, min(x - xe, e + .006)) if inr < R + .02 else e + .006
        if d < .08 and inr < R + .02: m = mito(x, y, z, i, j, cy, cz, p); d = min(d, max(m, x - xe + .03) if p == 1 or h3(i, j, 9) > .55 else d)
        d = max(d, r - R + .012); nb = 9.
        for k in range(4):
            q = a - (1.0 + k * 1.7); q = q - 6.28318 * math.floor(q / 6.28318 + .5); nb = min(nb, ell(x + 1.0 - .17 * k, q * R, r - R, .11, .05, .028))
        sh = smin(smax(r - R - .002 * math.cos(x * 6.28318 / .17), x - c, .012), max(nb, x - c + .02), .02); sh = max(sh, R - .035 - r if x > c - .06 else -9.); d = min(d, sh); d = min(d, max(capd(x, y, z, p), x - .55 - .3 * (p - 1)) if r > R - .1 else 9.); return max(d, -x - 1.18) * .85
    k = p - 3; r, a = pol(x, y, z, p); w = wav(a, p); d = 9.
    if p < 5:
        av = smax(r - AV[k] - .016 * (fbm(x * 6, a * 4, 2., 2) - .5) - .010 * math.sin(x * 9 + 3 * noise(a * 3, x * 2, 1.)) * .6, x - edge(a, XE[k, 0], 1.), .012); me = smax(r - ME[k] - .0035 * math.sin(x * 88 + a * .8), x - edge(a, XE[k, 1], 2.), .008); el = smax(r - EL[k] - w, x - edge(a, XE[k, 2], 3.), .004); en = smax(r - IN[k] - w, x - edge(a, XE[k, 3], 4.) , .006)
        d = min(av, me, el, en); lum = LU[k] + w - .004; d = smax(d, lum - r, .006); return max(d, -x - 1.1) * .8
    en = smax(smax(r - .420 - .012 * (noise(x * 4, a * 2, 1.) - .5), .385 - r, .01), x - edge(a, .74, 4.), .01); n = (endn(x, a, r, .41) - 1) * .06; d = smin(en, n, .03); bm = smax(smax(r - .440, .425 - r, .003), x - edge(a, .30, 2.), .004); d = min(d, bm, peri(x, a, r)); return max(d, -x - 1.1) * .8
# --- vy: 8 капилляр мен ұлпа жасушалары (бойлық кесінді), 9 вена жартысы (осі y), a бұлшықет
NM.update({8: 'cap2', 9: 'vhalf', 10: 'belly'})
BOX[8] = ((-1.14, -.80, -.46), (1.14, .80, .10), .0074, 52000); BOX[9] = ((-.42, -.98, -.42), (.42, .98, .02), .0060, 34000); BOX[10] = ((-.28, -.98, -.28), (.28, .98, .28), .0060, 24000)
RC = .285
@njit(**J)
def rch(x, a): return RC + .008 * math.sin(x * 7. + 2 * a)
@njit(**J)
def nend(x, r, y):  # эндотелий ядролары (үсті мен асты кезек)
    s = .26 if y > 0 else -.1; u = (x - s) / .74; u = (u - math.floor(u + .5)) * .74; return math.hypot(u / .135, (r - RC - .030) / .034)
@njit(**J)
def tcell(x, y, z):  # ұлпа жасушалары: шетіне дейін, ядросы
    s = 1. if y > 0 else -1.; w = .03 * math.sin(x * 6 + z * 4 + s); u = (x + .18 * s + w) / .56; i = math.floor(u); e = min(u - i, 1 - (u - i)) * .56; r0 = h3(int(i), int(s) + 5, 3); xc = (i + .5) * .56 - .18 * s; n = math.sqrt(((x + w - xc - .06 * (r0 - .5)) / .105) ** 2 + ((abs(y) - .585 - .03 * r0) / .088) ** 2 + ((z + .02) / .09) ** 2); return e, n, int(i) * 2 + int(s > 0)
@njit(**J)
def mit(x, y, z): a, b = worley(x * 8. + 3, y * 13. + z * 3, z * 9 + .5); return a
@njit(**J)
def sdy(x, y, z, p):
    if p == 8:
        r = math.hypot(y, z); a = math.atan2(z, y); R = rch(x, a); n = (nend(x, r, y) - 1) * .035; en = smin(max(r - R - .040, R - r), n, .03); en = max(en, R - .014 - r)
        gap = R + .072; e, nu, i = tcell(x, y, z); dome = abs(y) - .76 + .02 * math.sin(x * 9); tc = max(-(e - .014), gap + .02 * ss(.10, .0, e) - r, dome, abs(x) - 1.1)
        f = -.012 * ss(1.1, .8, nu) - .010 * ss(.34, .22, mit(x, y, z)) * ss(1.2, 1.35, nu) * ss(.03, .05, e); f = f if z > -.05 else 0.
        return max(min(en, smax(tc, z + .0 + f, .012)), z - (.012 if r < gap - .02 else .03), abs(x) - 1.11, -z - .42)
    if p == 9:
        Y = y * 2.5; rf = .248 * (1 + .14 * (math.exp(-((Y + .75) / .22) ** 2) + math.exp(-((Y - 1.05) / .22) ** 2))); r = math.hypot(x, z); t = r - rf; a = math.atan2(x, -z); o = .058 + .005 * (noise(y * 9, a * 5, 1.) - .5)
        return smax(max(t - o, -t - .003 * math.sin(a * 16 + math.sin(y * 7)) * ss(.0, -.1, z)), z - .0, .006)
    t = y / .95; q = math.sqrt(max(0., 1 - t * t)); w = .030 + .215 * q ** 1.3; r = math.hypot(x, z); a = math.atan2(z, x); gr = .010 * math.cos(a * 15 + 2.5 * noise(y * 2.5, a, 1.) + 1.5 * math.sin(y * 2)) * q; return max(r - w - gr, abs(y) - .955) * .75
_sdf0 = sdf
@njit(**J)
def sdf(x, y, z, p): return _sdf0(x, y, z, p) if p < 8 else sdy(x, y, z, p)
def drop(c, n, p): return (n[:, 2] < -.5) & ((p == 8) | (p == 9) & (c[:, 2] < -.1)) & (np.hypot(c[:, 0] if 0 else c[:, 1], c[:, 2]) > .33) & (p == 8)

# Жүректің маңдай кесіндісі: пішіні формуламен берілген (қашықтық өрісі). x – оңға (науқастың сол жағы), y – жоғары, z – көрерменге
import numpy as np, math
from numba import njit, prange
from kit import *
R = np.random.default_rng(7)
# ---------- емізікше бұлшықеттер мен олардың тамырлары, сіңір жіптері ----------
PAP = []; CH = []; TIP = []
def pap(b, t, r, roots, seed):
    g = np.random.default_rng(seed); b = np.array(b, float); t = np.array(t, float); m = (b + t) / 2 + [g.normal() * .02, 0, .02]
    for c in chain([[*b, r * 1.15], [*m, r], [*t, r * .62]], 8): PAP.append(c)
    for k in range(roots):
        a = (k + .5) / roots * 2 - 1; e = b + np.array([a * .26 + g.normal() * .02, -.14 - .18 * g.random() + .14 * a * a, .05 - .22 * g.random()]); q = b * .5 + e * .5 + [a * .05, .03, .0]; s = b + (t - b) * (.05 + .18 * g.random())
        for c in chain([[*s, r * .55], [*q, r * .30], [*e, r * .22]], 7): PAP.append(c)
        for j in range(2):
            f = e + np.array([(j * 2 - 1) * (.05 + .04 * g.random()) + a * .03, -.10 - .07 * g.random(), -.03 * g.random()])
            for c in chain([[*e, r * .22], [*(e * .5 + f * .5 + [0, .01, 0]), r * .17], [*f, r * .17]], 4): PAP.append(c)
    TIP.append(t)
# қақпақша: сақина ортасы, радиусы, тереңдігі; жақтаулары (бұрышы, ұзындығы, ені)
VAL = np.array([[-.50, .085, -.02, .275, .27], [.47, .085, -.04, .250, .26]])
CUSP = [[(.16, .30, .30), (.50, .24, .26), (.84, .30, .30)], [(.22, .34, .42), (.76, .32, .40)]]
pap((-.34, -.64, -.20), (-.42, -.36, -.13), .074, 8, 1); pap((-.66, -.56, -.20), (-.60, -.33, -.14), .062, 6, 2)
pap((.33, -.68, -.20), (.375, -.38, -.14), .080, 8, 3); pap((.60, -.62, -.20), (.575, -.36, -.14), .074, 7, 4)
def rim(v, a, d):
    c = VAL[v]; th = a * math.pi; r = c[3] * (1 - .42 * d / .3); rz = c[4] * (1 - .42 * d / .3); return np.array([c[0] - r * math.cos(th), c[1] - d, c[2] - rz * math.sin(th)])
CUR = {0: [0, 0, 1, 1, 1], 1: []}
def strings(v, a, ln, w, tip, n, seed):
    g = np.random.default_rng(seed); tip = np.array(TIP[tip]); base = tip + [0, -.01, 0]
    for k in range(n):
        u = (k + .5) / n * 2 - 1; d = ln * (.97 - .42 * u * u) * (1 if k % 3 else .80); p = rim(v, a + u * w * .46, d); q = base + [u * .028, .012 * (1 - abs(u)), .012 * g.normal()]
        m = p * .45 + q * .55 + [g.normal() * .008, 0, .012]; 
        for c in chain([[*p, .0135], [*(p * .8 + q * .2), .0072], [*m, .0062], [*q, .012]], 7): CH.append(c)
        if k % 2 == 0:
            p2 = rim(v, a + (u + .10) * w * .46, ln * (.93 - .42 * u * u)); 
            for c in chain([[*p2, .011], [*(p2 * .55 + m * .45), .0055], [*m, .006]], 5): CH.append(c)
strings(0, .16, .30, .30, 1, 7, 11); strings(0, .50, .24, .26, 1, 4, 12); strings(0, .50, .24, .26, 0, 4, 13); strings(0, .84, .30, .30, 0, 7, 14)
strings(1, .22, .34, .42, 2, 9, 15); strings(1, .76, .32, .40, 3, 9, 16)
PAP = np.array(PAP); CH = np.array(CH); CU = np.array([[v, *c] for v in (0, 1) for c in CUSP[v]])
# ---------- тамырлар ----------
SVC = chain([[-.60, .62, -.22, .20], [-.64, 1.0, -.20, .175], [-.66, 1.32, -.20, .17], [-.68, 1.62, -.22, .175]], 16)
PVN = np.vstack([chain(p, 8) for p in ([[.80, .62, -.30, .11], [1.10, .70, -.30, .088], [1.34, .74, -.32, .09]], [[.84, .38, -.30, .10], [1.14, .36, -.30, .084], [1.36, .32, -.32, .086]])])
IVC = chain([[-.52, .30, -.42, .17], [-.56, -.1, -.66, .15], [-.58, -.5, -.72, .15], [-.58, -.78, -.72, .15]], 10)
AO = chain([[-.13, .55, .40, .225], [-.17, .78, .22, .215], [-.10, 1.10, .10, .21], [.20, 1.30, -.05, .20], [.47, 1.19, -.20, .19], [.58, .90, -.33, .18], [.60, .55, -.48, .17]], 40)
AOB = np.vstack([chain(p, 8) for p in ([[-.02, 1.22, .06, .09], [-.07, 1.45, .06, .078], [-.12, 1.66, .05, .08]], [[.19, 1.34, -.04, .08], [.20, 1.55, -.05, .066], [.20, 1.72, -.05, .068]], [[.36, 1.30, -.13, .08], [.42, 1.50, -.14, .066], [.47, 1.66, -.15, .068]])])
PA = chain([[.10, .17, .50, .225], [.20, .40, .32, .21], [.40, .66, .20, .19], [.66, .82, .08, .165], [.98, .88, -.02, .15], [1.26, .90, -.06, .145]], 34)
PAB = chain([[.62, .80, .08, .11], [.86, .66, .06, .10], [1.10, .60, .06, .095]], 9)
def ax(C): d = C[0, 4:7] - C[0, :3]; d /= np.linalg.norm(d); return np.array([*C[0, :3], *d, C[0, 3]])
AXV = np.array([ax(AO), ax(PA)])
@njit(**J)
def tubes(x, y, z, S, k):
    d = 9.
    for i in range(len(S)): d = smin(d, cap(x, y, z, S, i)[0], k) if k > 0 else min(d, cap(x, y, z, S, i)[0])
    return d
@njit(**J)
def ends(x, y, z, S, i0, i1):  # екі ұшын тік кеседі
    a = S[i0]; b = S[i1]; l = math.sqrt((a[4] - a[0]) ** 2 + (a[5] - a[1]) ** 2 + (a[6] - a[2]) ** 2); m = math.sqrt((b[4] - b[0]) ** 2 + (b[5] - b[1]) ** 2 + (b[6] - b[2]) ** 2)
    d0 = -((x - a[0]) * (a[4] - a[0]) + (y - a[1]) * (a[5] - a[1]) + (z - a[2]) * (a[6] - a[2])) / l; d1 = ((x - b[4]) * (b[4] - b[0]) + (y - b[5]) * (b[5] - b[1]) + (z - b[6]) * (b[6] - b[2])) / m
    return d0, d1
@njit(**J)
def outer(x, y, z):
    d = smin(ell(x + .04, y + .32, z + .05, .97, .78, .66), ell(x - .24, y + .74, z + .03, .60, .58, .48), .16)
    a = smin(ell(x + .58, y - .45, z + .10, .52, .44, .50), ell(x - .54, y - .46, z + .14, .56, .42, .50), .06); a = smin(a, ell(x, y - .42, z + .12, .34, .33, .38), .10)
    return smin(d, a, .05)
@njit(**J)
def rot(x, y, cx, cy, a): c = math.cos(a); s = math.sin(a); u = x - cx; v = y - cy; return u * c + v * s, -u * s + v * c
@njit(**J)
def vent(x, y, z):  # қарыншалар қуысы
    u, v = rot(x, y, -.46, -.43, .30); rv = ell(u, v, z + .02, .435, .54, .43); u, v = rot(x, y, .415, -.45, -.06); lv = ell(u, v, z + .03, .252, .53, .42); return rv, lv
@njit(**J)
def atr(x, y, z): return ell(x + .53, y - .46, z + .06, .475, .345, .40), ell(x - .53, y - .47, z + .10, .475, .315, .42)
@njit(**J)
def body(x, y, z, asd):
    o = outer(x, y, z)
    if o > .25: 
        s = min(tubes(x, y, z, SVC, .03), tubes(x, y, z, PVN, .03), tubes(x, y, z, IVC, .03)); 
        if s > .25: return min(o, s)
    o += .016 * (fbm(x * 5, y * 5, z * 5, 3) - .5); ve = smin(tubes(x, y, z, SVC, .02), smin(tubes(x, y, z, PVN, .02), tubes(x, y, z, IVC, .02), .02), .03); so = smin(o, ve, .07)
    rv, lv = vent(x, y, z); w = .5 * fbm(x * 3, y * 3, z * 3, 2)
    # трабекулалар: бойлық қатпарлар
    n1 = 1 - abs(2 * noise(x * 8.5 + w * 4, y * 3.1 + 3, z * 8.5 + w * 3) - 1); n2 = 1 - abs(2 * noise(x * 17 + w * 6, y * 6.5, z * 17 + 9) - 1); tr = ss(-.02, -.35, y)
    rv += tr * (.075 * n1 * n1 + .030 * n2 * n2 - .045); lv += tr * (.062 * n1 * n1 + .026 * n2 * n2 - .040)
    ra, la = atr(x, y, z); q = noise(x * 7 + w * 5, y * 4, z * 9); ra += .050 * (1 - abs(2 * noise(x * 3 + w * 3, y * 11 + x * 5, z * 4) - 1)) ** 2 * ss(-.45, -.80, x) + .016 * (1 - abs(2 * q - 1)) + .012 * (w - .25) * 2; la += .030 * (w * 2 - .5) + .014 * (1 - abs(2 * q - 1))
    for v in range(2):
        c = VAL[v]; e = math.sqrt(((x - c[0]) / c[3]) ** 2 + ((z - c[2]) / c[4]) ** 2); cy = max((e - 1) * c[4], abs(y - .10) - .17)
        if v == 0: rv = smin(rv, cy, .07)
        else: lv = smin(lv, cy, .07)
    cv = min(smin(rv, ra, .06), smin(lv, la, .06))
    # тамырлардың ішкі қуысы
    lu = min(tubes(x, y, z, SVC, 0.) + .035, tubes(x, y, z, PVN, 0.) + .026, tubes(x, y, z, IVC, 0.) + .03); cv = smin(cv, lu, .03)
    d = smax(so, -cv, .018)
    for S, a, b in ((SVC, 0, len(SVC) - 1), (PVN, 0, 7), (PVN, 8, 15), (IVC, 0, len(IVC) - 1)):
        e0, e1 = ends(x, y, z, S, a, b)
        if e1 > -.05 and abs(e1) < .3 and min(abs(x - S[b, 4]), 9.) < .3 and abs(y - S[b, 5]) < .35 and abs(z - S[b, 6]) < .3: d = smax(d, e1, .012)
    # сопақша шұңқыр, тәж қойнауы
    d = smax(d, -ell(x + .01, y - .44, z + .05, .17, .105, .11) if asd else d, .02) if asd else d
    if y < -.1:
        p = tubes(x, y, z, PAP, .028)
        if p < .1: p += .010 * (fbm(x * 20, y * 7, z * 20, 2) - .5); d = smin(d, max(p, o + .05), .034)
    # кесінді жазықтығы
    return smax(d, z - .006 * (fbm(x * 9, y * 9, 1., 2) - .5) * 2, .022)
@njit(**J)
def valve(x, y, z):  # жармалар мен сіңір жіптері
    d = 9.
    for v in range(2):
        c = VAL[v]; th = math.atan2(-(z - c[2]) / c[4], -(x - c[0]) / c[3]) / math.pi; L = .05
        if th < -.5: th += 2
        for i in range(len(CU)):
            if CU[i, 0] == v: u = (th - CU[i, 1]) / (CU[i, 3] * .5); L = max(L, CU[i, 2] * (1 - .62 * u * u) if abs(u) < 1.25 else .0)
        L *= 1 - .10 * (1 - abs(2 * noise(th * 26, v * 9., 1.) - 1)); t = c[1] + .02 - y; s = cl(t / .3, 0., 1.5); k = 1 - .42 * s + .02 * math.sin(th * 38) * s; e = math.sqrt(((x - c[0]) / c[3]) ** 2 + ((z - c[2]) / c[4]) ** 2)
        q = abs(e - k) * c[4] - (.0115 - .004 * s + .012 * ss(.05, .0, t)); q = smax(q, t - L, .012); q = max(q, -t); q = max(q, z - .012); q = max(q, -.02 - th, th - 1.02); d = min(d, q * .85)
    if d > .6: return d
    s = 9.
    for i in range(len(CH)): s = smin(s, cap(x, y, z, CH, i)[0], .010)
    return smin(d, s, .022)
@njit(**J)
def cusp(x, y, z, A):  # жабық жарты айшық қақпақша: үш қалташық
    X = x - A[0]; Y = y - A[1]; Z = z - A[2]; h = X * A[3] + Y * A[4] + Z * A[5]; r = A[6] - .02
    # көлденең осьтер
    ux = A[4]; uy = -A[3]; l = math.sqrt(ux * ux + uy * uy) + 1e-6; ux /= l; uy /= l; wx = A[4] * 0 - A[5] * uy; wy = A[5] * ux - A[3] * 0; wz = A[3] * uy - A[4] * ux
    a = (X * ux + Y * uy) / r; b = (X * wx + Y * wy + Z * wz) / r; q = math.sqrt(a * a + b * b); th = math.atan2(b, a) + math.pi / 2; f = (th / (2 * math.pi / 3)) % 1.; s = math.sin(math.pi * f)
    H = .085 - .100 * s ** .55 * (1 - .55 * q * q) * min(1., q * 2.6) + .035 * (1 - min(1., q * 3)) ; return max(abs(h - H) - .0085, (q - 1.04) * r) * .62
@njit(**J)
def great(x, y, z, w):  # 0 қолқа, 1 өкпе бағаны
    if w == 0: t = tubes(x, y, z, AO, .01); b = tubes(x, y, z, AOB, .01); d = smin(t, b, .04); i = min(t + .040, b + .020); S = AO; N = len(AO)
    else: t = tubes(x, y, z, PA, .01); b = tubes(x, y, z, PAB, .01); d = smin(t, b, .04); i = min(t + .030, b + .022); S = PA; N = len(PA)
    if d > .2: return d
    d += .010 * (fbm(x * 6, y * 6, z * 6, 2) - .5); d = smax(d, -i, .012); e0, e1 = ends(x, y, z, S, 0, N - 1)
    if t < .1 and e0 > -.12 and abs(x - S[0, 0]) + abs(y - S[0, 1]) < .45: d = smax(d, e0, .012)
    if abs(x - S[N - 1, 4]) + abs(y - S[N - 1, 5]) < .4: d = smax(d, e1, .012)
    B = AOB if w == 0 else PAB
    for k in range(len(B) // 8 if w == 0 else 1):
        a = k * 8; c = a + 7 if w == 0 else len(B) - 1; g = ends(x, y, z, B, a, c)[1]
        if abs(x - B[c, 4]) + abs(y - B[c, 5]) + abs(z - B[c, 6]) < .28: d = smax(d, g, .010)
    return min(d, max(cusp(x, y, z, AXV[w]), t + .016))
@njit(**J)
def sdf(x, y, z, p):
    if p == 0: return body(x, y, z, False)
    if p == 4: return body(x, y, z, True)
    if p == 1: return valve(x, y, z)
    return great(x, y, z, p - 2)

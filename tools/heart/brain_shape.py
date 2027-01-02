# Ми: нақты қатпарлар (BodyParts3D → brain_vox.py → /tmp/h/brain_*.bin), үстінен ұсақ жүлге, мишық қатпарлары. 1 бірлік = 18 см, маңдайы солға (−x), z>0 көрерменге қараған сыңар
import numpy as np, math, ctypes
import numba as nb
from numba import njit, prange
from numba.core import types, cgutils
from kit import *
DIV = 1.; KEEP = {0: .06, 1: .06, 5: .04}; COST = 7.; HX = .0072; AX, AY, AZ = -1.20, -1.12, -.90; NX, NY, NZ = 330, 270, 250; XC = -.02  # XC – көлденең кесінді орны
FF = np.fromfile('/tmp/h/brain_f.bin', np.float32).reshape(7, NX, NY, NZ); FA = np.fromfile('/tmp/h/brain_a.bin', np.float32); FL = np.fromfile('/tmp/h/brain_l.bin', np.uint8); PF = FF.ctypes.data; PA = FA.ctypes.data; PL = FL.ctypes.data
@nb.extending.intrinsic
def ptr(ctx, src):
    def gen(context, builder, sig, args): return builder.inttoptr(args[0], cgutils.voidptr_t)
    return types.voidptr(src), gen
@njit(**J)
def tri(x, y, z, c):  # 0 үлкен ми, 1 жүлге, 2 тереңдік, 3 сүйелді дене, 4 ядролар, 5 мишық, 6 баған, 7 артерия
    F = nb.carray(ptr(PA), (1, NX, NY, NZ), dtype=np.float32) if c == 7 else nb.carray(ptr(PF), (7, NX, NY, NZ), dtype=np.float32)
    if c == 7: c = 0
    a = cl((x - AX) / HX, 0., NX - 1.01); b = cl((y - AY) / HX, 0., NY - 1.01); d = cl((z - AZ) / HX, 0., NZ - 1.01); i = int(a); j = int(b); k = int(d); a -= i; b -= j; d -= k
    p = ((F[c, i, j, k] * (1 - d) + F[c, i, j, k + 1] * d) * (1 - b) + (F[c, i, j + 1, k] * (1 - d) + F[c, i, j + 1, k + 1] * d) * b) * (1 - a)
    return p + ((F[c, i + 1, j, k] * (1 - d) + F[c, i + 1, j, k + 1] * d) * (1 - b) + (F[c, i + 1, j + 1, k] * (1 - d) + F[c, i + 1, j + 1, k + 1] * d) * b) * a
@njit(**J)
def lob(x, y, z): L = nb.carray(ptr(PL), (NX, NY, NZ), dtype=np.uint8); return L[int(cl((x - AX) / HX + .5, 0., NX - 1.)), int(cl((y - AY) / HX + .5, 0., NY - 1.)), int(cl((z - AZ) / HX + .5, 0., NZ - 1.))]
GAP = .012
@njit(**J)
def cer(x, y, z):  # үлкен ми: нақты қатпар + екінші реттік жүлгелер
    d = tri(x, y, z, 0)
    if d > .08: return d
    dep = tri(x, y, z, 2)
    if dep < .19:
        g = tri(x, y, z, 1); w = .0125 * (1 - dep / .19); d = smax(d, (w - g) * .9, .030)
        wx = .35 * noise(x * 3, y * 3, z * 3 + 5); n = noise(x * 5.2 + wx * 4, y * 5.2 - wx * 3, z * 5.2) 
        s = abs(n - .5) / 5.6; w2 = .0075 * (1 - dep / .11) * ss(.02, .05, g); m = ss(.02, .0, max(tri(x, y, z, 3), -9.)); d = smax(d, (w2 - s) * .85, .026)
    return d
CBX, CBY = .20, -.47
@njit(**J)
def folia(x, y, z):  # мишық қатпарлары: z бойымен көлденең созылған
    a = math.atan2(y - CBY - .16 * abs(z), x - CBX); u = a * 14 + 1.0 * (fbm(x * 2.5, y * 2.5, z * 2.5, 2) - .5) * 2; f = abs(2 * (u - math.floor(u)) - 1); v = a * 2.3 + .25 + .35 * noise(z * 2, x, 3.); g = abs(2 * (v - math.floor(v)) - 1); return f, g
CORD = np.array([[.255, -.92, 0., .062, .33, -1.50, 0., .046]])
@njit(**J)
def low(x, y, z):
    c = tri(x, y, z, 5)
    if c < .08: f, g = folia(x, y, z); r = ss(.05, .25, math.sqrt((x - CBX) ** 2 + (y - CBY) ** 2)); c = c - .004 + r * (.012 * ss(.40, 1., f) ** 1.5 + .024 * ss(.90, 1., g))
    b = tri(x, y, z, 6); b = smin(b, ell(x - .13, y + .165, abs(z) - .05, .05, .04, .045), .025); b = smin(b, ell(x - .145, y + .245, abs(z) - .05, .045, .035, .045), .025); b = smin(b, ell(x + .035, y + .46, z, .135, .18, .20), .05); b = smin(b, cap(x, y, z, CORD, 0)[0], .07); ped = ell(x - .26, y + .47, abs(z) - .13, .17, .085, .075); d = smin(c, b, .03); return smin(d, ped, .04)
def tree():  # «тіршілік ағашы»: мишық кесіндісіндегі ақ зат бұтақтары
    o = []; g = np.random.default_rng(4); R0 = np.array([.27, -.47]); k = 0; c = lambda q: FF[5, int((q[0] - AX) / HX), int((q[1] - AY) / HX), int((0 - AZ) / HX)]
    def seg(a, b, w0, w1, i): o.append([*a, 0, w0, *b, 0, w1, i])
    for a in np.radians([62, 40, 21, 4, -13, -31, -52, -78]):
        d = np.array([math.cos(a), math.sin(a)]); q = R0.copy(); L = 0
        while L < .6 and not (c(q) > -.030 and L > .1): q = q + d * .01; L += .01
        seg(R0, q, .020, .006, k); sd = 1
        for t in np.arange(.34, .95, .085 / max(L, .2) * .55):
            p = R0 + d * L * t; sd = -sd; b = a + sd * (.75 - .25 * t) + g.normal(0, .08); e = np.array([math.cos(b), math.sin(b)]); n = p.copy(); l = 0; M = .035 + .11 * t * (1 - t) * 2
            while l < M and not (c(n) > -.014 and l > .012): n = n + e * .004; l += .004
            k += 1; seg(p, n, .0085, .0035, k)
        k += 1
    return np.array(o)
TREE = tree()
FORN = chain([[.29, .05, -.035, .020], [.14, .125, -.032, .018], [-.04, .145, -.03, .018], [-.19, .10, -.03, .018], [-.25, .0, -.03, .016], [-.22, -.09, -.03, .014]], 16)
@njit(**J)
def mid(x, y, z):  # орта сызықтағы нәзік бөліктер (оң жартысында): күмбез, мөлдір қалқа, эпифиз, төрт төмпешік
    d = 9.
    for i in range(len(FORN)): d = smin(d, cap(x, y, z, FORN, i)[0], .01)
    q = max(abs(z + .035) - .007, (math.sqrt(((x + .22) / .26) ** 2 + ((y - .11) / .12) ** 2) - 1) * .12); d = smin(d, q, .012); d = smin(d, ell(x - .0, y + .125, z + .02, .15, .05, .12), .03); d = smin(d, ell(x + .06, y + .05, z + .075, .22, .11, .045), .03); d = smin(d, ell(x + .13, y + .13, z + .04, .10, .07, .05), .03); return min(d, ell(x - .185, y + .085, z, .045, .026, .03))
@njit(**J)
def pit(x, y, z): d = ell(x + .215, y + .255, z, .052, .040, .06); s = cap(x, y, z, STK, 0)[0]; return smin(d, s, .02)
STK = np.array([[-.205, -.23, 0., .014, -.165, -.12, 0., .022]])
@njit(**J)
def capsl(x, y, z): return smax(ell(x - .05, y + .03, abs(z) - .27, .36, .19, .15), y - .12 - .5 * (abs(z) - .2), .03)  # ішкі капсула: таламус пен ақ зат арасы
@njit(**J)
def sdf(x, y, z, p):
    if p == 0: return smax(cer(x, y, z), GAP - z, .012)
    if p == 1: d = min(cer(x, y, z), mid(x, y, z)); d = smin(d, pit(x, y, z), .008); return smax(d, z + GAP * .5, .006)
    if p == 2: return smax(low(x, y, z), GAP * .5 - z, .006)
    if p == 3: return smax(low(x, y, z), z + GAP * .5, .006)
    if p == 4: a = max(tri(x, y, z, 7) + .004, tri(x, y, z, 0) - .030); return smax(a, .010 - z, .01)
    b = smin(tri(x, y, z, 6), ell(x - .0, y + .125, z, .15, .05, .17), .04); c = cer(x, y, z)
    if y > .25 or y < -.45: c = smax(c, GAP * .4 - abs(z), .012)
    c = smin(c, capsl(x, y, z), .02); return smax(min(c, b), XC - x, .008)
BOX = {0: ((-1.08, -.62, -.01), (1.08, .90, .84), .0066, 47000), 1: ((-1.08, -.62, -.84), (1.08, .90, .01), .0066, 47000), 2: ((-.35, -1.42, -.01), (.86, .02, .66), .0056, 21000), 3: ((-.35, -1.42, -.66), (.86, .02, .01), .0056, 21000), 4: ((-1.1, -.65, .0), (1.1, .92, .86), .0052, 16000), 5: ((-.05, -.66, -.86), (1.08, .90, .86), .0078, 46000)}
NM = {10: 'front', 11: 'par', 12: 'temp', 13: 'occ', 14: 'ins', 20: 'Front', 21: 'Par', 22: 'Temp', 23: 'Occ', 24: 'Ins', 25: 'callosum', 26: 'thal', 27: 'hypo', 28: 'pituit', 29: 'fornix', 30: 'cb', 31: 'mid', 32: 'pons', 33: 'med', 34: 'cord', 40: 'Cb', 41: 'Mid', 42: 'Pons', 43: 'Med', 44: 'Cord', 4: 'RED', 5: 'slab'}

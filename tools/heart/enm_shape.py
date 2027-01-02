# Бездердің микроскоппен көрінетін ұлпасы (endo.js, ef): 0 қалқанша без көпіршіктері (фолликул), 1 Лангерганс аралшығы, 2 көз ұясы (сагитталь кесінді), 3 көз алмасы, 4 көз бұлшықеттері, 5 – ісінген бұлшықеттер
import numpy as np, math
from numba import njit
from kit import *
K = 2.; DIV = 1.; COST = 5.; NM = {0: 'foll', 1: 'isle', 2: 'orbit', 3: 'eye', 4: 'rect', 5: 'rectG'}; X1 = 1.2; Y0 = -.1; Y1 = 1.1; Z0 = -.5; Z1 = .8
BOX = {0: ((-.62, -.07, -.27), (.62, .58, .43), .0060, 56000), 1: ((-.62, -.07, -.27), (.62, .58, .43), .0060, 52000), 2: ((-.60, -.72, -.44), (1.06, .74, .06), .0068, 46000), 3: ((-.44, -.40, -.40), (.40, .40, .40), .0066, 9000), 4: ((-.35, -.44, -.14), (.94, .46, .14), .0060, 12000), 5: ((-.35, -.50, -.20), (.94, .52, .20), .0060, 12000)}
def drop(c, n, p): return (n[:, 2] < -.55) & (p < 3) | (n[:, 1] < -.7) & (p < 2) & (c[:, 1] < -.046)
@njit(**J)
def wor(x, y, z, sz):  # алдыңғы қатар кесінді бетінде; ең жақын және екінші, нөмірі
    i0 = int(math.floor(x)); j0 = int(math.floor(y)); k0 = int(math.floor(z + .5)); a = 9.; b = 9.; I = 0; ax = 0.; ay = 0.; az = 0.
    for i in range(i0 - 1, i0 + 2):
        for j in range(j0 - 1, j0 + 2):
            for k in range(max(0, k0 - 1), max(k0, 0) + 2):
                px = i + .5 * (j & 1) + .22 + .56 * h3(i + sz, j, k); py = j + .22 + .56 * h3(i + 71, j, k + sz); pz = k + (.6 * (h3(i, j + 37, k) - .5) if k else .05); d = (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2
                if d < a: b = a; a = d; I = i * 7919 + j * 104729 + k * 1299709; ax = px; ay = py; az = pz
                elif d < b: b = d
    return math.sqrt(a), math.sqrt(b), I, ax, ay, az
FF = 2.05
@njit(**J)
def fol(X, Y, Z):  # e – фолликул шетіне дейін (сахна өлшемі)
    w = .10 * (noise(X * 2.5, Y * 2.5, Z * 2.5) - .5); a, b, i, ax, ay, az = wor((X + w) * FF + .4, (Y - w) * FF + .15, (Z1 - Z) * FF, 0); e = .5 * (b * b - a * a) / max(.25, .5 * (a + b)) * .55 / FF; return min(e, (.56 - a) / FF), i, ax, ay, az
ST = .022; EP = .100  # дәнекер қабат, эпителий шекарасы
@njit(**J)
def capn(X, Y, Z):  # фолликул арасындағы қылтамыр
    q = min(abs(noise(X * 2.2 + 3, Y * 2.2, Z * 2.2) - .5), 9.); return q
IC = (.05, .50, .80)
@njit(**J)
def isl(X, Y, Z): return math.sqrt((X - IC[0]) ** 2 + ((Y - IC[1]) * 1.12) ** 2 + (Z - IC[2]) ** 2) - .50 - .05 * math.sin(3 * math.atan2(Y - IC[1], X) + 1.)
@njit(**J)
def aci(X, Y, Z): return wor(X * 4.6, Y * 4.6, (Z1 - Z) * 4.6, 5)
@njit(**J)
def icl(X, Y, Z): return wor(X * 8.2, Y * 8.2, (Z1 - Z) * 8.2, 9)
ICP = chain([[-.52, .30, .80, .05], [-.25, .42, .84, .055], [-.05, .30, .80, .05], [.20, .40, .84, .055], [.34, .62, .81, .05], [.60, .74, .80, .05]], 26); IC2 = chain([[-.20, .42, .84, .045], [-.16, .64, .82, .045], [.02, .78, .83, .045], [.10, 1.02, .80, .045]], 16); IC3 = chain([[.20, .40, .84, .045], [.28, .20, .82, .045], [.24, -.02, .80, .045]], 10); ICA = np.vstack([ICP, IC2, IC3])
@njit(**J)
def icap(X, Y, Z):
    d = 9.
    for i in range(len(ICA)): d = min(d, cap(X, Y, Z, ICA, i)[0])
    return d
# көз ұясы: x < 0 – алды; көз ортасы (0,0,0), радиусы .34
@njit(**J)
def orb(x, y, z):  # ұяның қуысы (теріс – ішінде)
    t = cl((x + .25) / 1.25, 0., 1.); r = .50 * (1 - t) ** .8 + .055; return math.sqrt((y - .02) ** 2 + (z * 1.05) ** 2) - r
RS = chain([[.94, .03, -.02, .030], [.66, .16, -.02, .050], [.34, .33, -.02, .056], [.10, .385, -.02, .034], [-.10, .355, -.02, .012]], 24); RI = chain([[.94, -.03, -.02, .030], [.66, -.14, -.02, .050], [.34, -.32, -.02, .056], [.10, -.375, -.02, .034], [-.10, -.345, -.02, .012]], 24); ON = chain([[1.0, .0, -.04, .050], [.66, .0, -.05, .052], [.30, -.01, -.05, .056]], 10)
RSG = RS.copy(); RIG = RI.copy()
for R in (RSG, RIG): R[:, 3] *= 1.9; R[:, 7] *= 1.9; R[-7:, 3] = RS[-7:, 3] * 1.2; R[-7:, 7] = RS[-7:, 7] * 1.2
@njit(**J)
def tu(x, y, z, S, k):
    d = 9.
    for i in range(len(S)): d = smin(d, cap(x, y, z, S, i)[0], k)
    return d
LU = chain([[-.20, .52, 0, .10], [-.36, .40, 0, .085], [-.43, .26, 0, .050], [-.445, .15, 0, .030]], 16); LL = chain([[-.20, -.52, 0, .10], [-.33, -.40, 0, .080], [-.40, -.28, 0, .050], [-.42, -.19, 0, .030]], 16)
@njit(**J)
def lid(x, y, z): r = math.sqrt(x * x + y * y + z * z); d = min(tu(x, y, 0., LU, .01), tu(x, y, 0., LL, .01)); s = abs(z); return max(d + .25 * s * s, .352 - r)
@njit(**J)
def sdf(x, y, z, p):
    X = x * K; Y = y * K; Z = z * K
    if p == 0:
        e, i, ax, ay, az = fol(X, Y, Z); f = .034 * ss(EP, EP + .030, e) - .008 * ss(ST + .01, ST + .03, e) * ss(EP, EP - .02, e); box = max(abs(X) - X1, Z0 - Z, Z - Z1, Y0 - Y, Y - Y1); return smax(box + f, -9., .01) / K
    if p == 1:
        box = max(abs(X) - X1, Z0 - Z, Z - Z1, Y0 - Y, Y - Y1); q = isl(X, Y, Z); c = icap(X, Y, Z)
        if q < 0: a, b, _i, _x, _y, _z = icl(X, Y, Z); f = -.022 * ss(.0, .5, b - a) + .004 - .012 * ss(0., -.08, q)
        else: a, b, _i, _x, _y, _z = aci(X, Y, Z); f = -.030 * ss(.0, .40, b - a) + .030 * ss(.16, .06, a) + .018 * ss(.04, .0, q)
        d = (box + f) * .8; return smax(smin(d, max(c, Z - Z1 - .03), .008), .030 - c if Z > Z1 - .004 else -9., .006) / K
    if p == 2:
        o = orb(x, y, z); bn = smax(-o, o - .15 - .10 * ss(.2, 1., x), .03); bn = smax(bn, -.18 + .06 * y - x, .05); a, b = worley(x * 17, y * 17, z * 17); tr = .024 * ss(.38, .18, a) * ss(.020, .034, min(o, .15 + .1 * ss(.2, 1., x) - o))
        cn = smax(bn, z + tr, .01); r = math.sqrt(x * x + y * y + z * z); u, v = worley(x * 11, y * 11, z * 11); ft = smax(smax(o + .012, .392 - r, .03), z + .050 + .034 * ss(.5, .0, v - u), .02) ; ft = smax(ft, -.02 - x, .03); ft = smax(ft, .012 - tu(x, y, z, ON, .005), .01)
        d = min(cn, ft, max(tu(x, y, z, ON, .005), z + .015)); return max(min(d, max(lid(x, y, z), z)), x - 1.0) * .85
    if p == 3: r = math.sqrt(x * x + y * y + z * z); c = math.sqrt((x + .155) ** 2 + y * y + z * z) - .222; return smin(r - .34, c, .02)
    S, R = (RS, RI) if p == 4 else (RSG, RIG); d = min(tu(x, y, z * .6, S, .01), tu(x, y, z * .6, R, .01)); return smax(d + .005 * math.sin(z * 190. + 2 * noise(x * 4, y * 4, z * 9)), .344 - math.sqrt(x * x + y * y + z * z), .006) * .85

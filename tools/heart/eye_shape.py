# Көз алмасы: 1 бірлік = 12 мм (радиусы), қасаң қабығы −x жақта, көру жүйкесі +x. Кесінді жазықтығы z = 0. Мөлдір бөліктері (қасаң қабық, бұршақ) eye3.js-те
import numpy as np, math
from numba import njit, prange
from kit import *
DIV = 1 / .42; RI = .890  # ішкі бетінің радиусы
NM = {0: 'shell', 1: 'iris', 2: 'front', 3: 'irisF', 4: 'zonule', 5: 'muscle'}
DSC = (-.27, .0); MAC = (.10, .0)  # көру дискісі мен сары дақ (бұрыш: y, −z)
def dr(u, v, r): return [r * math.cos(u) * math.cos(v), r * math.sin(u) * math.cos(v), -r * math.sin(v)]
def tree():
    g = np.random.default_rng(3); o = []
    def go(P, r0, r1, k, lv):
        Q = spline(np.array(P, float), 14 if lv < 2 else 7); n = len(Q)
        for i in range(n - 1): a, b = Q[i], Q[i + 1]; ra = r0 + (r1 - r0) * i / (n - 1); rb = r0 + (r1 - r0) * (i + 1) / (n - 1); o.append([*dr(a[0], a[1], RI - ra * .25), ra, *dr(b[0], b[1], RI - rb * .25), rb, k])
        if lv < 2:
            for i in range(2, n - 1, 2 if lv == 0 else 3):
                a = Q[i]; d = Q[i + 1] - Q[i]; d /= np.linalg.norm(d); s = 1 if (i // 2) % 2 else -1; e = np.array([-d[1], d[0]]) * s * .8 + d * .6; L = (.34 if lv == 0 else .16) * g.uniform(.7, 1.2); b = a + e * L * .5 + d * L * .1; c = a + e * L + d * L * .35 + g.normal(0, .02, 2)
                if c[1] < .02 or np.hypot(c[0] - MAC[0], c[1]) < .13: continue
                r = (r0 + (r1 - r0) * i / (n - 1)) * .62; go([a, b, c], r, .0028, k, lv + 1)
    D = DSC[0]
    go([(D + .01, .02), (D + .09, .20), (.06, .36), (.34, .44), (.72, .50)], .0155, .005, 0, 0); go([(D + .0, .03), (D + .05, .25), (.06, .45), (.34, .55), (.80, .66)], .0195, .006, 1, 0)
    go([(D - .02, .02), (D - .20, .16), (D - .48, .24), (D - .85, .26)], .0135, .004, 0, 0); go([(D - .03, .03), (D - .18, .26), (D - .42, .38), (D - .80, .46)], .0165, .005, 1, 0); go([(D, .03), (D - .05, .30), (D + .02, .62), (D + .1, .95)], .0125, .004, 0, 0)
    return np.array(o)
TR = tree(); BB = np.array([[min(s[j], s[j + 4]) - .06 for j in range(3)] + [max(s[j], s[j + 4]) + .06 for j in range(3)] for s in TR])
NV = chain([[.90, -.245, 0, .125], [1.02, -.275, 0, .128], [1.25, -.33, 0, .125], [1.62, -.37, 0, .122]], 10)
def mus(P, w): return chain([[*(np.array(p) * (.975 if i < 4 else 1)), r] for i, (p, r) in enumerate(zip(P, w))], 16)
MU = [mus([(-.50, .90, 0), (-.25, 1.03, 0), (.15, 1.085, 0), (.60, .98, 0), (1.10, .66, 0), (1.62, .24, 0)], [.03, .055, .075, .085, .08, .05]), mus([(-.45, -.92, 0), (-.20, -1.04, 0), (.15, -1.09, 0), (.60, -1.02, 0), (1.10, -.86, 0), (1.62, -.62, 0)], [.03, .055, .075, .085, .08, .05]), mus([(-.45, 0, -.92), (-.15, 0, -1.05), (.2, -.02, -1.09), (.65, -.08, -.98), (1.15, -.17, -.62), (1.62, -.27, -.25)], [.03, .055, .075, .085, .08, .05])]
BOX = {0: ((-.96, -1.06, -1.06), (1.60, 1.06, .01), .0078, 40000), 1: ((-.90, -.60, -.60), (-.66, .60, .006), .0040, 13000), 2: ((-.96, -1.06, -.01), (1.60, 1.06, 1.06), .0090, 18000), 3: ((-.90, -.60, -.006), (-.66, .60, .60), .0040, 13000), 4: ((-.76, -.56, -.56), (-.48, .56, .0), .0036, 12000), 5: ((-.60, -1.24, -1.26), (1.60, 1.24, .34), .0095, 9000)}
@njit(**J)
def vessel(x, y, z):
    d = 9.; k = -1
    for i in range(len(TR)):
        if x < BB[i, 0] or y < BB[i, 1] or z < BB[i, 2] or x > BB[i, 3] or y > BB[i, 4] or z > BB[i, 5]: continue
        q = cap(x, y, z, TR, i)[0]
        if q < d: d = q; k = int(TR[i, 8])
    return d, k
@njit(**J)
def nerve(x, y, z):
    d = 9.
    for i in range(len(NV)): d = min(d, cap(x, y, z, NV, i)[0])
    return d
@njit(**J)
def proc(x, r, a):  # кірпікше дененің өсінділері
    w = math.cos(a * 70 + 1.2 * noise(a * 9, 2., 1.)); px = x + .64; py = r - .525; return math.sqrt((px * .62) ** 2 + py * py) - .046 - .020 * w
@njit(**J)
def cilb(x, r):
    bx = .30; by = .25; px = x + .745; py = r - .545; h = cl((px * bx + py * by) / (bx * bx + by * by), 0., 1.); return math.sqrt((px - bx * h) ** 2 + (py - by * h) ** 2) - (.075 * (1 - h) + .012 * h)
@njit(**J)
def shell(x, y, z):
    r = math.sqrt(x * x + y * y + z * z); rho = math.sqrt(y * y + z * z); u = r - 1. + .006 * (fbm(x * 3, y * 3, z * 3, 2) - .5); n = nerve(x, y, z)
    e = smin(u, n, .07); ri = RI - .0; dx = x / (r + 1e-9) * .9640; dy = y / (r + 1e-9); dz = z / (r + 1e-9); q = math.sqrt((x / (r + 1e-9) - .9638) ** 2 + (dy + .2667) ** 2 + dz * dz); ri += .035 * ss(.075, .0, q) - .012 * ss(.16, .09, q) * ss(.05, .09, q); m = math.sqrt((x / (r + 1e-9) - .995) ** 2 + (dy - .0998) ** 2 + dz * dz); ri += .014 * ss(.07, .0, m)
    d = smax(e, ri - r, .012); d = smax(d, .635 - math.sqrt((x + .46) ** 2 + rho * rho) if x < -.55 else -9., .02)
    if x < -.2: a = math.atan2(z, y); c = smin(cilb(x, rho), proc(x, rho, a), .03); d = smin(d, smax(c, r - .96, .01), .02)
    return d
@njit(**J)
def irs(x, y, z):
    rho = math.sqrt(y * y + z * z); a = math.atan2(z, y); t = cl((rho - .165) / .335, 0., 1.); xc = -.755 - .050 * (1 - t) * ss(.0, .12, t + .05); f = noise(a * 26 + 2 * noise(rho * 9, a * 3, 1.), rho * 5, 3.) * .6 + .4 * noise(a * 60, rho * 9, 7.); th = .013 + .010 * f + .009 * ss(.10, .0, abs(t - .27)) + .004 * math.cos(rho * 130) * ss(.5, .9, t)
    cr = ss(.60, .78, noise(a * 7 + 3, rho * 11, 9.)) * ss(.25, .40, t) * ss(.95, .6, t); th -= .010 * cr; d = smax(abs(x - xc) - th, rho - .535, .01); return smax(d, .165 + .006 * noise(a * 40, 1., 1.) - rho, .012)
@njit(**J)
def zon(x, y, z):
    rho = math.sqrt(y * y + z * z); a = math.atan2(z, y); N = 84.; k = a * N / 6.2831853; i = math.floor(k); f = (k - i - .5) * 6.2831853 / N * rho; s = 1 if int(i) % 2 else -1; ax = -.600 + .045 * s; ay = .365; bx = -.655 + .02 * s; by = .485; ux = bx - ax; uy = by - ay; h = cl(((x - ax) * ux + (rho - ay) * uy) / (ux * ux + uy * uy), 0., 1.); return math.sqrt((x - ax - ux * h) ** 2 + (rho - ay - uy * h) ** 2 + f * f) - .0042 - .003 * ss(.8, 1., h)
MU0, MU1, MU2 = MU
@njit(**J)
def strap(x, y, z):  # көз қимылдататын тік бұлшықеттер: жалпақ таспа
    d = 9.
    for k in range(3):
        S = MU0 if k == 0 else MU1 if k == 1 else MU2
        for i in range(len(S)):
            w = z if k < 2 else y - (S[i, 1] + S[i, 5]) * .5; t = .20 * ss(1.9, .9, x) + .02; q = math.copysign(max(0., abs(w) - t), w)
            g = cap(x, y if k < 2 else (S[i, 1] + S[i, 5]) * .5 + q, q if k < 2 else z, S, i)[0]; d = min(d, g)
    return d + .018
@njit(**J)
def sdf(x, y, z, p):
    if p == 0:
        d = shell(x, y, z); r = math.sqrt(x * x + y * y + z * z)
        if x > -.3 and abs(r - RI) < .05: d = smin(d, vessel(x, y, z)[0], .006)
        return smax(smax(d, z, .006), x - 1.57, .01)
    if p == 1: return smax(irs(x, y, z) * .8, z, .003)
    if p == 2: return smax(smax(shell(x, y, z), -z, .006), x - 1.57, .01)
    if p == 3: return smax(irs(x, y, z) * .8, -z, .003)
    if p == 4: return smax(zon(x, y, z), z + .012, .003)
    d = smax(strap(x, y, z), x - 1.57, .02); return max(d, 1.004 - math.sqrt(x * x + y * y + z * z))

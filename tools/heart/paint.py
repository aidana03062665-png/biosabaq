# Түсі мен ұсақ бедері: нүктенің орнына қарай (кесінді, қуыс, сырты, май, тамырлар)
import numpy as np, math
from numba import njit, prange
from kit import *
from shape import *
@njit(**J)
def mixc(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)
@njit(**J)
def fas(x, y):  # кесіндідегі бұлшықет шоғырлары: қабырғаны бойлай созылған
    r = math.sqrt((x - .05) ** 2 + (y + .35) ** 2); a = math.atan2(y + .35, x - .05); w = fbm(x * 4, y * 4, 3., 2) * 1.2; k = ss(.18, .42, r)
    a1, b1 = worley(r * 32 + w * 1.5, a * 5.0 * (.5 + r) + w, 2.); a2, b2 = worley(x * 7 + w, y * 32 + w * 2 + x * 10, 5.)
    return (b1 - a1) * k + (b2 - a2) * (1 - k), a1 * k + a2 * (1 - k)
@njit(**J)
def veins(x, y, z, f, s):  # тармақталған майда тамыр: шудың нөл сызығы
    w = fbm(x * f * .7, y * f * .7, z * f * .7, 2) * 1.6; n = noise(x * f + w, y * f + w, z * f + s); m = noise(x * f * 2.1 + w * 2, y * f * 2.1 + s, z * f * 2.1 + w); return max(1 - abs(n - .5) / .035, .7 * (1 - abs(m - .5) / .05) * ss(.45, .6, noise(x * 3, y * 3, z * 3 + s)), 0.)
@njit(**J)
def hgt(x, y, z, p, cut):
    if p in (0, 4):
        if cut > .5:
            b, a = fas(x, y); return (.0016 + .0022 * noise(x * 6, y * 6, 3.)) * ss(.0, .40, b) + .0014 * noise(x * 90, y * 90, 1.) + .0010 * noise(x * 190, y * 190, 4.)
        o = outer(x, y, z)
        if o > -.06: return .0022 * fbm(x * 30, y * 30, z * 30, 3) + .0030 * veins(x, y, z, 4.5, 3.)
        t = ss(.05, -.15, y); w = fbm(x * 5, y * 5, z * 5, 2); return t * .0045 * (1 - abs(2 * noise(x * 46 + w * 7, y * 9, z * 46 + w * 5) - 1)) + .0020 * fbm(x * 36, y * 30, z * 36, 2)
    if p == 1: return .0016 * noise(x * 60, y * 14, z * 60) + .0010 * noise(x * 120, y * 120, z * 120)
    return .0024 * veins(x, y, z, 5.5, 8.) + .0016 * fbm(x * 40, y * 40, z * 40, 2)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, cut):
    F = fbm(x * 7, y * 7, z * 7, 3); g = fbm(x * 40, y * 40, z * 40, 2)
    iv = (.86, .78, .68); fat = (.80, .66, .45)
    if p == 1:
        c = mixc((.84, .76, .67), (.93, .89, .82), ss(.06, -.12, y)); c = mixc(c, (.74, .46, .40), .55 * ss(.055, .105, y) + .5 * ss(-.28, -.37, y)); return mixc(c, (.72, .50, .44), .35 * ss(.5, .75, F))
    if p in (2, 3):
        cu = cusp(x, y, z, AXV[p - 2]); S = AO if p == 2 else PA
        if cu < .006 and tubes(x, y, z, S, .01) < -.012: return mixc((.90, .84, .76), (.78, .58, .52), .5 * ss(.45, .75, F))
        t = tubes(x, y, z, S, .01); b = tubes(x, y, z, AOB if p == 2 else PAB, .01); d = smin(t, b, .04); wl = .040 if p == 2 else .030; inn = ss(-.3 * wl, -.8 * wl, min(d, max(t, b) if max(t, b) < 0 else d))
        v = veins(x, y, z, 5.5, 8.); v2 = veins(x + 3, y, z, 8., 2.)
        if p == 2: c = mixc((.47, .17, .14), (.60, .32, .26), F); c = mixc(c, (.32, .07, .07), .50 * v); c = mixc(c, (.74, .54, .45), .45 * ss(.48, .75, F + .2 * (g - .5))); return mixc(c, mixc((.84, .66, .55), (.70, .40, .34), F), inn)
        c = mixc((.29, .35, .43), (.47, .50, .53), F); c = mixc(c, (.17, .21, .34), .50 * v); c = mixc(c, (.46, .20, .19), .38 * v2); c = mixc(c, (.62, .58, .54), .35 * ss(.5, .75, F + .2 * (g - .5))); return mixc(c, mixc((.74, .66, .62), (.56, .50, .54), F), inn)
    o = outer(x, y, z); rv, lv = vent(x, y, z); ra, la = atr(x, y, z); sv = min(tubes(x, y, z, SVC, 0.), tubes(x, y, z, IVC, 0.)); pv = tubes(x, y, z, PVN, 0.)
    if min(sv, pv) < .02 and o > .01:
        t = ss(.0, .09, o)
        if sv < pv:
            c = mixc((.29, .35, .43), (.47, .50, .53), F); c = mixc(c, (.17, .21, .34), .45 * veins(x, y, z, 6., 1.)); c = mixc(c, (.66, .56, .55), ss(-.012, -.028, sv))
        else: c = mixc((.48, .18, .15), (.60, .32, .27), F); c = mixc(c, (.38, .08, .08), .5 * veins(x, y, z, 7., 1.)); c = mixc(c, (.80, .58, .50), ss(-.008, -.02, pv))
        return mixc(mixc((.62, .33, .28), fat, .5 * ss(.4, .6, F)), c, t)
    if cut > .5:
        b, a = fas(x, y); at = ss(.08, .22, y); c = mixc((.44, .17, .16), (.58, .29, .26), ss(.05, .45, b) * .55 + .45 * F); c = mixc(c, (.32, .09, .09), .50 * ss(.12, .0, b)); c = mixc(c, (.80, .58, .52), .55 * ss(.62, .78, noise(x * 16, y * 16, 8.)) * ss(.16, .02, b))
        c = mixc(c, (.70, .40, .35), .55 * at); e = min(min(rv, lv), min(ra, la)); q = math.exp(-((x + .02) / .16) ** 2 - ((y - .13) / .10) ** 2); c = mixc(c, iv, .75 * ss(.25, .75, q + .25 * (F - .5)))
        gv = math.exp(-((y - .06) / .13) ** 2) * ss(.55, .85, abs(x)); ft = .012 + .045 * ss(.35, .7, noise(x * 5, y * 5, 2.)) + .09 * gv
        c = mixc(c, mixc((.80, .71, .56), (.64, .50, .36), ss(.25, .05, b) * .5 + .4 * g), ss(ft + .010, ft - .004, -o)); c = mixc(c, (.84, .66, .58), .7 * ss(.020, .004, e)); return c
    if o > -.045:
        c = mixc((.42, .16, .15), (.57, .30, .26), F); gv = math.exp(-((y - .06) / .11) ** 2); f = ss(.50, .62, fbm(x * 3.3, y * 3.3, z * 3.3, 3) + .32 * gv); c = mixc(c, mixc((.78, .67, .50), (.64, .50, .34), g), .85 * f); v = veins(x, y, z, 4.5, 3.); return mixc(c, (.45, .07, .07) if noise(x * 2, y * 2, z * 2 + 7) > .5 else (.22, .24, .42), .8 * v)
    if y > .10:
        c = mixc((.62, .34, .30), (.76, .52, .45), F) if x < 0 else mixc((.70, .44, .38), (.82, .62, .54), F); c = mixc(c, (.48, .12, .12), .30 * veins(x, y, z, 6., 4.)); return mixc(c, iv, .25 * ss(.6, .8, g))
    c = mixc((.42, .15, .15), (.58, .30, .27), F); w = fbm(x * 5, y * 5, z * 5, 2); s = 1 - abs(2 * noise(x * 46 + w * 7, y * 9, z * 46 + w * 5) - 1); c = mixc(c, (.76, .50, .45), .35 * s * s); pa = tubes(x, y, z, PAP, .02)
    if pa < .012: k = ss(-.52, -.36, y); c = mixc(c, mixc((.66, .32, .29), (.84, .66, .57), k), .5 + .45 * k); c = mixc(c, (.50, .10, .10), .35 * veins(x, y, z, 9., 6.))
    return mixc(c, (.80, .62, .55), .45 * ss(.0, .10, y))
@njit(parallel=True, fastmath=True)
def shade(P, N, part, ALL, k):  # ALL[i] – көлеңке түсіретін бөліктер
    n = len(P); C = np.zeros((n, 3), np.float32); M = np.zeros((n, 3), np.float32)
    for i in prange(n):
        x, y, z = P[i, 0], P[i, 1], P[i, 2]; p = part[i]; e = .003
        gx = sdf(x + e, y, z, p) - sdf(x - e, y, z, p); gy = sdf(x, y + e, z, p) - sdf(x, y - e, z, p); gz = sdf(x, y, z + e, p) - sdf(x, y, z - e, p); l = math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; gx /= l; gy /= l; gz /= l
        if gx * N[i, 0] + gy * N[i, 1] + gz * N[i, 2] < .2: gx, gy, gz = N[i, 0], N[i, 1], N[i, 2]
        cut = 1. if p in (0, 4) and z > -.016 and gz > .72 and outer(x, y, z) < .0 else 0.; e = .0018; h = hgt(x, y, z, p, cut); hx = (hgt(x + e, y, z, p, cut) - h) / e; hy = (hgt(x, y + e, z, p, cut) - h) / e; hz = (hgt(x, y, z + e, p, cut) - h) / e; d = hx * gx + hy * gy + hz * gz
        a = gx - k * (hx - d * gx); b = gy - k * (hy - d * gy); c = gz - k * (hz - d * gz); l = math.sqrt(a * a + b * b + c * c); M[i] = (a / l, b / l, c / l)
        ao = 0.; w = 1.; s = 0.
        for q in range(5):
            r = .012 * 2.1 ** q; m = 9.
            for t in range(len(ALL)):
                if ALL[t] == p or ALL[t] < 2: m = min(m, sdf(x + gx * r, y + gy * r, z + gz * r, ALL[t]))
            ao += w * max(0., r - m) / r; s += w; w *= .85
        ao = cl(1 - ao / s * 1.05, 0., 1.); u = col(x, y, z, gx, gy, gz, p, cut); f = .34 + .66 * ao
        C[i] = (u[0] * (f ** .75), u[1] * f ** 1.25, u[2] * f ** 1.2)
    return C, M

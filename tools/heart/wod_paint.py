import numpy as np, math
from numba import njit
from kit import *
from wod_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def zone(r): return 4 if r < .06 else 0 if r < .7405 else 2 if r < .774 else 1 if r < .8635 else 3
@njit(**J)
def onbark(x, y, z): r, a = rad(x, z); return 1. if r > outr(x, y, z) - .012 and r > .876 else 0.
@njit(**J)
def pore(x, y, z, r):  # көктемгі ірі түтіктер
    i, t = ring(r, x, z); w = .010 * noise(y * 5, x * 4, z * 4); a, b = worley((x + w) * 62, y * .9, (z + w) * 62); return ss(.34, .24, a) * ss(.50, .25, t) * ss(.0, .05, t + .02) * ss(.065, .09, r), t
@njit(**J)
def rayk(x, y, z, r, a):
    n = a * 26 / 1.; i = math.floor(n); f = abs(n - i - .5 - .25 * (h3(int(i), 1, 1) - .5)) / 26 * r; w = .0015 + .0017 * h3(int(i), 2, 2); return ss(w + .002, w, f) * ss(.38, .46, noise(i * 7.3, y * 5.5, r * 2.)) * ss(h3(int(i), 4, 4) * .5, h3(int(i), 4, 4) * .5 + .05, r)
@njit(**J)
def hgt(x, y, z, p, c):
    N = noise(x * 90, y * 90, z * 90)
    if p == 1: return .0010 * N + .0008 * noise(x * 40, y * 160, z * 40)
    r, a = rad(x, z); k = zone(r)
    if k == 0: q, t = pore(x, y, z, r); return -.0060 * q + .0022 * rayk(x, y, z, r, a) + .0020 * noise(x * 90, y * 5, z * 90) + .0016 * t ** 3 - .0008 * N
    if k == 4: u, v = worley(x * 60, y * 60, z * 60); return .004 * ss(0., .3, v - u)
    if k == 2: return .0012 * noise(x * 60, y * 10, z * 60)
    if k == 1: return .0040 * noise(a * 46, y * 4 + 2 * noise(a * 8, y * 3, 1.), r * 90) + .0010 * N
    return .0100 * (fbm(x * 22, y * 16, z * 22, 3) - .5) + .0030 * noise(a * 30, y * 46, r * 40)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 4, y * 4, z * 4, 3); S = noise(x * 70, y * 70, z * 70); S2 = noise(x * 170, y * 170, z * 170)
    if p == 1:
        e, k, n, yh, wl = cell(x, z, y); h = h3(n, 7, 7); yw = ywall(y, n, yh) if yh < 2 else 9.; face = (y > .334) or (z > .344); wall = min(e - wl, yw - wl) < .002; dp = ss(.0, .09, min(.34 - y, .35 - z))
        if k == 0: w = mixc((.50, .33, .21), (.70, .50, .34), .5 * h + .5 * S); q = mixc((.42, .27, .17), (.58, .40, .26), h)
        elif k in (2, 3, 4): w = mixc((.78, .64, .44), (.90, .78, .58), S); q = mixc((.56, .58, .34), (.74, .72, .46), .5 * h + .5 * F) if k == 4 else mixc((.58, .46, .58), (.72, .58, .68), S) if k == 3 else mixc((.80, .66, .46), (.90, .78, .58), S)
        elif k == 5: w = mixc((.80, .60, .44), (.90, .74, .56), S); q = (.50, .32, .22)
        elif k == 6: w = mixc((.66, .74, .48), (.80, .86, .62), S); q = mixc((.44, .58, .34), (.60, .72, .46), .5 * h + .5 * S)
        elif k == 8: w = mixc((.78, .62, .40), (.90, .76, .54), S); q = mixc((.72, .60, .38), (.84, .74, .50), .5 * h + .5 * S)
        else: w = mixc((.74, .53, .33), (.88, .70, .48), .5 * S + .5 * F); q = mixc((.52, .33, .19), (.66, .45, .27), .4 * h + .6 * S)
        if k == 7 and .60 < x < .755: w = mixc(w, (.58, .37, .21), .5)
        if wall and face: o = w; o = mixc(o, (.60, .40, .24) if k in (0, 5, 7, 1) else (.72, .60, .42), .5 * ss(.0022, .0005, e)); return o
        o = mixc(mixc(q, w, .35), (.20, .12, .07), .62 * dp) if k in (0, 1, 5, 7, 2) else q
        if k == 1: a_, b_ = worley(x * 42 + z * 42, y * 62, 2.); o = mixc(o, (.34, .20, .11), .7 * ss(.24, .14, a_) * ss(.02, .06, e + .05))
        if k in (4, 6, 8, 3) and dp < .5:
            a_, b_ = worley(x * (26 if k != 6 else 40), y * 6 + n, z * 14); 
            if k in (4, 6, 3): o = mixc(o, mixc((.38, .28, .46), (.56, .43, .60), S2), .85 * ss(.20, .14, a_))
            g, l = worley(x * 60, y * 60, z * 60); o = mixc(o, (.95, .93, .84) if k == 8 else (.44, .56, .30), (.7 if k != 6 else .25) * ss(.26, .16, g))
        if k == 2 and yw < .012: o = mixc((.72, .48, .34), (.86, .64, .48), S); a_, b_ = worley(x * 90, 1., z * 90); o = mixc(o, (.30, .17, .11), .8 * ss(.30, .20, a_))
        return o
    r, a = rad(x, z); k = zone(r); ob = onbark(x, y, z)
    for i in range(len(LE)):
        t = wa(a, LE[i, 0], LE[i, 2]); 
        if ob > .5 and t < .01 and abs(y - LE[i, 1]) < LE[i, 3] + .012 and r > .9: return mixc((.60, .46, .33), (.82, .68, .52), .5 * S + .5 * S2)
    if k == 0:
        q, t = pore(x, y, z, r); o = mixc((.90, .76, .54), (.80, .61, .39), ss(.1, .8, t) * .8 + .2 * F); o = mixc(o, (.50, .31, .17), .85 * ss(.72, .97, t)); o = mixc(o, (.58, .38, .23), .32 * ss(.44, .10, r)); o = mixc(o, (.40, .25, .14), .28 * ss(.5, .8, noise(x * 110, y * 3, z * 110))); o = mixc(o, (.30, .17, .09), .88 * q); return mixc(o, (.95, .83, .62), .6 * rayk(x, y, z, r, a))
    if k == 4: u, v = worley(x * 60, y * 60, z * 60); return mixc((.56, .40, .26), (.86, .74, .55), ss(.0, .3, v - u))
    if k == 2: return mixc((.72, .72, .48), (.87, .86, .64), .5 * F + .5 * S)
    if k == 1:
        g = noise(a * 46, y * 4 + 2 * noise(a * 8, y * 3, 1.), r * 90); o = mixc((.62, .38, .24), (.86, .62, .42), .65 * g + .35 * F); b = .5 + .5 * math.sin(r * 420 + 4 * noise(a * 20, y * 3, 1.)); o = mixc(o, (.94, .80, .60), .35 * b); return mixc(o, (.93, .80, .60), .6 * rayk(x, y, z, r, a))
    if ob > .5:
        h = bark(a, y); o = mixc((.34, .24, .17), (.60, .48, .37), h * (.55 + .45 * F)); o = mixc(o, (.20, .13, .09), .7 * ss(.45, .05, h)); o = mixc(o, (.66, .62, .54), .5 * ss(.56, .70, fbm(x * 6 + 4, y * 6, z * 6, 3)) * h); return mixc(o, (.44, .50, .30), .45 * ss(.60, .74, fbm(x * 5, y * 5 + 9, z * 5, 3)) * h)
    b = .5 + .5 * math.sin(r * 300 + 5 * noise(a * 12, y * 4, 1.)); return mixc(mixc((.40, .26, .17), (.64, .45, .30), .6 * b + .4 * S), (.24, .15, .10), .4 * ss(.5, .75, noise(x * 30, y * 30, z * 30)))
def split(c, n, p):
    x, y, z = c[:, 0], c[:, 1], c[:, 2]; q = p.copy(); r = np.array([rad(float(i), float(j))[0] for i, j in zip(x, z)]); m = p == 0; rr = r - .004 * 0
    q[m & (rr >= .06)] = 0; q[m & (rr < .06)] = 4; q[m & (rr > .7405)] = 2; q[m & (rr > .774)] = 1; q[m & (rr > .8635)] = 3
    m = p == 1; q[m] = 13; q[m & (x < .13)] = 12; q[m & (x < -.02)] = 11; q[m & (x < -.66)] = 10; return q
shade = mk_shade(sdf, col, hgt, iscut, True, (1.1, .95, 1.1))

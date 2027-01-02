import numpy as np, math
from numba import njit
from kit import *
from hyd_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; N = noise(x * 150, y * 150, z * 150); M = noise(x * 70, y * 70, z * 70); return .0014 * M + .0008 * N
@njit(**J)
def nemc(u, v, S):  # түйгіш капсула: ақшыл сопақ, іші бұрандалы
    r = math.hypot(u, v * .62)
    if r > 1: return 0.
    return 1. if r > .72 else .55 + .35 * math.sin(v * 9 + 2 * u)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; S = noise(x * 110, y * 110, z * 110); S2 = noise(x * 240, y * 240, z * 240); F = fbm(X * 3, Y * 3, Z * 3, 3)
    if p == 0:
        t, W, s, h = dep(X, Y, Z)
        if bt(X, Y, Z) < .012: a, b = worley(X * 20, Y * 20, Z * 20); return mixc(mixc((.66, .58, .38), (.80, .73, .52), .6 * F + .4 * S), (.92, .88, .72), .8 * ss(.34, .2, a))
        if Z < zc(X, Y) - .03 and t < .05 or t < .012:  # сыртқы беті
            a, b = worley(X * 11, Y * 11, Z * 11); q = mixc((.58, .53, .33), (.78, .71, .49), .5 * F + .3 * S + .2 * S2); q = mixc(q, (.36, .31, .20), .6 * ss(.12, .0, b - a)); q = mixc(q, (.48, .38, .36), .45 * ss(.22, .12, a)); a, b = worley(X * 23, Y * 23, Z * 23 + 4); return mixc(q, (.91, .87, .70), .75 * ss(.26, .15, a) * ss(-1.9, -1.2, Y))
        q = t / W
        if q < .37:
            f, i = cells(s + .012 * math.sin(q * 14), 15., 1); e = min(f, 1 - f); v = q / .37; g = h3(i, 3, 3); r = mixc((.74, .65, .44), (.89, .82, .62), .4 * F + .35 * S + .25 * S2); r = mixc(r, (.60, .50, .34), .35 * ss(.75, 1., v))
            if g > .62: m = nemc((f - .5) / .26, (v - .34) / .26, S); r = mixc(r, (.95, .93, .84), m)
            k = .62 if g > .62 else .46; u = math.hypot((f - .5) / .25, (v - k - .1 * g) / .17); r = mixc(r, mixc((.44, .32, .48), (.60, .48, .62), S), ss(1.08, .92, u)); r = mixc(r, (.28, .18, .32), ss(.42, .3, u))
            u = math.hypot(e / .14, (v - .88) / .09); r = mixc(r, (.40, .29, .44), .8 * ss(1.1, .9, u)); return mixc(r, (.46, .37, .24), .8 * ss(.07, .02, e) * ss(.95, .8, v))
        if q < .45: return mixc((.84, .82, .76), (.95, .94, .90), .5 * noise(s * 20, q * 60, 1.) + .5 * S)
        if Z < zc(X, Y) - .035 or t > W * 1.02:  # ішкі беті
            a, b = worley(X * 8, Y * 8, Z * 8); q = mixc((.33, .31, .18), (.48, .44, .27), .5 * F + .5 * S); q = mixc(q, (.20, .18, .11), .6 * ss(.14, .0, b - a)); return mixc(q, (.72, .66, .42), .5 * ss(.30, .15, a))
        f, i = cells(s + .02 * math.sin(q * 9 + s * 5), 7.5, 2); e = min(f, 1 - f); v = (q - .45) / .55; g = h3(i, 5, 1)
        if g < .28:  # безді жасуша
            r = mixc((.58, .42, .34), (.72, .56, .44), .5 * F + .5 * S); a, b = worley(s * 46, q * 15, 2.); r = mixc(r, mixc((.40, .24, .24), (.56, .36, .32), h3(int(b * 60), 1, 1)), .85 * ss(.40, .26, a) * ss(.25, .45, v))
        else:
            r = mixc((.60, .58, .36), (.78, .74, .50), .4 * F + .35 * S + .25 * S2); a, b = worley(s * 21, q * 7, 6.); k = h3(int(b * 60), 2, 1); r = mixc(r, mixc((.80, .79, .62), (.42, .48, .24), k), .85 * ss(.36, .24, a) * ss(.22, .4, v))
        u = math.hypot((f - .5) / .20, (v - .17) / .13); r = mixc(r, mixc((.44, .32, .48), (.60, .48, .62), S), ss(1.08, .92, u)); r = mixc(r, (.28, .18, .32), ss(.42, .3, u)); return mixc(r, (.30, .26, .14), .8 * ss(.05, .015, e))
    if p == 1:
        a = math.atan2(Z, X); A, B = worley(a * 1.6, Y * 15, 2.); q = mixc((.60, .55, .36), (.80, .74, .53), .5 * F + .3 * S + .2 * S2); a, b = worley(X * 24, Y * 24, Z * 24); q = mixc(q, (.44, .37, .24), .5 * ss(.12, .0, b - a)); q = mixc(q, (.86, .80, .62), .7 * ss(.44, .24, A)); a, b = worley(X * 40, Y * 40, Z * 40); return mixc(q, (.96, .94, .84), .9 * ss(.36, .22, a) * ss(.46, .34, A))
    if p == 3:
        t = skx(X, Y, Z)
        if t < .15:
            l = math.sin(t * 190 + 3 * noise(Y * 4, Z * 4, 2.)); q = mixc((.60, .44, .24), (.80, .66, .42), .5 + .3 * l + .2 * S); q = mixc(q, (.46, .31, .16), .7 * ss(.03, .012, t)) if Z > -.09 else mixc((.50, .36, .20), (.72, .57, .36), .6 * F + .4 * S); return mixc(q, (.36, .25, .14), .6 * ss(.07, .02, abs(noise(Y * 2.6, Z * 2.6, 8.) - .5))) if Z < -.09 else q
        if t < .34:
            f, i = cells(Y + .02 * math.sin(t * 20), 6., 4); q = mixc((.78, .60, .54), (.92, .78, .70), .4 * F + .35 * S + .25 * S2); u = math.hypot((f - .5) / .24, (t - .245) / .062); q = mixc(q, mixc((.44, .32, .48), (.62, .50, .64), S), ss(1.08, .92, u)); q = mixc(q, (.28, .18, .32), ss(.42, .3, u)); return mixc(q, (.50, .32, .30), .75 * ss(.06, .02, min(f, 1 - f)))
        if t < .365: return mixc((.80, .72, .62), (.92, .86, .78), S)
        w = Y * 9 + 46 * t + 1.5 * noise(Y * 3, t * 3, 2.); q = mixc((.52, .26, .24), (.76, .48, .42), .5 + .35 * math.sin(w) + .15 * S); return mixc(q, (.86, .64, .56), .35 * ss(.6, .95, math.sin(Y * 90 + 3 * S)))
    n = nucE(X, Y, Z); k = capE(X, Y, Z)
    if n < .012: a, b = worley(X * 14, Y * 14, Z * 14); return mixc(mixc((.56, .44, .60), (.74, .63, .76), .5 * S + .5 * F), (.32, .21, .38), .8 * ss(.42, .24, a))
    if k < .012 and k > -.075: return mixc((.80, .74, .58), (.95, .92, .80), .5 * S + .5 * noise(X * 5, Y * 26, Z * 26))
    o = ell(X, Y, Z, 1.16, .80, .70)
    if o > -.035 or Z < .0: q = mixc((.60, .54, .36), (.80, .74, .53), .5 * F + .3 * S + .2 * S2); return q
    if o > -.065: return mixc((.52, .42, .28), (.62, .52, .36), S)
    q = mixc((.74, .66, .47), (.88, .81, .62), .5 * F + .3 * S + .2 * S2); a, b = worley(X * 9, Y * 9, Z * 9); q = mixc(q, mixc((.58, .40, .28), (.66, .62, .42), h3(int(b * 70), 1, 2)), .85 * ss(.38, .24, a)); a, b = worley(X * 24, Y * 24, Z * 24); return mixc(q, (.48, .36, .30), .6 * ss(.26, .16, a))
def split(c, n, p):
    q = p.copy(); c = c.astype(float) * 2
    for i, (x, y, z) in enumerate(c):
        if p[i] == 0: t, W, s, h = dep(x, y, z); k = t / W; q[i] = 3 if h > .6 or bt(x, y, z) < .02 else 0 if k < .37 else 1 if k < .45 else 2
        elif p[i] == 1: q[i] = 10
        elif p[i] == 3: q[i] = 30
        else: q[i] = 22 if nucE(x, y, z) < .014 else 21 if -.08 < capE(x, y, z) < .014 else 20
    return q
shade = mk_shade(sdf, col, hgt, iscut, True, (.9, .9, .9))

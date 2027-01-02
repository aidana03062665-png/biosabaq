import numpy as np, math
from numba import njit
from kit import *
from rts_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .6 else 0.
@njit(**J)
def hgt(x, y, z, p, c): return (.0022 if p == 4 else .0008) * noise(x * 140, y * 140, z * 140) + (.0016 if p == 4 else .0004) * noise(x * 320, y * 320, z * 320)
@njit(**J)
def nuk(q, n, S2): w = mixc(mixc((.42, .32, .44), (.62, .52, .62), S2), (.28, .18, .34), .7 * ss(.80, .96, n)); w = mixc(w, (.26, .14, .32), ss(.42, .30, n)); return mixc(q, w, ss(1.06, .95, n))
@njit(**J)
def wood(X, Y, Z, S, F): return mixc((.56, .39, .22), (.78, .60, .38), .5 * F + .5 * noise(X * 30, Y * 3, Z * 30) * S * 2)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    k = K if p < 3 else KH; X = x * k; Y = y * k; Z = z * k; F = fbm(X * 3, Y * 3, Z * 3, 3); S = noise(x * 150, y * 150, z * 150); S2 = noise(x * 320, y * 320, z * 320)
    if p == 0:
        r = math.hypot(X, Z); R = rr(Y)
        if Z < -.02 and r > R - .05 and xl(X, Y, Z)[0] > .02:
            a = math.atan2(Z, X) * 5.1; ai = math.floor(a); T_ = sy(Y) / .85 + h3(int(ai), 8, 1) * 3; j = math.floor(T_); eo = min(min(a - ai, 1 - a + ai) * .18, min(T_ - j, 1 - T_ + j) * hh(Y)); q = mixc((.70, .60, .40), (.90, .83, .63), .5 * F + .3 * S + .3 * h3(int(ai), int(j), 2)); return mixc(q, (.50, .40, .24), .75 * ss(.03, .006, eo))
        m, n = xl(X, Y, Z)
        if m < .012: q = mixc((.50, .33, .18), (.70, .51, .31), .5 * S + .5 * F); return mixc(q, mixc((.74, .56, .34), (.91, .76, .53), S), ss(.022, .012, spir(Y, X, n)))
        e, i, j, u, v, h = file_(X, Y); e = min(e, R - abs(X) - .004); A = abs(X) / max(R, .05); rc = h3(i, j, 7); k_ = ss(.13, .30, h)
        q = mixc((.80, .73, .55), (.94, .90, .74), .4 * F + .3 * S + .4 * rc); q = mixc(q, mixc((.82, .80, .68), (.93, .92, .84), S), .7 * k_ * ss(.012, .026, e))
        if A > .88: q = mixc(q, (.84, .74, .52), .5)
        if Y > -.5 and .40 < A < .50: q = mixc(q, mixc((.66, .50, .28), (.80, .64, .40), S), .75 * ss(-.5, .1, Y))
        if Y > -.3 and A < .40: q = mixc(q, mixc((.72, .60, .40), (.84, .70, .50), S), .6 * ss(-.3, .2, Y))
        if Y > -.1 and .24 < A < .36 and h > .2: q = mixc(q, (.58, .38, .30), .5 * ss(.5, .7, noise(X * 60, Y * 9, 1.)))  # флоэма
        nr = .028 + .006 * ss(-1.1, -1.5, Y); nn = math.sqrt((u - (.018 if h > .2 else 0.)) ** 2 + v * v * (.6 if h > .2 else 1.)) / nr
        if Y < -1.25 and rc < .11:  # бөлініп жатқан жасуша
            b = abs(abs(v) - (.0 if rc < .05 else .018)); q = mixc(q, (.32, .16, .40), .95 * ss(.008, .004, b) * ss(.030, .024, abs(u)))
        else: q = nuk(q, nn, S2)
        q = mixc(q, mixc((.70, .60, .38), (.88, .80, .58), S), ss(.016, .009, e)); return mixc(q, (.46, .35, .18), .7 * ss(.005, .001, e))
    if p == 1:
        e, I, u, v, w = vor_(X, Y, Z); rc = h3(I, 3, 3)
        if c > .5 and Z > -.05 and capo(X, Y, Z) < 0:
            q = mixc((.74, .60, .36), (.90, .80, .56), .4 * F + .3 * S + .3 * rc); q = nuk(q, math.sqrt((u - .01) ** 2 + (v - .025) ** 2) / .024, S2); s = ss(.36, .28, chl(X, Y, Z, 26.)) * ss(.020, .028, e); q = mixc(q, mixc((.90, .87, .78), (.99, .98, .93), S), s); q = mixc(q, mixc((.66, .50, .28), (.84, .69, .43), S), ss(.016, .009, e)); return mixc(q, (.42, .29, .14), .7 * ss(.005, .001, e))
        q = mixc((.62, .47, .26), (.86, .73, .48), .4 * F + .3 * S + .4 * rc); return mixc(q, (.44, .31, .16), .7 * ss(.03, .006, e))
    if p == 2:
        m, t = latp(X, Y, Z)
        if X < 1.04 and Z > -.02 and c > .5:
            e, q_, u, v = latc(X, Y, t); e = min(e, -m); q = mixc((.82, .75, .57), (.95, .91, .76), .4 * F + .4 * S + .2 * h3(int(v * 99), 1, 1)); q = nuk(q, math.hypot(u, v) / .018, S2); q = mixc(q, mixc((.60, .44, .25), (.76, .58, .36), S), .8 * ss(.034, .024, abs(q_)) * ss(.0, 8., t)); q = mixc(q, mixc((.70, .60, .38), (.88, .80, .58), S), ss(.013, .007, e)); return mixc(q, (.46, .35, .18), .7 * ss(.004, .001, e))
        q = mixc((.72, .62, .42), (.91, .84, .64), .5 * F + .5 * S); q = mixc(q, (.62, .47, .27), .6 * ss(24.5, 27., t)); return mixc(q, (.48, .37, .21), .7 * ss(.02, .004, late(X, Y, Z, t)))
    if p == 4:
        m, n = soilp(X, Y, Z); t = h3(n, 5, 5); g = noise(X * 9, Y * 9, Z * 9); q = mixc((.25, .17, .11), (.47, .35, .24), .5 * F + .5 * S)
        if t > .72: q = mixc(q, mixc((.52, .46, .38), (.74, .68, .58), .5 * S + .5 * F), .8)
        q = mixc(q, (.62, .54, .42), .7 * ss(.72, .80, g) * ss(.4, .6, S)); return mixc(q, (.12, .08, .05), .6 * ss(.30, .18, g))
    if X > 2.92:
        r = math.hypot(X - XC[0], Z - XC[1]); a = math.atan2(X - XC[0], Z - XC[1]); q_ = Y / .30 + .10 * a; sp = abs(q_ - math.floor(q_) - .5) * .30; q = mixc((.54, .37, .21), (.76, .58, .36), .4 * F + .3 * S + .4 * noise(X * 20, Y * 2, Z * 20)); q = mixc(q, mixc((.78, .61, .38), (.94, .80, .56), S), ss(.060, .045, sp) * ss(.0, -.02, r - XC[2] + .05)); pt = math.hypot((Y * 7 % 1.) - .5, (a * 3.5 % 1.) - .5); q = mixc(q, (.34, .21, .11), .7 * ss(.20, .14, pt) * ss(.06, .08, sp) * (1. if r < XC[2] - .03 else 0.)); return q
    e, n = cbox(X, Y); w = e - WT; c_ = cyt(n); kd = int(CB[n, 4]); wc0 = (.72, .66, .40); wc1 = (.90, .86, .62)
    if kd == 3: wc0 = (.60, .46, .26); wc1 = (.80, .66, .42)
    if w < .004:
        q = mixc(wc0, wc1, .5 * F + .5 * S); q = mixc(q, (.50, .42, .22), .6 * ss(-.018, -.028, e)); q = mixc(q, mixc(wc1, (1., 1., .9), .3), .4 * ss(.3, .7, noise(X * 40, Y * 40, 1.)) * ss(.02, .04, e))
        if kd == 3:
            for kk in range(3): q = mixc(q, mixc((.50, .20, .13), (.66, .30, .20), S), ss(.085, .070, abs(Y - (-1. + 1.05 * kk))) * .95)
        return q
    N = math.sqrt(((X - NC[n, 0]) / .15) ** 2 + ((Y - NC[n, 1]) / .15) ** 2); q = mixc((.66, .70, .46), (.84, .85, .62), .5 * F + .3 * S + .3 * noise(X * 30, Y * 30, 2.)); o = chl(X, Y, 1., 9.); oi = h3(int(X * 9), int(Y * 9), 3); q = mixc(q, mixc((.62, .36, .22), (.80, .54, .36), S), ss(.34, .28, o) * ss(.02, .04, w) * ss(c_ + .01, c_ - .01, w)); va = mixc((.40, .62, .70), (.62, .80, .84), .6 * F + .4 * S); q = mixc(q, va, ss(c_ + .005, c_ + .04, w)); q = mixc(q, (.88, .89, .70), .8 * ss(.016, .006, abs(w - c_ - .012))); return nuk(q, N, S2)
def split(c, n, p):
    o = p.copy()
    for i in np.nonzero((p == 0) | (p == 3))[0]:
        if p[i] == 0: X, Y, Z = c[i] * K; o[i] = 12 if xl(X, Y, Z)[0] < .014 and Z < .0 else 10 if Z < -.03 else 11
        else:
            X, Y, Z = c[i] * KH
            if X > 2.92: o[i] = 24
            else: e, k = cbox(X, Y); o[i] = (21 if e > WT + cyt(k) + .03 else 20) if k == 0 else 23 if k > 8 else 22
    return o
shade = mk_shade(sdf, col, hgt, iscut, True, (.95, 1.08, 1.25))

import numpy as np, math
from numba import njit
from kit import *
from lvs_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .6 else 0.
@njit(**J)
def hgt(x, y, z, p, c): return .0009 * noise(x * 150, y * 150, z * 150) + .0005 * noise(x * 320, y * 320, z * 320)
WL = (.88, .90, .70)
@njit(**J)
def wall(q, e, a, S): return mixc(mixc(q, mixc((.76, .82, .58), (.93, .94, .76), S), ss(a + .010, a, e)), (.42, .52, .28), .75 * ss(.008, .002, e))
@njit(**J)
def nuk(q, n, S2): w = mixc(mixc((.40, .30, .40), (.62, .52, .58), S2), (.28, .18, .32), .7 * ss(.80, .96, n)); return mixc(q, w, ss(1.06, .95, n))
@njit(**J)
def chlc(S, F, g): G = mixc((.15, .33, .10), (.34, .54, .20), .6 * S + .4 * F); return mixc(G, (.10, .24, .07), .5 * ss(.5, .7, g))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; Z = z * K; F = fbm(X * 3, Y * 3, Z * 3, 3); S = noise(x * 140, y * 140, z * 140); S2 = noise(x * 300, y * 300, z * 300); g = noise(x * 230, y * 230, z * 230)
    if p > 0:
        if p == 3: X = -X
        q = mixc((.36, .54, .24), (.58, .73, .40), .5 * F + .5 * S); c_ = chl(X * 1.3, Y * 1.3, Z * 1.3, 11.); e = -gcell(X, Y, Z); q = mixc(q, chlc(S, F, g), .9 * ss(.42, .34, c_)); q = mixc(q, (.84, .88, .64), .75 * ss(.045, .015, X) )
        if c > .5 and p > 1: q = mixc(q, (.90, .92, .72), ss(.020, .010, e)); q = nuk(q, math.hypot(X - .15, Y + .01) / .030, S2)
        return q
    L = layer(X, Y, Z)
    if L == 0:
        T_ = top(X, Z); e, i, j, k, u, v, w = epu(X, Z); r = h3(i, k, 31)
        if Y > T_ - .045:
            if c < .5: q = mixc((.40, .56, .26), (.60, .72, .42), .4 * F + .25 * S + .35 * r); return mixc(q, (.25, .37, .16), .8 * ss(.045, .010, e))
            return mixc((.86, .84, .58), (.97, .95, .76), S)
        q = mixc((.70, .79, .60), (.86, .91, .76), .5 * F + .35 * S + .2 * r); m = min(e, Y - .985, T_ - .045 - Y); q = nuk(q, math.hypot(u - .09, (Y - 1.045) * 1.5) / .048 if k == 0 and c > .5 else 9., S2); return wall(q, m, .020, S)
    if L == 1:
        e, i, j, k, u, v, w = palc(X, Y, Z); b = palb(X, i, k); gp = .004 + .020 * ss(.55, .0, Y) + .016 * h3(i, k, 5); m = min(e - gp, Y - b, .985 - Y); r = h3(i, k, 7); a = chl(X, Y, Z, 12.)
        if c > .5 and m > -.006:
            q = mixc((.48, .63, .32), (.66, .77, .46), .5 * F + .4 * S + .2 * r); q = mixc(q, mixc((.66, .77, .62), (.80, .87, .74), .5 * F + .5 * S), .85 * ss(.075, .11, m)); q = nuk(q, math.hypot(u - .02, (Y - .42 - .3 * (r - .5)) * .9) / .044, S2) if k == 0 else q
            q = mixc(q, chlc(S, F, g), ss(.43, .37, a) * ss(.016, .024, m) * ss(.145, .12, m)); return wall(q, m, .014, S)
        q = mixc((.40, .56, .25), (.60, .72, .40), .5 * F + .3 * S + .3 * r); return mixc(q, chlc(S, F, g), .85 * ss(.45, .36, a))
    if L == 2:
        e, i, j, k, u, v, w = spc(X, Y, Z); r = h3(i, j, k); a = chl(X, Y, Z, 11.); N = noise(X * 2.3 + 4, Y * 2.6, Z * 2.3); gp = .005 + .17 * ss(.42, .66, N); m = min(e - gp, .285 - math.sqrt(u * u + v * v * 1.15 + w * w))
        if c > .5 and Z > Z1 - .045:
            q = mixc((.52, .66, .37), (.70, .80, .52), .5 * F + .4 * S + .2 * r); q = mixc(q, mixc((.68, .78, .66), (.82, .88, .78), .5 * F + .5 * S), .85 * ss(.085, .12, m)); q = nuk(q, math.hypot(u - .07, v - .05) / .046, S2) if k == 0 else q; q = mixc(q, chlc(S, F, g), ss(.43, .37, a) * ss(.018, .026, m) * ss(.15, .125, m)); return wall(q, m, .014, S)
        q = mixc((.42, .57, .28), (.62, .73, .43), .5 * F + .3 * S + .3 * r); return mixc(q, chlc(S, F, g), .9 * ss(.43, .35, a))
    if L == 3:
        rb = bund(X, Y)
        if rb > .445:
            sd, i, j, a, r = sheath(X, Y, Z); q = mixc((.68, .74, .50), (.85, .88, .67), .5 * F + .4 * S + .2 * h3(i, j, 3)); cc = chl(X, Y, Z, 10.); q = mixc(q, chlc(S, F, g), .7 * ss(.36, .28, cc) * ss(.022, .03, sd)); return wall(q, sd, .016, S)
        m, n = xv(X, Y); pm, pn = pv(X, Y)
        if m < .012:
            zz = (Z1 - Z) / .052 + XP[n, 0] * 3; zz = abs(zz - math.floor(zz) - .5) * .052; q = mixc((.46, .31, .18), (.66, .48, .31), .5 * S + .5 * F); q = mixc(q, mixc((.70, .55, .35), (.88, .75, .54), S), ss(.022, .012, zz)); return mixc(q, mixc((.72, .58, .38), (.90, .79, .58), S), ss(-.016, -.008, m)) if nz > .5 and m > -.02 else q
        if pm < .008: q = mixc((.62, .50, .26), (.84, .72, .44), .5 * S + .5 * F); q = mixc(q, (.93, .84, .60), ss(-.016, -.008, pm)) if nz > .5 else q; return mixc(q, (.44, .32, .15), .8 * ss(.45, .65, noise(X * 75, Y * 75, 1.)) * ss(-.012, -.02, pm) if Z < 1.05 else 0.)
        gg = vor(X, Y, Z, .088, .088, .5, .5, .5); gm = min(gg[0], m - .012, pm - .008); t = ss(-.40, -.34, Y); q = mixc(mixc((.74, .64, .38), (.88, .80, .56), S), mixc((.60, .48, .31), (.78, .67, .47), S), t); return mixc(q, mixc((.55, .42, .22), (.44, .26, .14), t), .75 * ss(.012, .004, gm))
    e, i, j, k, u, v, w = epl(X, Z); r = h3(i, k, 33); Lb = -1.115 + .03 * (noise(X * 2.1, 9., Z * 2.4) - .5)
    if sto(X, Z) < 1.06 and abs(ny) < .5 and nz < .9: return mixc((.60, .70, .44), (.78, .85, .62), .5 * F + .5 * S)
    if ny < -.5: q = mixc((.52, .65, .38), (.72, .80, .55), .4 * F + .25 * S + .35 * r); return mixc(q, (.30, .42, .20), .8 * ss(.045, .010, e))
    q = mixc((.70, .79, .60), (.86, .91, .76), .5 * F + .35 * S + .2 * r); m = min(e, Y - Lb - .02, -.845 - Y); q = nuk(q, math.hypot(u - .09, (Y + .98) * 1.3) / .046 if k == 0 and c > .5 else 9., S2); return wall(q, m, .020, S)
def split(c, n, p):
    o = p.copy()
    for i in np.nonzero(p == 0)[0]:
        x, y, z = c[i] * K; L = layer(x, y, z)
        if L == 0: o[i] = 10 if y > top(x, z) - .05 and n[i, 2] < .9 and n[i, 1] > .3 else 11
        elif L == 3: o[i] = 15 if xv(x, y)[0] < .014 else 16 if pv(x, y)[0] < .010 else 14
        else: o[i] = {1: 12, 2: 13, 4: 17}[L]
    return o
shade = mk_shade(sdf, col, hgt, iscut, True, (1.15, .95, 1.3))

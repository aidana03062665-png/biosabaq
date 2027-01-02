import numpy as np, math
from numba import njit
from kit import *
from gfs_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .7 else 0.
@njit(**J)
def hgt(x, y, z, p, c): return (.0030 if p in (1, 2) else .0011) * noise(x * 120, y * 120, z * 120) + .0006 * noise(x * 300, y * 300, z * 300)
@njit(**J)
def nuk(q, n, S2, h): w = mixc(mixc((.40, .28, .44), (.64, .52, .64), S2), (.27, .17, .34), .75 * ss(.84, .97, n)); w = mixc(w, (.25, .13, .32), .9 * ss(.24, .18, h)); return mixc(q, w, ss(1.05, .97, n))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; Z = z * K; F = fbm(X * 3, Y * 3, Z * 3, 3); S = noise(x * 130, y * 130, z * 130); S2 = noise(x * 300, y * 300, z * 300)
    if p == 0:
        q = mixc((.62, .34, .31), (.84, .58, .51), .6 * F + .4 * S); h = hole(X, Z, .098); b = ebody(X, Y, Z)
        q = mixc(q, (.90, .68, .60), .55 * ss(.035, .005, abs(h)) * ss(.05, .0, b)); u, v = worley(X * 1.1 + 4, 1., Z * 1.3); q = mixc(q, (.46, .20, .20), .75 * ss(.035, .008, v - u) * ss(.3, .6, ny))
        if c > .5 and Z > ze(X, Y) - .05: q = mixc((.78, .54, .47), (.93, .74, .65), .5 * F + .5 * S); o = chl(X * 1.2, Y * 1.5, Z, 13.); q = mixc(q, mixc((.50, .24, .17), (.70, .42, .30), S), .9 * ss(.32, .26, o) * ss(1.1, 1.25, enuc(X, Y, Z))); q = nuk(q, enuc(X, Y, Z), S2, math.hypot(X - 1.38, (Y - .57) * 1.6)); t = min(.455 + und(X, Z) + b - Y, Y - .335 - .5 * und(X, Z)); q = mixc(q, (.55, .26, .25), .9 * ss(.018, .008, t))
        return q
    if p < 3:
        t = (Y - .075 - .5 * und(X, Z)) / .14; a = noise(X * 22, Y * 50, Z * 22); q = mixc((.66, .55, .38), (.88, .79, .60), .4 * F + .3 * S + .3 * a)
        if c > .5: q = mixc(q, mixc((.46, .35, .21), (.62, .49, .32), S), ss(.30, .36, t) * ss(.70, .64, t))  # тығыз қабат
        if p == 2:
            m = 9.
            for i in range(4): m = min(m, math.hypot(X - GA[i, 0], Z - GA[i, 1]) - GA[i, 2])
            q = mixc(q, mixc((.55, .16, .12), (.74, .32, .24), S), .85 * ss(.20, .02, m + .05 * (a - .5)))
        return q
    a = (.60, .49, .46) if p in (3, 5) else (.45, .47, .46); b = (.84, .74, .68) if p in (3, 5) else (.69, .71, .67); q = mixc(a, b, .5 * F + .3 * S + .2 * noise(X * 9, Y * 9, Z * 9))
    if p in (3, 5) and Y < -.70 and c > .5 and Z > ZC - .06 and bodyp(X, Y, Z) < .0:
        B = -bodyp(X, Y, Z); n = pnuc(X, Y, .2); q = mixc((.74, .60, .55), (.90, .79, .72), .5 * F + .5 * S); q = mixc(q, (.57, .41, .46), .6 * ss(.26, .12, erp(X, Y)) * ss(1.06, 1.14, n) * ss(1.9, 1.5, n)); o = org(X, Y); q = mixc(q, mixc((.46, .23, .16), (.70, .42, .30), .5 * S + .5 * (.5 + .5 * math.sin(X * 90 + 4 * S))), ss(.34, .28, o) * ss(1.15, 1.3, n) * ss(.055, .075, B)); q = nuk(q, n, S2, math.hypot(X + .24, Y + 1.28) * 1.6); return mixc(q, (.48, .32, .32), .9 * ss(.030, .016, B))
    if p > 4 and Y > -.15: q = mixc(q, (.72, .42, .34), .45)
    return q
shade = mk_shade(sdf, col, hgt, iscut, True)

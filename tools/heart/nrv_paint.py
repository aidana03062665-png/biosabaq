import numpy as np, math
from numba import njit
from kit import *
from nrv_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): X = x * K; Y = y * K; Z = z * K; return 1. if (p == 0 and math.hypot(X, Y) < .46 and abs(Z - zc(X, Y)) < .05 and soma(X, Y, Z) < -.004) or (p == 1 and gz > .8 and mye(X)[1] == 1 and abs(axc(X, Y, Z)[1]) < .012) else 0.
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * K; Y = y * K; Z = z * K; N = noise(x * 190, y * 190, z * 190); M = noise(x * 90, y * 90, z * 90)
    if p == 0 and c > .5: return .0030 * ss(.46, .60, noise(X * 17, Y * 17, Z * 17)) * ss(.18, .21, nuc(X, Y, Z)) + .0010 * M + .0008 * N
    if p == 1:
        if c > .5: return .0014 * (.5 + .5 * math.cos(abs(axc(X, Y, Z)[0]) / .0125 * 6.283))
        return .0010 * M + .0004 * N + .0012 * noise(X * 60, Y * 8, Z * 8)
    return .0018 * M + .0007 * N
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * K; Y = y * K; Z = z * K; F = fbm(X * 4, Y * 4, Z * 4, 3); S = noise(x * 130, y * 130, z * 130); S2 = noise(x * 290, y * 290, z * 290)
    if p == 0:
        q = mixc((.70, .50, .42), (.92, .76, .66), .45 * F + .35 * S + .2 * S2); n = nuc(X, Y, Z)
        if balls(X, Y, Z, BT) < .006 and soma(X, Y, Z) > .02: q = mixc((.52, .56, .44), (.76, .78, .62), .6 * S + .4 * F)
        if c > .5 or (math.hypot(X, Y) < .3 and n < .2 and Z > .05):
            a, b = worley(X * 9, Y * 9, Z * 9); q = mixc((.84, .66, .60), (.95, .82, .74), S); q = mixc(q, mixc((.46, .36, .56), (.64, .52, .68), S2), .90 * ss(.46, .58, noise(X * 17, Y * 17, Z * 17)) * ss(.18, .21, n)); u, v = worley(X * 15 + 9, Y * 22, Z * 15); q = mixc(q, (.68, .36, .28), .8 * ss(.20, .14, u) * ss(.20, .23, n)); q = mixc(q, (.72, .46, .40), .7 * ss(-.030, -.012, soma(X, Y, Z)))
            if n < .170: q = mixc((.62, .54, .68), (.82, .75, .84), .5 * S + .5 * S2); q = mixc(q, (.40, .30, .52), .7 * ss(.56, .70, noise(X * 34, Y * 34, Z * 34))); q = mixc(q, (.34, .22, .44), .9 * ss(.140, .156, n)); d = math.sqrt((X - .03) ** 2 + (Y - .03) ** 2 + (Z - .12) ** 2); q = mixc(q, mixc((.28, .15, .32), (.44, .26, .44), S), ss(.056, .048, d))
        return q
    if p == 1:
        q = mixc((.84, .78, .64), (.97, .93, .83), .4 * F + .4 * S + .2 * S2)
        if c > .5: a = abs(axc(X, Y, Z)[0]); q = mixc((.66, .56, .42), (.98, .94, .84), .5 + .5 * math.cos(a / .0125 * 6.283))
        return mixc(q, (.70, .58, .46), .5 * ss(.86, 1., abs(mye(X)[0])))
    if p == 2:
        a, b = cax(X, Y, Z); q = mixc((.44, .55, .46), (.70, .79, .68), .45 * F + .55 * S); d = math.sqrt((X - AC[0]) ** 2 + (Y - AC[1]) ** 2 + (Z - AC[2]) ** 2); n = math.hypot(X - AC[0] + .01, Y - AC[1]) if Z > AC[2] + .05 else 9.; return mixc(q, mixc((.33, .24, .40), (.54, .44, .58), S2), ss(.082, .070, n))
    if p == 3: q = mixc((.62, .62, .42), (.84, .83, .62), .45 * F + .55 * S); n = math.hypot(X - OC[0], Y - OC[1]) if Z > OC[2] + .05 else 9.; return mixc(q, mixc((.33, .24, .40), (.54, .44, .58), S2), ss(.092, .080, n))
    if p == 4: q = mixc((.56, .40, .50), (.80, .64, .72), .45 * F + .55 * S); n = math.hypot((X - MC[0]) / 1.5, Y - MC[1]) if Z > MC[2] + .03 else 9.; return mixc(q, mixc((.30, .20, .36), (.48, .37, .52), S2), ss(.056, .046, n))
    a, b = cax(X, Y, Z); th = math.atan2(a, b); q = mixc((.60, .20, .18), (.80, .40, .34), .5 * F + .5 * S); u, v = worley(X * 3.4, th * 1.3, 1.); q = mixc(q, (.42, .14, .15), .5 * ss(.10, .02, v - u)); return mixc(q, (.38, .20, .34), .8 * ss(.20, .13, u))
def split(c, n, p):  # нейрон торын дене, дендрит, аксонға жіктеу
    X = c * K; q = p.copy(); a = np.min(np.linalg.norm(X[:, None, :] - np.vstack([AS[:, :3], BT[:15, :3]])[None], axis=2), axis=1) if 0 else None; r = np.hypot(X[:, 0], X[:, 1]); ax = (X[:, 0] > .34) & (abs(X[:, 1] - np.interp(X[:, 0], AX[:, 0], AX[:, 1])) < .09) & (abs(X[:, 2] - np.interp(X[:, 0], AX[:, 0], AX[:, 2])) < .09) | (X[:, 0] > 2.9); q[(p == 0) & (r > .47)] = 7; q[(p == 0) & ax] = 6; return q
shade = mk_shade(sdf, col, hgt, iscut, True)

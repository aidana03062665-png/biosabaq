import numpy as np, math
from numba import njit
from kit import *
from org_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; N = noise(x * 150, y * 150, z * 150); M = noise(x * 70, y * 70, z * 70)
    if p in (0, 2):
        c, i = crista(X, Z); k = ss(.02, .0, c) * ss(-.34, -.29, Y); u, v = worley(X * 15, Y * 15, Z * 15); return .0040 * k * ss(.42, .22, u) + .0012 * M + .0005 * N + .0016 * noise(x * 16, y * 16, z * 16)
    if p in (1, 3): return .0014 * M + .0006 * N + .0016 * noise(x * 16, y * 16, z * 16)
    return .002 * noise(x * 40, y * 90, z * 40) + .002 * (.5 + .5 * math.sin(y * 210))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; S = noise(x * 110, y * 110, z * 110); S2 = noise(x * 240, y * 240, z * 240); F = fbm(X * 3, Y * 3, Z * 3, 3)
    if p in (0, 2):
        t = dep(X, Y, Z, 0); c, i = crista(X, Z); up = ny > .6
        if t < .030 and not (up and Y > -.02): return mixc((.58, .30, .20), (.78, .48, .33), .5 * F + .35 * S + .15 * S2)
        if t < .070: return mixc((.84, .58, .42), (.93, .72, .55), S)
        if t < .130 and Y < -.02 and up: return mixc((.32, .15, .11), (.44, .22, .16), S)
        if t < .215: q = mixc((.72, .40, .27), (.90, .64, .46), .5 * S + .5 * F); return mixc(q, (.95, .76, .58), .6 * ss(-.03, .0, Y))
        if c < .028:
            if c < -.040 and up: return mixc((.34, .16, .11), (.46, .24, .17), S)
            q = mixc((.70, .40, .26), (.90, .62, .44), .45 * F + .4 * S + .15 * S2); u, v = worley(X * 15, Y * 15, Z * 15); q = mixc(q, (.90, .74, .44), .75 * ss(.34, .20, u)); return mixc(q, (.94, .74, .56), .5 * ss(-.08, -.02, Y) * (1. if up else 0.))
        q = mixc((.52, .28, .20), (.70, .43, .30), .5 * F + .5 * S); u, v = worley(X * 11, Y * 11, Z * 11); q = mixc(q, mixc((.40, .24, .38), (.54, .36, .46), S2), .8 * ss(.24, .17, u)); return q
    if p in (1, 3):
        t = dep(X, Y, Z, 1); up = ny > .6; g, i, j = grana(X, Y, Z); l = lame(X, Y, Z); s = star(X, Y, Z)
        if s < .012 and t > .15: q = mixc((.84, .80, .66), (.95, .92, .82), .5 * S + .5 * F); return q if s < .012 and math.sqrt(0.) == 0. and (abs(X + .42) < .26 or abs(X - 1.28) < .2) else mixc((.80, .62, .32), (.90, .74, .44), S)
        if g < .012: q = mixc((.20, .36, .17), (.38, .54, .28), .4 * F + .35 * S + .25 * h3(i, j, 5)); return mixc(q, (.55, .68, .40), .55 * (1. if up else 0.) * (.4 + .6 * S))
        if l < .012: return mixc((.34, .50, .24), (.52, .66, .36), .5 * S + .5 * F)
        if t < .030 and not (up and Y > -.02): return mixc((.36, .48, .25), (.56, .66, .39), .5 * F + .35 * S + .15 * S2)
        if t < .068: return mixc((.66, .74, .48), (.80, .85, .62), S)
        if t < .112 and Y < -.02 and up: return mixc((.18, .26, .13), (.28, .37, .20), S)
        if t < .190: return mixc((.60, .70, .44), (.78, .83, .58), .5 * S + .5 * F)
        q = mixc((.56, .64, .40), (.74, .79, .54), .5 * F + .5 * S); u, v = worley(X * 12, Y * 12, Z * 12); return mixc(q, mixc((.42, .36, .42), (.56, .48, .50), S2), .7 * ss(.24, .17, u))
    r = math.hypot(X, Z); return mixc(mixc((.66, .58, .38), (.84, .77, .54), .5 * S + .5 * F), (.42, .34, .22), .5 * ss(.72, .60, r))
def split(c, n, p):
    q = p.copy()
    for k, (x, y, z) in enumerate(c.astype(float) * 2):
        if p[k] == 2: q[k] = 9
        elif p[k] == 3: q[k] = 10
        elif p[k] == 4: q[k] = 11
        elif p[k] == 0:
            t = dep(x, y, z, 0); a, i = crista(x, z); q[k] = 0 if t < .066 else 1 if t < .215 else 2 if a < .03 and y > -.33 else 3
        else:
            t = dep(x, y, z, 1); q[k] = 8 if star(x, y, z) < .012 and t > .15 else 6 if grana(x, y, z)[0] < .015 else 7 if lame(x, y, z) < .015 else 4 if t < .185 else 5
    return q
shade = mk_shade(sdf, col, hgt, iscut, True, (1., 1.05, 1.1))

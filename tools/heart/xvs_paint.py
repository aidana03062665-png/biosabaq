import numpy as np, math
from numba import njit
from kit import *
from xvs_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c): return .0010 * noise(x * 90, y * 90, z * 90) + .0016 * noise(x * 60, y * 9, z * 60)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 4, y * 4, z * 4, 3); S = noise(x * 70, y * 70, z * 70); S2 = noise(x * 170, y * 170, z * 170); L = noise(x * 80, y * 6, z * 80)
    e, k, n, yh, wl, sl = cell(x, z, y); dep = -body(x, y, z); h = h3(n, 7, 7); fc = dep < .006; lum = e - wl
    if k in (1, 2, 8):
        i = n - 900; a = math.atan2(z - VS[i, 1], x - VS[i, 0]); r = VS[i, 2]; o = mixc((.66, .46, .28), (.82, .64, .43), .5 * L + .5 * F)
        if k == 1: t = y * 11.5 - a / 6.28318; t = abs(t - math.floor(t) - .5) * 2; o = mixc(o, (.90, .74, .50), .9 * ss(.60, .80, t))
        elif k == 8: t = y * 15.; t = abs(t - math.floor(t) - .5) * 2; o = mixc(o, (.90, .74, .50), .9 * ss(.5, .75, t))
        else:
            q = pits(y, a, r, .050); o = mixc(o, (.36, .22, .12), .85 * ss(.0135, .008, q)); o = mixc(o, (.90, .74, .52), .5 * ss(.012, .016, q) * ss(.024, .018, q)); q = min(abs(y - .22), abs(y + .48), abs(y - .92)); o = mixc(o, (.88, .70, .46), .9 * ss(.024, .014, q))
        return mixc(o, (.93, .80, .58), .6) if fc else o
    if k == 3:
        q, hh = plate(x, y, z, n - 900)
        if q < .004: o = mixc((.66, .46, .32), (.84, .64, .46), .6 * S + .4 * F); return mixc(o, (.42, .25, .17), .7 * ss(-.005, .002, hh)) 
        o = mixc((.84, .70, .55), (.93, .82, .68), .5 * L + .5 * F); g, l = worley(x * 20, y * 7, z * 20); o = mixc(o, (.76, .60, .42), .5 * ss(.34, .2, g)); return mixc(o, (.95, .88, .74), .6) if fc else o
    yw = ywall(y + sl, n, yh) - wl * .9 if yh < 2 else 9.; wall = min(lum, yw) < .003
    if k == 7:
        o = mixc((.62, .41, .24), (.78, .58, .37), .6 * L + .4 * F); return mixc(o, (.90, .74, .51), .75) if fc else o
    if k == 5: o = mixc((.58, .40, .26), (.74, .55, .38), L); return mixc((.78, .58, .40), (.90, .73, .54), S) if fc and wall else o
    if wall: w = mixc((.86, .80, .58), (.95, .91, .74), S) if k != 6 else mixc((.84, .84, .64), (.93, .92, .76), S); return w
    if k == 4:
        o = mixc((.70, .52, .44), (.82, .66, .55), S); g, l = worley(x * 42, y * 26, z * 42); o = mixc(o, (.58, .30, .20), .8 * ss(.28, .20, g))
        if n < 908:
            for i in range(len(NU)):
                if int(NU[i, 0]) == n - 900:
                    d = math.hypot((x - VS[n - 900, 0]) * 2.4, y - NU[i, 1]); 
                    if d < .060: o = mixc((.44, .33, .50), (.60, .48, .66), S); o = mixc(o, (.30, .20, .38), .8 * ss(.020, .012, math.hypot((x - VS[n - 900, 0]) * 1.6, y - NU[i, 1] - .012)))
        return o
    if k == 6:
        o = mixc((.64, .68, .48), (.77, .80, .60), .5 * h + .5 * S); t = (y + yh * h3(n, 5, 1) + 20 + sl) / yh; t = (t - math.floor(t) - .5) * yh; t *= 1 if h > .35 else 9.; return mixc(o, mixc((.42, .32, .50), (.57, .46, .62), S), .9 * ss(.050, .040, abs(t)))
    o = mixc((.78, .75, .55), (.89, .85, .67), .5 * h + .5 * F) if x > 0 else mixc((.80, .72, .52), (.90, .82, .64), .5 * h + .5 * F); g, l = worley(x * 24, y * 24, z * 24); o = mixc(o, mixc((.38, .50, .25), (.52, .63, .34), S) if x > 0 else (.96, .92, .82), .9 * ss(.30, .22, g))
    t = (y + yh * h3(n, 5, 1) + 20) / yh; t = (t - math.floor(t) - .5) * yh - .08; 
    if h > .4: d = math.hypot(max(0., .041 - e), t * .9); o = mixc(o, mixc((.46, .36, .50), (.62, .51, .63), S), .9 * ss(.028, .023, d))
    return o
def split(c, n, p):
    q = p.copy()
    for i, (x, y, z) in enumerate(c.astype(float)):
        e, k, m, yh, wl, sl = cell(x, z, y)
        if p[i] == 0: q[i] = 0 if k in (1, 8) else 1 if k == 2 else 2 if k == 7 else 3
        elif k == 3: u = m - 900; pl, h = plate(x, y, z, u); q[i] = 7 if pl < .004 else 5 if x < .68 else 6
        else: q[i] = 8 if k == 4 else 4 if k == 6 else 9
    return q
shade = mk_shade(sdf, col, hgt, iscut, True, (1.1, .95, 1.1))

import numpy as np, math
from kit import *
from dig_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p):  # асқазан: 0 сырты, 1 іші, 2 кесік жиегі
    if p == 1:
        e = min(min(tub(x, y, z, ESO, .0), tub(x, y, z, STO, .03)), tub(x, y, z, DUO, .0))
        return 0. if e > -.006 else (2. if e > -.032 and gz > .6 else 1.)
    return 0.
@njit(**J)
def hgt(x, y, z, p, c):
    if p == 0: return .0012 * fbm(x * 30, y * 30, z * 30, 3) - .0006 * ss(.5, .9, nods(x, y, z, 42.))
    if p == 8: return .0020 * fbm(x * 30, y * 30, z * 30, 3) - .0016 * nods(x, y, z, 40.)
    if p == 3: return -.0018 * nods(x, y, z, 42.)
    if p == 4: return .0014 * fbm(x * 26, y * 26, z * 26, 2) + .0012 * veins(x, y, z, 7., 2.)
    if p == 5: return .0016 * fbm(x * 24, y * 24, z * 24, 2) + .0012 * veins(x, y, z, 5., 3.)
    if p == 1 and c == 1.: return -.0022 * nods(x, y, z, 48.) + .0018 * fbm(x * 30, y * 30, z * 30, 2)
    if p == 1 or p == 6: q = fbm(x * 6, y * 6, z * 6, 2); return .0014 * noise((x * .8 - y * .5) * 50 + 5 * q, (x * .5 + y * .8) * 8, z * 20) + .0012 * veins(x, y, z, 4., 2.)
    return .0012 * fbm(x * 34, y * 34, z * 34, 2)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 4, y * 4, z * 4, 3); g = noise(x * 70, y * 70, z * 70)
    if p == 0:
        q = mixc((.38, .155, .125), (.52, .245, .19), F * .8 + .2 * g); q = mixc(q, (.25, .085, .075), .35 * ss(.5, 1., nods(x, y, z, 42.))); q = mixc(q, (.60, .36, .28), .25 * ss(.55, .8, fbm(x * 2.5, y * 2.5, z * 2.5 + 7, 2))); return mixc(q, (.66, .50, .42), .6 * ss(.022, .006, abs(x + .09 + .05 * (y - .5))) * (1. if z > 0 else 0.))
    if p == 8:
        n = nods((x + .3) * 1. - .0, y, z, 7.5); q = mixc((.62, .40, .22), (.48, .25, .15), F); q = mixc(q, (.70, .52, .32), .5 * ss(.55, .8, noise(x * 9, y * 9, z * 9))); q = mixc(q, (.66, .58, .48), .75 * ss(.55, 1., n)); return mixc(q, (.50, .13, .11), .5 * veins(x, y, z, 6., 2.))
    if p == 2: q = mixc((.25, .33, .20), (.40, .46, .26), F); q = mixc(q, (.62, .58, .40), .55 * ss(.16, .26, y)); return mixc(q, (.42, .18, .14), .45 * veins(x, y, z, 7., 2.))
    if p == 3: n = nods(x, y, z, 15.); q = mixc((.80, .64, .44), (.68, .48, .34), F); q = mixc(q, (.60, .39, .29), .40 * ss(.5, 1., n)); q = mixc(q, (.60, .38, .28), .35 * nods(x, y, z, 42.)); return q
    if p == 4:
        d, s, b, h = near(x, y, z, SI, SA, SL); q = mixc((.74, .50, .43), (.86, .66, .56), F * .7 + .3 * g); q = mixc(q, (.62, .36, .32), .30 * (.5 + .5 * math.cos(s * 105. + 3.1))); q = mixc(q, (.60, .17, .15), .65 * veins(x, y, z, 7., 2.)); return mixc(q, (.42, .24, .34), .35 * veins(x, y, z, 5., 8.))
    if p == 5:
        d, s, b, h = near(x, y, z, COL, CA, CLn); a = side(x, y, z, COL, b, h); tn = max(ss(.22, .14, abs(a - .75)), ss(.22, .14, abs(a + 1.6))); q = mixc((.66, .42, .36), (.80, .58, .49), F * .7 + .3 * g); q = mixc(q, (.84, .70, .58), .7 * tn * ss(CA[-1] - .2, CA[-1] - .5, s)); q = mixc(q, (.56, .17, .15), .6 * veins(x, y, z, 5., 3.)); return mixc(q, (.52, .28, .25), .45 * ss(.35, .0, abs(math.sin((s / .152 + .25 * math.sin(s * 9)) * math.pi))) * (1 - tn))
    if p == 7:
        e = tub(x, y, z, APP, .004)
        if e < -.004: return mixc((.66, .36, .32), (.78, .52, .45), g) if e < -.014 else mixc((.82, .60, .52), (.88, .72, .62), g)
        q = mixc((.74, .48, .42), (.84, .62, .53), F); return mixc(q, (.58, .17, .15), .6 * veins(x, y, z, 9., 3.))
    if p == 1 and c == 2.: return mixc((.66, .34, .29), (.76, .47, .40), noise(x * 60, y * 60, 1.))
    if p == 1 and c == 1.:
        q = mixc((.66, .36, .31), (.80, .53, .46), F * .7 + .3 * g); q = mixc(q, (.52, .22, .20), .45 * ss(.3, 1., nods(x, y, z, 48.)))
        if x < .05 and y < .2: q = mixc(q, (.78, .60, .42), .45)
        return q
    q = mixc((.70, .44, .37), (.83, .60, .51), F * .7 + .3 * g); q = mixc(q, (.58, .22, .19), .34 * veins(x, y, z, 7., 2.) * ss(.35, .6, noise(x * 3, y * 3, z * 3)))
    if y > .85: q = mixc(q, (.62, .33, .28), .5 * noise(x * 60, y * 4, z * 60))
    return q
shade = mk_shade(sdf, col, hgt, iscut)

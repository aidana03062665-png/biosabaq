import numpy as np, math
from kit import *
from sto_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .6 and z > -.03 else 0.
@njit(**J)
def wav(x): return .02 * math.sin(x * 3.) + .012 * math.sin(x * 8. + 1)
@njit(**J)
def hgt(x, y, z, p, c):
    if c == 0.: return .0030 * fbm(x * 22, y * 22, z * 22, 3) - .0014 * ss(.3, .9, worley(x * 44, y * 44, z * 44)[0])
    w = y + wav(x)
    if w < -.36: return .0020 * (noise(x * 70, w * 70, 1.) if w > -.56 else noise(x * 7, w * 90, 1.))
    return .0014 * fbm(x * 45, y * 45, 1., 2)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 5, y * 5, z * 5, 3); g = noise(x * 90, y * 90, z * 90); r = crat(x, z); w = y + wav(x)
    if c == 0.:
        q = mixc((.72, .40, .34), (.84, .58, .49), F * .8 + .2 * g); q = mixc(q, (.46, .18, .16), .75 * ss(.26, .10, pit(x, z)) * (1. if y > .1 else 0.))
        if p == 1:
            q = mixc(q, (.62, .15, .12), .75 * ss(.95, .62, r)); b = mixc((.76, .68, .46), (.58, .44, .26), F); b = mixc(b, (.52, .14, .11), .8 * ss(.50, .66, fbm(x * 8, z * 8, 2., 3))); b = mixc(b, (.20, .07, .06), .7 * ss(.66, .78, fbm(x * 11, z * 11, 8., 2))); q = mixc(q, b, ss(.56, .46, r)); q = mixc(q, (.42, .05, .05), ss(.075, .05, math.sqrt((x - .10) ** 2 + (z + .17) ** 2)))
        return q if y > -.45 or p == 0 else q
    t = surf(x, 0., p); e = t - y; q = (0., 0., 0.)
    if w < -.77: q = mixc((.84, .74, .58), (.76, .62, .48), g)
    elif w < -.56: q = mixc((.60, .27, .22), (.72, .40, .33), noise(x * 7, w * 90, 1.)); q = mixc(q, (.34, .16, .24), .8 * ss(.72, .80, noise(x * 11, w * 50, 6.)))
    elif w < -.54: q = mixc((.84, .76, .60), (.72, .60, .46), g)
    elif w < -.34: a, b = worley(x * 24, w * 24, 2.); q = mixc((.72, .38, .31), (.54, .22, .18), ss(.3, .7, a)); q = mixc(q, (.32, .14, .22), .8 * ss(.14, .07, a))
    elif w < -.07:
        q = mixc((.82, .68, .58), (.90, .79, .69), F * .5 + .5 * noise(x * 20, w * 70, 3.))
        for i in range(-3, 4):
            X = i * .38 + .04 * math.sin(i * 5.); s = math.sqrt((x - X) ** 2 + (w + .20) ** 2); s2 = math.sqrt((x - X - .14) ** 2 + (w + .22) ** 2)
            m = .6 + .5 * h3(i + 9, 2, 1); s /= m; s2 /= m
            if s < .060: q = (.62, .36, .30) if s > .036 else (.52, .15, .12)
            if s2 < .060: q = (.50, .42, .46) if s2 > .050 else (.27, .28, .40)
    elif w < -.03: q = mixc((.62, .30, .25), (.72, .42, .35), noise(x * 9, w * 120, 1.))
    else:  # бездер
        i = math.floor(x * 15 + .5); cx = i / 15. + .010 * math.sin(y * 30 + i * 3); u = abs(x - cx); k = h3(int(i), 2, 5); h = e / (t + .03)
        q = mixc((.78, .52, .46), (.86, .66, .58), F * .6 + .4 * g); gl = ss(.029, .024, u) * ss(.0, .02, w + .012); a = y * 60; f = a - math.floor(a); cell = mixc((.80, .54, .52), (.66, .38, .42), ss(.3, .0, min(f, 1 - f)))
        m = h3(int(math.floor(a)), int(i), 9 if x > cx else 4)
        if h > .35 and m > .72: cell = (.80, .36, .28)  # париетальды (қышқыл)
        elif h > .5 and m < .35: cell = (.50, .36, .54)  # бас жасуша (пепсин)
        elif h < .35: cell = mixc(cell, (.90, .78, .72), .7)
        q = mixc(q, cell, gl); q = mixc(q, (.36, .14, .15), ss(.007, .004, u) * (1. if h > .12 else 0.)); q = mixc(q, (.34, .14, .14), ss(.014, .010, u) * ss(.30, .15, h)); q = mixc(q, (.88, .76, .68), ss(.014, .004, e))
    if p == 1:
        q = mixc(q, (.60, .12, .10), .55 * ss(.32, .0, e) * ss(1.0, .5, r)); q = mixc(q, (.72, .62, .40), .9 * ss(.040, .012, e) * ss(.60, .50, r)); q = mixc(q, (.32, .08, .07), .7 * ss(.016, .006, abs(e - .045)) * ss(.60, .50, r))
        m = abs(x - .10 - .02 * math.sin(y * 20)); q = mixc(q, (.56, .10, .08) if m > .020 else (.68, .14, .11), (1. if m < .034 else 0.) * ss(-.66, -.60, y) * (1. if y < floor_(x, 0.) + .02 else 0.))
    return q
shade = mk_shade(sdf, col, hgt, iscut)

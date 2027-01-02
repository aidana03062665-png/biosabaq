import numpy as np, math
from kit import *
from bro_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .5 and z > -.07 else 0.
@njit(**J)
def musc(r, a): m = .655 + .012 * math.sin(a * 6) + .01 * math.sin(a * 11 + 2); return abs(r - m) - .040
@njit(**J)
def gland(x, y, r): a, b = worley(x * 11, y * 11, 5.); return a if .70 < r < .80 and noise(x * 3.1, y * 3.1, 7.) > .42 else 1.
@njit(**J)
def hgt(x, y, z, p, c):
    r, a = pol(x, y)
    if c == 0.: return .0022 * fbm(x * 22, y * 22, z * 22, 3) + (.0014 * noise(a * 60, z * 5, 1.) if r < .6 else 0.)
    k, _ = cart(r, a); f = .0016 * fbm(x * 45, y * 45, 1., 2)
    if musc(r, a) < 0: f += .0028 * noise(a * 16, r * 95, 1.)
    if k < 0: u, v = worley(x * 24, y * 24, 2.); f = -.0024 * ss(.28, .15, u)
    return f + .0020 * ss(.45, .1, gland(x, y, r))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    r, a = pol(x, y); F = fbm(x * 5, y * 5, z * 5, 3); g = noise(x * 70, y * 70, z * 70)
    if c == 0.:
        if r < .62: q = mixc((.72, .44, .40), (.84, .62, .55), noise(a * 34, z * 2.5, 1.) * .6 + .4 * F); return mixc(q, (.58, .20, .18), .45 * veins(x, y, z, 5., 3.))
        q = mixc((.66, .39, .36), (.80, .56, .51), F); return mixc(q, (.42, .20, .21), .6 * ss(.10, .0, lob(x, y, z)))
    i = inn(a, 0.); k, _ = cart(r, a); m = musc(r, a); q = mixc((.76, .56, .50), (.86, .70, .62), F * .5 + .5 * noise(a * 20, r * 60, 3.))  # борпылдақ дәнекер ұлпа
    if r > .98: w, v = worley(x * 9, y * 9, 2.); q = mixc((.80, .56, .51), (.55, .27, .26), ss(.42, .2, w))
    u, v = worley(x * 13, y * 13, 8.)
    if noise(x * 6, y * 6, 4.) > .58 and .69 < r < .98 and k > .02: q = mixc(q, (.56, .12, .10) if noise(x * 9, y * 9, 2.) > .5 else (.28, .32, .46), ss(.26, .20, u))
    e = gland(x, y, r)
    if e < .46: q = mixc((.62, .48, .58), (.82, .74, .76), ss(.1, .42, e)); q = mixc(q, (.45, .30, .42), .7 * ss(.05, .0, abs(e - .42)))
    if m < .0: s = noise(a * 16, r * 95, 1.); q = mixc((.50, .18, .15), (.66, .33, .27), s); q = mixc(q, (.30, .10, .12), .6 * ss(.74, .84, noise(a * 30, r * 34, 6.)))
    if k < .012:
        u, v = worley(x * 24, y * 24, 2.); q = mixc((.66, .72, .72), (.80, .84, .82), F); q = mixc(q, (.42, .46, .54), .75 * ss(.30, .20, u)); q = mixc(q, (.84, .74, .66), .8 * ss(-.008, .008, k))
    t = r - i
    if t < .060:
        q = mixc((.72, .42, .40), (.84, .58, .53), noise(a * 75, r * 9, 1.)); q = mixc(q, (.36, .20, .34), .7 * ss(.012, .004, abs(t - .038)) * ss(.3, .5, noise(a * 90, 1., 1.))); q = mixc(q, (.92, .84, .74), ss(.014, .004, t))  # кірпікшелі эпителий
        q = mixc(q, (.84, .84, .72), .8 * ss(.72, .78, noise(a * 26, 3., 3.)) * ss(.05, .03, t))
    return q
shade = mk_shade(sdf, col, hgt, iscut)

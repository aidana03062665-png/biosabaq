import numpy as np, math
from kit import *
from gas_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p):
    if p: return 9.
    return 1. if gz > .6 and z > -.03 else 0.
@njit(**J)
def hgt(x, y, z, p, c):
    if p: return .003 * fbm(x * 26, y * 26, z * 26, 2)
    if c == 1.: return .0016 * fbm(x * 40, y * 40, 1., 3)
    return .0022 * fbm(x * 16, y * 16, z * 16, 3) + .0012 * ss(.10, .0, _e(x, z))
@njit(**J)
def _e(x, z): a, b = worley(x * 2.2, z * 2.2, 3.); return b - a
@njit(**J)
def nuc(x, y):  # кесіндідегі ядролар: [қашықтық]
    d = min(ell(x + 1.02, y - .135, 0., .115, .042, 1.), ell(x - .18, y - .115, 0., .115, .040, 1.)); d = min(d, ell(x - .55, y + .505 - .03 * math.sin(1.5), 0., .105, .032, 1.)); d = min(d, ell(x + .45, y + .625, 0., .12, .038, 1.)); return min(d, ell(x - .84, y - .17, 0., .095, .085, 1.))
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 6, y * 6, z * 6, 3); g = noise(x * 60, y * 60, z * 60)
    if p == 1: q = mixc((.62, .60, .50), (.80, .76, .64), F); return mixc(q, (.34, .30, .28), .7 * ss(.66, .8, noise(x * 17, y * 17, z * 17)))
    if c == 1.:
        l = lum(x, y, 0.); e = t2(x, y, 0.); u = y - top(x, 0.); w = bot(x, 0.) - y; q = mixc((.60, .42, .42), (.74, .57, .54), F * .6 + .4 * g)  # дәнекер ұлпа
        q = mixc(q, (.84, .76, .66), .6 * ss(.6, .8, noise(x * 9, y * 60, 1.)))
        if l < .045: q = mixc((.66, .33, .30), (.78, .46, .40), F)  # эндотелий
        if min(-u, -w) < .050: q = mixc((.78, .58, .48), (.88, .72, .60), F)  # I тип
        if e < .0: 
            q = mixc((.64, .56, .46), (.76, .69, .57), F)
            a, b = worley(x * 15, y * 15, 2.); k = nuc(x, y)
            if k > .02 and a < .34: q = mixc((.90, .84, .62), (.50, .38, .28), ss(.3, .7, .5 + .5 * math.sin(a * 95.)))  # пластиналы денешіктер
        d = nuc(x, y); n = mixc((.36, .24, .38), (.52, .38, .52), ss(.3, .7, fbm(x * 22, y * 22, 1., 2))); q = mixc(q, n, ss(.006, -.004, d)); q = mixc(q, (.24, .14, .26), .8 * ss(.010, .0, abs(d)))
        q = mixc(q, (.46, .26, .24), .8 * ss(.010, .0, abs(l - .045)) * (1. if u < -.05 else 0.)); q = mixc(q, (.46, .30, .24), .8 * ss(.010, .0, abs(min(-u, -w) - .050)) * (1. if e > 0. and l > .04 else 0.)); return mixc(q, (.48, .36, .28), .8 * ss(.012, .0, abs(e)) * ss(-.3, -.1, -abs(u)) * (1. if u < .0 else 0.))
    l = lum(x, y, z)
    if l < .02 and y < .1: q = mixc((.62, .28, .26), (.76, .44, .38), F); return mixc(q, (.44, .16, .16), .5 * ss(.08, .0, _e(x, z)))
    if t2(x, y, z) < .03 and y > .2: return mixc((.68, .60, .47), (.84, .77, .62), F * .7 + .3 * g)
    q = mixc((.76, .54, .46), (.88, .70, .60), F); q = mixc(q, (.58, .33, .30), .55 * ss(.09, .0, _e(x, z))); return mixc(q, (.66, .26, .22), .35 * ss(.3, .7, F))
shade = mk_shade(sdf, col, hgt, iscut)

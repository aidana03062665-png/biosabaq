import numpy as np, math
from kit import *
from vil_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p): return 1. if gz > .6 and z > -.03 else 0.
@njit(**J)
def wav(x): return .02 * math.sin(x * 3.) + .012 * math.sin(x * 8. + 1)
@njit(**J)
def hgt(x, y, z, p, c):
    if c == 0.:
        a, b = worley(x * 40, y * 40, z * 40); return -.0030 * a * a + .0016 * fbm(x * 20, y * 20, z * 20, 2)
    w = y + wav(x)
    if w < -.60: return .0020 * (noise(x * 70, w * 70, 1.) if w > -.76 else noise(x * 7, w * 90, 1.))
    return .0014 * fbm(x * 45, y * 45, 1., 2)
@njit(**J)
def net(x, y, s): w = .5 * noise(x * 9, y * 9, 2.); a, b = worley(x * s + w, y * s * .8, 3.); return b - a
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 5, y * 5, z * 5, 3); g = noise(x * 90, y * 90, z * 90)
    if c == 0.:
        a, b = worley(x * 40, y * 40, z * 40); q = mixc((.76, .48, .41), (.86, .64, .55), F * .8 + .2 * g); q = mixc(q, (.58, .30, .27), .5 * ss(.06, .0, b - a)); q = mixc(q, (.88, .84, .70), .7 * ss(.30, .15, a) * (1. if noise(x * 40, y * 40, z * 40 + 9) > .62 else 0.)); q = mixc(q, (.62, .18, .15), .30 * ss(.14, .02, net(x + z, y, 11.)) * ss(BY, BY + .1, y)); return mixc(q, (.66, .40, .34), ss(BY, BY - .1, y))
    w = y + wav(x); d, k, u, h = vil(x, y, 0.); b = y - BY - .03 * noise(x * 5, 0., 1.); s = smin(d, b, .05)
    if w < -.86: return mixc((.84, .74, .58), (.76, .62, .48), g)
    if w < -.76: q = mixc((.60, .27, .22), (.72, .40, .33), noise(x * 7, w * 90, 1.)); return mixc(q, (.34, .16, .24), .8 * ss(.72, .80, noise(x * 11, w * 50, 6.)))
    if w < -.745: return mixc((.84, .76, .60), (.72, .60, .46), g)
    if w < -.585: a, e = worley(x * 24, w * 24, 2.); q = mixc((.72, .38, .31), (.54, .22, .18), ss(.3, .7, a)); return mixc(q, (.32, .14, .22), .8 * ss(.14, .07, a))
    if w < -.45:
        q = mixc((.82, .68, .58), (.90, .79, .69), F * .5 + .5 * noise(x * 20, w * 70, 3.)); a, e = worley(x * 4.2, 1., 4.); cx = noise(x * 4.2, 1., 4.)
        for i in range(-4, 5):
            X = i * .29 + .03 * math.sin(i * 5.); r = math.sqrt((x - X) ** 2 + (w + .515) ** 2); r2 = math.sqrt((x - X - .085) ** 2 + (w + .525) ** 2); r3 = math.sqrt(((x - X + .07) * .8) ** 2 + (w + .50) ** 2)
            if r < .036: q = (.62, .36, .30) if r > .022 else (.52, .15, .12)
            if r2 < .036: q = (.50, .42, .46) if r2 > .030 else (.27, .28, .40)
            if r3 < .020: q = (.82, .76, .52)
        return q
    if w < -.425: return mixc((.62, .30, .25), (.72, .42, .35), noise(x * 9, w * 120, 1.))
    # шырышты қабық
    q = mixc((.80, .56, .50), (.88, .69, .61), F * .6 + .4 * g); q = mixc(q, (.46, .26, .38), .75 * ss(.16, .08, worley(x * 32, y * 32, 7.)[0]) * ss(.4, .5, noise(x * 30, y * 30, 2.)))
    e = crypt(x, y, 0.) if y < BY + .05 and y > BY - .33 else 9.; t = min(-s, e)
    if y > BY - .05 and t > .03:  # бүр іші: қылтамыр торы мен лимфа тамыры
        n = net(x, y, 13.); v = ss(-.06, .06, u); r = mixc((.68, .20, .15), (.34, .36, .52), v); q = mixc(q, r, .85 * ss(.20, .08, n) * ss(.030, .036, t) * ss(.034, .044, abs(u))); q = mixc(q, (.90, .84, .58), ss(.032, .022, abs(u)) * ss(.02, .12, h) * ss(.95, .86, h)); q = mixc(q, (.62, .50, .30), .8 * ss(.008, .0, abs(abs(u) - .030)) * ss(.02, .12, h) * ss(.95, .88, h))
    elif y > -.45 and t > .03 and y < BY: q = mixc(q, (.68, .22, .18), .5 * ss(.10, .04, net(x, y, 9.)))
    if t < .030:  # жиекті эпителий: бағана тәрізді жасушалар, бокал жасушалары
        a = (y * 1. if abs(u) > .05 and y > BY else x) * 62; f = a - math.floor(a); q = mixc((.86, .62, .54), (.78, .52, .46), ss(.3, .0, min(f, 1 - f))); q = mixc(q, (.44, .24, .40), .85 * ss(.006, .002, abs(t - .021))); q = mixc(q, (.93, .90, .78), .9 * ss(.007, .003, t))
        if h3(int(math.floor(a)), k, 3) > .80 and t < .017: q = mixc(q, (.90, .90, .80), .9)
    return q
shade = mk_shade(sdf, col, hgt, iscut)

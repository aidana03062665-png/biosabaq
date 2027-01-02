import numpy as np, math
from numba import njit, prange
from kit import *
from kidney_shape import *
from paint import mixc, veins
@njit(**J)
def zone(x, y, z, gz):  # 0 қыртыс, 3 пирамида, 4 сырты, 5 зәр жолы, 6 май
    ur = tub(x, y, z, UR, .03)
    if ur < .036 and z < .225: return 5
    o = outer(x, y, z)
    if o > -.022 and not (gz > .7 and z > .17): return 4
    d, t, k = pyrs(x, y)
    if z < .05 and o > -.06: return 4
    if d < .0: return 3
    if sinus(x, y) < -.01 and d > .008: return 6
    if o > .01: return 5
    return 0
@njit(**J)
def iscut(x, y, z, gz, p): return float(zone(x, y, z, gz)) if p == 0 else 9.
@njit(**J)
def ray(x, y, k): P = PYR[k]; dx = P[0] - P[2]; dy = P[1] - P[3]; L = math.sqrt(dx * dx + dy * dy); ax = P[2] - dx * .55; ay = P[3] - dy * .55; return math.atan2((x - ax) * dy - (y - ay) * dx, (x - ax) * dx + (y - ay) * dy), math.sqrt((x - ax) ** 2 + (y - ay) ** 2)
@njit(**J)
def hgt(x, y, z, p, c):
    if p: return .0014 * fbm(x * 40, y * 40, z * 40, 2)
    if c == 3.: d, t, k = pyrs(x, y); a, r = ray(x, y, k); return .0020 * noise(a * 105, r * 2.6, k * 7.) + .0016 * noise(a * 230, r * 5., 3.)
    if c == 0.:
        a, b = worley(x * 34, y * 34, 1.); return .0022 * ss(.45, .15, a) + .0018 * noise(x * 70, y * 70, 1.) + .0010 * noise(x * 160, y * 160, 2.)
    if c == 6.: a, b = worley(x * 22, y * 22, z * 22); return .0060 * (1 - a) + .001 * noise(x * 90, y * 90, z * 90)
    if c == 5.: w = fbm(x * 8, y * 8, z * 8, 2); return .0026 * (1 - abs(2 * noise(x * 20 + w * 4, y * 9 + w * 3, z * 20) - 1)) + .0010 * noise(x * 80, y * 80, z * 80)
    return .0020 * veins(x, y, z, 3.6, 2.) + .0016 * fbm(x * 30, y * 30, z * 30, 2)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 6, y * 6, z * 6, 3); g = noise(x * 80, y * 80, z * 80)
    if p == 1:
        q = mixc((.50, .16, .13), (.62, .30, .24), F); q = mixc(q, (.34, .07, .06), .4 * veins(x, y, z, 9., 4.)); e = tub(x, y, z, AR, .012); return mixc(q, (.80, .58, .48), ss(-.010, -.022, e))
    if p == 2:
        q = mixc((.24, .29, .40), (.42, .45, .52), F); q = mixc(q, (.15, .18, .30), .4 * veins(x, y, z, 8., 2.)); e = tub(x, y, z, VE, .012); return mixc(q, (.62, .52, .54), ss(-.010, -.022, e))
    if c == 5.:
        q = mixc((.72, .54, .46), (.86, .74, .63), F * .8 + .2 * g); q = mixc(q, (.62, .26, .23), .45 * veins(x, y, z, 7., 3.)); d, t, k = pyrs(x, y); return mixc(q, (.66, .40, .35), .6 * ss(.06, -.01, d))
    if c == 6.:
        a, b = worley(x * 22, y * 22, z * 22); q = mixc((.70, .57, .36), (.86, .77, .56), ss(.7, .1, a) * .7 + .3 * F); q = mixc(q, (.56, .34, .22), .5 * ss(.10, .0, b - a)); return mixc(q, (.55, .20, .16), .4 * veins(x, y, z, 6., 7.))
    d, t, k = pyrs(x, y)
    if c == 3.:
        a, r = ray(x, y, k); s = .6 * noise(a * 105, r * 2.6, k * 7.) + .4 * noise(a * 230, r * 5., 3.); q = mixc((.38, .15, .14), (.55, .27, .23), ss(.15, .85, s)); q = mixc(q, (.66, .40, .34), .75 * ss(.30, -.02, t)); q = mixc(q, (.30, .09, .10), .45 * ss(.60, .95, t) * (.5 + s)); return mixc(q, (.46, .12, .10), .65 * ss(-.022, -.004, d) * ss(.5, .9, t))
    if c == 0.:
        o = outer(x, y, z); a, b = worley(x * 34, y * 34, 1.); q = mixc((.45, .22, .17), (.60, .36, .27), F * .7 + .3 * g); m, r = ray(x, y, k); q = mixc(q, (.38, .14, .12), .45 * ss(.52, .75, noise(m * 46, r * 2.5, k * 3.)) * ss(.20, .02, d))  # милы сәулелер
        q = mixc(q, (.36, .07, .07), .8 * ss(.26, .12, a) * ss(-.035, -.06, o)); q = mixc(q, (.40, .10, .09), .6 * ss(.020, .002, d) * ss(.5, .9, t)); q = mixc(q, (.50, .17, .14), .35 * veins(x, y, 0., 7., 5.)); q = mixc(q, (.68, .47, .40), .75 * ss(.045, -.008, sinus(x, y)) * ss(.0, .03, d)); return mixc(q, (.78, .64, .54), .8 * ss(-.022, -.010, o))
    q = mixc((.40, .15, .12), (.55, .27, .21), F); q = mixc(q, (.26, .08, .10), .6 * veins(x, y, z, 3.6, 2.)); q = mixc(q, (.68, .50, .42), .30 * ss(.55, .8, fbm(x * 3, y * 3, z * 3 + 4, 2))); return q
shade = mk_shade(sdf, col, hgt, iscut)
@njit(parallel=True)
def _z(c, n):
    o = np.zeros(len(c), np.int64)
    for i in prange(len(c)): o[i] = zone(c[i, 0], c[i, 1], c[i, 2], n[i, 2])
    return o
def split(c, n, PT): z = _z(c.astype(np.float64), n.astype(np.float64)); z[z == 6] = 5; return np.where(PT == 0, z, PT)

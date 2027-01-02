import numpy as np, math
from kit import *
from alv_shape import *
from paint import mixc, veins
@njit(**J)
def iscut(x, y, z, gz, p):  # 1 кесік жиегі, 2 іші, 0 сырты
    if p: return 9.
    o = smin(balls(x, y, z, .03), tub(x, y, z, DU, .03) - .035, .03)
    if gz > .7 and abs(z - .06) < .02 and abs(x) < .58 and y < 1.: return 1.
    return 2. if o < -.011 else 0.
@njit(**J)
def hgt(x, y, z, p, c):
    if p: return .0012 * fbm(x * 40, y * 40, z * 40, 2)
    if c == 2.: return .0016 * ss(.16, .02, net(x, y, z)) + .0008 * noise(x * 60, y * 60, z * 60)
    return .0014 * fbm(x * 45, y * 45, z * 45, 2)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    F = fbm(x * 5, y * 5, z * 5, 3); g = noise(x * 70, y * 70, z * 70)
    if p == 2: q = mixc((.25, .30, .42), (.42, .46, .55), F); return mixc(q, (.16, .19, .31), .35 * veins(x, y, z, 9., 2.))
    if p == 3: q = mixc((.54, .17, .14), (.66, .30, .24), F); return mixc(q, (.34, .08, .07), .35 * veins(x, y, z, 9., 4.))
    n = ss(.15, .03, net(x, y, z)); t = ss(-.35, .35, (x if abs(x) < .58 else (x + .84 if x < 0 else x - .88)) + .25 * (F - .5) * 2); b = mixc((.28, .33, .50), (.68, .20, .16), t)  # қан көк → қызыл
    if y > .55 and abs(x) < .3 and c == 0.: r = .5 + .5 * math.cos((y + .25 * math.atan2(z, x) * .16) * 78.); q = mixc((.76, .55, .48), (.58, .27, .24), r * (.7 + .5 * F)); return q
    if c == 1.: return mixc((.84, .62, .55), (.70, .36, .32), .6 * g)
    if c == 2.:
        q = mixc((.72, .46, .41), (.84, .62, .55), F * .8 + .2 * g); q = mixc(q, b, .36 * n)
        if y > .5: q = mixc(q, (.62, .32, .29), .5 * (.5 + .5 * math.cos(y * 60)))
        return q
    q = mixc((.70, .43, .39), (.84, .61, .54), F * .8 + .2 * g); return mixc(q, b, .92 * n)
shade = mk_shade(sdf, col, hgt, iscut)

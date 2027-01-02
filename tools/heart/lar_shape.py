# Көмейге жоғарыдан қарағандағы көрініс (ларингоскоп): y – алдыға (қақпақша жағы), z – жоғары. Байламдардың өзі head3.js-те (қозғалады)
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; NM = {0: 'body', 1: 'aryt'}
BOX = {0: ((-2.75, -2.75, -3.3), (2.75, 3.0, 1.15), .031, 60000), 1: ((-.45, -.5, -.55), (.85, .75, .65), .0125, 6000)}; COST = 4.
EG = chain([(-1.28, 1.02, .10, .17), (-1.12, 1.52, .34, .17), (-.66, 1.90, .64, .165), (0., 1.98, .74, .17), (.66, 1.90, .64, .165), (1.12, 1.52, .34, .17), (1.28, 1.02, .10, .17)], 40)
AE = chain([(1.26, 1.08, .10, .19), (1.36, .45, .06, .18), (1.30, -.25, .08, .19), (1.12, -.85, .12, .21), (.92, -1.28, .06, .24)], 24)
FF = chain([(.20, 1.35, .10, .15), (.52, .65, .17, .21), (.78, -.1, .18, .23), (.98, -.8, .12, .22)], 20)
@njit(**J)
def many(x, y, z, S):
    d = 9.
    for i in range(len(S)): d = min(d, cap(x, y, z, S, i)[0])
    return d
@njit(**J)
def leaf(x, y, z):  # қақпақша: доға бойымен тұрған табақша, түбі тар
    d = 9.
    for i in range(len(EG)):
        ax, ay, az = EG[i, 0], EG[i, 1], EG[i, 2]; bx = EG[i, 4] - ax; by = EG[i, 5] - ay; bz = EG[i, 6] - az; t = cl(((x - ax) * bx + (y - ay) * by + (z - az) * bz) / (bx * bx + by * by + bz * bz), 0., 1.); px = x - ax - bx * t; py = y - ay - by * t; pz = z - az - bz * t; h = .62 + .3 * az
        q = cl((px * 0. - py * .10 - pz) / h, 0., 1.) * h; d = min(d, math.sqrt(px * px + (py + .10 * q + .22 * q * q) ** 2 + (pz + q) ** 2) - (.105 + .05 * min(1., q * 2)))
    return d
@njit(**J)
def tube(x, y, z):  # көмей қуысы мен кеңірдек (теріс – іші)
    k = ss(-.9, -.1, z); ex = 1.02 + .30 * k; ey = 1.02 + .55 * k; yc = -.05 * k; r = math.hypot(x / ex, (y - yc) / ey); d = (r - 1) * min(ex, ey)
    if z < -.5: back = ss(-.45, -.85, y); d += .075 * math.cos(z * 6.2832 / .46) * ss(-.5, -.8, z) * (1 - .8 * back) + .16 * back * ss(-.6, -1., z)
    return d
@njit(**J)
def body(x, y, z):
    X = abs(x); w = .05 * (fbm(x * 1.3, y * 1.3, z * 1.3, 2) - .5); r = math.hypot(x / 2.42, (y - .12) / 2.58); o = (r - 1) * 2.4 + w
    top = -.18 + .62 * ss(.70, .98, r) + .50 * ss(1.6, 2.4, y) + .03 * (fbm(x * 2.5, y * 2.5, 3., 3) - .5); d = smax(o, z - top, .16)
    d = smax(d, -ell(X - 1.72, y + .35, z + .05, .30, .95, .62), .16)  # алмұрт тәрізді қалта
    d = smax(d, -ell(X - .62, y - 2.12, z - .12, .52, .20, .42), .10)  # валлекула
    d = smin(d, leaf(x, y, z), .07); d = smin(d, many(X, y, z, AE), .14)
    t = tube(x, y, z); out = max(t - .24, z + .35); d = smax(d, -(z + .75) if r < 9 else 9., .1); d = min(d, max(out, -3.2 - z)); d = smax(d, -max(t, -3.0 - z), .06)
    fx = .30 + (1.25 - y) * .36; sh = max(max(abs(z - .17) - .15, (fx - X) * .9), max(y - 1.35, -1.15 - y)); d = smin(d, max(sh, t - .1), .10); d = smin(d, many(X, y, z, FF), .14); d = smin(d, ell(x, y + 1.62, z + .05, .75, .22, .26), .12)
    if y > 2.05 and z > 0: a, b = worley(x * 4.2, y * 4.2, z * 4.2); d -= .055 * (1 - ss(0., .7, a)) * ss(2.05, 2.3, y)
    return d + .010 * (fbm(x * 6, y * 6, z * 6, 2) - .5)
@njit(**J)
def aryt(x, y, z):
    d = ell(x, y, z - .05, .25, .25, .30); d = smin(d, ell(x - .34, y - .30, z - .02, .17, .20, .22), .14); d = smin(d, ell(x + .0, y - .02, z + .28, .30, .28, .30), .15); return d + .012 * (fbm(x * 8, y * 8, z * 8, 2) - .5)
@njit(**J)
def sdf(x, y, z, p): return body(x, y, z) if p == 0 else aryt(x, y, z)

import numpy as np, math
from numba import njit
from kit import *
from wbs_shape import *
from paint import mixc
CY = np.array([[.80, .69, .70], [.83, .70, .64], [.75, .70, .78], [.68, .73, .80], [.74, .73, .79], [.70, .68, .81], [.84, .82, .79]]); GC = np.array([[.66, .46, .56], [.70, .43, .32], [.32, .25, .47], [.5, .5, .5], [.60, .52, .64], [.56, .52, .70], [.5, .5, .5]])
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c): return .0012 * noise(x * 90, y * 90, z * 90) + .0007 * noise(x * 190, y * 190, z * 190) + .0012 * noise(x * 34, y * 34, z * 34)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; S = noise(x * 130, y * 130, z * 130); S2 = noise(x * 280, y * 280, z * 280); F = fbm(X * 4, Y * 4, Z * 4, 3); t = dep(X, Y, Z, p); a = (CY[p, 0] * .80, CY[p, 1] * .78, CY[p, 2] * .78); b = (min(1., CY[p, 0] * 1.10), min(1., CY[p, 1] * 1.13), min(1., CY[p, 2] * 1.10))
    if p == 6: return mixc(a, b, .5 * F + .3 * S + .2 * S2)
    n = nuc(X, Y, Z, p)
    if n < .006:
        if n > -.030: return mixc((.58, .48, .66), (.80, .71, .84), S)
        return mixc(mixc((.62, .54, .68), (.78, .70, .81), S), mixc((.31, .23, .40), (.45, .35, .54), S), max(ss(.48, .58, het(X, Y, Z, p)), ss(-.085, -.05, n)))
    g, k = gran(X, Y, Z, p)
    if g < .004: q = (GC[p, 0], GC[p, 1], GC[p, 2]); return mixc((q[0] * .78, q[1] * .76, q[2] * .78), (min(1., q[0] * 1.22), min(1., q[1] * 1.25), min(1., q[2] * 1.22)), .5 * h3(k, p, 1) + .3 * S + .2 * S2)
    m, u = mit(X, Y, Z, p)
    if m < .004 and t > .03: return mixc((.52, .30, .22), (.80, .56, .42), ss(.0, .6, math.sin(u * 95)) if m < -.012 else .6 + .4 * S)
    q = mixc(a, b, .5 * F + .3 * S + .2 * S2)
    if t < .05 and Z > -.03 or t < .02: return mixc(q, (.93, .90, .87), .35)
    if p == 5: w = math.sin(n * 82 + 1.5 * (noise(X * 5, Y * 5, 2.) - .5)); q = mixc(q, (.44, .46, .66), .55 * ss(.1, .8, w) * ss(.55, .48, n) * ss(.16, .22, math.hypot(X + .02, Y - .05)))
    A, B = worley(X * 24, Y * 24, Z * 24 + p); return mixc(q, (a[0] * .62, a[1] * .58, a[2] * .66), .6 * ss(.32, .18, A))
def split(c, n, p):
    q = p.copy(); c = c.astype(float) * 2
    for i, (x, y, z) in enumerate(c):
        k = int(p[i]); q[i] = 10 + k if k == 6 else 20 + k if nuc(x, y, z, k) < .008 else 30 + k if gran(x, y, z, k)[0] < .006 else 10 + k
    return q
shade = mk_shade(sdf, col, hgt, iscut, True, (.9, .9, .9))

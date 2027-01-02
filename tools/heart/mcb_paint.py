import numpy as np, math
from numba import njit
from kit import *
from mcb_shape import *
from paint import mixc
@njit(**J)
def iscut(x, y, z, gz, p): return 0.
@njit(**J)
def hgt(x, y, z, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; N = noise(x * 150, y * 150, z * 150); M = noise(x * 70, y * 70, z * 70)
    if p == 1:
        t = pdep(X, Y, Z)
        if t < .02: a, b = worley(X * 26, Y * 26, Z * 26); return .0030 * ss(.0, .3, b - a) + .0005 * N
        return .0016 * M + .0008 * N
    return .0017 * M + .0008 * N + .0016 * noise(x * 22, y * 22, z * 22)
@njit(**J)
def col(x, y, z, nx, ny, nz, p, c):
    X = x * 2; Y = y * 2; Z = z * 2; S = noise(x * 110, y * 110, z * 110); S2 = noise(x * 240, y * 240, z * 240); F = fbm(X * 3, Y * 3, Z * 3, 3)
    if p == 0:
        r = capd(X, Y, Z)
        if min(dna(X, Y, Z), 1.) < .008: return mixc((.46, .36, .54), (.68, .58, .74), .6 * S + .4 * F)
        if plas(X, Y, Z) < .01: return mixc((.56, .22, .28), (.74, .38, .42), S)
        if r > .852: q = mixc((.62, .64, .54), (.84, .85, .74), .5 * F + .35 * S + .15 * S2); return q
        if r > .772: return mixc((.44, .50, .34), (.64, .69, .48), .5 * F + .3 * S + .2 * noise(r * 160, X * 3, 1.))
        if r > .760 and Z < .06 and X > -1.44: return mixc((.28, .26, .20), (.36, .34, .26), S)
        if r > .709: return mixc((.74, .54, .36), (.90, .74, .55), .5 * S + .5 * F)
        q = mixc((.74, .63, .46), (.89, .80, .62), .5 * F + .3 * S + .2 * S2); a, b = worley(X * 11.5, Y * 11.5, Z * 11.5); q = mixc(q, mixc((.34, .36, .44), (.54, .55, .62), h3(int(a * 99), 1, 1) * .5 + .5 * S), .9 * ss(.40, .28, a) * ss(.48, .60, max(abs(X) / 1.3, abs(Y) / .52))); a, b = worley(X * 24, Y * 24, Z * 24); return mixc(q, (.50, .40, .34), .5 * ss(.28, .18, a))
    if p == 1:
        t = pdep(X, Y, Z)
        if mac(X, Y, Z) < .012: a, b = worley(X * 22, Y * 22, Z * 22); return mixc(mixc((.52, .42, .54), (.72, .62, .72), .5 * S + .5 * F), (.38, .27, .42), .7 * ss(.36, .2, a))
        if mic(X, Y, Z) < .012: return mixc((.34, .22, .38), (.52, .38, .54), S)
        c = cvac(X, Y, Z); g = gul(X, Y, Z); f, k = fvac(X, Y, Z)
        if c < .028 and t > .03: return mixc((.46, .60, .66), (.70, .81, .84), .5 * S + .5 * F)
        if g < .036 and t > -.02 and Z < .075: return mixc((.64, .42, .34), (.84, .62, .52), .5 * noise(X * 30, Y * 30, 1.) + .5 * S)
        if f < .008 and t > .05:
            if f > -.024: return mixc((.78, .70, .50), (.92, .86, .68), S)
            if FV[k, 3] < .5: return mixc((.66, .60, .42), (.44, .50, .28), ss(.034, .016, rods(X, Y, Z, 15.)))
            if FV[k, 3] < 1.5: return mixc((.64, .52, .34), (.46, .36, .20), ss(.034, .016, rods(X, Y, Z, 15.)))
            return mixc((.50, .38, .24), (.66, .54, .36), noise(X * 14, Y * 14, 1.))
        if t < .034: return mixc((.66, .66, .54), (.88, .87, .75), .5 * F + .35 * S + .15 * S2)
        if t < .15:
            ex = math.hypot(X, 0.); q = mixc((.72, .70, .56), (.86, .83, .68), .5 * F + .5 * S); u = X if abs(X) < 1.7 else X + Y; w = abs(math.sin((u + .25 * Y * math.copysign(1., X)) * 62)); return mixc(q, (.48, .42, .34), .75 * ss(.93, .99, w) * ss(.045, .06, t) * ss(.14, .12, t))
        q = mixc((.66, .58, .42), (.83, .76, .58), .5 * F + .3 * S + .2 * S2); a, b = worley(X * 17, Y * 17, Z * 17); q = mixc(q, mixc((.52, .50, .32), (.72, .62, .40), h3(int(a * 99), 2, 1)), .8 * ss(.34, .22, a)); a, b = worley(X * 34, Y * 34, Z * 34); return mixc(q, (.44, .33, .28), .6 * ss(.26, .16, a))
    t = adep(X, Y, Z); n = math.sqrt((X - AN[0]) ** 2 + ((Y - .05) * 1.25) ** 2 + (Z - AN[1]) ** 2) - .30
    if n < .008:
        if math.sqrt((X - AN[0] - .04) ** 2 + (Y - .06) ** 2 + (Z - AN[1] + .03) ** 2) < .13: return mixc((.34, .22, .38), (.50, .36, .52), S)
        if n > -.030: return mixc((.62, .52, .66), (.84, .76, .85), S)
        a, b = worley(X * 13, Y * 13, Z * 13); return mixc(mixc((.66, .57, .68), (.80, .72, .80), S), (.42, .30, .46), .85 * ss(.42, .26, a))
    c = math.sqrt((X - AC[0]) ** 2 + (Y - .03) ** 2 + (Z - AC[1]) ** 2) - .25
    if c < .008: return mixc((.50, .64, .69), (.76, .85, .87), .5 * S + .5 * F)
    for i in range(len(AF)):
        f = math.sqrt((X - AF[i, 0]) ** 2 + (Y - .02) ** 2 + (Z - AF[i, 1]) ** 2) - AF[i, 2]
        if f < .008:
            if f > -.026 or Y < -.045: return mixc((.74, .68, .50), (.90, .85, .68), S)
            return mixc((.34, .44, .22), (.56, .64, .36), .5 * S + .5 * noise(X * 18, Y * 18, Z * 18)) if i < 2 else mixc((.46, .38, .22), (.64, .54, .34), S)
    if t < .125 and (Y > -.01 or t < .02): q = mixc((.40, .46, .45), (.68, .72, .66), .7 * F + .18 * S + .12 * S2); a, b = worley(X * 15, Y * 15, Z * 15); return mixc(q, (.80, .80, .68), .5 * ss(.22, .12, a))
    q = mixc((.60, .58, .44), (.80, .77, .60), .5 * F + .3 * S + .2 * S2); a, b = worley(X * 9, Y * 9, Z * 9); q = mixc(q, mixc((.50, .48, .32), (.72, .64, .42), S), .8 * ss(.36, .24, a)); a, b = worley(X * 19 + 3, Y * 19, Z * 19); return mixc(q, mixc((.40, .34, .26), (.86, .84, .70), h3(int(b * 50), 1, 3)), .7 * ss(.36, .22, a))
def split(c, n, p):
    q = p.copy(); c = c.astype(float) * 2
    for i, (x, y, z) in enumerate(c):
        if p[i] == 0: r = capd(x, y, z); q[i] = 4 if dna(x, y, z) < .010 else 5 if plas(x, y, z) < .012 else 0 if r > .852 else 1 if r > .757 else 2 if r > .708 else 3
        elif p[i] == 1:
            t = pdep(x, y, z); q[i] = 13 if mac(x, y, z) < .014 else 14 if mic(x, y, z) < .014 else 16 if cvac(x, y, z) < .028 and t > .03 else 17 if gul(x, y, z) < .036 and t > -.02 and z < .075 else 15 if fvac(x, y, z)[0] < .01 and t > .05 else 10 if t < .036 else 11 if t < .15 else 12
        else:
            t = adep(x, y, z); nn = math.sqrt((x - AN[0]) ** 2 + ((y - .05) * 1.25) ** 2 + (z - AN[1]) ** 2) - .30; cc = math.sqrt((x - AC[0]) ** 2 + (y - .03) ** 2 + (z - AC[1]) ** 2) - .25; f = min(math.sqrt((x - a) ** 2 + (y - .02) ** 2 + (z - b) ** 2) - r for a, b, r in AF); q[i] = 22 if nn < .01 else 24 if cc < .01 else 23 if f < .01 else 20 if t < .125 and (y > -.01 or t < .02) else 21
    return q
shade = mk_shade(sdf, col, hgt, iscut, True, (.9, .9, .9))
